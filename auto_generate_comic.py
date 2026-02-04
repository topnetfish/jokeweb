import os
import json
import shutil
import glob
import subprocess
import time
from PIL import Image
from comic_templates import get_template

# ================== 路径定义（唯一真相） ==================
BASE_DIR = r"D:\punchline-machine"

AI_DIR = os.path.join(BASE_DIR, "ai_generator")
SITE_DIR = os.path.join(BASE_DIR, "website_repo")

IMG_DIR = os.path.join(SITE_DIR, "img")
COMIC_DIR = os.path.join(SITE_DIR, "comics")
INDEX_JSON = os.path.join(SITE_DIR, "comic-index.json")

IMAGE_QUALITY = 85
AI_PATTERNS = ["raw_comic*.png", "raw_comic*.jpg", "raw_comic*.jpeg", "raw_comic*.gif", "raw_comic*.webp"]


# ================== 工具函数 ==================

def ensure_dirs():
    os.makedirs(IMG_DIR, exist_ok=True)
    os.makedirs(COMIC_DIR, exist_ok=True)


def get_next_id():
    if not os.path.exists(INDEX_JSON):
        return "001"

    with open(INDEX_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    comics = data.get("comics", [])
    if not comics:
        return "001"

    last = comics[-1]["id"].split("-")[-1]
    return str(int(last) + 1).zfill(3)


def get_raw_images():
    files = []
    for p in AI_PATTERNS:
        files.extend(glob.glob(os.path.join(AI_DIR, p)))
    files.sort()
    return files


def compress_or_copy(src, dst):
    ext = os.path.splitext(src)[1].lower()
    if ext == ".gif":
        shutil.copy(src, dst)
        return

    img = Image.open(src)
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    img.save(dst, "JPEG", optimize=True, quality=IMAGE_QUALITY)


def read_meta():
    meta_path = os.path.join(AI_DIR, "comic_meta.json")
    if not os.path.exists(meta_path):
        return {
            "title": "趣味四格漫画",
            "topic": "搞笑日常",
            "category": "生活",
            "sub_topic": "居家日常",
            "funny_example": ""
        }

    with open(meta_path, "r", encoding="utf-8") as f:
        return json.load(f)


# ================== 生成 HTML ==================

def generate_html(comic_id, title, img_list):
    html_path = os.path.join(COMIC_DIR, f"{comic_id}.html")

    imgs = "\n".join([f'<img src="../{p}" loading="lazy">' for p in img_list])

    html = f"""
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>{title}</title>
</head>
<body>
<h1>{title}</h1>
{imgs}
</body>
</html>
"""
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html.strip())

    return f"comics/{comic_id}.html"


# ================== 更新索引 ==================

def update_index(entry):
    if not os.path.exists(INDEX_JSON):
        data = {"comics": []}
    else:
        with open(INDEX_JSON, "r", encoding="utf-8") as f:
            data = json.load(f)

    data["comics"].append(entry)

    with open(INDEX_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


# ================== 主流程 ==================

def main():
    ensure_dirs()

    comic_num = get_next_id()
    comic_id = f"comic-{comic_num}"

    print(f"开始生成：{comic_id}")

    meta = read_meta()
    title = meta.get("title", "趣味漫画")

    raw_imgs = get_raw_images()
    if not raw_imgs:
        print("未发现 AI 图片")
        return

    saved_imgs = []
    for i, src in enumerate(raw_imgs, 1):
        ext = os.path.splitext(src)[1]
        name = f"{comic_id}-{i}{ext}"
        dst = os.path.join(IMG_DIR, name)
        compress_or_copy(src, dst)
        saved_imgs.append(f"img/{name}")

    html_rel_path = generate_html(comic_id, title, saved_imgs)

    entry = {
        "id": comic_id,
        "title": title,
        "topic": meta.get("topic", ""),
        "category": meta.get("category", ""),
        "sub_topic": meta.get("sub_topic", ""),
        "funny_example": meta.get("funny_example", ""),
        "img": saved_imgs[0],
        "html": html_rel_path,
        "img_count": len(saved_imgs),
        "has_gif": saved_imgs[0].endswith(".gif"),
        "create_time": time.strftime("%Y-%m-%d %H:%M:%S")
    }

    update_index(entry)

    # 发布
    subprocess.run(["python", os.path.join(BASE_DIR, "publish_to_site.py")])

    print("✅ 完成并发布")


if __name__ == "__main__":
    main()

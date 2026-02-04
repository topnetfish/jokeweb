import os
import subprocess

BASE_DIR = r"D:\punchline-machine"
SITE_DIR = os.path.join(BASE_DIR, "website_repo")

def publish():
    print("🚀 发布到网站仓库")

    os.chdir(SITE_DIR)

    subprocess.run(["git", "add", "."], check=True)
    subprocess.run(
        ["git", "commit", "-m", "auto publish comic"],
        check=False
    )
    subprocess.run(["git", "push", "origin", "main"], check=True)

    print("✅ 发布完成")

if __name__ == "__main__":
    publish()

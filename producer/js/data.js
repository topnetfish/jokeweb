// 负责把 comic-index.json 变成全站可用的数据源
window.COMIC_INDEX = [];

async function loadComicIndex() {
    try {
        const res = await fetch('comic-index.json');
        const data = await res.json();
        window.COMIC_INDEX = data.comics || [];

        // 通知其他模块：数据准备好了
        document.dispatchEvent(new Event('comicIndexReady'));
    } catch (e) {
        console.error('comic-index 加载失败', e);
    }
}

document.addEventListener('DOMContentLoaded', loadComicIndex);

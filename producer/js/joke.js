function showRandomJoke() {
    const comics = window.COMIC_INDEX || [];
    if (!comics.length) return;

    const comic = comics[Math.floor(Math.random() * comics.length)];

    document.getElementById('joke-card').innerHTML = `
        <div style="opacity:.6;font-size:.9rem;margin-bottom:10px;">
            ${comic.category}
        </div>
        <div style="font-weight:700;margin-bottom:10px;">
            ${comic.title}
        </div>
        <a href="${comic.html}" style="color:#667eea;">查看漫画 →</a>
    `;
}

// 数据加载完自动来一条
document.addEventListener('comicIndexReady', () => {
    showRandomJoke();

    // 在这里绑定按钮（此时函数已存在）
    document.getElementById('btn-random')
        ?.addEventListener('click', showRandomJoke);
});

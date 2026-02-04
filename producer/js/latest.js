let latestPage = 0;
const PAGE_SIZE = 9;
let loading = false;
let comicIndex = [];
let currentCategory = '全部';

async function loadComicIndex() {
    if (comicIndex.length) return comicIndex;

    const res = await fetch('comic-index.json');
    comicIndex = await res.json();

    // 按时间倒序（最新在前）
    comicIndex.sort((a, b) => new Date(b.date) - new Date(a.date));

    return comicIndex;
}

function renderBatch() {
    if (loading) return;
    loading = true;

    const list = document.getElementById('latest-list');

    const start = latestPage * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    
    let filtered = comicIndex;

    if (currentCategory !== '全部') {
        filtered = comicIndex.filter(c => c.category === currentCategory);
    }

    const batch = filtered.slice(start, end);


    batch.forEach((comic, idx) => {
        const globalIndex = latestPage * PAGE_SIZE + idx + 1;

        // ⭐ 每 15 条插入一个广告
        if (globalIndex % 15 === 0) {
            const ad = document.createElement('div');
            ad.className = 'ad-card';
            ad.innerHTML = `
                <div class="ad-card-title">😂 看不过瘾？</div>
                <div class="ad-card-desc">
                    每天自动生成 50 条笑话漫画，关注不迷路
                </div>
                <a class="ad-card-btn" href="https://download.libertycats.app/" target="_blank">
                    去看看 →
                </a>
            `;
            list.appendChild(ad);
        }

        const card = document.createElement('a');
        card.href = comic.html;
        card.className = 'latest-card';
        card.innerHTML = `
            <img src="${comic.cover}" loading="lazy" />
            <div class="latest-info">
                <div class="latest-title">${comic.title}</div>
                <div class="latest-meta">
                    ${comic.category} · ${comic.date}
                </div>
            </div>
        `;
        list.appendChild(card);
    });


    latestPage++;
    loading = false;
}

function initInfiniteScroll() {
    const sentinel = document.getElementById('scroll-sentinel');

    const observer = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
            renderBatch();
        }
    }, {
        rootMargin: '200px'
    });

    observer.observe(sentinel);
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadComicIndex();

    // 先渲染第一屏
    renderBatch();
    renderBatch();

    initInfiniteScroll();

});
document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        currentCategory = btn.dataset.cat;
        latestPage = 0;
        document.getElementById('latest-list').innerHTML = '';
        renderBatch();
    });
});




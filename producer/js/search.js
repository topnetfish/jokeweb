// ===== 全局状态 =====
let ALL_COMICS = [];
let activeCategory = null;
window.COMIC_INDEX = [];

// ===== 初始化 =====
document.addEventListener('DOMContentLoaded', initSearch);

async function initSearch() {
    try {
        const res = await fetch('comic-index.json');
        const data = await res.json();
        ALL_COMICS = (data.comics || []).reverse(); // 最新在前

        buildTags();
        bindSearchInput();
        renderResults(ALL_COMICS);
        window.COMIC_INDEX = ALL_COMICS;

    } catch (e) {
        console.error('搜索初始化失败', e);
    }
}

// ===== 构建分类标签 =====
function buildTags() {
    const container = document.getElementById('tag-filters');
    if (!container) return;

    const categories = [...new Set(ALL_COMICS.map(c => c.category))];

    container.innerHTML = categories.map(cat =>
        `<div class="tag" data-cat="${cat}">${cat}</div>`
    ).join('');

    container.querySelectorAll('.tag').forEach(tag => {
        tag.addEventListener('click', () => {
            // 切换高亮
            document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
            tag.classList.add('active');

            activeCategory = tag.dataset.cat;
            filterNow();
        });
    });
}

// ===== 绑定搜索输入 =====
function bindSearchInput() {
    const input = document.getElementById('search-input');
    if (!input) return;

    input.addEventListener('input', filterNow);
}

// ===== 核心筛选逻辑 =====
function filterNow() {
    const keyword = (document.getElementById('search-input')?.value || '').toLowerCase();

    let result = ALL_COMICS.filter(c => {
        const text = (
            c.title +
            c.topic +
            c.sub_topic +
            c.funny_example
        ).toLowerCase();

        const matchKeyword = text.includes(keyword);
        const matchCategory = activeCategory ? c.category === activeCategory : true;

        return matchKeyword && matchCategory;
    });

    renderResults(result);
}

// ===== 渲染结果列表 =====
function renderResults(list) {
    const container = document.getElementById('latest-list');
    if (!container) return;

    if (!list.length) {
        container.innerHTML = `<div style="text-align:center;padding:40px;">没找到相关笑点 😅</div>`;
        return;
    }

    container.innerHTML = list.map(c => `
        <a href="${c.html}" class="comic-card">
            <img src="${c.img}" loading="lazy">
            <div class="comic-info">
                <div class="comic-title">${c.title}</div>
                <div class="comic-meta">
                    ${c.category} · ${c.sub_topic}
                </div>
                <div class="comic-desc">
                    ${c.funny_example}
                </div>
            </div>
        </a>
    `).join('');
}

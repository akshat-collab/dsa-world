// ===== AlgoForge - Main App =====

// Global state
const AppState = {
    currentPage: 'home',
    sidebarOpen: false,
    animationSpeed: 500,
    isAnimating: false,
    animationId: null,
};

// Utility: sleep for animation delays
function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

function getSpeed() {
    return 1100 - AppState.animationSpeed;
}

function stopAnimation() {
    AppState.isAnimating = false;
    if (AppState.animationId) {
        clearTimeout(AppState.animationId);
        AppState.animationId = null;
    }
}

// ===== Theme =====
function initTheme() {
    const saved = localStorage.getItem('dsa-theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    document.getElementById('themeToggle').addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
        localStorage.setItem('dsa-theme', isDark ? 'light' : 'dark');
    });
}

// ===== Sidebar =====
const sidebarData = [
    {
        name: 'Array', icon: 'array',
        subsections: [
            { label: 'Searching', items: ['Linear Search', 'Binary Search'] },
            { label: 'Sorting', items: ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort'] },
        ]
    },
    {
        name: 'Stack', icon: 'stack',
        subsections: [
            { label: 'Operations', items: ['Push & Pop', 'Peek', 'isEmpty', 'isFull'] },
            { label: 'Applications', items: ['Postfix Evaluation', 'Prefix Evaluation'] },
        ]
    },
    {
        name: 'Queue', icon: 'queue',
        subsections: [
            { label: 'Operations', items: ['Enqueue & Dequeue', 'Peek Front', 'isEmpty', 'isFull'] },
            { label: 'Types', items: ['Single Ended Queue', 'Double Ended Queue', 'Circular Queue', 'Priority Queue'] },
        ]
    },
    {
        name: 'Linked List', icon: 'linkedlist',
        subsections: [
            { label: 'Types', items: ['Singly Linked List', 'Doubly Linked List', 'Circular Linked List'] },
            { label: 'Operations', items: ['Traversal', 'Insertion', 'Deletion', 'Searching', 'Reverse'] },
        ]
    },
    {
        name: 'Tree', icon: 'tree',
        subsections: [
            { label: 'Binary Search Tree', items: ['BST Insertion', 'BST Deletion', 'BST Searching'] },
            { label: 'Traversal', items: ['Pre-order', 'In-order', 'Post-order', 'Level-order'] },
            { label: 'Advanced', items: ['AVL Tree', 'Heap Sort', 'Huffman Coding'] },
        ]
    },
    {
        name: 'Graph', icon: 'graph',
        subsections: [
            { label: 'Representation', items: ['Adjacency Matrix', 'Adjacency List'] },
            { label: 'Traversal', items: ['BFS', 'DFS'] },
            { label: 'Algorithms', items: ["Dijkstra's Algorithm", "Prim's Algorithm", "Kruskal's Algorithm", 'Topological Sort'] },
        ]
    }
];

const iconSVGs = {
    array: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none"><rect x="2" y="8" width="6" height="12" rx="1" fill="currentColor" opacity="0.3"/><rect x="11" y="4" width="6" height="16" rx="1" fill="currentColor" opacity="0.6"/><rect x="20" y="6" width="6" height="14" rx="1" fill="currentColor"/></svg>',
    stack: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none"><rect x="4" y="18" width="20" height="5" rx="2" fill="currentColor" opacity="0.3"/><rect x="4" y="11" width="20" height="5" rx="2" fill="currentColor" opacity="0.6"/><rect x="4" y="4" width="20" height="5" rx="2" fill="currentColor"/></svg>',
    queue: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none"><rect x="2" y="10" width="7" height="8" rx="1" fill="currentColor" opacity="0.3"/><rect x="11" y="10" width="7" height="8" rx="1" fill="currentColor" opacity="0.6"/><rect x="20" y="10" width="7" height="8" rx="1" fill="currentColor"/><path d="M9 14h2M18 14h2" stroke="currentColor" stroke-width="1.5"/></svg>',
    linkedlist: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none"><circle cx="6" cy="14" r="4" fill="currentColor" opacity="0.4"/><circle cx="22" cy="14" r="4" fill="currentColor"/><line x1="10" y1="14" x2="18" y2="14" stroke="currentColor" stroke-width="2"/><polygon points="17,11 20,14 17,17" fill="currentColor"/></svg>',
    tree: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none"><circle cx="14" cy="6" r="4" fill="currentColor"/><circle cx="6" cy="20" r="3" fill="currentColor" opacity="0.5"/><circle cx="22" cy="20" r="3" fill="currentColor" opacity="0.5"/><line x1="12" y1="10" x2="7" y2="17" stroke="currentColor" stroke-width="1.5"/><line x1="16" y1="10" x2="21" y2="17" stroke="currentColor" stroke-width="1.5"/></svg>',
    graph: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none"><circle cx="6" cy="8" r="3" fill="currentColor"/><circle cx="22" cy="8" r="3" fill="currentColor" opacity="0.7"/><circle cx="14" cy="22" r="3" fill="currentColor" opacity="0.5"/><circle cx="24" cy="22" r="3" fill="currentColor" opacity="0.4"/><line x1="9" y1="8" x2="19" y2="8" stroke="currentColor" stroke-width="1.5"/><line x1="7" y1="11" x2="13" y2="19" stroke="currentColor" stroke-width="1.5"/><line x1="21" y1="11" x2="15" y2="19" stroke="currentColor" stroke-width="1.5"/><line x1="22" y1="11" x2="24" y2="19" stroke="currentColor" stroke-width="1.5"/></svg>',
};

function buildSidebar() {
    const nav = document.getElementById('sidebarNav');
    nav.innerHTML = sidebarData.map(section => `
        <div class="nav-section" data-section="${section.name}">
            <div class="nav-section-header" onclick="toggleSection(this)">
                <span class="icon">${iconSVGs[section.icon]}</span>
                <span class="label">${section.name}</span>
                <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </div>
            <div class="nav-section-items">
                ${section.subsections.map(sub => `
                    <div class="nav-subsection-header">${sub.label}</div>
                    ${sub.items.map(item => `
                        <div class="nav-item" data-page="${toSlug(section.name + '-' + item)}" onclick="navigateTo('${toSlug(section.name + '-' + item)}')">${item}</div>
                    `).join('')}
                `).join('')}
            </div>
        </div>
    `).join('');
}

function toggleSection(header) {
    header.parentElement.classList.toggle('open');
}

function toSlug(str) {
    return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function initSidebar() {
    buildSidebar();
    const menuToggle = document.getElementById('menuToggle');
    const sidebarClose = document.getElementById('sidebarClose');
    const overlay = document.getElementById('sidebarOverlay');
    const sidebar = document.getElementById('sidebar');

    menuToggle.addEventListener('click', () => {
        sidebar.classList.add('open');
        overlay.classList.add('show');
    });
    sidebarClose.addEventListener('click', closeSidebar);
    overlay.addEventListener('click', closeSidebar);
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('show');
}

// ===== Router =====
function navigateTo(page) {
    stopAnimation();
    AppState.currentPage = page;
    window.location.hash = page;
    renderPage(page);
    closeSidebar();
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.toggle('active', el.dataset.page === page);
    });
    // Auto-open section
    document.querySelectorAll('.nav-section').forEach(sec => {
        const items = sec.querySelectorAll('.nav-item');
        const hasActive = Array.from(items).some(i => i.dataset.page === page);
        if (hasActive) sec.classList.add('open');
    });
    window.scrollTo(0, 0);
}

function renderPage(page) {
    const main = document.getElementById('mainContent');
    if (page === 'home') {
        main.innerHTML = renderHome();
        return;
    }
    // Find the visualizer renderer
    const renderer = visualizerRegistry[page];
    if (renderer) {
        main.innerHTML = renderer();
        // Call init if exists
        const initFn = visualizerInitRegistry[page];
        if (initFn) setTimeout(initFn, 50);
    } else {
        main.innerHTML = `<div class="visualizer-page"><h2>Coming Soon</h2><p class="subtitle">This visualizer is under development.</p><button class="btn btn-primary" onclick="navigateTo('home')">Back to Home</button></div>`;
    }
}

// Registry for visualizer pages
const visualizerRegistry = {};
const visualizerInitRegistry = {};

function registerVisualizer(slug, renderFn, initFn) {
    visualizerRegistry[slug] = renderFn;
    if (initFn) visualizerInitRegistry[slug] = initFn;
}

// ===== Home Page =====
function renderHome() {
    const categories = sidebarData.map(cat => {
        const allItems = cat.subsections.flatMap(s => s.items);
        return `
        <div class="category-card" onclick="openCategory('${cat.name}')">
            <div class="card-icon">${iconSVGs[cat.icon]}</div>
            <h3>${cat.name}</h3>
            <p>${getCategoryDesc(cat.name)}</p>
            <div class="card-items">
                ${allItems.slice(0, 5).map(i => `<span class="tag">${i}</span>`).join('')}
                ${allItems.length > 5 ? `<span class="tag">+${allItems.length - 5} more</span>` : ''}
            </div>
        </div>`;
    }).join('');

    return `
    <div class="hero">
        <h1>Master DSA Through<br><span class="gradient-text">Interactive Visualization</span></h1>
        <p>Interactive visual representations of data structures and algorithms. Learn step-by-step with animated visualizations.</p>
        <button class="hero-btn" onclick="openCategory('Array')">
            Start Visualizing
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
    </div>
    <div class="categories-grid">${categories}</div>`;
}

function getCategoryDesc(name) {
    const descs = {
        'Array': 'Explore searching and sorting algorithms with step-by-step animations.',
        'Stack': 'Visualize LIFO operations including push, pop, and expression evaluation.',
        'Queue': 'Understand FIFO operations, circular queues, and priority queues.',
        'Linked List': 'See how singly, doubly, and circular linked lists work.',
        'Tree': 'Explore BST operations, tree traversals, and balanced trees.',
        'Graph': 'Visualize graph traversals and shortest path algorithms.',
    };
    return descs[name] || '';
}

function openCategory(name) {
    const section = sidebarData.find(s => s.name === name);
    if (section) {
        const firstItem = section.subsections[0].items[0];
        navigateTo(toSlug(name + '-' + firstItem));
    }
}

// ===== Shared Visualizer Helpers =====
function createVisualizerPage(title, subtitle, controlsHTML, vizHTML) {
    return `
    <div class="visualizer-page">
        <h2>${title}</h2>
        <p class="subtitle">${subtitle}</p>
        <div class="viz-container">
            <div class="viz-area">
                <h3>Visualization</h3>
                ${vizHTML}
            </div>
            <div class="controls-panel">
                <h3>Controls</h3>
                ${controlsHTML}
                <div class="control-group" style="margin-top:16px">
                    <label>Animation Speed</label>
                    <div class="speed-control">
                        <span class="speed-label">Slow</span>
                        <input type="range" min="100" max="1000" value="${AppState.animationSpeed}" oninput="AppState.animationSpeed=+this.value;document.getElementById('speedVal').textContent=this.value+'ms'">
                        <span class="speed-label">Fast</span>
                    </div>
                    <div style="text-align:center;margin-top:4px"><small id="speedVal" style="color:var(--text-muted)">${AppState.animationSpeed}ms</small></div>
                </div>
            </div>
        </div>
    </div>`;
}

function generateRandomArray(size = 15, max = 100) {
    return Array.from({ length: size }, () => Math.floor(Math.random() * max) + 5);
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
    initTheme(); // Apply saved theme to both auth and app screens
    if (isLoggedIn()) {
        document.getElementById('authScreen').style.display = 'none';
        document.getElementById('appContainer').style.display = 'block';
        initSidebar();
        const hash = window.location.hash.slice(1);
        navigateTo(hash || 'home');
    } else {
        document.getElementById('authScreen').style.display = 'flex';
        document.getElementById('appContainer').style.display = 'none';
        showLogin();
    }
});

window.addEventListener('hashchange', () => {
    if (!isLoggedIn()) return;
    const hash = window.location.hash.slice(1);
    if (hash !== AppState.currentPage) navigateTo(hash || 'home');
});

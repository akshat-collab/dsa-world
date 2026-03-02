// ===== Tree Visualizers =====
(function() {

// BST Node class
class TreeNode {
    constructor(val) { this.val = val; this.left = null; this.right = null; this.x = 0; this.y = 0; }
}

let bstRoot = null;
let traversalResult = [];

function bstInsert(root, val) {
    if (!root) return new TreeNode(val);
    if (val < root.val) root.left = bstInsert(root.left, val);
    else if (val > root.val) root.right = bstInsert(root.right, val);
    return root;
}

function bstDelete(root, val) {
    if (!root) return null;
    if (val < root.val) root.left = bstDelete(root.left, val);
    else if (val > root.val) root.right = bstDelete(root.right, val);
    else {
        if (!root.left) return root.right;
        if (!root.right) return root.left;
        let succ = root.right;
        while (succ.left) succ = succ.left;
        root.val = succ.val;
        root.right = bstDelete(root.right, succ.val);
    }
    return root;
}

function buildSampleBST() {
    let root = null;
    [50, 30, 70, 20, 40, 60, 80].forEach(v => root = bstInsert(root, v));
    return root;
}

function computePositions(node, depth = 0, left = 0, right = 800) {
    if (!node) return;
    node.x = (left + right) / 2;
    node.y = depth * 70 + 40;
    computePositions(node.left, depth + 1, left, node.x);
    computePositions(node.right, depth + 1, node.x, right);
}

function getTreeHeight(node) {
    if (!node) return 0;
    return 1 + Math.max(getTreeHeight(node.left), getTreeHeight(node.right));
}

function renderTreeSVG(svgId, root, highlightVals = [], visitingVal = null, visitedVals = []) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    if (!root) { svg.innerHTML = '<text x="50%" y="50%" text-anchor="middle" fill="var(--text-muted)" font-size="14">Tree is empty. Insert values to build a tree.</text>'; return; }

    const h = getTreeHeight(root);
    const width = Math.max(400, Math.pow(2, h) * 50);
    svg.setAttribute('viewBox', `0 0 ${width} ${h * 70 + 60}`);
    computePositions(root, 0, 0, width);

    let html = '';
    // Draw edges first
    function drawEdges(node) {
        if (!node) return;
        if (node.left) {
            const hl = highlightVals.includes(node.left.val) || visitedVals.includes(node.left.val);
            html += `<line class="edge${hl ? ' highlight' : ''}" x1="${node.x}" y1="${node.y}" x2="${node.left.x}" y2="${node.left.y}"/>`;
            drawEdges(node.left);
        }
        if (node.right) {
            const hl = highlightVals.includes(node.right.val) || visitedVals.includes(node.right.val);
            html += `<line class="edge${hl ? ' highlight' : ''}" x1="${node.x}" y1="${node.y}" x2="${node.right.x}" y2="${node.right.y}"/>`;
            drawEdges(node.right);
        }
    }
    drawEdges(root);

    // Draw nodes
    function drawNodes(node) {
        if (!node) return;
        let cls = 'node';
        if (highlightVals.includes(node.val)) cls += ' highlight';
        if (node.val === visitingVal) cls += ' visiting';
        if (visitedVals.includes(node.val)) cls += ' visited';
        html += `<g class="${cls}"><circle cx="${node.x}" cy="${node.y}" r="22"/><text x="${node.x}" y="${node.y}">${node.val}</text></g>`;
        drawNodes(node.left);
        drawNodes(node.right);
    }
    drawNodes(root);
    svg.innerHTML = html;
}

function setInfo(msg, type = '') {
    const el = document.getElementById('vizInfo');
    if (el) { el.className = 'info-box' + (type ? ' ' + type : ''); el.textContent = msg; }
}

function addTraversalItem(val) {
    const el = document.getElementById('travOutput');
    if (el) el.innerHTML += `<span class="traversal-item">${val}</span>`;
}

// ===== BST INSERTION =====
registerVisualizer('tree-bst-insertion', () => {
    return createVisualizerPage('BST Insertion', 'Insert values into a Binary Search Tree. Left < Root < Right.',
        `<div class="control-group"><label>Value</label><input type="number" id="treeVal" placeholder="Enter value"></div>
        <button class="btn btn-success btn-block" onclick="bstInsertAnim()" style="margin-bottom:8px">Insert</button>
        <button class="btn btn-outline btn-block" onclick="bstInsertReset()" style="margin-bottom:8px">Reset</button>
        <button class="btn btn-outline btn-block btn-sm" onclick="bstSample()">Load Sample</button>`,
        `<svg class="tree-svg" id="treeSvg"></svg>
        <div id="vizInfo" class="info-box">Enter a value and click Insert.</div>`
    );
}, () => {
    bstRoot = buildSampleBST(); renderTreeSVG('treeSvg', bstRoot);
    window.bstSample = () => { bstRoot = buildSampleBST(); renderTreeSVG('treeSvg', bstRoot); setInfo('Loaded sample BST.'); };
    window.bstInsertReset = () => { stopAnimation(); bstRoot = null; renderTreeSVG('treeSvg', bstRoot); setInfo('Tree cleared.'); };
    window.bstInsertAnim = async () => {
        const v = parseInt(document.getElementById('treeVal').value);
        if (isNaN(v)) { setInfo('Enter a valid number.', 'warning'); return; }
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        // Animate path
        let node = bstRoot;
        const path = [];
        while (node && AppState.isAnimating) {
            path.push(node.val);
            renderTreeSVG('treeSvg', bstRoot, [], node.val);
            setInfo(`Comparing ${v} with ${node.val}`);
            await sleep(getSpeed());
            if (v < node.val) { setInfo(`${v} < ${node.val}, go left`); node = node.left; }
            else if (v > node.val) { setInfo(`${v} > ${node.val}, go right`); node = node.right; }
            else { setInfo(`${v} already exists in BST.`, 'warning'); AppState.isAnimating = false; return; }
        }
        bstRoot = bstInsert(bstRoot, v);
        renderTreeSVG('treeSvg', bstRoot, [v]);
        setInfo(`Inserted ${v} into BST!`, 'success');
        document.getElementById('treeVal').value = '';
        AppState.isAnimating = false;
    };
});

// ===== BST DELETION =====
registerVisualizer('tree-bst-deletion', () => {
    return createVisualizerPage('BST Deletion', 'Delete a node handling 3 cases: leaf, one child, two children.',
        `<div class="control-group"><label>Value to Delete</label><input type="number" id="treeVal" placeholder="Value"></div>
        <button class="btn btn-error btn-block" onclick="bstDeleteAnim()" style="margin-bottom:8px">Delete</button>
        <button class="btn btn-outline btn-block" onclick="bstDelReset()">Reset / Load Sample</button>`,
        `<svg class="tree-svg" id="treeSvg"></svg>
        <div id="vizInfo" class="info-box">Enter value to delete.</div>`
    );
}, () => {
    bstRoot = buildSampleBST(); renderTreeSVG('treeSvg', bstRoot);
    window.bstDelReset = () => { stopAnimation(); bstRoot = buildSampleBST(); renderTreeSVG('treeSvg', bstRoot); setInfo('Loaded sample BST.'); };
    window.bstDeleteAnim = async () => {
        const v = parseInt(document.getElementById('treeVal').value);
        if (isNaN(v)) { setInfo('Enter a value.', 'warning'); return; }
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        // Search for node
        let node = bstRoot; const path = [];
        while (node && AppState.isAnimating) {
            path.push(node.val);
            renderTreeSVG('treeSvg', bstRoot, [], node.val);
            setInfo(`Searching: comparing with ${node.val}`);
            await sleep(getSpeed());
            if (v === node.val) break;
            if (v < node.val) node = node.left; else node = node.right;
        }
        if (!node) { setInfo(`${v} not found in BST.`, 'error'); AppState.isAnimating = false; return; }
        renderTreeSVG('treeSvg', bstRoot, [v]);
        setInfo(`Found ${v}. Deleting...`);
        await sleep(getSpeed());
        bstRoot = bstDelete(bstRoot, v);
        renderTreeSVG('treeSvg', bstRoot);
        setInfo(`Deleted ${v} from BST!`, 'success');
        document.getElementById('treeVal').value = '';
        AppState.isAnimating = false;
    };
});

// ===== BST SEARCHING =====
registerVisualizer('tree-bst-searching', () => {
    return createVisualizerPage('BST Searching', 'Search for a value by comparing at each node.',
        `<div class="control-group"><label>Search Value</label><input type="number" id="treeVal" value="40" placeholder="Value"></div>
        <button class="btn btn-primary btn-block" onclick="bstSearchAnim()" style="margin-bottom:8px">Search</button>
        <button class="btn btn-outline btn-block" onclick="bstSearchReset()">Reset</button>`,
        `<svg class="tree-svg" id="treeSvg"></svg>
        <div id="vizInfo" class="info-box">Enter a value and click Search.</div>`
    );
}, () => {
    bstRoot = buildSampleBST(); renderTreeSVG('treeSvg', bstRoot);
    window.bstSearchReset = () => { stopAnimation(); bstRoot = buildSampleBST(); renderTreeSVG('treeSvg', bstRoot); setInfo('Reset.'); };
    window.bstSearchAnim = async () => {
        const v = parseInt(document.getElementById('treeVal').value);
        if (isNaN(v)) { setInfo('Enter a value.', 'warning'); return; }
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        let node = bstRoot;
        const visited = [];
        while (node && AppState.isAnimating) {
            visited.push(node.val);
            renderTreeSVG('treeSvg', bstRoot, [], node.val, visited.slice(0, -1));
            setInfo(`Comparing ${v} with ${node.val}`);
            await sleep(getSpeed());
            if (v === node.val) {
                renderTreeSVG('treeSvg', bstRoot, [v], null, visited);
                setInfo(`Found ${v}!`, 'success');
                AppState.isAnimating = false; return;
            }
            if (v < node.val) { setInfo(`${v} < ${node.val}, go left`); node = node.left; }
            else { setInfo(`${v} > ${node.val}, go right`); node = node.right; }
            await sleep(getSpeed() / 2);
        }
        renderTreeSVG('treeSvg', bstRoot, [], null, visited);
        setInfo(`${v} not found in BST.`, 'error');
        AppState.isAnimating = false;
    };
});

// ===== TRAVERSALS =====
function createTraversalVisualizer(slug, title, desc, traverseFn) {
    registerVisualizer(slug, () => {
        return createVisualizerPage(title, desc,
            `<button class="btn btn-primary btn-block" onclick="treeTraverse()" style="margin-bottom:8px">Start Traversal</button>
            <button class="btn btn-outline btn-block" onclick="treeTraverseReset()">Reset</button>`,
            `<svg class="tree-svg" id="treeSvg"></svg>
            <div class="traversal-output" id="travOutput" style="margin-top:12px"></div>
            <div id="vizInfo" class="info-box">Click Start to begin traversal.</div>`
        );
    }, () => {
        bstRoot = buildSampleBST(); renderTreeSVG('treeSvg', bstRoot);
        traversalResult = [];
        window.treeTraverseReset = () => { stopAnimation(); bstRoot = buildSampleBST(); renderTreeSVG('treeSvg', bstRoot); setInfo('Reset.'); document.getElementById('travOutput').innerHTML = ''; traversalResult = []; };
        window.treeTraverse = async () => {
            if (AppState.isAnimating) return;
            AppState.isAnimating = true;
            traversalResult = [];
            document.getElementById('travOutput').innerHTML = '';
            await traverseFn(bstRoot);
            renderTreeSVG('treeSvg', bstRoot, [], null, traversalResult);
            setInfo(`Traversal complete: ${traversalResult.join(' → ')}`, 'success');
            AppState.isAnimating = false;
        };
    });
}

// Pre-order
createTraversalVisualizer('tree-pre-order', 'Pre-order Traversal', 'Visit order: Root → Left → Right', async function preorder(node) {
    if (!node || !AppState.isAnimating) return;
    renderTreeSVG('treeSvg', bstRoot, [], node.val, [...traversalResult]);
    setInfo(`Visiting ${node.val} (Root)`);
    await sleep(getSpeed());
    traversalResult.push(node.val);
    addTraversalItem(node.val);
    renderTreeSVG('treeSvg', bstRoot, [], null, [...traversalResult]);
    await sleep(getSpeed() / 2);
    await preorder(node.left);
    await preorder(node.right);
});

// In-order
createTraversalVisualizer('tree-in-order', 'In-order Traversal', 'Visit order: Left → Root → Right (gives sorted order)', async function inorder(node) {
    if (!node || !AppState.isAnimating) return;
    await inorder(node.left);
    renderTreeSVG('treeSvg', bstRoot, [], node.val, [...traversalResult]);
    setInfo(`Visiting ${node.val} (Root)`);
    await sleep(getSpeed());
    traversalResult.push(node.val);
    addTraversalItem(node.val);
    renderTreeSVG('treeSvg', bstRoot, [], null, [...traversalResult]);
    await sleep(getSpeed() / 2);
    await inorder(node.right);
});

// Post-order
createTraversalVisualizer('tree-post-order', 'Post-order Traversal', 'Visit order: Left → Right → Root', async function postorder(node) {
    if (!node || !AppState.isAnimating) return;
    await postorder(node.left);
    await postorder(node.right);
    renderTreeSVG('treeSvg', bstRoot, [], node.val, [...traversalResult]);
    setInfo(`Visiting ${node.val} (Root)`);
    await sleep(getSpeed());
    traversalResult.push(node.val);
    addTraversalItem(node.val);
    renderTreeSVG('treeSvg', bstRoot, [], null, [...traversalResult]);
    await sleep(getSpeed() / 2);
});

// Level-order
createTraversalVisualizer('tree-level-order', 'Level-order Traversal', 'Visit level by level using a queue (BFS).', async function levelorder(root) {
    if (!root || !AppState.isAnimating) return;
    const queue = [root];
    while (queue.length > 0 && AppState.isAnimating) {
        const node = queue.shift();
        renderTreeSVG('treeSvg', bstRoot, [], node.val, [...traversalResult]);
        setInfo(`Visiting ${node.val} (Level-order)`);
        await sleep(getSpeed());
        traversalResult.push(node.val);
        addTraversalItem(node.val);
        renderTreeSVG('treeSvg', bstRoot, [], null, [...traversalResult]);
        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
        await sleep(getSpeed() / 2);
    }
});

// ===== AVL TREE =====
function getHeight(node) { return node ? node.height : 0; }
function getBalance(node) { return node ? getHeight(node.left) - getHeight(node.right) : 0; }

function avlNode(val) { const n = new TreeNode(val); n.height = 1; return n; }
function rotateRight(y) {
    const x = y.left, T2 = x.right;
    x.right = y; y.left = T2;
    y.height = 1 + Math.max(getHeight(y.left), getHeight(y.right));
    x.height = 1 + Math.max(getHeight(x.left), getHeight(x.right));
    return x;
}
function rotateLeft(x) {
    const y = x.right, T2 = y.left;
    y.left = x; x.right = T2;
    x.height = 1 + Math.max(getHeight(x.left), getHeight(x.right));
    y.height = 1 + Math.max(getHeight(y.left), getHeight(y.right));
    return y;
}
function avlInsert(node, val) {
    if (!node) return avlNode(val);
    if (val < node.val) node.left = avlInsert(node.left, val);
    else if (val > node.val) node.right = avlInsert(node.right, val);
    else return node;
    node.height = 1 + Math.max(getHeight(node.left), getHeight(node.right));
    const balance = getBalance(node);
    if (balance > 1 && val < node.left.val) return rotateRight(node);
    if (balance < -1 && val > node.right.val) return rotateLeft(node);
    if (balance > 1 && val > node.left.val) { node.left = rotateLeft(node.left); return rotateRight(node); }
    if (balance < -1 && val < node.right.val) { node.right = rotateRight(node.right); return rotateLeft(node); }
    return node;
}

let avlRoot = null;
registerVisualizer('tree-avl-tree', () => {
    return createVisualizerPage('AVL Tree', 'Self-balancing BST. Automatically rotates to maintain balance.',
        `<div class="control-group"><label>Value</label><input type="number" id="treeVal" placeholder="Value"></div>
        <button class="btn btn-success btn-block" onclick="avlInsertAnim()" style="margin-bottom:8px">Insert</button>
        <button class="btn btn-outline btn-block" onclick="avlReset()">Reset</button>`,
        `<svg class="tree-svg" id="treeSvg"></svg>
        <div id="vizInfo" class="info-box">Insert values to see AVL auto-balancing.</div>`
    );
}, () => {
    avlRoot = null;
    [30, 20, 10].forEach(v => avlRoot = avlInsert(avlRoot, v));
    renderTreeSVG('treeSvg', avlRoot);
    setInfo('AVL Tree with auto-balancing. Try inserting values.');
    window.avlReset = () => { avlRoot = null; renderTreeSVG('treeSvg', avlRoot); setInfo('Cleared.'); };
    window.avlInsertAnim = async () => {
        const v = parseInt(document.getElementById('treeVal').value);
        if (isNaN(v)) { setInfo('Enter a value.', 'warning'); return; }
        setInfo(`Inserting ${v} with AVL balancing...`);
        await sleep(400);
        avlRoot = avlInsert(avlRoot, v);
        renderTreeSVG('treeSvg', avlRoot, [v]);
        setInfo(`Inserted ${v}. Tree is balanced (AVL property maintained).`, 'success');
        document.getElementById('treeVal').value = '';
    };
});

// ===== HEAP SORT =====
registerVisualizer('tree-heap-sort', () => {
    return createVisualizerPage('Heap Sort', 'Build a max-heap, then extract max repeatedly to sort.',
        `<div class="control-group"><label>Array</label><input type="text" id="arrInput" placeholder="e.g. 12,11,13,5,6,7"></div>
        <button class="btn btn-primary btn-block" onclick="heapSortStart()" style="margin-bottom:8px">Sort</button>
        <button class="btn btn-outline btn-block" onclick="heapSortReset()">Reset</button>`,
        `<div class="array-container" id="arrayContainer" style="height:200px"></div>
        <div id="vizInfo" class="info-box">Enter array and click Sort.</div>
        <div class="stats-row">
            <div class="stat-item"><div class="stat-value" id="statComparisons">0</div><div class="stat-label">Comparisons</div></div>
            <div class="stat-item"><div class="stat-value" id="statSwaps">0</div><div class="stat-label">Swaps</div></div>
        </div>`
    );
}, () => {
    let arr = [12, 11, 13, 5, 6, 7];
    let comps = 0, swps = 0;
    function renderArr(a, highlights = {}) {
        const max = Math.max(...a, 1);
        document.getElementById('arrayContainer').innerHTML = a.map((v, i) => {
            let cls = 'array-bar';
            if (highlights.sorted && highlights.sorted.includes(i)) cls += ' sorted';
            if (highlights.comparing && highlights.comparing.includes(i)) cls += ' comparing';
            if (highlights.swapping && highlights.swapping.includes(i)) cls += ' swapping';
            return `<div class="${cls}" style="height:${(v/max)*100}%"><span class="bar-value">${v}</span></div>`;
        }).join('');
    }
    renderArr(arr);
    window.heapSortReset = () => { stopAnimation(); arr = [12, 11, 13, 5, 6, 7]; comps = swps = 0; renderArr(arr); setInfo('Reset.'); document.getElementById('statComparisons').textContent = 0; document.getElementById('statSwaps').textContent = 0; };
    window.heapSortStart = async () => {
        if (AppState.isAnimating) return;
        const input = document.getElementById('arrInput').value;
        if (input.trim()) arr = input.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
        else arr = [12, 11, 13, 5, 6, 7];
        AppState.isAnimating = true; comps = swps = 0;
        const n = arr.length;
        async function heapify(size, i) {
            let largest = i, l = 2 * i + 1, r = 2 * i + 2;
            comps++;
            if (l < size && arr[l] > arr[largest]) largest = l;
            if (r < size && arr[r] > arr[largest]) largest = r;
            if (largest !== i) {
                [arr[i], arr[largest]] = [arr[largest], arr[i]];
                swps++;
                document.getElementById('statComparisons').textContent = comps;
                document.getElementById('statSwaps').textContent = swps;
                renderArr(arr, { swapping: [i, largest] });
                setInfo(`Heapify: swapped ${arr[largest]} and ${arr[i]}`);
                await sleep(getSpeed());
                if (AppState.isAnimating) await heapify(size, largest);
            }
        }
        setInfo('Building max-heap...');
        for (let i = Math.floor(n / 2) - 1; i >= 0 && AppState.isAnimating; i--) await heapify(n, i);
        const sorted = [];
        for (let i = n - 1; i > 0 && AppState.isAnimating; i--) {
            [arr[0], arr[i]] = [arr[i], arr[0]];
            swps++;
            sorted.unshift(i);
            renderArr(arr, { sorted, swapping: [0] });
            setInfo(`Extracted max ${arr[i]}, heapifying remaining...`);
            await sleep(getSpeed());
            await heapify(i, 0);
        }
        sorted.unshift(0);
        renderArr(arr, { sorted: arr.map((_, i) => i) });
        setInfo('Heap Sort complete!', 'success');
        AppState.isAnimating = false;
    };
});

// ===== HUFFMAN CODING =====
registerVisualizer('tree-huffman-coding', () => {
    return createVisualizerPage('Huffman Coding', 'Build a Huffman tree and generate optimal prefix codes.',
        `<div class="control-group"><label>Input String</label><input type="text" id="huffInput" value="hello world" placeholder="Enter text"></div>
        <button class="btn btn-primary btn-block" onclick="huffBuild()">Build Huffman Tree</button>`,
        `<div id="huffResult" style="padding:16px"></div>
        <div id="vizInfo" class="info-box">Enter text and click Build.</div>`
    );
}, () => {
    window.huffBuild = () => {
        const text = document.getElementById('huffInput').value;
        if (!text) { setInfo('Enter text.', 'warning'); return; }
        // Build frequency table
        const freq = {};
        for (const ch of text) freq[ch] = (freq[ch] || 0) + 1;
        // Build Huffman tree using priority queue (array)
        let nodes = Object.entries(freq).map(([ch, f]) => ({ ch, freq: f, left: null, right: null }));
        nodes.sort((a, b) => a.freq - b.freq);
        while (nodes.length > 1) {
            const left = nodes.shift(), right = nodes.shift();
            const parent = { ch: null, freq: left.freq + right.freq, left, right };
            nodes.push(parent);
            nodes.sort((a, b) => a.freq - b.freq);
        }
        const root = nodes[0];
        // Generate codes
        const codes = {};
        function genCodes(node, code) {
            if (!node) return;
            if (node.ch !== null) { codes[node.ch] = code || '0'; return; }
            genCodes(node.left, code + '0');
            genCodes(node.right, code + '1');
        }
        genCodes(root, '');
        // Display
        const totalBits = Object.entries(codes).reduce((sum, [ch, code]) => sum + code.length * freq[ch], 0);
        let html = `<h3 style="margin-bottom:12px">Frequency Table & Codes</h3>`;
        html += `<table class="complexity-table"><tr><th>Char</th><th>Freq</th><th>Code</th><th>Bits</th></tr>`;
        for (const [ch, f] of Object.entries(freq).sort((a, b) => b[1] - a[1])) {
            html += `<tr><td>${ch === ' ' ? '(space)' : ch}</td><td>${f}</td><td style="font-family:monospace">${codes[ch]}</td><td>${codes[ch].length * f}</td></tr>`;
        }
        html += `</table>`;
        html += `<div class="stats-row" style="margin-top:16px">
            <div class="stat-item"><div class="stat-value">${totalBits}</div><div class="stat-label">Total Bits</div></div>
            <div class="stat-item"><div class="stat-value">${text.length * 8}</div><div class="stat-label">Original (8-bit)</div></div>
            <div class="stat-item"><div class="stat-value">${((1 - totalBits / (text.length * 8)) * 100).toFixed(1)}%</div><div class="stat-label">Compression</div></div>
        </div>`;
        html += `<div style="margin-top:12px;padding:12px;background:var(--bg-tertiary);border-radius:var(--radius-sm);font-family:monospace;font-size:0.85rem;word-break:break-all">
            <strong>Encoded:</strong> ${text.split('').map(ch => codes[ch]).join('')}
        </div>`;
        document.getElementById('huffResult').innerHTML = html;
        setInfo('Huffman tree built!', 'success');
    };
});

})();

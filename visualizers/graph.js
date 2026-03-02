// ===== Graph Visualizers =====
(function() {

// Graph data
let nodes = [];
let edges = [];
let selectedNode = null;
let nodeCounter = 0;
let directed = false;
let weighted = false;

function resetGraph() {
    nodes = []; edges = []; selectedNode = null; nodeCounter = 0;
}

function addPresetGraph(w = false, d = false) {
    resetGraph();
    weighted = w; directed = d;
    const presetNodes = [
        { id: 0, label: 'A', x: 120, y: 80 },
        { id: 1, label: 'B', x: 300, y: 60 },
        { id: 2, label: 'C', x: 480, y: 80 },
        { id: 3, label: 'D', x: 80, y: 220 },
        { id: 4, label: 'E', x: 300, y: 250 },
        { id: 5, label: 'F', x: 500, y: 230 },
    ];
    nodes = presetNodes; nodeCounter = 6;
    if (w) {
        edges = [
            { from: 0, to: 1, weight: 4 }, { from: 0, to: 3, weight: 2 },
            { from: 1, to: 2, weight: 5 }, { from: 1, to: 4, weight: 10 },
            { from: 2, to: 5, weight: 3 }, { from: 3, to: 4, weight: 8 },
            { from: 4, to: 5, weight: 7 },
        ];
    } else {
        edges = [
            { from: 0, to: 1 }, { from: 0, to: 3 },
            { from: 1, to: 2 }, { from: 1, to: 4 },
            { from: 2, to: 5 }, { from: 3, to: 4 },
            { from: 4, to: 5 },
        ];
    }
}

function drawGraph(canvasId, highlightNodes = {}, highlightEdges = []) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width; canvas.height = rect.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const defaultEdge = isDark ? '#555' : '#ccc';
    const defaultNode = '#2563eb';
    const textColor = 'white';

    // Draw edges
    edges.forEach((e, idx) => {
        const from = nodes.find(n => n.id === e.from);
        const to = nodes.find(n => n.id === e.to);
        if (!from || !to) return;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        const isHL = highlightEdges.some(he => (he.from === e.from && he.to === e.to) || (!directed && he.from === e.to && he.to === e.from));
        ctx.strokeStyle = isHL ? '#22c55e' : defaultEdge;
        ctx.lineWidth = isHL ? 3 : 2;
        ctx.stroke();

        // Arrow for directed
        if (directed) {
            const angle = Math.atan2(to.y - from.y, to.x - from.x);
            const d = 22;
            const ax = to.x - d * Math.cos(angle), ay = to.y - d * Math.sin(angle);
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(ax - 10 * Math.cos(angle - 0.4), ay - 10 * Math.sin(angle - 0.4));
            ctx.lineTo(ax - 10 * Math.cos(angle + 0.4), ay - 10 * Math.sin(angle + 0.4));
            ctx.closePath();
            ctx.fillStyle = isHL ? '#22c55e' : defaultEdge;
            ctx.fill();
        }

        // Weight label
        if (e.weight !== undefined) {
            const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
            ctx.fillStyle = isDark ? '#e5e7eb' : '#374151';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillRect(mx - 12, my - 10, 24, 20);
            ctx.fillStyle = isDark ? '#111' : 'white';
            ctx.fillText(e.weight, mx, my + 5);
        }
    });

    // Draw nodes
    nodes.forEach(n => {
        const color = highlightNodes[n.id] || defaultNode;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = isDark ? '#888' : '#1e40af';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = textColor;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.label, n.x, n.y);
    });

    // Selected node indicator
    if (selectedNode !== null) {
        const sn = nodes.find(n => n.id === selectedNode);
        if (sn) {
            ctx.beginPath(); ctx.arc(sn.x, sn.y, 26, 0, Math.PI * 2);
            ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.stroke();
        }
    }
}

function setInfo(msg, type = '') {
    const el = document.getElementById('vizInfo');
    if (el) { el.className = 'info-box' + (type ? ' ' + type : ''); el.textContent = msg; }
}

function getAdjList() {
    const adj = {};
    nodes.forEach(n => adj[n.id] = []);
    edges.forEach(e => {
        adj[e.from].push({ to: e.to, weight: e.weight || 1 });
        if (!directed) adj[e.to].push({ to: e.from, weight: e.weight || 1 });
    });
    return adj;
}

function setupCanvasClick(canvasId, w = false) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    canvas.addEventListener('click', (evt) => {
        const rect = canvas.getBoundingClientRect();
        const x = evt.clientX - rect.left, y = evt.clientY - rect.top;
        // Check if clicked on a node
        const clickedNode = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 24);
        if (clickedNode) {
            if (selectedNode === null) {
                selectedNode = clickedNode.id;
                setInfo(`Selected node ${clickedNode.label}. Click another node to add edge, or click canvas to deselect.`);
            } else if (selectedNode === clickedNode.id) {
                selectedNode = null;
                setInfo('Deselected.');
            } else {
                const weight = w ? parseInt(prompt('Edge weight:', '1')) || 1 : undefined;
                const exists = edges.some(e => (e.from === selectedNode && e.to === clickedNode.id) || (!directed && e.from === clickedNode.id && e.to === selectedNode));
                if (!exists) {
                    edges.push({ from: selectedNode, to: clickedNode.id, weight });
                    setInfo(`Added edge ${nodes.find(n=>n.id===selectedNode).label} → ${clickedNode.label}${weight !== undefined ? ' (weight: '+weight+')' : ''}.`, 'success');
                }
                selectedNode = null;
            }
        } else {
            // Add new node
            if (selectedNode !== null) { selectedNode = null; setInfo('Deselected.'); }
            else {
                const label = String.fromCharCode(65 + nodeCounter);
                nodes.push({ id: nodeCounter, label, x, y });
                nodeCounter++;
                setInfo(`Added node ${label}.`, 'success');
            }
        }
        drawGraph(canvasId);
    });
}

function graphControls(extra = '') {
    return `
    <div class="graph-controls">
        <button class="btn btn-outline btn-sm" onclick="graphPreset()">Load Sample</button>
        <button class="btn btn-error btn-sm" onclick="graphClear()">Clear</button>
    </div>
    <p style="font-size:0.75rem;color:var(--text-muted);margin-bottom:12px">Click canvas to add nodes. Click two nodes to add edge.</p>
    ${extra}`;
}

// ===== ADJACENCY MATRIX =====
registerVisualizer('graph-adjacency-matrix', () => {
    return createVisualizerPage('Adjacency Matrix', 'Represent a graph as a 2D matrix where M[i][j]=1 if edge exists.',
        graphControls(),
        `<canvas class="graph-canvas" id="graphCanvas"></canvas>
        <div id="matrixDisplay" style="overflow-x:auto;margin-top:16px"></div>
        <div id="vizInfo" class="info-box">Build a graph and see its adjacency matrix.</div>`
    );
}, () => {
    addPresetGraph(false, false);
    function updateMatrix() {
        let html = '<table class="matrix-table"><tr><th></th>';
        nodes.forEach(n => html += `<th>${n.label}</th>`);
        html += '</tr>';
        nodes.forEach(n => {
            html += `<tr><th>${n.label}</th>`;
            nodes.forEach(m => {
                const has = edges.some(e => (e.from === n.id && e.to === m.id) || (!directed && e.from === m.id && e.to === n.id));
                html += `<td class="${has ? 'highlight' : ''}">${has ? 1 : 0}</td>`;
            });
            html += '</tr>';
        });
        html += '</table>';
        document.getElementById('matrixDisplay').innerHTML = html;
    }
    drawGraph('graphCanvas'); updateMatrix();
    const origClick = setupCanvasClick;
    setupCanvasClick('graphCanvas');
    // Override to update matrix on changes
    const canvas = document.getElementById('graphCanvas');
    const origHandler = canvas.onclick;
    canvas.addEventListener('click', () => setTimeout(() => { drawGraph('graphCanvas'); updateMatrix(); }, 50));
    window.graphPreset = () => { addPresetGraph(false, false); drawGraph('graphCanvas'); updateMatrix(); setInfo('Loaded sample graph.'); };
    window.graphClear = () => { resetGraph(); drawGraph('graphCanvas'); updateMatrix(); setInfo('Cleared.'); };
});

// ===== ADJACENCY LIST =====
registerVisualizer('graph-adjacency-list', () => {
    return createVisualizerPage('Adjacency List', 'Represent a graph as a list of neighbors for each node.',
        graphControls(),
        `<canvas class="graph-canvas" id="graphCanvas"></canvas>
        <div id="adjListDisplay" style="margin-top:16px"></div>
        <div id="vizInfo" class="info-box">Build a graph and see its adjacency list.</div>`
    );
}, () => {
    addPresetGraph(false, false);
    function updateAdjList() {
        const adj = getAdjList();
        let html = '<ul class="adj-list">';
        nodes.forEach(n => {
            const neighbors = adj[n.id] || [];
            html += `<li><span class="node-label">${n.label}</span><span class="arrow-icon">→</span><div class="neighbors">${
                neighbors.length ? neighbors.map(nb => `<span class="neighbor-badge">${nodes.find(x=>x.id===nb.to)?.label || nb.to}</span>`).join('') : '<span style="color:var(--text-muted);font-size:0.8rem">No neighbors</span>'
            }</div></li>`;
        });
        html += '</ul>';
        document.getElementById('adjListDisplay').innerHTML = html;
    }
    drawGraph('graphCanvas'); updateAdjList();
    setupCanvasClick('graphCanvas');
    document.getElementById('graphCanvas').addEventListener('click', () => setTimeout(() => { drawGraph('graphCanvas'); updateAdjList(); }, 50));
    window.graphPreset = () => { addPresetGraph(false, false); drawGraph('graphCanvas'); updateAdjList(); setInfo('Loaded sample.'); };
    window.graphClear = () => { resetGraph(); drawGraph('graphCanvas'); updateAdjList(); setInfo('Cleared.'); };
});

// ===== BFS =====
registerVisualizer('graph-bfs', () => {
    return createVisualizerPage('BFS - Breadth First Search', 'Explore graph level by level using a queue.',
        graphControls(`
        <div class="control-group"><label>Start Node</label><select id="startNode"></select></div>
        <button class="btn btn-primary btn-block" onclick="runBFS()" style="margin-bottom:8px">Run BFS</button>
        <button class="btn btn-outline btn-block" onclick="bfsReset()">Reset</button>`),
        `<canvas class="graph-canvas" id="graphCanvas"></canvas>
        <div class="traversal-output" id="travOutput" style="margin-top:12px"></div>
        <div id="vizInfo" class="info-box">Select start node and run BFS.</div>`
    );
}, () => {
    addPresetGraph(false, false); drawGraph('graphCanvas');
    function updateSelect() {
        const sel = document.getElementById('startNode');
        sel.innerHTML = nodes.map(n => `<option value="${n.id}">${n.label}</option>`).join('');
    }
    updateSelect();
    setupCanvasClick('graphCanvas');
    document.getElementById('graphCanvas').addEventListener('click', () => setTimeout(() => { drawGraph('graphCanvas'); updateSelect(); }, 50));
    window.graphPreset = () => { addPresetGraph(false, false); drawGraph('graphCanvas'); updateSelect(); setInfo('Loaded sample.'); };
    window.graphClear = () => { resetGraph(); drawGraph('graphCanvas'); updateSelect(); setInfo('Cleared.'); };
    window.bfsReset = () => { stopAnimation(); drawGraph('graphCanvas'); document.getElementById('travOutput').innerHTML = ''; setInfo('Reset.'); };
    window.runBFS = async () => {
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        const start = parseInt(document.getElementById('startNode').value);
        const adj = getAdjList();
        const visited = new Set();
        const queue = [start];
        visited.add(start);
        const hlNodes = {}; const hlEdges = [];
        const travEl = document.getElementById('travOutput');
        travEl.innerHTML = '';

        while (queue.length > 0 && AppState.isAnimating) {
            const curr = queue.shift();
            hlNodes[curr] = '#f59e0b';
            drawGraph('graphCanvas', hlNodes, hlEdges);
            setInfo(`Visiting ${nodes.find(n=>n.id===curr)?.label}. Queue: [${queue.map(q=>nodes.find(n=>n.id===q)?.label).join(', ')}]`);
            await sleep(getSpeed());

            hlNodes[curr] = '#22c55e';
            travEl.innerHTML += `<span class="traversal-item">${nodes.find(n=>n.id===curr)?.label}</span>`;

            for (const nb of (adj[curr] || [])) {
                if (!visited.has(nb.to)) {
                    visited.add(nb.to);
                    queue.push(nb.to);
                    hlNodes[nb.to] = '#06b6d4';
                    hlEdges.push({ from: curr, to: nb.to });
                }
            }
            drawGraph('graphCanvas', hlNodes, hlEdges);
            await sleep(getSpeed());
        }
        setInfo('BFS complete!', 'success');
        AppState.isAnimating = false;
    };
});

// ===== DFS =====
registerVisualizer('graph-dfs', () => {
    return createVisualizerPage('DFS - Depth First Search', 'Explore as deep as possible before backtracking.',
        graphControls(`
        <div class="control-group"><label>Start Node</label><select id="startNode"></select></div>
        <button class="btn btn-primary btn-block" onclick="runDFS()" style="margin-bottom:8px">Run DFS</button>
        <button class="btn btn-outline btn-block" onclick="dfsReset()">Reset</button>`),
        `<canvas class="graph-canvas" id="graphCanvas"></canvas>
        <div class="traversal-output" id="travOutput" style="margin-top:12px"></div>
        <div id="vizInfo" class="info-box">Select start node and run DFS.</div>`
    );
}, () => {
    addPresetGraph(false, false); drawGraph('graphCanvas');
    function updateSelect() {
        document.getElementById('startNode').innerHTML = nodes.map(n => `<option value="${n.id}">${n.label}</option>`).join('');
    }
    updateSelect();
    setupCanvasClick('graphCanvas');
    document.getElementById('graphCanvas').addEventListener('click', () => setTimeout(() => { drawGraph('graphCanvas'); updateSelect(); }, 50));
    window.graphPreset = () => { addPresetGraph(false, false); drawGraph('graphCanvas'); updateSelect(); setInfo('Loaded sample.'); };
    window.graphClear = () => { resetGraph(); drawGraph('graphCanvas'); updateSelect(); setInfo('Cleared.'); };
    window.dfsReset = () => { stopAnimation(); drawGraph('graphCanvas'); document.getElementById('travOutput').innerHTML = ''; setInfo('Reset.'); };
    window.runDFS = async () => {
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        const start = parseInt(document.getElementById('startNode').value);
        const adj = getAdjList();
        const visited = new Set();
        const hlNodes = {}; const hlEdges = [];
        const travEl = document.getElementById('travOutput');
        travEl.innerHTML = '';

        async function dfs(node) {
            if (!AppState.isAnimating || visited.has(node)) return;
            visited.add(node);
            hlNodes[node] = '#f59e0b';
            drawGraph('graphCanvas', hlNodes, hlEdges);
            setInfo(`Visiting ${nodes.find(n=>n.id===node)?.label}`);
            await sleep(getSpeed());

            hlNodes[node] = '#22c55e';
            travEl.innerHTML += `<span class="traversal-item">${nodes.find(n=>n.id===node)?.label}</span>`;
            drawGraph('graphCanvas', hlNodes, hlEdges);

            for (const nb of (adj[node] || [])) {
                if (!visited.has(nb.to) && AppState.isAnimating) {
                    hlEdges.push({ from: node, to: nb.to });
                    await dfs(nb.to);
                }
            }
        }
        await dfs(start);
        setInfo('DFS complete!', 'success');
        AppState.isAnimating = false;
    };
});

// ===== DIJKSTRA'S =====
registerVisualizer('graph-dijkstra-s-algorithm', () => {
    return createVisualizerPage("Dijkstra's Algorithm", 'Find shortest paths from source to all other nodes in a weighted graph.',
        graphControls(`
        <div class="control-group"><label>Source Node</label><select id="startNode"></select></div>
        <button class="btn btn-primary btn-block" onclick="runDijkstra()" style="margin-bottom:8px">Run Dijkstra</button>
        <button class="btn btn-outline btn-block" onclick="dijkstraReset()">Reset</button>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px">Greedy: pick closest unvisited node, relax neighbors.</p>`),
        `<canvas class="graph-canvas" id="graphCanvas"></canvas>
        <div id="distTable" style="margin-top:12px"></div>
        <div id="shortestPaths" style="margin-top:8px;font-size:0.85rem"></div>
        <div id="vizInfo" class="info-box">Weighted graph. Load sample or build your own. Click two nodes to add weighted edge.</div>`
    );
}, () => {
    addPresetGraph(true, false); weighted = true;
    drawGraph('graphCanvas');
    function updateSelect() { document.getElementById('startNode').innerHTML = nodes.map(n => `<option value="${n.id}">${n.label}</option>`).join(''); }
    updateSelect();
    setupCanvasClick('graphCanvas', true);
    document.getElementById('graphCanvas').addEventListener('click', () => setTimeout(() => { drawGraph('graphCanvas'); updateSelect(); }, 50));
    window.graphPreset = () => { addPresetGraph(true, false); drawGraph('graphCanvas'); updateSelect(); setInfo('Loaded weighted graph.'); };
    window.graphClear = () => { resetGraph(); drawGraph('graphCanvas'); updateSelect(); setInfo('Cleared.'); const dt = document.getElementById('distTable'); const sp = document.getElementById('shortestPaths'); if (dt) dt.innerHTML = ''; if (sp) sp.innerHTML = ''; };
    window.dijkstraReset = () => { stopAnimation(); drawGraph('graphCanvas'); const dt = document.getElementById('distTable'); const sp = document.getElementById('shortestPaths'); if (dt) dt.innerHTML = ''; if (sp) sp.innerHTML = ''; setInfo('Reset.'); };
    window.runDijkstra = async () => {
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        const src = parseInt(document.getElementById('startNode').value);
        const adj = getAdjList();
        const dist = {}, visited = new Set(), prev = {};
        nodes.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; });
        dist[src] = 0;
        const hlNodes = {}, hlEdges = [];

        function renderDistTable() {
            let html = '<table class="complexity-table"><tr><th>Node</th><th>Distance</th><th>Via</th></tr>';
            nodes.forEach(n => {
                html += `<tr><td>${n.label}</td><td class="${dist[n.id] === Infinity ? '' : 'good'}">${dist[n.id] === Infinity ? '∞' : dist[n.id]}</td><td>${prev[n.id] !== null ? nodes.find(x=>x.id===prev[n.id])?.label : '-'}</td></tr>`;
            });
            html += '</table>';
            document.getElementById('distTable').innerHTML = html;
        }

        while (AppState.isAnimating) {
            let u = null, minD = Infinity;
            nodes.forEach(n => { if (!visited.has(n.id) && dist[n.id] < minD) { minD = dist[n.id]; u = n.id; } });
            if (u === null) break;

            visited.add(u);
            hlNodes[u] = '#f59e0b';
            drawGraph('graphCanvas', hlNodes, hlEdges);
            setInfo(`Processing node ${nodes.find(n=>n.id===u)?.label} (dist=${dist[u]})`);
            renderDistTable();
            await sleep(getSpeed());

            for (const nb of (adj[u] || [])) {
                if (!visited.has(nb.to)) {
                    const newDist = dist[u] + nb.weight;
                    if (newDist < dist[nb.to]) {
                        dist[nb.to] = newDist;
                        prev[nb.to] = u;
                        setInfo(`Relaxed edge ${nodes.find(n=>n.id===u)?.label}→${nodes.find(n=>n.id===nb.to)?.label}: dist=${newDist}`);
                        renderDistTable();
                        hlNodes[nb.to] = '#06b6d4';
                        drawGraph('graphCanvas', hlNodes, hlEdges);
                        await sleep(getSpeed());
                    }
                }
            }
            hlNodes[u] = '#22c55e';
            drawGraph('graphCanvas', hlNodes, hlEdges);
        }
        // Highlight shortest path edges
        nodes.forEach(n => { if (prev[n.id] !== null) hlEdges.push({ from: prev[n.id], to: n.id }); });
        drawGraph('graphCanvas', hlNodes, hlEdges);
        renderDistTable();
        // Show shortest path from source to each node
        let pathsHtml = '<div class="stat-label" style="margin-bottom:6px">Shortest Paths from ' + nodes.find(n=>n.id===src)?.label + ':</div>';
        nodes.forEach(n => {
            if (n.id === src) pathsHtml += `<div><span class="node-label">${n.label}</span> → 0 (source)</div>`;
            else if (prev[n.id] !== null) {
                const path = []; let cur = n.id;
                while (cur !== null) { path.unshift(nodes.find(x=>x.id===cur)?.label); cur = prev[cur]; }
                pathsHtml += `<div><span class="node-label">${n.label}</span> → ${path.join('→')} (${dist[n.id]})</div>`;
            } else pathsHtml += `<div><span class="node-label">${n.label}</span> → unreachable</div>`;
        });
        document.getElementById('shortestPaths').innerHTML = pathsHtml;
        setInfo("Dijkstra's complete! Shortest paths found.", 'success');
        AppState.isAnimating = false;
    };
});

// ===== PRIM'S =====
registerVisualizer('graph-prim-s-algorithm', () => {
    return createVisualizerPage("Prim's Algorithm", 'Find Minimum Spanning Tree by greedily adding cheapest edge.',
        graphControls(`
        <div class="control-group"><label>Start Node</label><select id="startNode"></select></div>
        <button class="btn btn-primary btn-block" onclick="runPrim()" style="margin-bottom:8px">Run Prim's</button>
        <button class="btn btn-outline btn-block" onclick="primReset()">Reset</button>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px">Greedy: pick min edge from MST to non-MST.</p>`),
        `<canvas class="graph-canvas" id="graphCanvas"></canvas>
        <div id="mstInfo" style="margin-top:12px"></div>
        <div id="mstEdges" style="margin-top:8px;font-size:0.85rem"></div>
        <div id="vizInfo" class="info-box">Weighted graph. Load sample or build your own. Run Prim's to find MST.</div>`
    );
}, () => {
    addPresetGraph(true, false); drawGraph('graphCanvas');
    function updateSelect() { const sel = document.getElementById('startNode'); if (sel) sel.innerHTML = nodes.map(n => `<option value="${n.id}">${n.label}</option>`).join(''); }
    updateSelect();
    setupCanvasClick('graphCanvas', true);
    document.getElementById('graphCanvas').addEventListener('click', () => setTimeout(() => { drawGraph('graphCanvas'); updateSelect(); }, 50));
    window.graphPreset = () => { addPresetGraph(true, false); drawGraph('graphCanvas'); updateSelect(); setInfo('Loaded weighted graph.'); };
    window.graphClear = () => { resetGraph(); drawGraph('graphCanvas'); updateSelect(); setInfo('Cleared.'); const m = document.getElementById('mstInfo'); const e = document.getElementById('mstEdges'); if (m) m.innerHTML = ''; if (e) e.innerHTML = ''; };
    window.primReset = () => { stopAnimation(); drawGraph('graphCanvas'); const m = document.getElementById('mstInfo'); const e = document.getElementById('mstEdges'); if (m) m.innerHTML = ''; if (e) e.innerHTML = ''; setInfo('Reset.'); };
    window.runPrim = async () => {
        if (AppState.isAnimating || nodes.length === 0) return;
        AppState.isAnimating = true;
        const startId = parseInt(document.getElementById('startNode')?.value) ?? nodes[0].id;
        const adj = getAdjList();
        const inMST = new Set();
        const hlNodes = {}, hlEdges = [];
        let totalWeight = 0;
        const mstEdgesList = [];

        inMST.add(startId);
        hlNodes[startId] = '#22c55e';
        drawGraph('graphCanvas', hlNodes, hlEdges);
        setInfo(`Starting from node ${nodes.find(n=>n.id===startId)?.label}`);
        await sleep(getSpeed());

        while (inMST.size < nodes.length && AppState.isAnimating) {
            let minEdge = null, minW = Infinity;
            for (const nid of inMST) {
                for (const nb of (adj[nid] || [])) {
                    if (!inMST.has(nb.to) && nb.weight < minW) {
                        minW = nb.weight; minEdge = { from: nid, to: nb.to, weight: nb.weight };
                    }
                }
            }
            if (!minEdge) break;
            hlEdges.push({ from: minEdge.from, to: minEdge.to });
            inMST.add(minEdge.to);
            hlNodes[minEdge.to] = '#22c55e';
            totalWeight += minEdge.weight;
            mstEdgesList.push(minEdge);
            drawGraph('graphCanvas', hlNodes, hlEdges);
            setInfo(`Added edge ${nodes.find(n=>n.id===minEdge.from)?.label}→${nodes.find(n=>n.id===minEdge.to)?.label} (weight: ${minEdge.weight})`);
            document.getElementById('mstInfo').innerHTML = `<div class="stats-row"><div class="stat-item"><div class="stat-value">${totalWeight}</div><div class="stat-label">MST Weight</div></div><div class="stat-item"><div class="stat-value">${mstEdgesList.length}</div><div class="stat-label">Edges</div></div></div>`;
            const edgesEl = document.getElementById('mstEdges');
            if (edgesEl) edgesEl.innerHTML = '<div class="stat-label" style="margin-bottom:4px">MST Edges:</div>' + mstEdgesList.map(e => `<span class="neighbor-badge">${nodes.find(n=>n.id===e.from)?.label}→${nodes.find(n=>n.id===e.to)?.label} (${e.weight})</span>`).join(' ');
            await sleep(getSpeed());
        }
        setInfo(`Prim's MST complete! Total weight: ${totalWeight}`, 'success');
        AppState.isAnimating = false;
    };
});

// ===== KRUSKAL'S =====
registerVisualizer('graph-kruskal-s-algorithm', () => {
    return createVisualizerPage("Kruskal's Algorithm", 'Find MST by sorting edges and adding if no cycle (Union-Find).',
        graphControls(`
        <button class="btn btn-primary btn-block" onclick="runKruskal()" style="margin-bottom:8px">Run Kruskal's</button>
        <button class="btn btn-outline btn-block" onclick="kruskalReset()">Reset</button>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px">Sort edges by weight, add if no cycle.</p>`),
        `<canvas class="graph-canvas" id="graphCanvas"></canvas>
        <div id="edgeList" style="margin-top:12px"></div>
        <div id="mstEdgesKruskal" style="margin-top:8px;font-size:0.85rem"></div>
        <div id="vizInfo" class="info-box">Weighted graph. Load sample or build your own. Run Kruskal's to find MST.</div>`
    );
}, () => {
    addPresetGraph(true, false); drawGraph('graphCanvas');
    setupCanvasClick('graphCanvas', true);
    document.getElementById('graphCanvas').addEventListener('click', () => setTimeout(() => drawGraph('graphCanvas'), 50));
    window.graphPreset = () => { addPresetGraph(true, false); drawGraph('graphCanvas'); setInfo('Loaded weighted graph.'); };
    window.graphClear = () => { resetGraph(); drawGraph('graphCanvas'); setInfo('Cleared.'); const el = document.getElementById('edgeList'); const me = document.getElementById('mstEdgesKruskal'); if (el) el.innerHTML = ''; if (me) me.innerHTML = ''; };
    window.kruskalReset = () => { stopAnimation(); drawGraph('graphCanvas'); const el = document.getElementById('edgeList'); const me = document.getElementById('mstEdgesKruskal'); if (el) el.innerHTML = ''; if (me) me.innerHTML = ''; setInfo('Reset.'); };
    window.runKruskal = async () => {
        if (AppState.isAnimating || edges.length === 0) return;
        AppState.isAnimating = true;
        const sortedEdges = [...edges].sort((a, b) => (a.weight || 0) - (b.weight || 0));
        // Union-Find
        const parent = {}; nodes.forEach(n => parent[n.id] = n.id);
        function find(x) { return parent[x] === x ? x : (parent[x] = find(parent[x])); }
        function union(a, b) { parent[find(a)] = find(b); }

        const hlNodes = {}, hlEdges = [];
        let totalWeight = 0, count = 0;
        const mstEdgesList = [];

        for (const e of sortedEdges) {
            if (!AppState.isAnimating) break;
            const fromLabel = nodes.find(n=>n.id===e.from)?.label;
            const toLabel = nodes.find(n=>n.id===e.to)?.label;
            setInfo(`Checking edge ${fromLabel}→${toLabel} (weight: ${e.weight})`);
            hlNodes[e.from] = '#f59e0b'; hlNodes[e.to] = '#f59e0b';
            drawGraph('graphCanvas', hlNodes, hlEdges);
            await sleep(getSpeed());

            if (find(e.from) !== find(e.to)) {
                union(e.from, e.to);
                hlEdges.push({ from: e.from, to: e.to });
                mstEdgesList.push(e);
                hlNodes[e.from] = '#22c55e'; hlNodes[e.to] = '#22c55e';
                totalWeight += e.weight || 0;
                count++;
                setInfo(`Added edge ${fromLabel}→${toLabel} to MST.`, 'success');
            } else {
                hlNodes[e.from] = '#ef4444'; hlNodes[e.to] = '#ef4444';
                setInfo(`Skipped ${fromLabel}→${toLabel} (would create cycle).`, 'warning');
            }
            drawGraph('graphCanvas', hlNodes, hlEdges);
            document.getElementById('edgeList').innerHTML = `<div class="stats-row"><div class="stat-item"><div class="stat-value">${totalWeight}</div><div class="stat-label">MST Weight</div></div><div class="stat-item"><div class="stat-value">${count}</div><div class="stat-label">MST Edges</div></div></div>`;
            const meEl = document.getElementById('mstEdgesKruskal');
            if (meEl && mstEdgesList.length > 0) meEl.innerHTML = '<div class="stat-label" style="margin-bottom:4px">MST Edges:</div>' + mstEdgesList.map(ed => `<span class="neighbor-badge">${nodes.find(n=>n.id===ed.from)?.label}→${nodes.find(n=>n.id===ed.to)?.label} (${ed.weight})</span>`).join(' ');
            await sleep(getSpeed());
            // Reset non-MST node colors
            nodes.forEach(n => { if (hlNodes[n.id] === '#ef4444' || hlNodes[n.id] === '#f59e0b') hlNodes[n.id] = '#2563eb'; });
        }
        nodes.forEach(n => hlNodes[n.id] = '#22c55e');
        drawGraph('graphCanvas', hlNodes, hlEdges);
        setInfo(`Kruskal's MST complete! Total weight: ${totalWeight}`, 'success');
        AppState.isAnimating = false;
    };
});

// ===== TOPOLOGICAL SORT =====
function loadTopoPreset() {
    resetGraph(); directed = true; weighted = false;
    nodes = [
        { id: 0, label: 'A', x: 100, y: 60 },
        { id: 1, label: 'B', x: 280, y: 60 },
        { id: 2, label: 'C', x: 460, y: 60 },
        { id: 3, label: 'D', x: 100, y: 220 },
        { id: 4, label: 'E', x: 280, y: 220 },
        { id: 5, label: 'F', x: 460, y: 220 },
    ];
    nodeCounter = 6;
    edges = [
        { from: 0, to: 1 }, { from: 0, to: 3 },
        { from: 1, to: 2 }, { from: 1, to: 4 },
        { from: 3, to: 4 }, { from: 4, to: 5 },
        { from: 2, to: 5 },
    ];
}

registerVisualizer('graph-topological-sort', () => {
    return createVisualizerPage('Topological Sort', 'Linear ordering of directed graph nodes (for DAGs).',
        graphControls(`
        <button class="btn btn-primary btn-block" onclick="runTopoSort()" style="margin-bottom:8px">Run Topological Sort</button>
        <button class="btn btn-outline btn-block" onclick="topoReset()">Reset</button>
        <p style="font-size:0.75rem;color:var(--text-muted);margin-top:8px">Kahn's algorithm: process nodes with in-degree 0.</p>`),
        `<canvas class="graph-canvas" id="graphCanvas"></canvas>
        <div class="traversal-output" id="travOutput" style="margin-top:12px"></div>
        <div id="vizInfo" class="info-box">Directed graph. Load sample DAG or build your own. Click two nodes to add directed edge (first→second).</div>`
    );
}, () => {
    loadTopoPreset();
    drawGraph('graphCanvas');
    setupCanvasClick('graphCanvas');
    document.getElementById('graphCanvas').addEventListener('click', () => setTimeout(() => drawGraph('graphCanvas'), 50));
    window.graphPreset = () => { loadTopoPreset(); drawGraph('graphCanvas'); setInfo('Loaded sample DAG.'); };
    window.graphClear = () => { resetGraph(); directed = true; drawGraph('graphCanvas'); const t = document.getElementById('travOutput'); if (t) t.innerHTML = ''; setInfo('Cleared.'); };
    window.topoReset = () => { stopAnimation(); drawGraph('graphCanvas'); const t = document.getElementById('travOutput'); if (t) t.innerHTML = ''; setInfo('Reset.'); };
    window.runTopoSort = async () => {
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        // Kahn's algorithm (BFS-based)
        const inDeg = {};
        nodes.forEach(n => inDeg[n.id] = 0);
        edges.forEach(e => inDeg[e.to] = (inDeg[e.to] || 0) + 1);
        const queue = nodes.filter(n => inDeg[n.id] === 0).map(n => n.id);
        const result = [];
        const hlNodes = {}, hlEdges = [];
        const travEl = document.getElementById('travOutput');
        travEl.innerHTML = '';

        while (queue.length > 0 && AppState.isAnimating) {
            const u = queue.shift();
            hlNodes[u] = '#f59e0b';
            drawGraph('graphCanvas', hlNodes, hlEdges);
            setInfo(`Processing ${nodes.find(n=>n.id===u)?.label} (in-degree 0)`);
            await sleep(getSpeed());

            result.push(u);
            hlNodes[u] = '#22c55e';
            travEl.innerHTML += `<span class="traversal-item">${nodes.find(n=>n.id===u)?.label}</span>`;
            drawGraph('graphCanvas', hlNodes, hlEdges);
            await sleep(getSpeed());

            edges.filter(e => e.from === u).forEach(e => {
                inDeg[e.to]--;
                hlEdges.push({ from: u, to: e.to });
                if (inDeg[e.to] === 0) queue.push(e.to);
            });
            drawGraph('graphCanvas', hlNodes, hlEdges);
            await sleep(getSpeed());
        }

        if (result.length !== nodes.length) {
            setInfo('Cycle detected! Topological sort not possible.', 'error');
        } else {
            setInfo(`Topological order: ${result.map(id => nodes.find(n=>n.id===id)?.label).join(' → ')}`, 'success');
        }
        AppState.isAnimating = false;
    };
});

})();

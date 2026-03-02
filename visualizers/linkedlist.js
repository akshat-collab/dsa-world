// ===== Linked List Visualizers =====
(function() {

let llData = [];

function renderLL(id, data, highlightIdx = -1, currentIdx = -1) {
    const el = document.getElementById(id);
    if (!el) return;
    if (data.length === 0) { el.innerHTML = '<div style="color:var(--text-muted);padding:40px;text-align:center">List is empty</div>'; return; }
    el.innerHTML = data.map((v, i) => {
        let cls = 'll-node';
        if (i === highlightIdx) cls += ' highlight';
        if (i === currentIdx) cls += ' current';
        return `<div class="${cls}">
            ${i === 0 ? '<div class="ll-head-label">HEAD</div>' : ''}
            <div class="ll-node-box">
                <div class="ll-node-data">${v}</div>
                <div class="ll-node-next">${i < data.length - 1 ? '●' : '∅'}</div>
            </div>
        </div>${i < data.length - 1 ? '<div class="ll-arrow"></div>' : '<div class="ll-null">NULL</div>'}`;
    }).join('');
}

function setInfo(msg, type = '') {
    const el = document.getElementById('vizInfo');
    if (el) { el.className = 'info-box' + (type ? ' ' + type : ''); el.textContent = msg; }
}

function llControls(extra = '') {
    return `<div class="control-group"><label>Value</label><input type="number" id="llVal" placeholder="Enter value"></div>
    <div class="control-group"><label>Position (0-indexed)</label><input type="number" id="llPos" value="0" min="0"></div>
    ${extra}`;
}

function llViz() {
    return `<div class="ll-container" id="llContainer"></div>
    <div id="vizInfo" class="info-box">Manipulate the linked list using controls.</div>
    <div class="stats-row"><div class="stat-item"><div class="stat-value" id="statSize">0</div><div class="stat-label">Size</div></div></div>`;
}

function updateSize() { const el = document.getElementById('statSize'); if (el) el.textContent = llData.length; }

// ===== SINGLY LINKED LIST =====
registerVisualizer('linked-list-singly-linked-list', () => {
    return createVisualizerPage('Singly Linked List', 'Each node points to the next node. One-directional traversal.',
        llControls(`
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="llInsertHead()">Insert Head</button>
            <button class="btn btn-primary btn-block" onclick="llInsertTail()">Insert Tail</button>
        </div>
        <button class="btn btn-primary btn-block btn-sm" onclick="llInsertAt()" style="margin-bottom:8px">Insert at Position</button>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-error btn-block" onclick="llDeleteHead()">Delete Head</button>
            <button class="btn btn-warning btn-block" onclick="llDeleteTail()">Delete Tail</button>
        </div>
        <button class="btn btn-error btn-block btn-sm" onclick="llDeleteAt()" style="margin-bottom:8px">Delete at Position</button>
        <button class="btn btn-outline btn-block" onclick="llSample()">Load Sample</button>`),
        llViz()
    );
}, () => {
    llData = [10, 20, 30, 40, 50]; renderLL('llContainer', llData); updateSize();
    window.llInsertHead = () => { const v = document.getElementById('llVal').value; if (v === '') return; llData.unshift(parseInt(v)); renderLL('llContainer', llData, 0); setInfo(`Inserted ${v} at head.`, 'success'); updateSize(); };
    window.llInsertTail = () => { const v = document.getElementById('llVal').value; if (v === '') return; llData.push(parseInt(v)); renderLL('llContainer', llData, llData.length - 1); setInfo(`Inserted ${v} at tail.`, 'success'); updateSize(); };
    window.llInsertAt = () => {
        const v = document.getElementById('llVal').value; const p = parseInt(document.getElementById('llPos').value);
        if (v === '' || p < 0 || p > llData.length) { setInfo('Invalid value or position.', 'error'); return; }
        llData.splice(p, 0, parseInt(v)); renderLL('llContainer', llData, p); setInfo(`Inserted ${v} at position ${p}.`, 'success'); updateSize();
    };
    window.llDeleteHead = () => { if (!llData.length) { setInfo('List empty!', 'error'); return; } const v = llData.shift(); renderLL('llContainer', llData); setInfo(`Deleted head: ${v}.`); updateSize(); };
    window.llDeleteTail = () => { if (!llData.length) { setInfo('List empty!', 'error'); return; } const v = llData.pop(); renderLL('llContainer', llData); setInfo(`Deleted tail: ${v}.`); updateSize(); };
    window.llDeleteAt = () => {
        const p = parseInt(document.getElementById('llPos').value);
        if (p < 0 || p >= llData.length) { setInfo('Invalid position.', 'error'); return; }
        const v = llData.splice(p, 1)[0]; renderLL('llContainer', llData); setInfo(`Deleted ${v} at position ${p}.`); updateSize();
    };
    window.llSample = () => { llData = [10, 20, 30, 40, 50]; renderLL('llContainer', llData); setInfo('Loaded sample list.'); updateSize(); };
});

// ===== DOUBLY LINKED LIST =====
registerVisualizer('linked-list-doubly-linked-list', () => {
    return createVisualizerPage('Doubly Linked List', 'Each node has prev and next pointers. Bi-directional traversal.',
        llControls(`
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="dllInsertHead()">Insert Head</button>
            <button class="btn btn-primary btn-block" onclick="dllInsertTail()">Insert Tail</button>
        </div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-error btn-block" onclick="dllDeleteHead()">Delete Head</button>
            <button class="btn btn-warning btn-block" onclick="dllDeleteTail()">Delete Tail</button>
        </div>
        <button class="btn btn-outline btn-block" onclick="dllSample()">Load Sample</button>`),
        `<div class="ll-container" id="llContainer"></div>
        <div id="vizInfo" class="info-box">Doubly linked list with prev/next pointers.</div>`
    );
}, () => {
    llData = [10, 20, 30, 40];
    function renderDLL() {
        const el = document.getElementById('llContainer');
        if (llData.length === 0) { el.innerHTML = '<div style="color:var(--text-muted);padding:40px;text-align:center">List is empty</div>'; return; }
        el.innerHTML = llData.map((v, i) => `
            <div class="ll-node">
                ${i === 0 ? '<div class="ll-head-label">HEAD</div>' : ''}
                ${i === llData.length - 1 ? '<div class="ll-head-label">TAIL</div>' : ''}
                <div class="ll-node-box">
                    <div class="ll-node-next" style="font-size:0.7rem">${i > 0 ? '←' : '∅'}</div>
                    <div class="ll-node-data">${v}</div>
                    <div class="ll-node-next">${i < llData.length - 1 ? '→' : '∅'}</div>
                </div>
            </div>${i < llData.length - 1 ? '<div class="ll-arrow" style="background:var(--primary)"></div>' : ''}
        `).join('');
    }
    renderDLL();
    window.dllInsertHead = () => { const v = document.getElementById('llVal').value; if (v === '') return; llData.unshift(parseInt(v)); renderDLL(); setInfo(`Inserted ${v} at head.`, 'success'); };
    window.dllInsertTail = () => { const v = document.getElementById('llVal').value; if (v === '') return; llData.push(parseInt(v)); renderDLL(); setInfo(`Inserted ${v} at tail.`, 'success'); };
    window.dllDeleteHead = () => { if (!llData.length) { setInfo('Empty!', 'error'); return; } llData.shift(); renderDLL(); setInfo('Deleted head.'); };
    window.dllDeleteTail = () => { if (!llData.length) { setInfo('Empty!', 'error'); return; } llData.pop(); renderDLL(); setInfo('Deleted tail.'); };
    window.dllSample = () => { llData = [10, 20, 30, 40]; renderDLL(); setInfo('Loaded sample.'); };
});

// ===== CIRCULAR LINKED LIST =====
registerVisualizer('linked-list-circular-linked-list', () => {
    return createVisualizerPage('Circular Linked List', 'Last node points back to the first node, forming a cycle.',
        llControls(`
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="cllInsert()">Insert</button>
            <button class="btn btn-error btn-block" onclick="cllDelete()">Delete</button>
        </div>
        <button class="btn btn-outline btn-block" onclick="cllSample()">Load Sample</button>`),
        `<div class="ll-container" id="llContainer"></div>
        <div id="vizInfo" class="info-box">Circular linked list - tail connects back to head.</div>`
    );
}, () => {
    llData = [10, 20, 30, 40];
    function renderCLL() {
        const el = document.getElementById('llContainer');
        if (llData.length === 0) { el.innerHTML = '<div style="color:var(--text-muted);padding:40px;text-align:center">List is empty</div>'; return; }
        el.innerHTML = llData.map((v, i) => `
            <div class="ll-node">
                ${i === 0 ? '<div class="ll-head-label">HEAD</div>' : ''}
                <div class="ll-node-box">
                    <div class="ll-node-data">${v}</div>
                    <div class="ll-node-next">●</div>
                </div>
            </div><div class="ll-arrow"></div>
        `).join('') + '<div style="padding:6px 12px;background:var(--success);color:white;border-radius:20px;font-size:0.8rem;font-weight:600">↩ HEAD</div>';
    }
    renderCLL();
    window.cllInsert = () => { const v = document.getElementById('llVal').value; if (v === '') return; const p = parseInt(document.getElementById('llPos').value) || 0; llData.splice(Math.min(p, llData.length), 0, parseInt(v)); renderCLL(); setInfo(`Inserted ${v}.`, 'success'); };
    window.cllDelete = () => { if (!llData.length) { setInfo('Empty!', 'error'); return; } const p = parseInt(document.getElementById('llPos').value) || 0; if (p >= llData.length) { setInfo('Invalid position.', 'error'); return; } llData.splice(p, 1); renderCLL(); setInfo('Deleted.'); };
    window.cllSample = () => { llData = [10, 20, 30, 40]; renderCLL(); setInfo('Loaded sample.'); };
});

// ===== TRAVERSAL =====
registerVisualizer('linked-list-traversal', () => {
    return createVisualizerPage('Traversal', 'Visit each node from head to tail, one at a time.',
        `<button class="btn btn-primary btn-block" onclick="llTraverse()" style="margin-bottom:8px">Start Traversal</button>
        <button class="btn btn-outline btn-block" onclick="llTraverseReset()">Reset</button>`,
        `<div class="ll-container" id="llContainer"></div>
        <div id="vizInfo" class="info-box">Click Start to traverse the list.</div>
        <div class="traversal-output" id="travOutput" style="margin-top:12px"></div>`
    );
}, () => {
    llData = [15, 42, 8, 23, 61, 37];
    renderLL('llContainer', llData);
    window.llTraverseReset = () => { stopAnimation(); llData = [15, 42, 8, 23, 61, 37]; renderLL('llContainer', llData); setInfo('Reset.'); document.getElementById('travOutput').innerHTML = ''; };
    window.llTraverse = async () => {
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        const output = document.getElementById('travOutput');
        output.innerHTML = '';
        for (let i = 0; i < llData.length && AppState.isAnimating; i++) {
            renderLL('llContainer', llData, -1, i);
            setInfo(`Visiting node ${i}: value = ${llData[i]}`);
            output.innerHTML += `<span class="traversal-item">${llData[i]}</span>`;
            await sleep(getSpeed());
        }
        renderLL('llContainer', llData);
        setInfo('Traversal complete!', 'success');
        AppState.isAnimating = false;
    };
});

// ===== INSERTION =====
registerVisualizer('linked-list-insertion', () => {
    return createVisualizerPage('Insertion', 'Insert a new node at the beginning, end, or a specific position.',
        llControls(`
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="llAnimInsert('head')">At Head</button>
            <button class="btn btn-primary btn-block" onclick="llAnimInsert('tail')">At Tail</button>
        </div>
        <button class="btn btn-primary btn-block btn-sm" onclick="llAnimInsert('pos')">At Position</button>`),
        `<div class="ll-container" id="llContainer"></div>
        <div id="vizInfo" class="info-box">Choose where to insert.</div>`
    );
}, () => {
    llData = [10, 20, 30, 40]; renderLL('llContainer', llData);
    window.llAnimInsert = async (where) => {
        const v = document.getElementById('llVal').value;
        if (v === '') { setInfo('Enter a value.', 'warning'); return; }
        const val = parseInt(v);
        if (where === 'head') {
            setInfo(`Inserting ${val} at head...`);
            await sleep(500);
            llData.unshift(val);
            renderLL('llContainer', llData, 0);
            setInfo(`Inserted ${val} at head!`, 'success');
        } else if (where === 'tail') {
            setInfo(`Traversing to tail...`);
            for (let i = 0; i < llData.length; i++) { renderLL('llContainer', llData, -1, i); await sleep(300); }
            llData.push(val);
            renderLL('llContainer', llData, llData.length - 1);
            setInfo(`Inserted ${val} at tail!`, 'success');
        } else {
            const p = parseInt(document.getElementById('llPos').value);
            if (p < 0 || p > llData.length) { setInfo('Invalid position.', 'error'); return; }
            setInfo(`Traversing to position ${p}...`);
            for (let i = 0; i < Math.min(p, llData.length); i++) { renderLL('llContainer', llData, -1, i); await sleep(300); }
            llData.splice(p, 0, val);
            renderLL('llContainer', llData, p);
            setInfo(`Inserted ${val} at position ${p}!`, 'success');
        }
        document.getElementById('llVal').value = '';
    };
});

// ===== DELETION =====
registerVisualizer('linked-list-deletion', () => {
    return createVisualizerPage('Deletion', 'Delete a node from the beginning, end, or by value.',
        `<div class="control-group"><label>Value / Position</label><input type="number" id="llVal" placeholder="Value to delete"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-error btn-block" onclick="llAnimDel('head')">Delete Head</button>
            <button class="btn btn-warning btn-block" onclick="llAnimDel('tail')">Delete Tail</button>
        </div>
        <button class="btn btn-error btn-block btn-sm" onclick="llAnimDel('val')" style="margin-bottom:8px">Delete by Value</button>
        <button class="btn btn-outline btn-block" onclick="llDelReset()">Reset</button>`,
        `<div class="ll-container" id="llContainer"></div>
        <div id="vizInfo" class="info-box">Choose deletion method.</div>`
    );
}, () => {
    llData = [10, 20, 30, 40, 50]; renderLL('llContainer', llData);
    window.llDelReset = () => { llData = [10, 20, 30, 40, 50]; renderLL('llContainer', llData); setInfo('Reset.'); };
    window.llAnimDel = async (where) => {
        if (!llData.length) { setInfo('List empty!', 'error'); return; }
        if (where === 'head') {
            renderLL('llContainer', llData, 0);
            setInfo(`Deleting head: ${llData[0]}`);
            await sleep(500);
            llData.shift();
            renderLL('llContainer', llData);
            setInfo('Head deleted!', 'success');
        } else if (where === 'tail') {
            for (let i = 0; i < llData.length; i++) { renderLL('llContainer', llData, -1, i); await sleep(300); }
            const v = llData.pop();
            renderLL('llContainer', llData);
            setInfo(`Deleted tail: ${v}`, 'success');
        } else {
            const target = parseInt(document.getElementById('llVal').value);
            if (isNaN(target)) { setInfo('Enter a value.', 'warning'); return; }
            for (let i = 0; i < llData.length; i++) {
                renderLL('llContainer', llData, -1, i);
                setInfo(`Checking node ${i}: ${llData[i]} === ${target}?`);
                await sleep(400);
                if (llData[i] === target) {
                    renderLL('llContainer', llData, i);
                    await sleep(300);
                    llData.splice(i, 1);
                    renderLL('llContainer', llData);
                    setInfo(`Deleted ${target}!`, 'success');
                    return;
                }
            }
            setInfo(`${target} not found.`, 'error');
        }
    };
});

// ===== SEARCHING =====
registerVisualizer('linked-list-searching', () => {
    return createVisualizerPage('Searching', 'Search for a value by traversing each node.',
        `<div class="control-group"><label>Search Value</label><input type="number" id="llVal" value="30" placeholder="Value to find"></div>
        <button class="btn btn-primary btn-block" onclick="llSearch()" style="margin-bottom:8px">Search</button>
        <button class="btn btn-outline btn-block" onclick="llSearchReset()">Reset</button>`,
        `<div class="ll-container" id="llContainer"></div>
        <div id="vizInfo" class="info-box">Enter a value and click Search.</div>`
    );
}, () => {
    llData = [15, 42, 8, 30, 61, 37]; renderLL('llContainer', llData);
    window.llSearchReset = () => { stopAnimation(); llData = [15, 42, 8, 30, 61, 37]; renderLL('llContainer', llData); setInfo('Reset.'); };
    window.llSearch = async () => {
        if (AppState.isAnimating) return;
        const target = parseInt(document.getElementById('llVal').value);
        if (isNaN(target)) { setInfo('Enter a value.', 'warning'); return; }
        AppState.isAnimating = true;
        for (let i = 0; i < llData.length && AppState.isAnimating; i++) {
            renderLL('llContainer', llData, -1, i);
            setInfo(`Checking node ${i}: ${llData[i]} === ${target}?`);
            await sleep(getSpeed());
            if (llData[i] === target) {
                renderLL('llContainer', llData, i);
                setInfo(`Found ${target} at position ${i}!`, 'success');
                AppState.isAnimating = false; return;
            }
        }
        renderLL('llContainer', llData);
        setInfo(`${target} not found in the list.`, 'error');
        AppState.isAnimating = false;
    };
});

// ===== REVERSE =====
registerVisualizer('linked-list-reverse', () => {
    return createVisualizerPage('Reverse', 'Reverse the linked list by changing pointer directions.',
        `<button class="btn btn-primary btn-block" onclick="llReverse()" style="margin-bottom:8px">Reverse List</button>
        <button class="btn btn-outline btn-block" onclick="llRevReset()">Reset</button>`,
        `<div class="ll-container" id="llContainer"></div>
        <div id="vizInfo" class="info-box">Click Reverse to reverse the linked list step by step.</div>`
    );
}, () => {
    llData = [10, 20, 30, 40, 50]; renderLL('llContainer', llData);
    window.llRevReset = () => { stopAnimation(); llData = [10, 20, 30, 40, 50]; renderLL('llContainer', llData); setInfo('Reset.'); };
    window.llReverse = async () => {
        if (AppState.isAnimating) return;
        AppState.isAnimating = true;
        setInfo('Reversing linked list...');
        for (let i = 0; i < Math.floor(llData.length / 2) && AppState.isAnimating; i++) {
            const j = llData.length - 1 - i;
            renderLL('llContainer', llData, i, j);
            setInfo(`Swapping nodes at position ${i} and ${j}: ${llData[i]} ↔ ${llData[j]}`);
            await sleep(getSpeed());
            [llData[i], llData[j]] = [llData[j], llData[i]];
            renderLL('llContainer', llData, i, j);
            await sleep(getSpeed() / 2);
        }
        renderLL('llContainer', llData);
        setInfo('List reversed!', 'success');
        AppState.isAnimating = false;
    };
});

})();

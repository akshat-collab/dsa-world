// ===== Queue Visualizers =====
(function() {

let queue = [];
const MAXQ = 8;

function renderQueue(id, q) {
    const el = document.getElementById(id);
    if (!el) return;
    if (q.length === 0) { el.innerHTML = '<div style="color:var(--text-muted);padding:40px;text-align:center">Queue is empty</div>'; return; }
    el.innerHTML = q.map((v, i) => {
        let cls = 'queue-item';
        if (i === 0) cls += ' front';
        if (i === q.length - 1) cls += ' rear';
        let label = '';
        if (i === 0 && i === q.length - 1) label = 'FRONT & REAR';
        else if (i === 0) label = 'FRONT';
        else if (i === q.length - 1) label = 'REAR';
        return `<div class="${cls}">${typeof v === 'object' ? `${v.val}(p:${v.pri})` : v}${label ? `<span class="queue-label">${label}</span>` : ''}</div>`;
    }).join('');
}

function setInfo(msg, type = '') {
    const el = document.getElementById('vizInfo');
    if (el) { el.className = 'info-box' + (type ? ' ' + type : ''); el.textContent = msg; }
}

// ===== ENQUEUE & DEQUEUE =====
registerVisualizer('queue-enqueue-dequeue', () => {
    return createVisualizerPage('Enqueue & Dequeue', 'FIFO: First In, First Out. Enqueue adds to rear, Dequeue removes from front.',
        `<div class="control-group"><label>Value</label><input type="number" id="qVal" placeholder="Enter number"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="qEnqueue()">Enqueue</button>
            <button class="btn btn-error btn-block" onclick="qDequeue()">Dequeue</button>
        </div>
        <button class="btn btn-outline btn-block" onclick="qClear()">Clear</button>`,
        `<div class="queue-container" id="queueContainer"></div>
        <div id="vizInfo" class="info-box">Enqueue to add, Dequeue to remove.</div>
        <div class="stats-row">
            <div class="stat-item"><div class="stat-value" id="statSize">0</div><div class="stat-label">Size</div></div>
        </div>`
    );
}, () => {
    queue = []; renderQueue('queueContainer', queue);
    window.qEnqueue = () => {
        if (queue.length >= MAXQ) { setInfo('Queue is full!', 'error'); return; }
        const v = document.getElementById('qVal').value; if (v === '') return;
        queue.push(parseInt(v)); renderQueue('queueContainer', queue);
        setInfo(`Enqueued ${v}. Size: ${queue.length}`, 'success');
        document.getElementById('qVal').value = '';
        document.getElementById('statSize').textContent = queue.length;
    };
    window.qDequeue = () => {
        if (queue.length === 0) { setInfo('Queue is empty!', 'error'); return; }
        const v = queue.shift(); renderQueue('queueContainer', queue);
        setInfo(`Dequeued ${v}. Size: ${queue.length}`, 'success');
        document.getElementById('statSize').textContent = queue.length;
    };
    window.qClear = () => { queue = []; renderQueue('queueContainer', queue); setInfo('Cleared.'); document.getElementById('statSize').textContent = 0; };
});

// ===== PEEK FRONT =====
registerVisualizer('queue-peek-front', () => {
    return createVisualizerPage('Peek Front', 'View the front element without removing it.',
        `<div class="control-group"><label>Value</label><input type="number" id="qVal" placeholder="Enter number"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="qEnqueue()">Enqueue</button>
            <button class="btn btn-error btn-block" onclick="qDequeue()">Dequeue</button>
        </div>
        <button class="btn btn-primary btn-block" onclick="qPeek()">Peek Front</button>`,
        `<div class="queue-container" id="queueContainer"></div>
        <div id="vizInfo" class="info-box">Click Peek Front to see the front element.</div>`
    );
}, () => {
    queue = []; renderQueue('queueContainer', queue);
    window.qEnqueue = () => { const v = document.getElementById('qVal').value; if (v === '') return; queue.push(parseInt(v)); renderQueue('queueContainer', queue); document.getElementById('qVal').value = ''; setInfo(`Enqueued ${v}.`); };
    window.qDequeue = () => { if (!queue.length) { setInfo('Empty!', 'error'); return; } queue.shift(); renderQueue('queueContainer', queue); setInfo('Dequeued.'); };
    window.qPeek = () => { if (!queue.length) { setInfo('Queue is empty!', 'error'); return; } setInfo(`Front element: ${queue[0]}`, 'success'); };
});

// ===== ISEMPTY =====
registerVisualizer('queue-isempty', () => {
    return createVisualizerPage('isEmpty', 'Check if queue has no elements.',
        `<div class="control-group"><label>Value</label><input type="number" id="qVal" placeholder="Number"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="qEnqueue()">Enqueue</button>
            <button class="btn btn-error btn-block" onclick="qDequeue()">Dequeue</button>
        </div>
        <button class="btn btn-primary btn-block" onclick="checkQEmpty()">Check isEmpty</button>`,
        `<div class="queue-container" id="queueContainer"></div>
        <div id="vizInfo" class="info-box">Click Check isEmpty.</div>`
    );
}, () => {
    queue = []; renderQueue('queueContainer', queue);
    window.qEnqueue = () => { const v = document.getElementById('qVal').value; if (v === '') return; queue.push(parseInt(v)); renderQueue('queueContainer', queue); document.getElementById('qVal').value = ''; };
    window.qDequeue = () => { if (!queue.length) return; queue.shift(); renderQueue('queueContainer', queue); };
    window.checkQEmpty = () => { setInfo(queue.length === 0 ? 'TRUE - Queue is empty!' : `FALSE - Queue has ${queue.length} elements.`, queue.length === 0 ? 'warning' : 'success'); };
});

// ===== ISFULL =====
registerVisualizer('queue-isfull', () => {
    return createVisualizerPage('isFull', 'Check if queue has reached max capacity.',
        `<div class="control-group"><label>Value</label><input type="number" id="qVal" placeholder="Number"></div>
        <div class="control-group"><label>Max Size</label><input type="number" id="qMax" value="5"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="qEnqueue()">Enqueue</button>
            <button class="btn btn-error btn-block" onclick="qDequeue()">Dequeue</button>
        </div>
        <button class="btn btn-primary btn-block" onclick="checkQFull()">Check isFull</button>`,
        `<div class="queue-container" id="queueContainer"></div>
        <div id="vizInfo" class="info-box">Click Check isFull.</div>`
    );
}, () => {
    queue = []; renderQueue('queueContainer', queue);
    window.qEnqueue = () => {
        const max = parseInt(document.getElementById('qMax').value) || 5;
        if (queue.length >= max) { setInfo('Queue is full!', 'error'); return; }
        const v = document.getElementById('qVal').value; if (v === '') return;
        queue.push(parseInt(v)); renderQueue('queueContainer', queue); document.getElementById('qVal').value = '';
    };
    window.qDequeue = () => { if (!queue.length) return; queue.shift(); renderQueue('queueContainer', queue); };
    window.checkQFull = () => {
        const max = parseInt(document.getElementById('qMax').value) || 5;
        setInfo(queue.length >= max ? `TRUE - Full! (${queue.length}/${max})` : `FALSE - Not full. (${queue.length}/${max})`, queue.length >= max ? 'warning' : 'success');
    };
});

// ===== SINGLE ENDED QUEUE =====
registerVisualizer('queue-single-ended-queue', () => {
    return createVisualizerPage('Single Ended Queue', 'Standard queue - enqueue at rear, dequeue from front only.',
        `<div class="control-group"><label>Value</label><input type="number" id="qVal" placeholder="Number"></div>
        <div class="control-row">
            <button class="btn btn-success btn-block" onclick="qEnqueue()">Enqueue (Rear)</button>
            <button class="btn btn-error btn-block" onclick="qDequeue()">Dequeue (Front)</button>
        </div>`,
        `<div class="queue-container" id="queueContainer"></div>
        <div id="vizInfo" class="info-box">Standard single-ended queue operations.</div>
        <div class="stats-row"><div class="stat-item"><div class="stat-value" id="statSize">0</div><div class="stat-label">Size</div></div></div>`
    );
}, () => {
    queue = []; renderQueue('queueContainer', queue);
    window.qEnqueue = () => { const v = document.getElementById('qVal').value; if (v === '') return; queue.push(parseInt(v)); renderQueue('queueContainer', queue); document.getElementById('qVal').value = ''; setInfo(`Enqueued ${v} at rear.`, 'success'); document.getElementById('statSize').textContent = queue.length; };
    window.qDequeue = () => { if (!queue.length) { setInfo('Empty!', 'error'); return; } const v = queue.shift(); renderQueue('queueContainer', queue); setInfo(`Dequeued ${v} from front.`, 'success'); document.getElementById('statSize').textContent = queue.length; };
});

// ===== DOUBLE ENDED QUEUE =====
registerVisualizer('queue-double-ended-queue', () => {
    return createVisualizerPage('Double Ended Queue (Deque)', 'Add/remove from both front and rear.',
        `<div class="control-group"><label>Value</label><input type="number" id="qVal" placeholder="Number"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="dqAddFront()">Add Front</button>
            <button class="btn btn-primary btn-block" onclick="dqAddRear()">Add Rear</button>
        </div>
        <div class="control-row">
            <button class="btn btn-error btn-block" onclick="dqRemFront()">Remove Front</button>
            <button class="btn btn-warning btn-block" onclick="dqRemRear()">Remove Rear</button>
        </div>`,
        `<div class="queue-container" id="queueContainer"></div>
        <div id="vizInfo" class="info-box">Double-ended queue: add/remove from both ends.</div>`
    );
}, () => {
    queue = []; renderQueue('queueContainer', queue);
    window.dqAddFront = () => { const v = document.getElementById('qVal').value; if (v === '') return; queue.unshift(parseInt(v)); renderQueue('queueContainer', queue); document.getElementById('qVal').value = ''; setInfo(`Added ${v} at front.`, 'success'); };
    window.dqAddRear = () => { const v = document.getElementById('qVal').value; if (v === '') return; queue.push(parseInt(v)); renderQueue('queueContainer', queue); document.getElementById('qVal').value = ''; setInfo(`Added ${v} at rear.`, 'success'); };
    window.dqRemFront = () => { if (!queue.length) { setInfo('Empty!', 'error'); return; } const v = queue.shift(); renderQueue('queueContainer', queue); setInfo(`Removed ${v} from front.`); };
    window.dqRemRear = () => { if (!queue.length) { setInfo('Empty!', 'error'); return; } const v = queue.pop(); renderQueue('queueContainer', queue); setInfo(`Removed ${v} from rear.`); };
});

// ===== CIRCULAR QUEUE =====
registerVisualizer('queue-circular-queue', () => {
    return createVisualizerPage('Circular Queue', 'Queue where rear wraps around to the front, forming a circle.',
        `<div class="control-group"><label>Value</label><input type="number" id="qVal" placeholder="Number"></div>
        <div class="control-group"><label>Size</label><input type="number" id="cqSize" value="6" min="3" max="10"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="cqEnqueue()">Enqueue</button>
            <button class="btn btn-error btn-block" onclick="cqDequeue()">Dequeue</button>
        </div>
        <button class="btn btn-outline btn-block" onclick="cqReset()">Reset</button>`,
        `<div style="text-align:center"><svg id="cqSvg" class="circular-queue-svg" viewBox="0 0 300 300"></svg></div>
        <div id="vizInfo" class="info-box">Circular queue visualization.</div>`
    );
}, () => {
    let size = parseInt(document.getElementById('cqSize')?.value) || 6;
    let slots = new Array(size).fill(null);
    let front = -1, rear = -1;

    function drawCQ() {
        const svg = document.getElementById('cqSvg');
        const cx = 150, cy = 150, r = 100;
        let html = '';
        for (let i = 0; i < size; i++) {
            const angle = (2 * Math.PI / size) * i - Math.PI / 2;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            let fill = slots[i] !== null ? '#2563eb' : '#e5e7eb';
            let textFill = slots[i] !== null ? 'white' : '#666';
            if (i === front && front !== -1) fill = '#22c55e';
            if (i === rear && rear !== -1) fill = '#f59e0b';
            if (i === front && i === rear && front !== -1) fill = '#7c3aed';
            html += `<circle cx="${x}" cy="${y}" r="28" fill="${fill}" stroke="#374151" stroke-width="2"/>`;
            html += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="${textFill}" font-size="14" font-weight="600">${slots[i] !== null ? slots[i] : ''}</text>`;
            html += `<text x="${x}" y="${y + 38}" text-anchor="middle" font-size="10" fill="#9ca3af">${i}</text>`;
            if (i === front && front !== -1) html += `<text x="${x}" y="${y - 36}" text-anchor="middle" font-size="10" fill="#22c55e" font-weight="600">F</text>`;
            if (i === rear && rear !== -1) html += `<text x="${x}" y="${y - 36}" text-anchor="middle" font-size="10" fill="#f59e0b" font-weight="600">R</text>`;
        }
        // Center label
        html += `<text x="${cx}" y="${cy}" text-anchor="middle" font-size="13" fill="var(--text-muted)">Size: ${size}</text>`;
        svg.innerHTML = html;
    }

    drawCQ();

    window.cqEnqueue = () => {
        const v = document.getElementById('qVal').value; if (v === '') return;
        if ((rear + 1) % size === front) { setInfo('Circular Queue is full!', 'error'); return; }
        if (front === -1) { front = 0; rear = 0; }
        else { rear = (rear + 1) % size; }
        slots[rear] = parseInt(v);
        drawCQ();
        document.getElementById('qVal').value = '';
        setInfo(`Enqueued ${v} at position ${rear}.`, 'success');
    };
    window.cqDequeue = () => {
        if (front === -1) { setInfo('Queue is empty!', 'error'); return; }
        const v = slots[front];
        slots[front] = null;
        if (front === rear) { front = -1; rear = -1; }
        else { front = (front + 1) % size; }
        drawCQ();
        setInfo(`Dequeued ${v}.`, 'success');
    };
    window.cqReset = () => {
        size = parseInt(document.getElementById('cqSize')?.value) || 6;
        slots = new Array(size).fill(null);
        front = -1; rear = -1;
        drawCQ(); setInfo('Reset.');
    };
});

// ===== PRIORITY QUEUE =====
registerVisualizer('queue-priority-queue', () => {
    return createVisualizerPage('Priority Queue', 'Elements are dequeued by priority (lower number = higher priority).',
        `<div class="control-group"><label>Value</label><input type="number" id="qVal" placeholder="Value"></div>
        <div class="control-group"><label>Priority (lower = higher)</label><input type="number" id="qPri" value="1" min="0"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="pqEnqueue()">Enqueue</button>
            <button class="btn btn-error btn-block" onclick="pqDequeue()">Dequeue</button>
        </div>
        <button class="btn btn-outline btn-block" onclick="pqClear()">Clear</button>`,
        `<div class="queue-container" id="queueContainer"></div>
        <div id="vizInfo" class="info-box">Add elements with priority values.</div>`
    );
}, () => {
    let pq = [];
    function renderPQ() {
        const el = document.getElementById('queueContainer');
        if (pq.length === 0) { el.innerHTML = '<div style="color:var(--text-muted);padding:40px;text-align:center">Priority Queue is empty</div>'; return; }
        el.innerHTML = pq.map((item, i) => {
            let cls = 'queue-item';
            if (i === 0) cls += ' front';
            return `<div class="${cls}" style="flex-direction:column;gap:2px">
                <div style="font-size:1.1rem">${item.val}</div>
                <div style="font-size:0.7rem;opacity:0.8">P: ${item.pri}</div>
                ${i === 0 ? '<span class="queue-label">HIGHEST</span>' : ''}
            </div>`;
        }).join('');
    }
    renderPQ();
    window.pqEnqueue = () => {
        const v = document.getElementById('qVal').value;
        const p = parseInt(document.getElementById('qPri').value);
        if (v === '') return;
        pq.push({ val: parseInt(v), pri: p });
        pq.sort((a, b) => a.pri - b.pri);
        renderPQ();
        document.getElementById('qVal').value = '';
        setInfo(`Enqueued ${v} with priority ${p}.`, 'success');
    };
    window.pqDequeue = () => {
        if (pq.length === 0) { setInfo('Priority Queue is empty!', 'error'); return; }
        const item = pq.shift();
        renderPQ();
        setInfo(`Dequeued ${item.val} (priority ${item.pri}).`, 'success');
    };
    window.pqClear = () => { pq = []; renderPQ(); setInfo('Cleared.'); };
});

})();

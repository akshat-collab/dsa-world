// ===== Stack Visualizers =====
(function() {

let stack = [];
const MAX = 8;

function renderStack(containerId, st, topHighlight = false) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (st.length === 0) {
        el.innerHTML = '<div style="color:var(--text-muted);padding:40px;text-align:center">Stack is empty</div>';
        return;
    }
    el.innerHTML = st.map((v, i) => {
        const isTop = i === st.length - 1;
        return `<div class="stack-item${isTop ? ' top' : ''}" style="animation-delay:${i*0.05}s">
            ${isTop ? '<span class="stack-label">TOP →</span>' : ''}
            ${v}
        </div>`;
    }).join('');
}

function setInfo(msg, type = '') {
    const el = document.getElementById('vizInfo');
    if (el) { el.className = 'info-box' + (type ? ' ' + type : ''); el.textContent = msg; }
}

// ===== PUSH & POP =====
registerVisualizer('stack-push-pop', () => {
    return createVisualizerPage('Push & Pop', 'LIFO: Last In, First Out. Push adds to top, Pop removes from top.',
        `<div class="control-group">
            <label>Value to Push</label>
            <input type="number" id="pushVal" value="" placeholder="Enter a number">
        </div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="stackPush()">Push</button>
            <button class="btn btn-error btn-block" onclick="stackPop()">Pop</button>
        </div>
        <button class="btn btn-outline btn-block" onclick="stackClear()">Clear</button>
        <div class="control-group" style="margin-top:12px">
            <label>Max Size</label>
            <input type="number" id="stackMax" value="8" min="1" max="15">
        </div>`,
        `<div class="stack-container" id="stackContainer"></div>
        <div id="vizInfo" class="info-box">Push values onto the stack or pop them off.</div>
        <div class="stats-row">
            <div class="stat-item"><div class="stat-value" id="statSize">0</div><div class="stat-label">Size</div></div>
            <div class="stat-item"><div class="stat-value" id="statMax">8</div><div class="stat-label">Capacity</div></div>
        </div>`
    );
}, () => {
    stack = [];
    renderStack('stackContainer', stack);
    const updateStats = () => {
        const se = document.getElementById('statSize');
        const me = document.getElementById('statMax');
        if (se) se.textContent = stack.length;
        if (me) me.textContent = document.getElementById('stackMax')?.value || MAX;
    };
    window.stackPush = () => {
        const max = parseInt(document.getElementById('stackMax').value) || MAX;
        if (stack.length >= max) { setInfo('Stack Overflow! Stack is full.', 'error'); return; }
        const val = document.getElementById('pushVal').value;
        if (val === '') { setInfo('Enter a value to push.', 'warning'); return; }
        stack.push(parseInt(val));
        renderStack('stackContainer', stack);
        setInfo(`Pushed ${val} onto the stack. Size: ${stack.length}`, 'success');
        document.getElementById('pushVal').value = '';
        updateStats();
    };
    window.stackPop = () => {
        if (stack.length === 0) { setInfo('Stack Underflow! Stack is empty.', 'error'); return; }
        const val = stack.pop();
        renderStack('stackContainer', stack);
        setInfo(`Popped ${val} from the stack. Size: ${stack.length}`, 'success');
        updateStats();
    };
    window.stackClear = () => { stack = []; renderStack('stackContainer', stack); setInfo('Stack cleared.'); updateStats(); };
    updateStats();
});

// ===== PEEK =====
registerVisualizer('stack-peek', () => {
    return createVisualizerPage('Peek', 'View the top element without removing it.',
        `<div class="control-group"><label>Value to Push</label><input type="number" id="pushVal" placeholder="Enter a number"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="stackPush()">Push</button>
            <button class="btn btn-error btn-block" onclick="stackPop()">Pop</button>
        </div>
        <button class="btn btn-primary btn-block" onclick="stackPeek()" style="margin-bottom:8px">Peek Top</button>
        <button class="btn btn-outline btn-block" onclick="stackClear()">Clear</button>`,
        `<div class="stack-container" id="stackContainer"></div>
        <div id="vizInfo" class="info-box">Use Peek to see the top element.</div>`
    );
}, () => {
    stack = [];
    renderStack('stackContainer', stack);
    window.stackPush = () => {
        const val = document.getElementById('pushVal').value;
        if (val === '') return;
        if (stack.length >= 8) { setInfo('Stack full!', 'error'); return; }
        stack.push(parseInt(val)); renderStack('stackContainer', stack);
        setInfo(`Pushed ${val}.`, 'success'); document.getElementById('pushVal').value = '';
    };
    window.stackPop = () => {
        if (stack.length === 0) { setInfo('Stack empty!', 'error'); return; }
        const v = stack.pop(); renderStack('stackContainer', stack); setInfo(`Popped ${v}.`);
    };
    window.stackPeek = () => {
        if (stack.length === 0) { setInfo('Stack is empty! Nothing to peek.', 'error'); return; }
        setInfo(`Top element is: ${stack[stack.length - 1]}`, 'success');
    };
    window.stackClear = () => { stack = []; renderStack('stackContainer', stack); setInfo('Cleared.'); };
});

// ===== ISEMPTY =====
registerVisualizer('stack-isempty', () => {
    return createVisualizerPage('isEmpty', 'Check if the stack has no elements.',
        `<div class="control-group"><label>Value</label><input type="number" id="pushVal" placeholder="Enter number"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="stackPush()">Push</button>
            <button class="btn btn-error btn-block" onclick="stackPop()">Pop</button>
        </div>
        <button class="btn btn-primary btn-block" onclick="checkEmpty()">Check isEmpty</button>`,
        `<div class="stack-container" id="stackContainer"></div>
        <div id="vizInfo" class="info-box">Click Check isEmpty.</div>`
    );
}, () => {
    stack = [];
    renderStack('stackContainer', stack);
    window.stackPush = () => { const v = document.getElementById('pushVal').value; if (!v) return; stack.push(parseInt(v)); renderStack('stackContainer', stack); document.getElementById('pushVal').value = ''; setInfo(`Pushed ${v}.`); };
    window.stackPop = () => { if (!stack.length) { setInfo('Empty!', 'error'); return; } stack.pop(); renderStack('stackContainer', stack); setInfo('Popped.'); };
    window.checkEmpty = () => { setInfo(stack.length === 0 ? 'TRUE - Stack is empty!' : `FALSE - Stack has ${stack.length} element(s).`, stack.length === 0 ? 'warning' : 'success'); };
});

// ===== ISFULL =====
registerVisualizer('stack-isfull', () => {
    return createVisualizerPage('isFull', 'Check if the stack has reached its maximum capacity.',
        `<div class="control-group"><label>Value</label><input type="number" id="pushVal" placeholder="Enter number"></div>
        <div class="control-group"><label>Max Size</label><input type="number" id="stackMax" value="5" min="1" max="10"></div>
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-success btn-block" onclick="stackPush()">Push</button>
            <button class="btn btn-error btn-block" onclick="stackPop()">Pop</button>
        </div>
        <button class="btn btn-primary btn-block" onclick="checkFull()">Check isFull</button>`,
        `<div class="stack-container" id="stackContainer"></div>
        <div id="vizInfo" class="info-box">Click Check isFull.</div>`
    );
}, () => {
    stack = [];
    renderStack('stackContainer', stack);
    window.stackPush = () => {
        const max = parseInt(document.getElementById('stackMax').value) || 5;
        if (stack.length >= max) { setInfo('Stack is full!', 'error'); return; }
        const v = document.getElementById('pushVal').value; if (!v) return;
        stack.push(parseInt(v)); renderStack('stackContainer', stack); document.getElementById('pushVal').value = ''; setInfo(`Pushed ${v}. Size: ${stack.length}/${max}`);
    };
    window.stackPop = () => { if (!stack.length) { setInfo('Empty!', 'error'); return; } stack.pop(); renderStack('stackContainer', stack); setInfo('Popped.'); };
    window.checkFull = () => {
        const max = parseInt(document.getElementById('stackMax').value) || 5;
        setInfo(stack.length >= max ? `TRUE - Stack is full! (${stack.length}/${max})` : `FALSE - Stack has room. (${stack.length}/${max})`, stack.length >= max ? 'warning' : 'success');
    };
});

// ===== POSTFIX EVALUATION =====
registerVisualizer('stack-postfix-evaluation', () => {
    return createVisualizerPage('Postfix Evaluation', 'Evaluate postfix (Reverse Polish) expressions using a stack.',
        `<div class="control-group"><label>Expression (space-separated)</label><input type="text" id="exprInput" value="5 3 + 2 *" placeholder="e.g. 5 3 + 2 *"></div>
        <button class="btn btn-primary btn-block" onclick="evalPostfix()">Evaluate</button>
        <button class="btn btn-outline btn-block" style="margin-top:8px" onclick="resetPostfix()">Reset</button>`,
        `<div id="exprDisplay" style="padding:12px;background:var(--bg-tertiary);border-radius:var(--radius-sm);margin-bottom:16px;font-family:monospace;font-size:1.1rem;text-align:center;min-height:40px"></div>
        <div class="stack-container" id="stackContainer" style="min-height:200px"></div>
        <div id="vizInfo" class="info-box">Enter a postfix expression and click Evaluate.</div>`
    );
}, () => {
    stack = [];
    renderStack('stackContainer', stack);
    window.resetPostfix = () => { stack = []; renderStack('stackContainer', stack); setInfo('Reset.'); document.getElementById('exprDisplay').innerHTML = ''; };
    window.evalPostfix = async () => {
        if (AppState.isAnimating) return;
        const expr = document.getElementById('exprInput').value.trim().split(/\s+/);
        stack = []; AppState.isAnimating = true;
        const ops = new Set(['+', '-', '*', '/', '^']);
        for (let idx = 0; idx < expr.length && AppState.isAnimating; idx++) {
            const token = expr[idx];
            // highlight current token
            document.getElementById('exprDisplay').innerHTML = expr.map((t, i) =>
                `<span style="${i === idx ? 'background:#2563eb;color:white;padding:2px 8px;border-radius:4px' : 'padding:2px 4px'}">${t}</span>`
            ).join(' ');
            await sleep(getSpeed());
            if (ops.has(token)) {
                if (stack.length < 2) { setInfo('Error: not enough operands!', 'error'); AppState.isAnimating = false; return; }
                const b = stack.pop(), a = stack.pop();
                let result;
                switch(token) {
                    case '+': result = a + b; break;
                    case '-': result = a - b; break;
                    case '*': result = a * b; break;
                    case '/': result = Math.floor(a / b); break;
                    case '^': result = Math.pow(a, b); break;
                }
                setInfo(`Pop ${a} and ${b}, compute ${a} ${token} ${b} = ${result}, push ${result}`);
                stack.push(result);
            } else {
                const num = parseFloat(token);
                if (isNaN(num)) { setInfo(`Invalid token: ${token}`, 'error'); AppState.isAnimating = false; return; }
                stack.push(num);
                setInfo(`Push operand ${num} onto stack`);
            }
            renderStack('stackContainer', stack);
            await sleep(getSpeed());
        }
        if (stack.length === 1) setInfo(`Result: ${stack[0]}`, 'success');
        else setInfo('Invalid expression.', 'error');
        AppState.isAnimating = false;
    };
});

// ===== PREFIX EVALUATION =====
registerVisualizer('stack-prefix-evaluation', () => {
    return createVisualizerPage('Prefix Evaluation', 'Evaluate prefix (Polish) expressions by scanning right to left.',
        `<div class="control-group"><label>Expression (space-separated)</label><input type="text" id="exprInput" value="* + 5 3 2" placeholder="e.g. * + 5 3 2"></div>
        <button class="btn btn-primary btn-block" onclick="evalPrefix()">Evaluate</button>
        <button class="btn btn-outline btn-block" style="margin-top:8px" onclick="resetPrefix()">Reset</button>`,
        `<div id="exprDisplay" style="padding:12px;background:var(--bg-tertiary);border-radius:var(--radius-sm);margin-bottom:16px;font-family:monospace;font-size:1.1rem;text-align:center;min-height:40px"></div>
        <div class="stack-container" id="stackContainer" style="min-height:200px"></div>
        <div id="vizInfo" class="info-box">Enter a prefix expression and click Evaluate.</div>`
    );
}, () => {
    stack = [];
    renderStack('stackContainer', stack);
    window.resetPrefix = () => { stack = []; renderStack('stackContainer', stack); setInfo('Reset.'); document.getElementById('exprDisplay').innerHTML = ''; };
    window.evalPrefix = async () => {
        if (AppState.isAnimating) return;
        const expr = document.getElementById('exprInput').value.trim().split(/\s+/);
        stack = []; AppState.isAnimating = true;
        const ops = new Set(['+', '-', '*', '/', '^']);
        for (let idx = expr.length - 1; idx >= 0 && AppState.isAnimating; idx--) {
            const token = expr[idx];
            document.getElementById('exprDisplay').innerHTML = expr.map((t, i) =>
                `<span style="${i === idx ? 'background:#2563eb;color:white;padding:2px 8px;border-radius:4px' : 'padding:2px 4px'}">${t}</span>`
            ).join(' ');
            await sleep(getSpeed());
            if (ops.has(token)) {
                if (stack.length < 2) { setInfo('Error: not enough operands!', 'error'); AppState.isAnimating = false; return; }
                const a = stack.pop(), b = stack.pop();
                let result;
                switch(token) {
                    case '+': result = a + b; break;
                    case '-': result = a - b; break;
                    case '*': result = a * b; break;
                    case '/': result = Math.floor(a / b); break;
                    case '^': result = Math.pow(a, b); break;
                }
                setInfo(`Pop ${a} and ${b}, compute ${a} ${token} ${b} = ${result}, push ${result}`);
                stack.push(result);
            } else {
                const num = parseFloat(token);
                if (isNaN(num)) { setInfo(`Invalid token: ${token}`, 'error'); AppState.isAnimating = false; return; }
                stack.push(num);
                setInfo(`Push operand ${num} onto stack`);
            }
            renderStack('stackContainer', stack);
            await sleep(getSpeed());
        }
        if (stack.length === 1) setInfo(`Result: ${stack[0]}`, 'success');
        else setInfo('Invalid expression.', 'error');
        AppState.isAnimating = false;
    };
});

})();

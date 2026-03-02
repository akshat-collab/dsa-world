// ===== Array Visualizers =====
(function() {

// Shared array state
let arr = [];
let comparisons = 0, swaps = 0;

function renderBars(container, array, highlights = {}) {
    const max = Math.max(...array, 1);
    container.innerHTML = array.map((v, i) => {
        let cls = 'array-bar';
        if (highlights.sorted && highlights.sorted.includes(i)) cls += ' sorted';
        if (highlights.comparing && highlights.comparing.includes(i)) cls += ' comparing';
        if (highlights.swapping && highlights.swapping.includes(i)) cls += ' swapping';
        if (highlights.found !== undefined && highlights.found === i) cls += ' found';
        if (highlights.current !== undefined && highlights.current === i) cls += ' current';
        if (highlights.pivot !== undefined && highlights.pivot === i) cls += ' pivot';
        if (highlights.searching && highlights.searching.includes(i)) cls += ' searching';
        const h = (v / max) * 100;
        return `<div class="${cls}" style="height:${h}%"><span class="bar-value">${v}</span></div>`;
    }).join('');
}

function setInfo(msg, type = '') {
    const el = document.getElementById('vizInfo');
    if (el) { el.className = 'info-box' + (type ? ' ' + type : ''); el.textContent = msg; }
}

function setStats(c, s) {
    const ce = document.getElementById('statComparisons');
    const se = document.getElementById('statSwaps');
    if (ce) ce.textContent = c;
    if (se) se.textContent = s;
}

function getArr() {
    const input = document.getElementById('arrInput');
    if (input && input.value.trim()) {
        return input.value.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
    }
    return generateRandomArray(15, 80);
}

function controlsHTML(extra = '') {
    return `
        <div class="control-group">
            <label>Array</label>
            <input type="text" id="arrInput" placeholder="e.g. 42,17,56,3,88 (or leave empty for random)">
        </div>
        ${extra}
        <div class="control-row" style="margin-bottom:8px">
            <button class="btn btn-outline btn-block" onclick="vizRandomize()">Random</button>
            <button class="btn btn-primary btn-block" id="btnStart" onclick="vizStart()">Start</button>
        </div>
        <button class="btn btn-error btn-block" onclick="vizReset()">Reset</button>
    `;
}

function vizHTML() {
    return `
        <div class="array-container" id="arrayContainer"></div>
        <div id="vizInfo" class="info-box">Click Start to begin.</div>
        <div class="stats-row">
            <div class="stat-item"><div class="stat-value" id="statComparisons">0</div><div class="stat-label">Comparisons</div></div>
            <div class="stat-item"><div class="stat-value" id="statSwaps">0</div><div class="stat-label">Swaps</div></div>
        </div>
    `;
}

// ===== LINEAR SEARCH =====
let lsTarget = 0;
registerVisualizer('array-linear-search', () => {
    return createVisualizerPage('Linear Search', 'Search each element sequentially until the target is found.',
        controlsHTML('<div class="control-group"><label>Target Value</label><input type="number" id="searchTarget" value="42"></div>'),
        vizHTML()
    );
}, () => {
    arr = getArr();
    comparisons = swaps = 0;
    renderBars(document.getElementById('arrayContainer'), arr);
    window.vizRandomize = () => { arr = generateRandomArray(15, 80); document.getElementById('arrInput').value = arr.join(','); renderBars(document.getElementById('arrayContainer'), arr); setInfo('New random array generated.'); comparisons = swaps = 0; setStats(0, 0); };
    window.vizReset = () => { stopAnimation(); arr = getArr(); comparisons = swaps = 0; setStats(0, 0); renderBars(document.getElementById('arrayContainer'), arr); setInfo('Reset. Click Start.'); };
    window.vizStart = async () => {
        if (AppState.isAnimating) return;
        arr = getArr(); document.getElementById('arrInput').value = arr.join(',');
        lsTarget = parseInt(document.getElementById('searchTarget').value) || 42;
        AppState.isAnimating = true; comparisons = 0;
        const container = document.getElementById('arrayContainer');
        for (let i = 0; i < arr.length; i++) {
            if (!AppState.isAnimating) return;
            comparisons++;
            setStats(comparisons, 0);
            renderBars(container, arr, { current: i });
            setInfo(`Checking index ${i}: ${arr[i]} === ${lsTarget}?`);
            await sleep(getSpeed());
            if (arr[i] === lsTarget) {
                renderBars(container, arr, { found: i });
                setInfo(`Found ${lsTarget} at index ${i}!`, 'success');
                AppState.isAnimating = false;
                return;
            }
        }
        renderBars(container, arr);
        setInfo(`${lsTarget} not found in the array.`, 'error');
        AppState.isAnimating = false;
    };
});

// ===== BINARY SEARCH =====
registerVisualizer('array-binary-search', () => {
    return createVisualizerPage('Binary Search', 'Efficiently search a sorted array by repeatedly dividing in half.',
        controlsHTML('<div class="control-group"><label>Target Value</label><input type="number" id="searchTarget" value="42"></div>'),
        vizHTML()
    );
}, () => {
    arr = getArr().sort((a, b) => a - b);
    document.getElementById('arrInput').value = arr.join(',');
    comparisons = swaps = 0;
    renderBars(document.getElementById('arrayContainer'), arr);
    window.vizRandomize = () => { arr = generateRandomArray(15, 80).sort((a, b) => a - b); document.getElementById('arrInput').value = arr.join(','); renderBars(document.getElementById('arrayContainer'), arr); setInfo('New sorted random array.'); comparisons = 0; setStats(0, 0); };
    window.vizReset = () => { stopAnimation(); arr = getArr().sort((a, b) => a - b); document.getElementById('arrInput').value = arr.join(','); comparisons = 0; setStats(0, 0); renderBars(document.getElementById('arrayContainer'), arr); setInfo('Reset.'); };
    window.vizStart = async () => {
        if (AppState.isAnimating) return;
        arr = getArr().sort((a, b) => a - b);
        document.getElementById('arrInput').value = arr.join(',');
        const target = parseInt(document.getElementById('searchTarget').value) || 42;
        AppState.isAnimating = true; comparisons = 0;
        let lo = 0, hi = arr.length - 1;
        const container = document.getElementById('arrayContainer');
        while (lo <= hi && AppState.isAnimating) {
            const mid = Math.floor((lo + hi) / 2);
            comparisons++; setStats(comparisons, 0);
            const highlights = { searching: [] };
            for (let i = lo; i <= hi; i++) highlights.searching.push(i);
            highlights.current = mid;
            renderBars(container, arr, highlights);
            setInfo(`lo=${lo}, hi=${hi}, mid=${mid} → arr[${mid}]=${arr[mid]} vs ${target}`);
            await sleep(getSpeed());
            if (arr[mid] === target) {
                renderBars(container, arr, { found: mid });
                setInfo(`Found ${target} at index ${mid}!`, 'success');
                AppState.isAnimating = false; return;
            } else if (arr[mid] < target) { lo = mid + 1; }
            else { hi = mid - 1; }
        }
        renderBars(container, arr);
        setInfo(`${target} not found.`, 'error');
        AppState.isAnimating = false;
    };
});

// ===== BUBBLE SORT =====
registerVisualizer('array-bubble-sort', () => {
    return createVisualizerPage('Bubble Sort', 'Repeatedly swap adjacent elements if they are in wrong order. O(n²) time.',
        controlsHTML(), vizHTML());
}, () => {
    arr = getArr(); comparisons = swaps = 0;
    renderBars(document.getElementById('arrayContainer'), arr);
    window.vizRandomize = () => { arr = generateRandomArray(15, 80); document.getElementById('arrInput').value = arr.join(','); renderBars(document.getElementById('arrayContainer'), arr); setInfo('New array.'); comparisons = swaps = 0; setStats(0, 0); };
    window.vizReset = () => { stopAnimation(); arr = getArr(); comparisons = swaps = 0; setStats(0, 0); renderBars(document.getElementById('arrayContainer'), arr); setInfo('Reset.'); };
    window.vizStart = async () => {
        if (AppState.isAnimating) return;
        arr = getArr(); document.getElementById('arrInput').value = arr.join(',');
        AppState.isAnimating = true; comparisons = swaps = 0;
        const n = arr.length, container = document.getElementById('arrayContainer');
        const sorted = [];
        for (let i = 0; i < n - 1 && AppState.isAnimating; i++) {
            for (let j = 0; j < n - i - 1 && AppState.isAnimating; j++) {
                comparisons++; setStats(comparisons, swaps);
                renderBars(container, arr, { comparing: [j, j + 1], sorted });
                setInfo(`Comparing arr[${j}]=${arr[j]} and arr[${j+1}]=${arr[j+1]}`);
                await sleep(getSpeed());
                if (arr[j] > arr[j + 1]) {
                    [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                    swaps++; setStats(comparisons, swaps);
                    renderBars(container, arr, { swapping: [j, j + 1], sorted });
                    setInfo(`Swapped ${arr[j+1]} and ${arr[j]}`);
                    await sleep(getSpeed() / 2);
                }
            }
            sorted.unshift(n - 1 - i);
        }
        sorted.unshift(0);
        renderBars(container, arr, { sorted: arr.map((_, i) => i) });
        setInfo(`Sorted! ${comparisons} comparisons, ${swaps} swaps.`, 'success');
        AppState.isAnimating = false;
    };
});

// ===== SELECTION SORT =====
registerVisualizer('array-selection-sort', () => {
    return createVisualizerPage('Selection Sort', 'Find the minimum element and place it at the beginning. O(n²) time.',
        controlsHTML(), vizHTML());
}, () => {
    arr = getArr(); comparisons = swaps = 0;
    renderBars(document.getElementById('arrayContainer'), arr);
    window.vizRandomize = () => { arr = generateRandomArray(15, 80); document.getElementById('arrInput').value = arr.join(','); renderBars(document.getElementById('arrayContainer'), arr); comparisons = swaps = 0; setStats(0, 0); setInfo('New array.'); };
    window.vizReset = () => { stopAnimation(); arr = getArr(); comparisons = swaps = 0; setStats(0, 0); renderBars(document.getElementById('arrayContainer'), arr); setInfo('Reset.'); };
    window.vizStart = async () => {
        if (AppState.isAnimating) return;
        arr = getArr(); document.getElementById('arrInput').value = arr.join(',');
        AppState.isAnimating = true; comparisons = swaps = 0;
        const n = arr.length, container = document.getElementById('arrayContainer');
        const sorted = [];
        for (let i = 0; i < n - 1 && AppState.isAnimating; i++) {
            let minIdx = i;
            renderBars(container, arr, { current: i, sorted });
            setInfo(`Finding minimum from index ${i} to ${n-1}`);
            await sleep(getSpeed());
            for (let j = i + 1; j < n && AppState.isAnimating; j++) {
                comparisons++; setStats(comparisons, swaps);
                renderBars(container, arr, { comparing: [minIdx, j], current: i, sorted });
                setInfo(`Comparing arr[${minIdx}]=${arr[minIdx]} and arr[${j}]=${arr[j]}`);
                await sleep(getSpeed());
                if (arr[j] < arr[minIdx]) minIdx = j;
            }
            if (minIdx !== i) {
                [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
                swaps++; setStats(comparisons, swaps);
                renderBars(container, arr, { swapping: [i, minIdx], sorted });
                setInfo(`Swapped arr[${i}] and arr[${minIdx}]`);
                await sleep(getSpeed());
            }
            sorted.push(i);
        }
        sorted.push(arr.length - 1);
        renderBars(container, arr, { sorted: arr.map((_, i) => i) });
        setInfo(`Sorted! ${comparisons} comparisons, ${swaps} swaps.`, 'success');
        AppState.isAnimating = false;
    };
});

// ===== INSERTION SORT =====
registerVisualizer('array-insertion-sort', () => {
    return createVisualizerPage('Insertion Sort', 'Build the sorted array one item at a time. O(n²) time.',
        controlsHTML(), vizHTML());
}, () => {
    arr = getArr(); comparisons = swaps = 0;
    renderBars(document.getElementById('arrayContainer'), arr);
    window.vizRandomize = () => { arr = generateRandomArray(15, 80); document.getElementById('arrInput').value = arr.join(','); renderBars(document.getElementById('arrayContainer'), arr); comparisons = swaps = 0; setStats(0, 0); setInfo('New array.'); };
    window.vizReset = () => { stopAnimation(); arr = getArr(); comparisons = swaps = 0; setStats(0, 0); renderBars(document.getElementById('arrayContainer'), arr); setInfo('Reset.'); };
    window.vizStart = async () => {
        if (AppState.isAnimating) return;
        arr = getArr(); document.getElementById('arrInput').value = arr.join(',');
        AppState.isAnimating = true; comparisons = swaps = 0;
        const n = arr.length, container = document.getElementById('arrayContainer');
        const sorted = [0];
        for (let i = 1; i < n && AppState.isAnimating; i++) {
            let key = arr[i], j = i - 1;
            renderBars(container, arr, { current: i, sorted });
            setInfo(`Inserting arr[${i}]=${key} into sorted portion`);
            await sleep(getSpeed());
            while (j >= 0 && arr[j] > key && AppState.isAnimating) {
                comparisons++; swaps++; setStats(comparisons, swaps);
                arr[j + 1] = arr[j];
                renderBars(container, arr, { swapping: [j, j + 1], sorted });
                setInfo(`Shifting arr[${j}]=${arr[j]} right`);
                await sleep(getSpeed());
                j--;
            }
            arr[j + 1] = key;
            sorted.push(i);
            renderBars(container, arr, { sorted });
            await sleep(getSpeed() / 2);
        }
        renderBars(container, arr, { sorted: arr.map((_, i) => i) });
        setInfo(`Sorted! ${comparisons} comparisons, ${swaps} shifts.`, 'success');
        AppState.isAnimating = false;
    };
});

// ===== MERGE SORT =====
registerVisualizer('array-merge-sort', () => {
    return createVisualizerPage('Merge Sort', 'Divide and conquer. Split array, sort halves, merge. O(n log n) time.',
        controlsHTML(), vizHTML());
}, () => {
    arr = getArr(); comparisons = swaps = 0;
    renderBars(document.getElementById('arrayContainer'), arr);
    window.vizRandomize = () => { arr = generateRandomArray(15, 80); document.getElementById('arrInput').value = arr.join(','); renderBars(document.getElementById('arrayContainer'), arr); comparisons = swaps = 0; setStats(0, 0); setInfo('New array.'); };
    window.vizReset = () => { stopAnimation(); arr = getArr(); comparisons = swaps = 0; setStats(0, 0); renderBars(document.getElementById('arrayContainer'), arr); setInfo('Reset.'); };
    window.vizStart = async () => {
        if (AppState.isAnimating) return;
        arr = getArr(); document.getElementById('arrInput').value = arr.join(',');
        AppState.isAnimating = true; comparisons = swaps = 0;
        const container = document.getElementById('arrayContainer');
        async function mergeSort(lo, hi) {
            if (lo >= hi || !AppState.isAnimating) return;
            const mid = Math.floor((lo + hi) / 2);
            setInfo(`Dividing: [${lo}..${mid}] and [${mid+1}..${hi}]`);
            const searching = [];
            for (let i = lo; i <= hi; i++) searching.push(i);
            renderBars(container, arr, { searching });
            await sleep(getSpeed());
            await mergeSort(lo, mid);
            await mergeSort(mid + 1, hi);
            await merge(lo, mid, hi);
        }
        async function merge(lo, mid, hi) {
            if (!AppState.isAnimating) return;
            const left = arr.slice(lo, mid + 1), right = arr.slice(mid + 1, hi + 1);
            let i = 0, j = 0, k = lo;
            setInfo(`Merging [${lo}..${mid}] and [${mid+1}..${hi}]`);
            while (i < left.length && j < right.length && AppState.isAnimating) {
                comparisons++; setStats(comparisons, swaps);
                if (left[i] <= right[j]) { arr[k] = left[i]; i++; }
                else { arr[k] = right[j]; j++; swaps++; }
                renderBars(container, arr, { comparing: [k], sorted: [] });
                setStats(comparisons, swaps);
                await sleep(getSpeed());
                k++;
            }
            while (i < left.length) { arr[k] = left[i]; i++; k++; }
            while (j < right.length) { arr[k] = right[j]; j++; k++; }
            const merged = [];
            for (let x = lo; x <= hi; x++) merged.push(x);
            renderBars(container, arr, { sorted: merged });
            await sleep(getSpeed());
        }
        await mergeSort(0, arr.length - 1);
        renderBars(container, arr, { sorted: arr.map((_, i) => i) });
        setInfo(`Sorted! ${comparisons} comparisons.`, 'success');
        AppState.isAnimating = false;
    };
});

// ===== QUICK SORT =====
registerVisualizer('array-quick-sort', () => {
    return createVisualizerPage('Quick Sort', 'Pick a pivot, partition around it, recurse. O(n log n) avg time.',
        controlsHTML(), vizHTML());
}, () => {
    arr = getArr(); comparisons = swaps = 0;
    renderBars(document.getElementById('arrayContainer'), arr);
    window.vizRandomize = () => { arr = generateRandomArray(15, 80); document.getElementById('arrInput').value = arr.join(','); renderBars(document.getElementById('arrayContainer'), arr); comparisons = swaps = 0; setStats(0, 0); setInfo('New array.'); };
    window.vizReset = () => { stopAnimation(); arr = getArr(); comparisons = swaps = 0; setStats(0, 0); renderBars(document.getElementById('arrayContainer'), arr); setInfo('Reset.'); };
    window.vizStart = async () => {
        if (AppState.isAnimating) return;
        arr = getArr(); document.getElementById('arrInput').value = arr.join(',');
        AppState.isAnimating = true; comparisons = swaps = 0;
        const container = document.getElementById('arrayContainer');
        const sortedIndices = new Set();
        async function quickSort(lo, hi) {
            if (lo >= hi || !AppState.isAnimating) { if (lo === hi) sortedIndices.add(lo); return; }
            const pivotIdx = await partition(lo, hi);
            sortedIndices.add(pivotIdx);
            await quickSort(lo, pivotIdx - 1);
            await quickSort(pivotIdx + 1, hi);
        }
        async function partition(lo, hi) {
            const pivot = arr[hi];
            renderBars(container, arr, { pivot: hi, sorted: [...sortedIndices] });
            setInfo(`Pivot = arr[${hi}] = ${pivot}`);
            await sleep(getSpeed());
            let i = lo - 1;
            for (let j = lo; j < hi && AppState.isAnimating; j++) {
                comparisons++; setStats(comparisons, swaps);
                renderBars(container, arr, { comparing: [j], pivot: hi, sorted: [...sortedIndices] });
                setInfo(`Comparing arr[${j}]=${arr[j]} with pivot ${pivot}`);
                await sleep(getSpeed());
                if (arr[j] < pivot) {
                    i++;
                    [arr[i], arr[j]] = [arr[j], arr[i]];
                    swaps++; setStats(comparisons, swaps);
                    renderBars(container, arr, { swapping: [i, j], pivot: hi, sorted: [...sortedIndices] });
                    await sleep(getSpeed() / 2);
                }
            }
            [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
            swaps++; setStats(comparisons, swaps);
            return i + 1;
        }
        await quickSort(0, arr.length - 1);
        renderBars(container, arr, { sorted: arr.map((_, i) => i) });
        setInfo(`Sorted! ${comparisons} comparisons, ${swaps} swaps.`, 'success');
        AppState.isAnimating = false;
    };
});

})();

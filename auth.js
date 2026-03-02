// ===== AlgoForge - Local Auth =====
const AUTH_KEYS = { users: 'algoforge_users', session: 'algoforge_session' };

async function hashPassword(pwd) {
    const enc = new TextEncoder().encode(pwd);
    const hash = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function getUsers() {
    try {
        const data = localStorage.getItem(AUTH_KEYS.users);
        return data ? JSON.parse(data) : {};
    } catch { return {}; }
}

function saveUsers(users) {
    localStorage.setItem(AUTH_KEYS.users, JSON.stringify(users));
}

function getSession() {
    return localStorage.getItem(AUTH_KEYS.session);
}

function setSession(email) {
    if (email) localStorage.setItem(AUTH_KEYS.session, email);
    else localStorage.removeItem(AUTH_KEYS.session);
}

function isLoggedIn() {
    return !!getSession();
}

async function signUp(email, password, name) {
    const users = getUsers();
    const key = email.toLowerCase().trim();
    if (users[key]) return { ok: false, msg: 'Email already registered.' };
    if (!email || !password || password.length < 4) return { ok: false, msg: 'Email and password (min 4 chars) required.' };
    const hash = await hashPassword(password);
    users[key] = { hash, name: (name || email).trim() };
    saveUsers(users);
    setSession(key);
    return { ok: true };
}

async function login(email, password) {
    const users = getUsers();
    const key = email.toLowerCase().trim();
    const user = users[key];
    if (!user) return { ok: false, msg: 'Invalid email or password.' };
    const hash = await hashPassword(password);
    if (hash !== user.hash) return { ok: false, msg: 'Invalid email or password.' };
    setSession(key);
    return { ok: true };
}

function logout() {
    setSession(null);
}

// UI helpers
function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('signUpForm').style.display = 'none';
    document.getElementById('loginError').textContent = '';
    document.getElementById('signUpError').textContent = '';
}
function showSignUp() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signUpForm').style.display = 'block';
    document.getElementById('loginError').textContent = '';
    document.getElementById('signUpError').textContent = '';
}
async function doLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errEl = document.getElementById('loginError');
    const r = await login(email, password);
    if (r.ok) initApp();
    else errEl.textContent = r.msg;
}
async function doSignUp() {
    const name = document.getElementById('signUpName').value;
    const email = document.getElementById('signUpEmail').value;
    const password = document.getElementById('signUpPassword').value;
    const errEl = document.getElementById('signUpError');
    const r = await signUp(email, password, name || email);
    if (r.ok) initApp();
    else errEl.textContent = r.msg;
}
function doLogout() {
    logout();
    document.getElementById('authScreen').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
    showLogin();
}
function initApp() {
    document.getElementById('authScreen').style.display = 'none';
    document.getElementById('appContainer').style.display = 'block';
    if (typeof initTheme === 'function') initTheme();
    if (typeof initSidebar === 'function') initSidebar();
    const hash = window.location.hash.slice(1);
    if (typeof navigateTo === 'function') navigateTo(hash || 'home');
}

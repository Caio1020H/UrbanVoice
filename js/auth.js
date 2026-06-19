/* ═══════════════════════════════════════════════════════════════
   URBAN VOICE — AUTH
   auth.js — login, register, session management
═══════════════════════════════════════════════════════════════ */

const SESSION_KEY = 'uv_session';

/* ─────────────────────────────────────────
   SESSION
───────────────────────────────────────── */
function getCurrentUser() {
  try {
    const data = sessionStorage.getItem(SESSION_KEY);
    if (!data) return null;
    const session = JSON.parse(data);
    // Refresh from localStorage for latest data
    return getUserById(session.id) || null;
  } catch { return null; }
}

function setSession(user) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id }));
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

function isLoggedIn() {
  return getCurrentUser() !== null;
}

/* ─────────────────────────────────────────
   HANDLERS
───────────────────────────────────────── */
function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');

  const user = getUserByEmail(email);
  if (!user || user.password !== password) {
    errEl.textContent = 'E-mail ou senha incorretos.';
    errEl.classList.remove('hidden');
    return;
  }

  errEl.classList.add('hidden');
  setSession(user);
  hideAuthOverlay();
  initApp();
}

function handleRegister(event) {
  event.preventDefault();
  const name         = document.getElementById('reg-name').value.trim();
  const email        = document.getElementById('reg-email').value.trim();
  const password     = document.getElementById('reg-password').value;
  const neighborhood = document.getElementById('reg-neighborhood').value.trim();
  const errEl        = document.getElementById('register-error');

  if (getUserByEmail(email)) {
    errEl.textContent = 'Este e-mail já está em uso.';
    errEl.classList.remove('hidden');
    return;
  }

  const newUser = {
    id: generateId(),
    name,
    email,
    password,
    neighborhood: neighborhood || 'São Paulo',
    createdAt: new Date().toISOString(),
    reputation: 50,
    validatedCount: 0,
    reportsCount: 0,
  };

  addUser(newUser);
  errEl.classList.add('hidden');
  setSession(newUser);
  hideAuthOverlay();
  initApp();
}

function handleLogout() {
  clearSession();
  showAuthOverlay();
}

/* ─────────────────────────────────────────
   UI
───────────────────────────────────────── */
function switchAuthTab(tab) {
  const loginForm    = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabLogin     = document.getElementById('tab-login');
  const tabRegister  = document.getElementById('tab-register');

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
  } else {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabRegister.classList.add('active');
  }
}

function showAuthOverlay() {
  document.getElementById('auth-overlay').classList.remove('hidden');
  document.getElementById('app-header').classList.add('hidden');
  document.getElementById('bottom-nav').classList.add('hidden');
}

function hideAuthOverlay() {
  document.getElementById('auth-overlay').classList.add('hidden');
  document.getElementById('app-header').classList.remove('hidden');
  document.getElementById('bottom-nav').classList.remove('hidden');
}

/* ─────────────────────────────────────────
   REPUTATION HELPERS
───────────────────────────────────────── */
function getReputationLevel(reputation) {
  if (reputation >= 90) return { label: 'Verificador Expert', color: '#FFD700', emoji: '⭐' };
  if (reputation >= 70) return { label: 'Cidadão Ativo', color: '#6366F1', emoji: '🏅' };
  if (reputation >= 50) return { label: 'Colaborador', color: '#F97316', emoji: '🔥' };
  if (reputation >= 30) return { label: 'Iniciante', color: '#22C55E', emoji: '🌱' };
  return { label: 'Novo Usuário', color: '#94A3B8', emoji: '👤' };
}

function awardReputation(userId, points) {
  const user = getUserById(userId);
  if (!user) return;
  user.reputation = Math.min(100, (user.reputation || 50) + points);
  updateUser(user);
}

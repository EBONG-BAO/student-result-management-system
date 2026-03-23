export function getToken() { return localStorage.getItem('srms_token'); }
export function getUser() { return JSON.parse(localStorage.getItem('srms_user') || 'null'); }
export function setAuth(token, user) { localStorage.setItem('srms_token', token); localStorage.setItem('srms_user', JSON.stringify(user)); }
export function clearAuth() { localStorage.removeItem('srms_token'); localStorage.removeItem('srms_user'); }
export function requireAuth() { if (!getToken()) { window.location.href = '/frontend/pages/login.html'; return false; } return true; }
export function logout() { clearAuth(); window.location.href = '/frontend/pages/login.html'; }

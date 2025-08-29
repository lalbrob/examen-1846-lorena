// tiny helpers
const tokenKey = 'token';
const getToken = () => localStorage.getItem(tokenKey);
const setToken = (t) => localStorage.setItem(tokenKey, t);
const clearToken = () => localStorage.removeItem(tokenKey);

const API = {
  login: (body) =>
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }),
  me: () =>
    fetch('/api/users/me', {
      headers: { Authorization: `Bearer ${getToken()}` }
    })
};

// if already logged in, bounce to tasks page
(async function boot() {
  if (!getToken()) return;
  const res = await API.me();
  if (res.ok) window.location.href = '/tasks.html';
})();

// login form
const form = document.getElementById('login-form');
const errEl = document.getElementById('login-error');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.textContent = '';
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    const res = await API.login({ username, password });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      errEl.textContent = data.error || 'Login failed';
      return;
    }
    setToken(data.token);
    // go to tasks page
    window.location.href = '/tasks.html';
  });
}

// export a logout helper for other pages (optional)
export function logoutAndGoHome() {
  clearToken();
  window.location.href = '/';
}

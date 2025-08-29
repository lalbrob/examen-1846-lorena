const API = {
  register: (body) =>
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
};

const form = document.getElementById('register-form');
const errorEl = document.getElementById('register-error');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorEl.textContent = '';
  const username = document.getElementById('reg-username').value.trim();
  const password = document.getElementById('reg-password').value;

  const res = await API.register({ username, password });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    errorEl.textContent = data.error || 'Registration failed';
    return;
  }
  // Auto-login after register
  localStorage.setItem('token', data.token);
  window.location.href = '/';
});

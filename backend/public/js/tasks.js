// token helpers
const tokenKey = 'token';
const getToken = () => localStorage.getItem(tokenKey);
const authHeader = () => ({ Authorization: `Bearer ${getToken()}` });

// simple redirect if not logged in / token invalid
async function requireAuth() {
  const t = getToken();
  if (!t) { window.location.href = '/'; return null; }
  const res = await fetch('/api/users/me', { headers: authHeader() });
  if (!res.ok) { localStorage.removeItem(tokenKey); window.location.href = '/'; return null; }
  return res.json();
}

const API = {
  listTasks: () => fetch('/api/tasks', { headers: authHeader() }),
  addTask: (body) =>
    fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(body)
    }),
  updateTask: (id, body) =>
    fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(body)
    }),
  deleteTask: (id) =>
    fetch(`/api/tasks/${id}`, { method: 'DELETE', headers: authHeader() })
};

// DOM
const whoamiEl = document.getElementById('whoami');
const logoutBtn = document.getElementById('logout-btn');
const form = document.getElementById('new-task-form');
const titleInput = document.getElementById('new-task-title');
const listEl = document.getElementById('task-list');
const emptyEl = document.getElementById('empty-state');

let tasks = [];

function render() {
  emptyEl.style.display = tasks.length ? 'none' : '';
  listEl.innerHTML = '';
  for (const t of tasks) {
    const li = document.createElement('li');

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!t.completed;
    cb.addEventListener('change', () => saveUpdate(t.id, { completed: cb.checked }));

    const input = document.createElement('input');
    input.type = 'text';
    input.value = t.title;
    input.addEventListener('change', () => {
      const v = input.value.trim();
      if (v && v !== t.title) saveUpdate(t.id, { title: v });
    });

    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Save';
    saveBtn.addEventListener('click', () =>
      saveUpdate(t.id, { title: input.value.trim(), completed: cb.checked })
    );

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => removeTask(t.id));

    li.append(cb, input, saveBtn, delBtn);
    listEl.appendChild(li);
  }
}

async function loadTasks() {
  const res = await API.listTasks();
  if (!res.ok) { window.location.href = '/'; return; }
  tasks = await res.json();
  render();
}

async function saveUpdate(id, patch) {
  const res = await API.updateTask(id, patch);
  if (!res.ok) { alert('Update failed'); return; }
  const updated = await res.json();
  tasks = tasks.map((x) => (x.id === id ? updated : x));
  render();
}

async function removeTask(id) {
  const res = await API.deleteTask(id);
  if (!res.ok) { alert('Delete failed'); return; }
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  const res = await API.addTask({ title });
  if (!res.ok) { alert('Add failed'); return; }
  const created = await res.json();
  tasks.unshift(created);
  titleInput.value = '';
  render();
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem(tokenKey);
  window.location.href = '/';
});

// boot
(async function boot() {
  const user = await requireAuth();
  if (!user) return;
  whoamiEl.textContent = `Logged in as ${user.username}`;
  await loadTasks();
})();

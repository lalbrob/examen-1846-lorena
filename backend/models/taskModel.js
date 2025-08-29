import { runAsync, getAsync, allAsync } from './db.js';

export const createTask = async ({ userId, title }) => {
  const res = await runAsync(
    `INSERT INTO tasks (user_id, title) VALUES (?, ?)`,
    [userId, title]
  );
  return getAsync(`SELECT * FROM tasks WHERE id = ?`, [res.id]);
};

export const getTasksByUser = (userId) =>
  allAsync(
    `SELECT id, title, completed, created_at, updated_at
     FROM tasks WHERE user_id = ?
     ORDER BY created_at DESC`,
    [userId]
  );

export const updateTask = async ({ id, userId, title, completed }) => {
  const now = new Date().toISOString();
  const res = await runAsync(
    `UPDATE tasks
     SET title = COALESCE(?, title),
         completed = COALESCE(?, completed),
         updated_at = ?
     WHERE id = ? AND user_id = ?`,
    [title ?? null, completed ?? null, now, id, userId]
  );
  if (!res.changes) return null;
  return getAsync(`SELECT * FROM tasks WHERE id = ?`, [id]);
};

export const deleteTask = async ({ id, userId }) => {
  const res = await runAsync(`DELETE FROM tasks WHERE id = ? AND user_id = ?`, [
    id,
    userId
  ]);
  return res.changes > 0;
};

export const getTaskByIdForUser = ({ id, userId }) =>
  getAsync(`SELECT * FROM tasks WHERE id = ? AND user_id = ?`, [id, userId]);

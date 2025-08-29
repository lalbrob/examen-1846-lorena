import {
  createTask,
  getTasksByUser,
  updateTask,
  deleteTask,
  getTaskByIdForUser
} from '../models/taskModel.js';

export const listTasks = async (req, res) => {
  try {
    const rows = await getTasksByUser(req.user.id);
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'could not fetch tasks' });
  }
};

export const addTask = async (req, res) => {
  try {
    const { title } = req.body || {};
    if (!title || !title.trim())
      return res.status(400).json({ error: 'title required' });
    const task = await createTask({ userId: req.user.id, title: title.trim() });
    res.status(201).json(task);
  } catch {
    res.status(500).json({ error: 'could not create task' });
  }
};

export const editTask = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, completed } = req.body || {};
    const existing = await getTaskByIdForUser({ id, userId: req.user.id });
    if (!existing) return res.status(404).json({ error: 'task not found' });

    const normalizedCompleted =
      typeof completed === 'boolean'
        ? (completed ? 1 : 0)
        : completed === 0 || completed === 1
        ? completed
        : undefined;

    const updated = await updateTask({
      id,
      userId: req.user.id,
      title,
      completed: normalizedCompleted
    });
    if (!updated) return res.status(400).json({ error: 'no changes' });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'could not update task' });
  }
};

export const removeTask = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const ok = await deleteTask({ id, userId: req.user.id });
    if (!ok) return res.status(404).json({ error: 'task not found' });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'could not delete task' });
  }
};

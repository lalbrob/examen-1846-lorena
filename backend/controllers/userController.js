import { findById, listUsers } from '../models/userModel.js';

export const me = async (req, res) => {
  try {
    const u = await findById(req.user.id);
    res.json(u);
  } catch {
    res.status(500).json({ error: 'failed to load profile' });
  }
};

export const allUsers = async (_req, res) => {
  try {
    const rows = await listUsers();
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'failed to list users' });
  }
};
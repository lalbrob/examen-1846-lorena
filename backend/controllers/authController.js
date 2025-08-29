import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { createUser, findByUsername } from '../models/userModel.js';
dotenv.config();

const signToken = (user) =>
  jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '2h'
  });

export const register = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password)
      return res.status(400).json({ error: 'username and password required' });
    if (password.length < 6)
      return res
        .status(400)
        .json({ error: 'password must be at least 6 characters' });

    const existing = await findByUsername(username);
    if (existing) return res.status(409).json({ error: 'username in use' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({ username, passwordHash });
    const token = signToken(user);
    res.status(201).json({ token, user: { id: user.id, username } });
  } catch (e) {
    res.status(500).json({ error: 'registration failed' });
  }
};

export const login = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password)
      return res.status(400).json({ error: 'username and password required' });

    const user = await findByUsername(username);
    if (!user) return res.status(401).json({ error: 'invalid credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });

    const token = signToken({ id: user.id, username: user.username });
    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (e) {
    res.status(500).json({ error: 'login failed' });
  }
};

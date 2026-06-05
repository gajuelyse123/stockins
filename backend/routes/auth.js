import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/db.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { userName, password } = req.body;
    if (!userName || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const [existing] = await pool.execute('SELECT * FROM users WHERE userName = ?', [userName]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Username already exists' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.execute('INSERT INTO users (userName, password) VALUES (?, ?)', [userName, hashed]);
    res.status(201).json({ message: 'User registered successfully', userid: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { userName, password } = req.body;
    if (!userName || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const [users] = await pool.execute('SELECT * FROM users WHERE userName = ?', [userName]);
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(password, users[0].password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    req.session.userId = users[0].userid;
    req.session.userName = users[0].userName;
    res.json({ message: 'Login successful', user: { userid: users[0].userid, userName: users[0].userName } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logout successful' });
  });
});

router.get('/me', (req, res) => {
  if (req.session.userId) {
    res.json({ userid: req.session.userId, userName: req.session.userName });
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
});

export default router;

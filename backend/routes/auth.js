import { Router } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { getSecret } from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';

const router = Router();
const JWT_EXPIRES = '7d';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sign = (id) => jwt.sign({ id }, getSecret(), { expiresIn: JWT_EXPIRES });

const safe = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username || null,
  email: user.email,
  role: user.role || 'user',
  credits: user.credits,
  plan: user.plan,
  pagesUploaded: user.pagesUploaded || 0,
  lastActiveAt: user.lastActiveAt,
  createdAt: user.createdAt,
});

const requireDb = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database unavailable. Please ensure MongoDB is running.' });
  }
  next();
};

router.use(requireDb);

// POST /api/auth/signup
router.post('/signup', authLimiter, async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required.' });
    }
    if (name.length > 100) {
      return res.status(400).json({ error: 'Name must be 100 characters or fewer.' });
    }
    if (!EMAIL_RE.test(email) || email.length > 150) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const user = await User.create({ name, email, password, role: 'user', lastActiveAt: new Date() });
    res.status(201).json({ token: sign(user._id), user: safe(user) });
  } catch (e) {
    if (e?.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    res.status(500).json({ error: e.message || 'Could not create account.' });
  }
});

// POST /api/auth/login (supports email OR username)
router.post('/login', authLimiter, async (req, res) => {
  try {
    const identifier = String(req.body?.email || req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!identifier || !password || password.length > 128) {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    user.lastActiveAt = new Date();
    await user.save();

    res.json({ token: sign(user._id), user: safe(user) });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Could not sign in.' });
  }
});

// GET /api/auth/me  (requires Authorization: Bearer <token>)
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided.' });

    const { id } = jwt.verify(token, getSecret());
    const user = await User.findByIdAndUpdate(
      id,
      { lastActiveAt: new Date() },
      { returnDocument: 'after' }
    ).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });

    res.json({ user: safe(user) });
  } catch {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
});

export default router;

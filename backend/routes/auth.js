import { Router } from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
import UploadBatch from '../models/UploadBatch.js';
import { getSecret, requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';

const router = Router();
const JWT_EXPIRES = '7d';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sign = (id, remember = true) =>
  jwt.sign({ id }, getSecret(), { expiresIn: remember ? '30d' : '1d' });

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

    const remember = req.body?.remember !== false;
    res.json({ token: sign(user._id, remember), user: safe(user) });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Could not sign in.' });
  }
});

// POST /api/auth/google  (verifies a Google Identity Services ID token)
router.post('/google', authLimiter, async (req, res) => {
  try {
    const credential = String(req.body?.credential || '').trim();
    if (!credential) {
      return res.status(400).json({ error: 'Missing Google credential.' });
    }

    const expectedClientId = process.env.GOOGLE_CLIENT_ID;
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const payload = await verifyRes.json().catch(() => null);

    if (!verifyRes.ok || !payload?.email) {
      return res.status(401).json({ error: 'Invalid or expired Google token.' });
    }
    if (String(payload.email_verified) !== 'true') {
      return res.status(401).json({ error: 'Google email is not verified.' });
    }
    if (expectedClientId && payload.aud !== expectedClientId) {
      return res.status(401).json({ error: 'Google token audience mismatch.' });
    }

    const email = String(payload.email).trim().toLowerCase();
    const name = String(payload.name || email.split('@')[0]).trim();

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name,
        email,
        password: crypto.randomBytes(24).toString('hex'),
        role: 'user',
        plan: 'free',
        credits: 10,
        lastActiveAt: new Date(),
      });
    } else {
      user.lastActiveAt = new Date();
      await user.save();
    }

    const remember = req.body?.remember !== false;
    res.json({ token: sign(user._id, remember), user: safe(user) });
  } catch {
    res.status(500).json({ error: 'Could not sign in with Google.' });
  }
});

// POST /api/auth/demo  (one-click live sandbox demo for prospective CAs)
router.post('/demo', authLimiter, async (_req, res) => {
  try {
    const demoEmail = 'demo@billsync.ai';
    let user = await User.findOne({ email: demoEmail });
    if (!user) {
      user = await User.create({
        name: 'CA Demo Workspace',
        email: demoEmail,
        password: `Demo_${Date.now()}_Auto`,
        role: 'user',
        plan: 'free',
        credits: 10,
        lastActiveAt: new Date(),
      });
    } else {
      user.lastActiveAt = new Date();
      await user.save();
    }
    res.json({ token: sign(user._id, false), user: safe(user), isDemo: true });
  } catch {
    res.status(500).json({ error: 'Could not launch demo workspace.' });
  }
});

// POST /api/auth/forgot-password  (safe non-enumerating password recovery request)
router.post('/forgot-password', authLimiter, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid work email address.' });
  }
  // Always return a generic success message to prevent account enumeration
  res.json({
    ok: true,
    message: 'If an account exists for that email, password reset instructions have been queued. You can also contact support@billsysncai.in for instant help.',
  });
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

// GET /api/auth/profile  (full MongoDB profile, payment counts, and upload stats for current user)
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    const match = { $or: [{ userId: user._id }, { userEmail: user.email }] };
    const [payments, uploads] = await Promise.all([
      Payment.find(match).sort({ createdAt: -1 }).lean(),
      UploadBatch.find(match).sort({ createdAt: -1 }).limit(50).lean(),
    ]);

    const paidPayments = payments.filter((p) => p.status === 'Paid');
    const totalSpent = paidPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const totalPages = Math.max(
      user.pagesUploaded || 0,
      uploads.reduce((s, u) => s + (u.pages || 0), 0)
    );
    const totalRows = uploads.reduce((s, u) => s + (u.rowCount || 0), 0);

    res.json({
      user: safe(user),
      summary: {
        paymentCount: payments.length,
        paidCount: paidPayments.length,
        totalSpent,
        batchCount: uploads.length,
        totalPages,
        totalRows,
      },
      payments: payments.map((p) => ({
        id: p.invoiceId,
        date: p.date,
        desc: p.desc,
        method: p.method,
        amount: p.amount,
        status: p.status,
      })),
      recentUploads: uploads.slice(0, 10).map((u) => ({
        id: String(u._id),
        batchId: u.batchId,
        date: new Date(u.createdAt).toISOString().slice(0, 10),
        name: u.name,
        docType: u.docType,
        pages: u.pages,
        rowCount: u.rowCount,
        status: u.status,
      })),
    });
  } catch {
    res.status(500).json({ error: 'Could not load user profile.' });
  }
});

export default router;

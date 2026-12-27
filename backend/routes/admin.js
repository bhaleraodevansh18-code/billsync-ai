import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import UploadBatch from '../models/UploadBatch.js';
import Payment from '../models/Payment.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use((_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is waking up — please click Refresh Data in a moment.' });
  }
  next();
});

router.use(requireAdmin);

// GET /api/admin/overview
router.get('/overview', async (_req, res) => {
  try {
    const now = Date.now();
    const activeCutoff15m = new Date(now - 15 * 60 * 1000);
    const activeCutoff24h = new Date(now - 24 * 60 * 60 * 1000);

    const [users, uploads, payments] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).lean(),
      UploadBatch.find().sort({ createdAt: -1 }).limit(100).lean(),
      Payment.find().sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    const nonAdminUsers = users.filter((u) => u.role !== 'admin');
    const activeNow = users.filter((u) => u.lastActiveAt && new Date(u.lastActiveAt) >= activeCutoff15m).length;
    const active24h = users.filter((u) => u.lastActiveAt && new Date(u.lastActiveAt) >= activeCutoff24h).length;

    const totalPagesUploaded = uploads.reduce((s, u) => s + (u.pages || 0), 0);
    const totalRowsExtracted = uploads.reduce((s, u) => s + (u.rowCount || 0), 0);

    const paidPayments = payments.filter((p) => p.status === 'Paid');
    const payingEmails = new Set(paidPayments.map((p) => p.userEmail));
    const totalRevenue = paidPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);

    // Count uploads & payments per user email for the users table
    const uploadsByEmail = new Map();
    const pagesByEmail = new Map();
    for (const b of uploads) {
      uploadsByEmail.set(b.userEmail, (uploadsByEmail.get(b.userEmail) || 0) + 1);
      pagesByEmail.set(b.userEmail, (pagesByEmail.get(b.userEmail) || 0) + (b.pages || 0));
    }

    const paidByEmail = new Map();
    for (const p of paidPayments) {
      paidByEmail.set(p.userEmail, (paidByEmail.get(p.userEmail) || 0) + (Number(p.amount) || 0));
    }

    // Breakdown by doc type
    const docTypeMap = new Map();
    for (const b of uploads) {
      const k = b.docType || 'GST Invoice';
      docTypeMap.set(k, (docTypeMap.get(k) || 0) + (b.pages || 1));
    }
    const docTypeBreakdown = [...docTypeMap.entries()].map(([label, pages]) => ({ label, pages }));

    res.json({
      stats: {
        totalUsers: nonAdminUsers.length,
        totalAccounts: users.length,
        activeNow,
        active24h,
        totalUploads: uploads.length,
        totalPagesUploaded,
        totalRowsExtracted,
        payingUsers: payingEmails.size,
        totalPayments: paidPayments.length,
        totalRevenue,
      },
      docTypeBreakdown,
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        username: u.username || null,
        email: u.email,
        role: u.role,
        plan: u.plan,
        credits: u.credits,
        pagesUploaded: Math.max(u.pagesUploaded || 0, pagesByEmail.get(u.email) || 0),
        uploadCount: uploadsByEmail.get(u.email) || 0,
        totalPaid: paidByEmail.get(u.email) || 0,
        lastActiveAt: u.lastActiveAt,
        createdAt: u.createdAt,
      })),
      uploads: uploads.map((b) => ({
        id: b._id,
        batchId: b.batchId,
        userName: b.userName,
        userEmail: b.userEmail,
        name: b.name,
        files: b.files,
        pages: b.pages,
        docType: b.docType,
        rowCount: b.rowCount,
        status: b.status,
        createdAt: b.createdAt,
      })),
      payments: payments.map((p) => ({
        id: p._id,
        invoiceId: p.invoiceId,
        userName: p.userName,
        userEmail: p.userEmail,
        desc: p.desc,
        method: p.method,
        amount: p.amount,
        status: p.status,
        date: p.date,
        createdAt: p.createdAt,
      })),
    });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to load admin overview.' });
  }
});

const ALLOWED_PLANS = new Set(['free', 'credit-pack', 'pro']);

// PATCH /api/admin/users/:id  (update credits or plan)
router.patch('/users/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }
    const updates = {};
    if (req.body?.credits != null) {
      const c = Number(req.body.credits);
      if (!Number.isFinite(c) || c < 0 || c > 1000000) {
        return res.status(400).json({ error: 'Credits must be between 0 and 1,000,000.' });
      }
      updates.credits = Math.floor(c);
    }
    if (req.body?.plan != null) {
      const p = String(req.body.plan).trim();
      if (!ALLOWED_PLANS.has(p)) {
        return res.status(400).json({ error: 'Invalid plan value.' });
      }
      updates.plan = p;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, { returnDocument: 'after' }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch {
    res.status(500).json({ error: 'Failed to update user.' });
  }
});

// POST /api/admin/payments  (record a payment)
router.post('/payments', async (req, res) => {
  try {
    const userName = String(req.body?.userName || '').trim();
    const userEmail = String(req.body?.userEmail || '').trim().toLowerCase();
    const desc = String(req.body?.desc || 'Credit Pack — 200 pages').trim();
    const method = String(req.body?.method || 'UPI (Razorpay)').trim();
    const amount = Number(req.body?.amount);
    const status = ['Paid', 'Pending', 'Failed'].includes(req.body?.status) ? req.body.status : 'Paid';

    if (!userName || !userEmail || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Valid user name, email, and positive amount are required.' });
    }

    const invoiceId = `INV-BS-${Math.floor(1000 + Math.random() * 9000)}`;
    const payment = await Payment.create({
      invoiceId,
      userName,
      userEmail,
      desc,
      method,
      amount,
      status,
      date: new Date().toISOString().slice(0, 10),
    });

    res.status(201).json({ payment });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to record payment.' });
  }
});

export default router;

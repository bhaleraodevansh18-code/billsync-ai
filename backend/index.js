import dotenv from 'dotenv';
dotenv.config({ path: new URL('./.env', import.meta.url) });
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import ExcelJS from 'exceljs';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { buildTallyXml } from './tally.js';
import { extractFile } from './extract.js';
import { balanceBreaks } from './bank.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import paymentRoutes from './routes/payments.js';
import { optionalAuth, requireAuth } from './middleware/auth.js';
import { securityHeaders, sanitizeNoSql, generalLimiter, uploadLimiter, hasValidMagicBytes } from './middleware/security.js';
import User from './models/User.js';
import UploadBatch from './models/UploadBatch.js';
import Payment from './models/Payment.js';

async function seedAdminAndDefaults() {
  try {
    const adminUsername = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@billsync.ai').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@1234';

    const existingAdmin = await User.findOne({ $or: [{ email: adminEmail }, { username: adminUsername }] });
    if (!existingAdmin) {
      await User.create({
        name: 'Admin',
        username: adminUsername,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        plan: 'admin',
        credits: 999999,
      });
      console.log(`Seeded admin account (${adminUsername} / ${adminEmail})`);
    } else if (existingAdmin.role !== 'admin') {
      existingAdmin.role = 'admin';
      existingAdmin.username = adminUsername;
      await existingAdmin.save();
    }

    // Seed initial payments if collection is empty so Admin Panel shows billing history out of the box
    const payCount = await Payment.countDocuments();
    if (payCount === 0) {
      await Payment.insertMany([
        { invoiceId: 'INV-BS-0231', userName: 'Rajesh Sharma', userEmail: 'rajesh@sharmaca.in', desc: 'Credit Pack — 200 pages', method: 'UPI (Razorpay)', amount: 199, status: 'Paid', date: '2026-04-01' },
        { invoiceId: 'INV-BS-0198', userName: 'Meera Patel', userEmail: 'meera@patelgst.in', desc: 'CA / Office Pro — monthly', method: 'Card (Razorpay)', amount: 499, status: 'Paid', date: '2026-03-05' },
        { invoiceId: 'INV-BS-0164', userName: 'Vikram Logistics', userEmail: 'accounts@vikramtrans.in', desc: 'CA / Office Pro — monthly', method: 'PhonePe UPI', amount: 499, status: 'Paid', date: '2026-02-05' },
      ]);
    }
  } catch (e) {
    console.error('Seed warning:', e.message);
  }
}

// Cached MongoDB connection helper (works for both long-running Node and Vercel Serverless)
let dbPromise = null;
let lastDbError = null;
async function connectDb(retries = 1) {
  if (mongoose.connection.readyState === 1) return true;
  if (!dbPromise) {
    dbPromise = mongoose
      .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/billsync', {
        serverSelectionTimeoutMS: 15000,
        socketTimeoutMS: 25000,
        maxPoolSize: 5,
      })
      .then(async () => {
        lastDbError = null;
        console.log('MongoDB connected');
        await seedAdminAndDefaults();
        return true;
      })
      .catch((e) => {
        dbPromise = null;
        lastDbError = e.message;
        console.error('MongoDB connection error:', e.message);
        return false;
      });
  }
  const ok = await dbPromise;
  if (!ok && retries > 0) {
    return connectDb(retries - 1);
  }
  return ok;
}

connectDb();

const PORT = process.env.PORT || 3001;
const TTL_MS = 24 * 60 * 60 * 1000; // files/batches auto-deleted after 24 hours
const MAX_FILE_MB = 20;

const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'https://billsysncai.in',
  'https://www.billsysncai.in',
  'https://billsyncai.in',
  'https://www.billsyncai.in',
  'https://billsync-ai.vercel.app',
];
const ALLOWED_ORIGINS = [
  ...new Set([
    ...DEFAULT_ORIGINS,
    ...(process.env.CORS_ORIGIN || '').split(',').map((o) => o.trim()).filter(Boolean),
  ]),
];

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(securityHeaders);
app.use(cors({
  origin(origin, cb) {
    // Allow same-origin / server-to-server / CLI requests with no Origin header, allowlist, or Vercel preview URLs
    if (!origin || ALLOWED_ORIGINS.includes(origin) || /^https:\/\/billsync-ai[a-z0-9-]*\.vercel\.app$/i.test(origin)) {
      return cb(null, true);
    }
    return cb(new Error('CORS origin not allowed'));
  },
  credentials: true,
}));
app.use(express.json({
  limit: '2mb',
  verify: (req, _res, buf) => { req.rawBody = buf.toString('utf8'); },
}));
app.use(sanitizeNoSql);
app.use('/api', async (_req, _res, next) => { await connectDb(); next(); });
app.use('/api', generalLimiter);

app.get('/', (_req, res) => res.json({ ok: true, service: 'billsysncai API', health: '/api/health' }));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: 50 } });

// ---------- in-memory state (swap for a DB later) ----------
const FREE_LIMIT = 10;
const state = {
  credits: { left: FREE_LIMIT, total: FREE_LIMIT },
  batches: new Map(),
  billing: [
    { id: 'INV-BS-0231', date: '2026-04-01', desc: 'Credit Pack — 200 pages', method: 'UPI (Razorpay)', amount: 199, status: 'Paid' },
    { id: 'INV-BS-0198', date: '2026-03-05', desc: 'CA / Office Pro — monthly', method: 'Card (Razorpay)', amount: 499, status: 'Paid' },
    { id: 'INV-BS-0164', date: '2026-02-05', desc: 'CA / Office Pro — monthly', method: 'PhonePe UPI', amount: 499, status: 'Paid' },
  ],
};

const TOL = 0.01;
const isBank = (rows) => rows.length > 0 && 'narration' in rows[0];
const needsReview = (rows, opening = null) => isBank(rows)
  ? balanceBreaks(rows, opening) > 0
  : rows.some((r) => Math.abs(+r.taxable + +r.cgst + +r.sgst + +r.igst - +r.total) > TOL || String(r.gstin || '').length !== 15);

const publicBatch = ({ ...b }) => b;

// Cleanup job: delete expired batches
setInterval(() => {
  const now = Date.now();
  for (const [id, b] of state.batches) if (now - b.createdAt > TTL_MS) state.batches.delete(id);
}, 10 * 60 * 1000).unref();

// ---------- routes ----------
app.get('/api/health', (_req, res) => res.json({
  ok: true,
  db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  hasMongoUri: Boolean(process.env.MONGO_URI),
  dbError: mongoose.connection.readyState === 1 ? null : lastDbError,
  time: new Date().toISOString(),
}));

app.get('/api/credits', requireAuth, (req, res) => {
  const user = req.user;
  const planTotal = PLAN_CATALOG[user.plan]?.totalPages || FREE_LIMIT;
  const left = user.credits ?? FREE_LIMIT;
  res.json({ left, total: Math.max(planTotal, left + (user.pagesUploaded || 0)) });
});

app.post('/api/convert', requireAuth, uploadLimiter, upload.array('files', 50), async (req, res, next) => {
  try {
    const files = req.files || [];
    if (!files.length) return res.status(400).json({ error: 'No files uploaded' });
    const ok = /\.(pdf|jpe?g|png)$/i;
    const badType = files.find((f) => !ok.test(f.originalname) || !hasValidMagicBytes(f));
    if (badType) return res.status(415).json({ error: `Unsupported or invalid file: ${badType.originalname}` });
    const userCredits = req.user.credits ?? FREE_LIMIT;
    if (userCredits <= 0) return res.status(402).json({ error: 'Free limit reached. Please choose a plan to continue.', credits: { left: 0, total: FREE_LIMIT } });

    // Files are held in memory only for this request and never persisted.
    const rows = [];
    const warnings = [];
    let docType = null;
    let opening = null;
    let charged = 0;
    let pages = 0;
    for (const f of files) {
      try {
        const r = await extractFile(f);
        pages += r.pages;
        warnings.push(...r.warnings);
        if (!r.rows.length) continue;
        if (docType && docType !== r.docType) { warnings.push(`${f.originalname}: ${r.docType} rows were skipped because this batch holds ${docType} data. Upload it as a separate batch.`); continue; }
        docType = r.docType;
        if (r.opening != null && opening == null) opening = r.opening;
        r.rows.forEach((row) => rows.push({ ...row, id: rows.length + 1 }));
        charged += r.docType === 'Bank Statement' ? r.pages : r.rows.length;
      } catch (e) {
        warnings.push(`${f.originalname}: ${e.message}`);
      }
    }

    const names = files.map((f) => f.originalname);
    const batch = {
      id: randomUUID(),
      userId: String(req.user._id),
      userEmail: req.user.email,
      createdAt: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      name: names.length === 1 ? names[0] : `${names[0]} +${names.length - 1} more`,
      files: names.length,
      pages,
      docType: docType || 'GST Invoice',
      opening,
      rows,
      warnings,
    };
    batch.status = !rows.length || needsReview(rows, opening) ? 'Needs Review' : 'Completed';
    state.batches.set(batch.id, batch);
    // Only pages that actually produced data are charged; failed extractions are free.
    state.credits.left = Math.max(0, state.credits.left - charged);

    // Persist upload batch & extracted rows to MongoDB so Dashboard "Open" works across restarts
    if (mongoose.connection.readyState === 1) {
      UploadBatch.create({
        batchId: batch.id,
        userId: req.user?._id || null,
        userName: req.user?.name || 'Guest',
        userEmail: req.user?.email || 'guest@local',
        name: batch.name,
        files: batch.files,
        pages: batch.pages,
        docType: batch.docType,
        opening: batch.opening,
        rows: batch.rows,
        warnings: batch.warnings,
        rowCount: batch.rows.length,
        status: batch.status,
      }).catch(() => {});

      if (req.user?._id) {
        const nextCredits = Math.max(0, (req.user.credits ?? FREE_LIMIT) - charged);
        User.findByIdAndUpdate(req.user._id, {
          $inc: { pagesUploaded: batch.pages },
          $set: { credits: nextCredits, lastActiveAt: new Date() },
        }).catch(() => {});
      }
    }

    res.status(201).json({ batch: publicBatch(batch), credits: state.credits });
  } catch (e) { next(e); }
});

const canAccessBatch = (user, ownerId, ownerEmail) =>
  user.role === 'admin' ||
  (ownerId && String(ownerId) === String(user._id)) ||
  (ownerEmail && ownerEmail === user.email);

app.get('/api/batches', requireAuth, async (req, res) => {
  if (mongoose.connection.readyState === 1) {
    const filter = req.user.role === 'admin' ? {} : { $or: [{ userId: req.user._id }, { userEmail: req.user.email }] };
    const docs = await UploadBatch.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    return res.json(docs.map((d) => ({
      id: d.batchId,
      date: new Date(d.createdAt).toISOString().slice(0, 10),
      name: d.name,
      files: d.files,
      pages: d.pages,
      docType: d.docType,
      status: d.status,
    })));
  }
  const list = [...state.batches.values()]
    .filter((b) => canAccessBatch(req.user, b.userId, b.userEmail))
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(({ rows, ...b }) => b);
  res.json(list);
});

app.get('/api/batches/:id', requireAuth, async (req, res) => {
  const mem = state.batches.get(req.params.id);
  if (mem) {
    if (!canAccessBatch(req.user, mem.userId, mem.userEmail)) {
      return res.status(403).json({ error: 'You do not have access to this batch.' });
    }
    return res.json(publicBatch(mem));
  }

  if (mongoose.connection.readyState === 1) {
    const doc = await UploadBatch.findOne({ batchId: req.params.id }).lean();
    if (doc) {
      if (!canAccessBatch(req.user, doc.userId, doc.userEmail)) {
        return res.status(403).json({ error: 'You do not have access to this batch.' });
      }
      return res.json({
        id: doc.batchId,
        createdAt: new Date(doc.createdAt).getTime(),
        date: new Date(doc.createdAt).toISOString().slice(0, 10),
        name: doc.name,
        files: doc.files,
        pages: doc.pages,
        docType: doc.docType,
        opening: doc.opening ?? null,
        rows: doc.rows || [],
        warnings: doc.warnings || [],
        status: doc.status,
      });
    }
  }
  res.status(404).json({ error: 'Batch not found or expired' });
});

app.put('/api/batches/:id/rows', requireAuth, async (req, res) => {
  if (!Array.isArray(req.body?.rows)) return res.status(400).json({ error: 'rows must be an array' });
  const rows = req.body.rows;

  const mem = state.batches.get(req.params.id);
  if (mem) {
    if (!canAccessBatch(req.user, mem.userId, mem.userEmail)) {
      return res.status(403).json({ error: 'You do not have access to this batch.' });
    }
    mem.rows = rows;
    mem.status = needsReview(mem.rows, mem.opening ?? null) ? 'Needs Review' : 'Completed';
  }

  if (mongoose.connection.readyState === 1) {
    const existing = await UploadBatch.findOne({ batchId: req.params.id });
    if (existing) {
      if (!canAccessBatch(req.user, existing.userId, existing.userEmail)) {
        return res.status(403).json({ error: 'You do not have access to this batch.' });
      }
      existing.rows = rows;
      existing.rowCount = rows.length;
      existing.status = needsReview(rows, existing.opening ?? null) ? 'Needs Review' : 'Completed';
      await existing.save();
      return res.json({
        id: existing.batchId,
        createdAt: new Date(existing.createdAt).getTime(),
        date: new Date(existing.createdAt).toISOString().slice(0, 10),
        name: existing.name,
        files: existing.files,
        pages: existing.pages,
        docType: existing.docType,
        opening: existing.opening ?? null,
        rows: existing.rows,
        warnings: existing.warnings || [],
        status: existing.status,
      });
    }
  }

  if (mem) return res.json(publicBatch(mem));
  res.status(404).json({ error: 'Batch not found or expired' });
});

const PLAN_CATALOG = {
  free: { id: 'free', name: 'Free Trial', totalPages: 10, priceLabel: '₹0', billingCycle: 'One-time trial' },
  'credit-pack': { id: 'credit-pack', name: 'Credit Pack', totalPages: 200, priceLabel: '₹199', billingCycle: 'Pay-as-you-go' },
  pro: { id: 'pro', name: 'CA / Office Pro', totalPages: 1200, priceLabel: '₹499 / mo', billingCycle: 'Monthly' },
};

app.get('/api/dashboard', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    const [uploads, payments] = await Promise.all([
      UploadBatch.find({ $or: [{ userId: user._id }, { userEmail: user.email }] })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Payment.find({ $or: [{ userId: user._id }, { userEmail: user.email }] })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
    ]);

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const convertedThisMonth = uploads
      .filter((u) => new Date(u.createdAt) >= monthStart)
      .reduce((s, u) => s + (u.pages || 0), 0);
    const totalPagesUploaded = Math.max(
      user.pagesUploaded || 0,
      uploads.reduce((s, u) => s + (u.pages || 0), 0)
    );

    // Last 14 days daily pages converted
    const dailyPages = Array(14).fill(0);
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    for (const u of uploads) {
      const d = new Date(u.createdAt);
      const dayMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const diffDays = Math.floor((todayMidnight - dayMidnight) / (24 * 60 * 60 * 1000));
      if (diffDays >= 0 && diffDays < 14) {
        dailyPages[13 - diffDays] += u.pages || 0;
      }
    }

    // Document type breakdown
    const docColors = { 'GST Invoice': '#ff6d5a', 'Bank Statement': '#9b7bff', 'Transport LR': '#34d399' };
    const docMap = new Map();
    for (const u of uploads) {
      const k = u.docType || 'GST Invoice';
      docMap.set(k, (docMap.get(k) || 0) + (u.pages || 1));
    }
    const docTypeBreakdown = [...docMap.entries()].map(([label, value]) => ({
      label,
      value,
      color: docColors[label] || '#facc15',
    }));

    // Batches needing attention
    const attention = uploads
      .filter((u) => u.status === 'Needs Review')
      .slice(0, 5)
      .map((u) => ({
        id: String(u._id),
        batchId: u.batchId,
        batch: u.name,
        text: `${u.docType} (${u.pages} page${u.pages === 1 ? '' : 's'}) flagged for review`,
      }));

    // Recent activity derived from real uploads & payments
    const activity = [
      ...uploads.slice(0, 5).map((u) => ({
        id: `up-${u._id}`,
        text: `Converted ${u.name} (${u.pages} page${u.pages === 1 ? '' : 's'})`,
        createdAt: u.createdAt,
      })),
      ...payments.slice(0, 5).map((p) => ({
        id: `pay-${p._id}`,
        text: `${p.status} ₹${p.amount} — ${p.desc}`,
        createdAt: p.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);

    const planInfo = PLAN_CATALOG[user.plan] || {
      id: user.plan || 'free',
      name: user.plan || 'Free Trial',
      totalPages: Math.max((user.credits || 0) + totalPagesUploaded, 10),
      priceLabel: 'Custom',
      billingCycle: 'Active',
    };

    const planTotal = Math.max(planInfo.totalPages, (user.credits || 0) + totalPagesUploaded);

    res.json({
      stats: {
        pagesRemaining: user.credits ?? 0,
        convertedThisMonth,
        totalPagesUploaded,
        totalBatches: uploads.length,
      },
      plan: {
        ...planInfo,
        used: totalPagesUploaded,
        total: planTotal,
        status: 'Active',
        purchasedAt: payments[0]?.date || null,
      },
      dailyPages,
      docTypeBreakdown,
      attention,
      recentBatches: uploads.map((u) => ({
        id: String(u._id),
        batchId: u.batchId,
        date: new Date(u.createdAt).toISOString().slice(0, 10),
        name: u.name,
        files: u.files,
        pages: u.pages,
        docType: u.docType,
        rowCount: u.rowCount,
        status: u.status,
      })),
      activity,
      billing: payments.map((p) => ({
        id: p.invoiceId,
        date: p.date,
        desc: p.desc,
        method: p.method,
        amount: p.amount,
        status: p.status,
      })),
    });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Failed to load dashboard.' });
  }
});

app.get('/api/billing', requireAuth, async (req, res) => {
  if (mongoose.connection.readyState === 1) {
    const payments = await Payment.find({ $or: [{ userId: req.user._id }, { userEmail: req.user.email }] })
      .sort({ createdAt: -1 })
      .lean();
    return res.json(payments.map((p) => ({
      id: p.invoiceId, date: p.date, desc: p.desc, method: p.method, amount: p.amount, status: p.status,
    })));
  }
  res.json([]);
});

app.post('/api/export/xlsx', requireAuth, async (req, res) => {
  const rows = req.body?.rows;
  if (!Array.isArray(rows)) return res.status(400).json({ error: 'rows must be an array' });
  const wb = new ExcelJS.Workbook();
  const yellow = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF9C3' } };

  if (isBank(rows)) {
    const ws = wb.addWorksheet('Bank Statement');
    ws.columns = [
      { header: 'Date', key: 'date', width: 12 },
      { header: 'Narration', key: 'narration', width: 56 },
      { header: 'Ref No', key: 'refNo', width: 18 },
      ...['debit', 'credit', 'balance'].map((k) => ({ header: k[0].toUpperCase() + k.slice(1), key: k, width: 16, style: { numFmt: '#,##0.00' } })),
    ];
    ws.getRow(1).font = { bold: true };
    let prev = req.body?.opening ?? null;
    rows.forEach((r) => {
      const row = ws.addRow({ ...r, debit: +r.debit || 0, credit: +r.credit || 0, balance: +r.balance || 0 });
      if (prev != null && Math.abs(prev - (+r.debit || 0) + (+r.credit || 0) - (+r.balance || 0)) > TOL) row.eachCell((c) => { c.fill = yellow; });
      prev = +r.balance || 0;
    });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="billsysncai-bank-statement.xlsx"');
    await wb.xlsx.write(res);
    return res.end();
  }

  const ws = wb.addWorksheet('GSTR-2B');
  ws.columns = [
    { header: 'Invoice No', key: 'invoiceNo', width: 18 },
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Vendor Name', key: 'vendor', width: 30 },
    { header: 'GSTIN', key: 'gstin', width: 18 },
    { header: 'HSN', key: 'hsn', width: 10 },
    ...['taxable', 'cgst', 'sgst', 'igst', 'total'].map((k) => ({ header: k === 'total' ? 'Total' : k === 'taxable' ? 'Taxable' : k.toUpperCase(), key: k, width: 14, style: { numFmt: '#,##0.00' } })),
  ];
  ws.getRow(1).font = { bold: true };
  rows.forEach((r) => {
    const row = ws.addRow({ ...r, taxable: +r.taxable || 0, cgst: +r.cgst || 0, sgst: +r.sgst || 0, igst: +r.igst || 0, total: +r.total || 0 });
    const mismatch = Math.abs(row.getCell(6).value + row.getCell(7).value + row.getCell(8).value + row.getCell(9).value - row.getCell(10).value) > TOL;
    if (mismatch) row.eachCell((c) => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF9C3' } }; });
    if (String(r.gstin || '').length !== 15) row.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
  });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="billsysncai-export.xlsx"');
  await wb.xlsx.write(res);
  res.end();
});

app.post('/api/export/tally', requireAuth, (req, res) => {
  const rows = req.body?.rows;
  if (!Array.isArray(rows)) return res.status(400).json({ error: 'rows must be an array' });
  res.setHeader('Content-Type', 'application/xml');
  res.setHeader('Content-Disposition', 'attachment; filename="billsysncai-tally.xml"');
  res.send(buildTallyXml(rows));
});

// error handler (e.g. multer limits, CORS)
app.use((err, _req, res, _next) => {
  if (err?.message === 'CORS origin not allowed') {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : err.status || 500;
  const message = status >= 500 ? 'Internal server error' : (err.message || 'Request error');
  res.status(status).json({ error: message });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`BillSync API listening on http://localhost:${PORT}`));
}

export default app;

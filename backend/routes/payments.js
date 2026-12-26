import { Router } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

export const PAID_PLANS = {
  'credit-pack': {
    id: 'credit-pack',
    name: 'Credit Pack — 200 pages',
    amount: 199,
    creditsToAdd: 200,
    planValue: 'credit-pack',
  },
  pro: {
    id: 'pro',
    name: 'CA / Office Pro — monthly',
    amount: 499,
    creditsToAdd: 1200,
    planValue: 'pro',
  },
};

const getYoupiConfig = () => ({
  baseUrl: (process.env.YOUPI_BASE_URL || '').replace(/\/+$/, ''),
  merchantKey: process.env.YOUPI_MERCHANT_KEY || '',
  webhookSecret: process.env.YOUPI_WEBHOOK_SECRET || '',
  upiId: process.env.YOUPI_UPI_ID || '',
  merchantName: process.env.YOUPI_MERCHANT_NAME || 'BillSync AI',
});

const requireDb = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database unavailable. Please try again shortly.' });
  }
  next();
};

// Verify YouPI-PG HMAC-SHA256 webhook signature securely (constant-time compare)
function verifyWebhookSignature(rawBody, signature, secret) {
  if (!secret) return true; // Only allow unsigned webhooks if no secret is set yet
  if (!signature) return false;
  const cleanSig = String(signature).replace(/^sha256=/i, '').trim();
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(cleanSig, 'hex'), Buffer.from(expected, 'hex'));
  } catch {
    return false;
  }
}

// Helper to fulfill a paid order idempotently
async function fulfillPayment(payment, utr = null) {
  if (payment.status === 'Paid') return payment;
  payment.status = 'Paid';
  if (utr) payment.utr = String(utr).trim();
  await payment.save();

  if (payment.userId) {
    const update = {
      $inc: { credits: Number(payment.creditsToAdd) || 0 },
      $set: { lastActiveAt: new Date() },
    };
    const plan = PAID_PLANS[payment.planId];
    if (plan) update.$set.plan = plan.planValue;
    await User.findByIdAndUpdate(payment.userId, update);
  }
  return payment;
}

// GET /api/payments/config
router.get('/config', (_req, res) => {
  const cfg = getYoupiConfig();
  res.json({
    provider: 'YouPI-PG',
    configured: Boolean(cfg.baseUrl && cfg.merchantKey),
    hasDirectUpi: Boolean(cfg.upiId),
  });
});

// POST /api/payments/create-order  (authenticated user starts a YouPI-PG checkout)
router.post('/create-order', requireDb, requireAuth, async (req, res) => {
  try {
    const planId = String(req.body?.planId || '').trim();
    const plan = PAID_PLANS[planId];
    if (!plan) {
      return res.status(400).json({ error: 'Invalid plan selected.' });
    }

    const cfg = getYoupiConfig();
    const orderId = `ORD-BS-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const payment = await Payment.create({
      invoiceId: orderId,
      userId: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      planId: plan.id,
      creditsToAdd: plan.creditsToAdd,
      desc: plan.name,
      method: 'UPI (YouPI-PG)',
      amount: plan.amount,
      status: 'Pending',
      date: new Date().toISOString().slice(0, 10),
    });

    // Mode 1: Full self-hosted YouPI-PG REST API (POST /api/v1/payments)
    if (cfg.baseUrl && cfg.merchantKey) {
      const origin = req.headers.origin || 'https://billsysncai.in';
      const returnUrl = `${origin}/dashboard?payment=${encodeURIComponent(orderId)}`;

      const apiRes = await fetch(`${cfg.baseUrl}/api/v1/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Merchant-Key': cfg.merchantKey,
        },
        body: JSON.stringify({
          orderId,
          amount: plan.amount.toFixed(2),
          currency: 'INR',
          returnUrl,
          customer: {
            name: req.user.name,
            email: req.user.email,
          },
        }),
      });

      const data = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok || !data?.checkoutUrl) {
        return res.status(502).json({
          error: data?.error || 'Could not create YouPI-PG payment session.',
        });
      }

      payment.externalPaymentId = data.paymentId || null;
      await payment.save();

      return res.status(201).json({
        mode: 'youpi-redirect',
        orderId,
        paymentId: data.paymentId,
        checkoutUrl: data.checkoutUrl,
        amount: plan.amount,
        currency: 'INR',
        planName: plan.name,
      });
    }

    // Mode 2: Direct UPI deep-link preview mode (until YOUPI_BASE_URL is deployed)
    const upiUri = cfg.upiId
      ? `upi://pay?pa=${encodeURIComponent(cfg.upiId)}&pn=${encodeURIComponent(cfg.merchantName)}&tr=${encodeURIComponent(orderId)}&tn=${encodeURIComponent(plan.name)}&am=${plan.amount.toFixed(2)}&cu=INR`
      : null;

    return res.status(201).json({
      mode: 'direct-upi',
      configured: false,
      orderId,
      amount: plan.amount,
      currency: 'INR',
      planName: plan.name,
      upiId: cfg.upiId || null,
      upiUri,
      note: cfg.upiId
        ? 'Complete the UPI payment below. Once your YouPI-PG server webhook fires, your plan activates automatically.'
        : 'Add YOUPI_BASE_URL, YOUPI_MERCHANT_KEY, and YOUPI_WEBHOOK_SECRET in your backend environment variables to enable live zero-fee YouPI-PG checkout.',
    });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Could not initiate payment.' });
  }
});

// POST /api/payments/submit-utr  (user submits 12-digit UTR ref for manual/webhook reconciliation)
router.post('/submit-utr', requireDb, requireAuth, async (req, res) => {
  try {
    const orderId = String(req.body?.orderId || '').trim();
    const utr = String(req.body?.utr || '').trim().toUpperCase();
    const app = String(req.body?.app || 'UPI').trim();

    if (!orderId) return res.status(400).json({ error: 'Order ID is required.' });
    if (utr && !/^[A-Z0-9]{8,22}$/.test(utr)) {
      return res.status(400).json({ error: 'Please enter a valid 12-digit UTR / transaction reference.' });
    }

    const payment = await Payment.findOne({
      invoiceId: orderId,
      $or: [{ userId: req.user._id }, { userEmail: req.user.email }],
    });
    if (!payment) return res.status(404).json({ error: 'Order not found.' });

    if (utr) payment.utr = utr;
    payment.method = `${app} (YouPI-PG)`;
    await payment.save();

    res.json({
      ok: true,
      orderId: payment.invoiceId,
      status: payment.status,
      utr: payment.utr,
      message: payment.status === 'Paid'
        ? 'Payment verified! Your plan and credits are active.'
        : 'UTR saved! Your payment is pending verification — credits will activate as soon as it is confirmed.',
    });
  } catch {
    res.status(500).json({ error: 'Could not save UTR reference.' });
  }
});

// GET /api/payments/status/:orderId  (authenticated status check)
router.get('/status/:orderId', requireDb, requireAuth, async (req, res) => {
  try {
    const payment = await Payment.findOne({
      invoiceId: req.params.orderId,
      $or: [{ userId: req.user._id }, { userEmail: req.user.email }],
    }).lean();

    if (!payment) return res.status(404).json({ error: 'Order not found.' });
    res.json({
      orderId: payment.invoiceId,
      status: payment.status,
      amount: payment.amount,
      planId: payment.planId,
      desc: payment.desc,
      utr: payment.utr,
    });
  } catch {
    res.status(500).json({ error: 'Could not check payment status.' });
  }
});

// POST /api/payments/youpi/webhook  (authoritative HMAC-SHA256 server proof from YouPI-PG)
router.post('/youpi/webhook', requireDb, async (req, res) => {
  try {
    const cfg = getYoupiConfig();
    const sig =
      req.headers['x-youpi-signature'] ||
      req.headers['x-webhook-signature'] ||
      req.headers['x-signature'] ||
      '';
    const rawBody = req.rawBody || JSON.stringify(req.body || {});

    if (!verifyWebhookSignature(rawBody, sig, cfg.webhookSecret)) {
      return res.status(401).json({ error: 'Invalid webhook signature.' });
    }

    const event = String(req.body?.event || '').toLowerCase();
    const status = String(req.body?.status || req.body?.data?.status || '').toUpperCase();
    const orderId = String(req.body?.orderId || req.body?.order_id || req.body?.data?.orderId || '').trim();
    const paymentId = String(req.body?.paymentId || req.body?.data?.paymentId || '').trim();
    const utr = req.body?.utr || req.body?.data?.utr || null;

    if (!orderId && !paymentId) {
      return res.status(400).json({ error: 'Missing orderId or paymentId.' });
    }

    const payment = await Payment.findOne(
      orderId ? { invoiceId: orderId } : { externalPaymentId: paymentId }
    );
    if (!payment) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    if (event.includes('success') || status === 'SUCCESS' || status === 'PAID') {
      await fulfillPayment(payment, utr);
      return res.json({ ok: true, status: 'Paid', orderId: payment.invoiceId });
    }

    if (event.includes('fail') || status === 'FAILED' || status === 'EXPIRED') {
      if (payment.status === 'Pending') {
        payment.status = 'Failed';
        await payment.save();
      }
      return res.json({ ok: true, status: 'Failed', orderId: payment.invoiceId });
    }

    res.json({ ok: true, status: payment.status, orderId: payment.invoiceId });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Webhook processing error.' });
  }
});

export default router;

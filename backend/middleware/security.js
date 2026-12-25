// Security middleware: HTTP security headers, NoSQL injection sanitization,
// sliding-window rate limiting, and file magic-byte verification.

export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

// Recursively strip MongoDB operator keys ($gt, $ne, $where, etc.) and dotted keys
function cleanObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(cleanObject);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('$') || k.includes('.')) continue;
    out[k] = cleanObject(v);
  }
  return out;
}

export function sanitizeNoSql(req, _res, next) {
  if (req.body && typeof req.body === 'object') req.body = cleanObject(req.body);
  if (req.params && typeof req.params === 'object') {
    for (const k of Object.keys(req.params)) {
      if (typeof req.params[k] === 'string' && req.params[k].includes('$')) {
        req.params[k] = req.params[k].replace(/\$/g, '');
      }
    }
  }
  next();
}

// Lightweight sliding-window IP rate limiter
export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 100, message = 'Too many requests. Please try again later.' } = {}) {
  const hits = new Map();

  setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [ip, list] of hits) {
      const kept = list.filter((t) => t > cutoff);
      if (kept.length) hits.set(ip, kept);
      else hits.delete(ip);
    }
  }, Math.min(windowMs, 5 * 60 * 1000)).unref();

  return (req, res, next) => {
    const fwd = req.headers['x-forwarded-for'];
    const clientIp = typeof fwd === 'string' && fwd.length ? fwd.split(',')[0].trim() : null;
    const ip = clientIp || req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;
    const list = (hits.get(ip) || []).filter((t) => t > cutoff);
    if (list.length >= max) {
      const retrySec = Math.ceil((list[0] + windowMs - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(retrySec, 1)));
      return res.status(429).json({ error: message });
    }
    list.push(now);
    hits.set(ip, list);
    next();
  };
}

export const generalLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: 'Too many requests from this IP. Please slow down.',
});

export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many login/signup attempts. Please try again in 15 minutes.',
});

export const uploadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Upload rate limit reached. Please wait a few minutes before uploading more files.',
});

// Verify actual file magic bytes so renamed scripts/executables are rejected
export function hasValidMagicBytes(file) {
  const buf = file?.buffer;
  if (!Buffer.isBuffer(buf) || buf.length < 4) return false;
  const name = String(file.originalname || '').toLowerCase();
  // PDF: %PDF-
  if (name.endsWith('.pdf')) {
    return buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46;
  }
  // JPEG: FF D8 FF
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  // PNG: 89 50 4E 47
  if (name.endsWith('.png')) {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  return false;
}

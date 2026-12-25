import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const getSecret = () => process.env.JWT_SECRET || 'billsync_secret';

export async function optionalAuth(req, _res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      const { id } = jwt.verify(token, getSecret());
      const user = await User.findById(id).select('-password');
      if (user) req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Authentication required.' });
    const { id } = jwt.verify(token, getSecret());
    const user = await User.findById(id).select('-password');
    if (!user) return res.status(401).json({ error: 'User not found.' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin privileges required.' });
    }
    next();
  });
}

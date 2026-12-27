import mongoose from 'mongoose';

// Vercel Serverless-safe MongoDB connection cache.
// Stores the connection promise on globalThis so warm lambdas reuse the same socket
// and cold starts properly await connection instead of returning flaky 503 errors.
const cache = (globalThis.__billsyncDb ||= { conn: null, promise: null, lastError: null });

export function getDbError() {
  return cache.lastError;
}

export async function connectDb(retries = 2) {
  if (mongoose.connection.readyState === 1) {
    cache.lastError = null;
    return true;
  }

  if (!cache.promise) {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/billsync';
    cache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 12000,
        socketTimeoutMS: 25000,
        connectTimeoutMS: 12000,
        maxPoolSize: 5,
        family: 4, // avoid IPv6 DNS hangs inside serverless environments
      })
      .then((m) => {
        cache.conn = m;
        cache.lastError = null;
        return true;
      })
      .catch((e) => {
        cache.promise = null;
        cache.lastError = e.message;
        console.error('MongoDB connection error:', e.message);
        return false;
      });
  }

  const ok = await cache.promise;
  if (!ok && retries > 0) {
    cache.promise = null;
    await new Promise((r) => setTimeout(r, 350));
    return connectDb(retries - 1);
  }
  return mongoose.connection.readyState === 1;
}

// Express middleware: actively waits for / reconnects to MongoDB before failing with 503
export async function requireDb(_req, res, next) {
  const ok = await connectDb();
  if (!ok) {
    return res.status(503).json({
      error: 'Could not reach the database right now. Please try again in a second.',
    });
  }
  next();
}

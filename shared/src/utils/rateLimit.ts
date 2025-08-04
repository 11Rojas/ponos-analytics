import type { Context } from 'hono';

interface RateLimitRecord {
  count: number;
  lastReset: number;
}

const ipRequests = new Map<string, RateLimitRecord>();
const WINDOW_MS = 60 * 1000; // 1 minute window
const MAX_REQUESTS = 5; // 5 requests per window

export function rateLimit() {
  return async function rateLimitMiddleware(c: Context, next: () => Promise<void>) {
    const ip = c.req.header('x-forwarded-for') || 'unknown';
    const now = Date.now();
    
    const record = ipRequests.get(ip) || { count: 0, lastReset: now };

    // Reset count if window has passed
    if (now - record.lastReset >= WINDOW_MS) {
      record.count = 0;
      record.lastReset = now;
    }

    record.count++;
    ipRequests.set(ip, record);

    if (record.count > MAX_REQUESTS) {
      return c.json({
        message: 'Too many requests, please try again later',
        status: 429
      }, 429);
    }

    await next();
  };
}

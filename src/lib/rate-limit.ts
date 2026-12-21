import "server-only";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10;

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

function prune(now: number): void {
  const cutoff = now - WINDOW_MS;
  for (const [key, bucket] of buckets.entries()) {
    const active = bucket.timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      buckets.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  prune(now);
  const bucket = buckets.get(key);
  if (!bucket || bucket.timestamps.length < MAX_ATTEMPTS) {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  const oldest = bucket.timestamps[0];
  const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
  return { allowed: false, retryAfterSeconds };
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);
  bucket.timestamps.push(now);
  buckets.set(key, bucket);
}

export function clearLoginRateLimit(key: string): void {
  buckets.delete(key);
}

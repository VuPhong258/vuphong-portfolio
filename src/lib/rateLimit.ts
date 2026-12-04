/**
 * Small in-memory limiter for the contact form.
 *
 * State lives in the server instance, so on Vercel each instance counts on its
 * own: this stops a single script hammering the form and keeps the Resend
 * quota safe, but it is not a shared, exact limit across instances.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Below Resend's free-plan daily quota (100), so real visitors keep working. */
const MAX_PER_DAY = 50;
const MAX_TRACKED_KEYS = 1000;

const hits = new Map<string, number[]>();
let day = { start: 0, count: 0 };

/** Records an attempt for `key` and returns false when it is over the limit. */
export function allowRequest(key: string, now = Date.now()): boolean {
  if (now - day.start >= DAY_MS) day = { start: now, count: 0 };
  if (day.count >= MAX_PER_DAY) return false;

  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return false;
  }

  recent.push(now);
  hits.set(key, recent);
  day.count += 1;

  if (hits.size > MAX_TRACKED_KEYS) {
    for (const [k, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return true;
}

/** Client IP as reported by the platform proxy (Vercel sets both headers). */
export function clientKey(request: Request): string {
  const real = request.headers.get("x-real-ip");
  if (real) return real.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}

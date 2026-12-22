/** Ceiling on remembered keys, so that many different senders cannot fill the memory. */
const DEFAULT_MAX_KEYS = 10_000;

/**
 * Allows `max` requests per key in a sliding window. Kept in memory: there is one instance, and
 * forgetting the counts on restart is harmless. When `maxKeys` different keys are active at once,
 * new ones are refused until old ones expire (fail closed).
 */
export function createRateLimit(
  max: number,
  windowMs: number,
  now: () => number = Date.now,
  maxKeys = DEFAULT_MAX_KEYS,
) {
  const hits = new Map<string, number[]>();
  let sweptAt = -Infinity;

  /** Forgets keys with no request inside the window; at most once a second, as it reads them all. */
  const sweep = (time: number) => {
    if (time - sweptAt < 1000) return;
    sweptAt = time;
    for (const [key, times] of hits) {
      if (times.every((at) => time - at >= windowMs)) hits.delete(key);
    }
  };

  return (key: string): boolean => {
    const time = now();
    if (!hits.has(key) && hits.size >= maxKeys) {
      sweep(time);
      if (hits.size >= maxKeys) return false;
    }
    const recent = (hits.get(key) ?? []).filter((at) => time - at < windowMs);
    const allowed = recent.length < max;
    if (allowed) recent.push(time);
    hits.set(key, recent);
    return allowed;
  };
}

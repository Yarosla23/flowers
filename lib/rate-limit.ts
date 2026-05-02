const REQUEST_WINDOW_MS = 60_000;
const DEFAULT_LIMIT = 5;

type Entry = {
  count: number;
  expiresAt: number;
};

const store = new Map<string, Entry>();

export function getClientIp(headers: Headers) {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "unknown";
  }

  return headers.get("x-real-ip") ?? "unknown";
}

export function assertRateLimit(key: string, limit = DEFAULT_LIMIT) {
  const now = Date.now();
  const existing = store.get(key);

  if (!existing || existing.expiresAt <= now) {
    store.set(key, {
      count: 1,
      expiresAt: now + REQUEST_WINDOW_MS,
    });
    return;
  }

  if (existing.count >= limit) {
    throw new Error("Слишком много запросов. Подождите минуту и попробуйте снова.");
  }

  existing.count += 1;
  store.set(key, existing);
}

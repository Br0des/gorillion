/**
 * The crowd counter: how many gorillas have started a climb today.
 *
 * The game itself is static, so the count lives on the Cloudflare Worker that
 * also serves the mirror site. A missing or offline counter never blocks play —
 * every call here resolves to null instead of throwing.
 */

const CROWD_API = 'https://gorillion-kckm5t.freebuff.site';
const VISITOR_KEY = 'gorillion.visitor.v1';

function visitorId(): string | null {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (saved && /^[A-Za-z0-9_-]{8,64}$/.test(saved)) return saved;
    const created =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return null;
  }
}

async function request(path: string, init?: RequestInit): Promise<number | null> {
  try {
    const response = await fetch(`${CROWD_API}${path}`, {
      ...init,
      headers: { ...(init?.headers ?? {}), Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    const climbers = (data as { climbers?: unknown } | null)?.climbers;
    return typeof climbers === 'number' && Number.isFinite(climbers) ? climbers : null;
  } catch {
    return null;
  }
}

/** Today's count, without recording anything. */
export function loadCrowd(): Promise<number | null> {
  return request('/api/crowd');
}

/** Counts this browser once for today and returns the new total. */
export function recordClimb(): Promise<number | null> {
  const visitor = visitorId();
  if (!visitor) return Promise.resolve(null);
  return request('/api/crowd', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitor }),
  });
}

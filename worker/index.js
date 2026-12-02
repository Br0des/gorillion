/**
 * Freebuff Sites entrypoint: serve the built Vite app, fall back to
 * index.html for page routes, and count the players who climb each day.
 */

const CLIMB_RESET_HOUR_UTC = 5;

// The game is published from GitHub Pages, so the counter is called across
// origins. Only these origins may read it or add to it.
const ALLOWED_ORIGINS = new Set([
  'https://gorillion.brodes.net',
  'http://gorillion.brodes.net',
  'https://br0des.github.io',
  'http://br0des.github.io',
  'https://gorillion-kckm5t.freebuff.site',
  'https://gorillion-kckm5t-preview.freebuff.site',
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5180',
  'http://localhost:5180',
]);

function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

/** The climb day, which turns over at 05:00 UTC like the game itself. */
function climbDay(now = Date.now()) {
  const shifted = new Date(now - CLIMB_RESET_HOUR_UTC * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}

async function countClimbers(db, day) {
  const row = await db
    .prepare('SELECT COUNT(*) AS total FROM climbers WHERE day = ?1')
    .bind(day)
    .first();
  return Number(row?.total ?? 0);
}

function originAllowed(request) {
  const origin = request.headers.get('Origin');
  // Same-origin GETs do not send an Origin header; the count is public and
  // read-only, so a missing Origin is fine for them. Writes must name an
  // allowed origin, which browsers always send on same-origin POSTs.
  if (request.method === 'GET') return !origin || ALLOWED_ORIGINS.has(origin);
  return Boolean(origin) && ALLOWED_ORIGINS.has(origin);
}

async function handleCrowd(request, env) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    ...corsHeaders(request),
  };
  if (!originAllowed(request)) {
    return new Response(JSON.stringify({ error: 'origin not allowed' }), { status: 403, headers });
  }

  const day = climbDay();
  await env.DB.prepare(
    'CREATE TABLE IF NOT EXISTS climbers (day TEXT NOT NULL, visitor TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (day, visitor))',
  ).run();

  if (request.method === 'POST') {
    let visitor = '';
    try {
      const body = await request.json();
      visitor = typeof body?.visitor === 'string' ? body.visitor : '';
    } catch {
      return new Response(JSON.stringify({ error: 'bad body' }), { status: 400, headers });
    }
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(visitor)) {
      return new Response(JSON.stringify({ error: 'bad visitor' }), { status: 400, headers });
    }
    await env.DB.prepare(
      'INSERT INTO climbers (day, visitor, at) VALUES (?1, ?2, ?3) ON CONFLICT (day, visitor) DO NOTHING',
    )
      .bind(day, visitor, Date.now())
      .run();
  }

  const climbers = await countClimbers(env.DB, day);
  return new Response(JSON.stringify({ day, climbers }), { status: 200, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/crowd') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders(request) });
      }
      if (request.method === 'GET' || request.method === 'POST') {
        return handleCrowd(request, env);
      }
      return new Response('Method not allowed', { status: 405 });
    }

    const response = await env.ASSETS.fetch(request);
    // A missing hashed asset must 404, not fall back to the HTML shell.
    if (
      url.pathname.startsWith('/assets/') &&
      (response.headers.get('Content-Type') ?? '').includes('text/html')
    ) {
      return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
    }
    const wantsPage = request.method === 'GET' && !url.pathname.includes('.');
    if (response.status === 404 && wantsPage) {
      const fallback = new URL(request.url);
      fallback.pathname = '/';
      fallback.search = '';
      return env.ASSETS.fetch(new Request(fallback.toString(), request));
    }
    return response;
  },
};

// Reads the song name a station sends inside its own stream (ICY metadata).
// Runs as a Cloudflare Worker (free plan) and locally through worker/local.mjs.
// Only stations from stations.json can be asked for, so it is not an open proxy.
import { parseSong, readIcy } from '../src/data/icy.js';
import stations from '../src/data/stations.json' with { type: 'json' };

const byId = new Map(stations.map((s) => [s.id, s]));
const TTL = 12; // seconds one reading is reused for every listener

const memo = new Map();
async function song(s) {
  const old = memo.get(s.id);
  if (old && Date.now() - old.at < TTL * 1000) return old.value;
  const value = (async () => {
    for (const url of s.streams) {
      try { const raw = await readIcy(url); if (raw) return parseSong(raw, s.name); } catch {}
    }
    return null;
  })();
  memo.set(s.id, { at: Date.now(), value });
  return value;
}

export default {
  async fetch(request) {
    const head = { 'access-control-allow-origin': '*', 'cache-control': `public, max-age=${TTL}` };
    const url = new URL(request.url);
    if (url.pathname !== '/songs') return new Response('Not found', { status: 404, headers: head });
    const ids = [...new Set((url.searchParams.get('ids') ?? '').split(','))].slice(0, 20);
    const list = ids.map((id) => byId.get(id)).filter((s) => s?.song === 'icy');
    const pairs = await Promise.all(list.map(async (s) => [s.id, await song(s)]));
    return Response.json(Object.fromEntries(pairs), { headers: head });
  },
};

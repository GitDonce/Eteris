// Reads the song name a station sends inside its own stream (ICY metadata).
// Runs as a Cloudflare Worker (free plan) and locally through worker/local.mjs.
// Only known stations can be asked for, so it is not an open proxy.
import { parseSong, readIcy } from '../src/data/icy.js';
import stations from '../src/data/stations.json' with { type: 'json' };
import { list as lists } from './lists.mjs';
export { Plays } from './plays.mjs';
export { Lists } from './lists.mjs';

const byId = new Map(stations.map((s) => [s.id, s]));
const TTL = 12; // seconds one reading is reused for every listener

// Power Hit Radio leaves the name out of its stream but lists it for its own page.
async function readPower(s) {
  const d = await (await fetch(s.feed, { signal: AbortSignal.timeout(6000) })).json();
  return d.artistName && d.songTitle ? parseSong(`${d.artistName} - ${d.songTitle}`, s.name) : null;
}

const HOME = 'https://rolledbytwo.github.io';
// Adds one listener to a station. The totals can be seen only inside the owner's Cloudflare account.
const called = new Map();
async function nameOf(id) {
  if (byId.has(id)) return byId.get(id).name;
  if (!called.has(id)) {
    const r = await fetch(`https://de1.api.radio-browser.info/json/stations/byuuid?uuids=${id.slice(2)}`, { signal: AbortSignal.timeout(6000) }).then((r) => r.json()).catch(() => null);
    if (!r) return '?'; // the list did not answer: the listener still counts
    called.set(id, r[0] ? `${r[0].name.trim().slice(0, 80)} (${r[0].countrycode || '?'})` : null);
  }
  return called.get(id);
}
async function play(request, env, url) {
  const head = { 'access-control-allow-origin': '*', 'cache-control': 'no-store' }, box = env?.PLAYS, id = url.searchParams.get('id') ?? '';
  const name = box && request.method === 'POST' && request.headers.get('origin') === HOME && (byId.has(id) || /^w-[0-9a-f-]{36}$/.test(id)) && await nameOf(id);
  if (!name) return new Response('No', { status: 400, headers: head });
  const done = await box.get(box.idFromName('all')).fetch('https://plays/?' + new URLSearchParams({ id, name, who: request.headers.get('cf-connecting-ip') ?? '' }));
  return new Response(null, { status: done.ok ? 204 : 502, headers: head });
}

const memo = new Map();
// Foreign stations are looked up by their Radio Browser id, so a caller can never pass an address.
const abroad = new Map();
async function lookUp(ids) {
  const need = ids.filter((id) => !abroad.has(id));
  if (need.length) {
    const url = `https://de1.api.radio-browser.info/json/stations/byuuid?uuids=${need.map((id) => id.slice(2)).join(',')}`;
    const found = await fetch(url, { signal: AbortSignal.timeout(6000) }).then((r) => r.json()).catch(() => []);
    for (const r of found) if (/^https:\/\//.test(r.url_resolved) && !r.hls) abroad.set('w-' + r.stationuuid, { id: 'w-' + r.stationuuid, name: r.name.trim(), streams: [r.url_resolved], far: true });
  }
  return ids.map((id) => abroad.get(id)).filter(Boolean);
}
async function song(s) {
  const old = memo.get(s.id);
  if (old && Date.now() - old.at < (s.far ? 45 : TTL) * 1000) return old.value;
  const value = (async () => {
    if (s.song === 'power') return readPower(s).catch(() => null);
    for (const url of s.streams) {
      // A slogan is an answer too: Radiocentras' second address is often stuck on an old song.
      try { const raw = await readIcy(url); if (raw) return parseSong(raw, s.name); } catch {}
    }
    return null;
  })();
  // Names that got stuck are hidden by the page: this memory is wiped too often to notice them.
  memo.set(s.id, { at: Date.now(), value });
  return value;
}

export default {
  async fetch(request, env) {
    const head = { 'access-control-allow-origin': '*', 'cache-control': `public, max-age=${TTL}` };
    const url = new URL(request.url);
    if (url.pathname === '/play') return play(request, env, url);
    if (url.pathname === '/code' || url.pathname.startsWith('/list/')) return lists(request, env, url);
    // The counter's own number, to find it in Cloudflare. It opens nothing without the owner's account.
    if (url.pathname === '/box' && env?.PLAYS) { const id = env.PLAYS.idFromName('all'), r = await env.PLAYS.get(id).fetch('https://plays/state'); return new Response(`${id} ${r.status} ${await r.text()}`, { headers: { ...head, 'cache-control': 'no-store' } }); }
    if (url.pathname !== '/songs') return new Response('Not found', { status: 404, headers: head });
    const ids = [...new Set((url.searchParams.get('ids') ?? '').split(','))].slice(0, 30);
    const far = ids.filter((id) => /^w-[0-9a-f-]{36}$/.test(id)).slice(0, 12);
    const list = ids.map((id) => byId.get(id)).filter((s) => s?.song === 'icy' || s?.song === 'power');
    if (far.length) list.push(...await lookUp(far));
    const pairs = await Promise.all(list.map(async (s) => [s.id, await song(s)]));
    return Response.json(Object.fromEntries(pairs), { headers: head });
  },
};

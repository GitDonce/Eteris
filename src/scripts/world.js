// Stations abroad, from the free Radio Browser list (radio-browser.info).
import local from '../data/stations.json';

const API = 'https://de1.api.radio-browser.info/json/';
// Neighbours first, then the countries many Lithuanians live in.
export const LANDS = ['LV', 'EE', 'PL', 'UA', 'DE', 'GB', 'IE', 'NO', 'SE', 'DK', 'ES', 'IT', 'FR', 'US'];
const names = new Intl.DisplayNames('lt', { type: 'region' });
export const landName = (c) => { try { return names.of(c); } catch { return c; } };
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const GONE = new Set('DD FX SU TP YU ZR CS BU AN NT UK EU UN EZ ZZ QO XA XB'.split(' ')); // old or special codes
const codes = [];
for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) {
  const c = String.fromCharCode(a, b), n = landName(c); if (n && n !== c && !GONE.has(c)) codes.push([plain(n), c]);
}
// "Prancuzija", "prancūz" and "prancuzijos" all mean FR.
export function landOf(q) {
  const p = plain(q); if (p.length < 4) return null;
  const stem = p.slice(0, Math.max(4, p.length - 2));
  return (codes.find(([n]) => n === p) ?? codes.find(([n]) => n.startsWith(stem) && Math.abs(n.length - p.length) < 3) ?? codes.find(([n]) => n.startsWith(p)))?.[1] ?? null;
}

// Borrow the calm colour pairs already tuned for the local stations.
const paints = [...new Map(local.map((s) => [s.bg, [s.bg, s.ink]])).values()];
const mine = new Set(local.flatMap((s) => s.streams));
export function tidy(r) {
  const url = r.url_resolved || r.url;
  if (!/^https:\/\//.test(url) || mine.has(url)) return null;
  const name = (r.name || '').split(/\s*[|[(]|\s[-–]\s(?=.*\d)/)[0].replace(/[^\p{L}\p{N}\p{P}\p{S} ]/gu, ' ').replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+/u, '').trim().slice(0, 34).trim();
  if (!name) return null;
  let h = 7; for (const c of r.stationuuid) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [bg, ink] = paints[h % paints.length];
  const about = (r.tags || '').split(',').map((t) => t.trim()).filter((t) => t && t.length < 24).slice(0, 3).join(', ');
  return { id: 'w-' + r.stationuuid, name, about: about || 'Radijas', land: landName(r.countrycode) || r.countrycode || 'Pasaulis', fm: {}, tags: [], bg, ink, streams: [url], hls: !!r.hls, site: r.homepage };
}
function clean(list) {
  const seen = new Set();
  return list.map(tidy).filter((s) => { if (!s) return false; const k = plain(s.name) + s.land; if (seen.has(k)) return false; seen.add(k); return true; });
}
const pages = new Map();
async function get(path) {
  if (!pages.has(path)) {
    const job = fetch(API + path, { signal: AbortSignal.timeout(9000) }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    pages.set(path, job); job.catch(() => pages.delete(path));
  }
  return pages.get(path);
}
const best = (n) => `hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=${n}`;

export async function top(land) {
  if (import.meta.env.PUBLIC_PREVIEW) return clean(JSON.parse(import.meta.env.PUBLIC_PREVIEW).world ?? []).filter((s) => !land || s.land === landName(land));
  return clean(await get(`stations/search?${land ? `countrycode=${land}&` : ''}${best(land ? 100 : 80)}`)).filter((s) => s.land !== landName('LT') || land);
}
export async function search(q) {
  if (import.meta.env.PUBLIC_PREVIEW) return (await top('')).filter((s) => plain(s.name + s.about + s.land).includes(plain(q)));
  const land = landOf(q), e = encodeURIComponent(q);
  const jobs = [land && get(`stations/search?countrycode=${land}&${best(60)}`), get(`stations/search?name=${e}&${best(40)}`), get(`stations/search?tag=${e}&${best(20)}`)].filter(Boolean);
  const done = await Promise.allSettled(jobs);
  if (done.every((d) => d.status === 'rejected')) throw new Error('offline');
  return clean(done.flatMap((d) => d.value ?? []));
}
export async function one(id) { return clean(await get(`stations/byuuid/${encodeURIComponent(id.slice(2))}`))[0]; }
// Radio Browser asks players to report a listen; that keeps its popularity order honest.
export function count(s, playing) { if (playing && !import.meta.env.PUBLIC_PREVIEW) fetch(`${API}url/${s.id.slice(2)}`).catch(() => {}); }

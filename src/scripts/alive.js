// Which stations answer right now, asked from the listener's own device: only it can tell, as some stations refuse whole countries.
// Each is opened silently until its first data arrives, about half a second, and let go. Nothing passes through a server of ours,
// and nothing on screen changes: the answers only order the next list and choose what Next, Random and Moments play.
//
// It can never become a flood:
// - only rows at rest on the screen, the likeliest to be tapped first: near the finger, and more in doubt than others
// - a purse of tests: each costs one, a full purse holds PURSE, one comes back every REFILL. Reloading the page does not fill it
// - two at a time, and one address of a kind (host) at a time with a pause between
// - an answer is remembered, and each time it is the same again the next question waits twice as long
const PURSE = 8, REFILL = 10000, AT_ONCE = 2, HOST_REST = 5000, IDLE = 3 * 60000;
const WAIT = 12000; // silence this long, twice, is no answer. Slow stations send something well before that
const DUE = { true: [10 * 60000, 80 * 60000], false: [2 * 60000, 20 * 60000] }; // the first wait after an answer, and the longest
export const due = (k) => k.at + Math.min(DUE[k.ok][0] * 2 ** k.n, DUE[k.ok][1]);
export const filled = (p, now) => Math.min(PURSE, p.left + Math.max(0, now - p.at) / REFILL);
// How much a test is worth: how likely the row is to be tapped (near, 0 to 1) times how unsure we are of it.
export const worth = (near, k, shaky, now) => (k && now < due(k) ? 0 : near * (k ? (k.ok ? 0.3 : 0.8) : shaky ? 1 : 0.5));

let known = new Map(), purse = { left: PURSE, at: 0 }, look = () => [], save = () => {};
let up = 0, moved = 0, later;
const busy = new Set(), rest = new Map();
export const mute = (id) => { const k = known.get(id); return k?.ok === false && Date.now() < due(k) + 5 * 60000; }; // old news is no news
function learn(id, ok) {
  const k = known.get(id); known.delete(id); known.set(id, { ok, at: Date.now(), n: k?.ok === ok ? k.n + 1 : 0 });
  if (known.size > 150) known.delete(known.keys().next().value);
  save({ known: [...known], purse });
}
// Played for real. A failure there is a reason to look, not yet a verdict.
export function played(id, ok) { if (ok) { up = Date.now(); learn(id, true); } else if (known.get(id)?.ok) known.delete(id); }

const nap = (ms) => new Promise((r) => setTimeout(r, ms));
// true: it sends something, false: it refuses or stays silent
function open(url) {
  return new Promise((done) => {
    const a = document.createElement('audio'); let over = false, soon;
    const end = (x) => { if (over) return; over = true; clearTimeout(late); clearTimeout(soon); a.onerror = a.onprogress = a.onloadedmetadata = null; a.removeAttribute('src'); a.load(); done(x); };
    const late = setTimeout(() => end(false), WAIT);
    a.muted = true; a.preload = 'metadata'; a.onerror = () => end(false); a.onloadedmetadata = () => end(true);
    a.onprogress = () => { soon ??= setTimeout(() => end(true), 100); }; // a web page instead of sound is refused within that time
    a.src = url;
  });
}
const own = typeof document !== 'undefined' && document.createElement('audio').canPlayType('application/vnd.apple.mpegurl');
async function list(url) { // a playlist is text, and our player reads it the same way
  const c = new AbortController(), late = setTimeout(() => c.abort(), WAIT);
  try { const r = await fetch(url, { signal: c.signal, cache: 'no-store' }); c.abort(); return r.ok; } catch { return own ? null : false; } finally { clearTimeout(late); }
}
async function ask(s) {
  const url = s.streams[0], host = new URL(url).host, is = () => ((s.hls || /\.m3u8/i.test(url)) ? list(url) : open(url));
  busy.add(host); let ok = await is().catch(() => null); if (ok === false) { await nap(1500); ok = await is().catch(() => null); }
  busy.delete(host); rest.set(host, Date.now());
  if (ok) up = Date.now();
  // Only when something else did answer is silence the station's own. Otherwise it is our internet, or a browser that loads nothing before a touch.
  if (ok || (ok === false && navigator.onLine && Date.now() - up < 60000)) learn(s.id, ok); else rest.set(host, Date.now() + 60000);
  run();
}
function run() {
  clearTimeout(later); const now = Date.now(), net = navigator.connection;
  if (document.hidden || !navigator.onLine || net?.saveData || net?.type === 'cellular' || now - moved > IDLE) return;
  const rows = look().map(([s, near, shaky]) => [worth(near, known.get(s.id), shaky, now), s]).filter(([w]) => w > 0).sort((a, b) => b[0] - a[0]);
  for (const [, s] of rows) {
    if (busy.size >= AT_ONCE) return;
    let host; try { host = new URL(s.streams[0]).host; } catch { continue; }
    if (busy.has(host) || now - (rest.get(host) ?? 0) < HOST_REST) continue;
    const left = filled(purse, now); if (left < 1) break;
    purse = { left: left - 1, at: now }; save({ known: [...known], purse }); ask(s);
  }
  if (rows.length) later = setTimeout(run, 3000);
}
export function watch(o) {
  look = o.look; save = o.save; let soon;
  try { known = new Map((o.saved?.known ?? []).filter(([, k]) => Date.now() < due(k))); purse = o.saved?.purse ?? purse; } catch {}
  // Rows flying past are not tested: only once the list has been still for a moment.
  const wake = () => { moved = Date.now(); clearTimeout(soon); soon = setTimeout(run, 700); };
  document.addEventListener('scroll', wake, { capture: true, passive: true }); for (const e of ['pointerdown', 'pointermove', 'keydown']) addEventListener(e, wake, { passive: true });
  document.addEventListener('visibilitychange', wake); setInterval(run, 60000); wake(); return wake;
}

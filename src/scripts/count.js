// Counting for the owner, without cookies. Only on the live site, and not for automatic checks.
const live = location.hostname === 'rolledbytwo.github.io' && !navigator.webdriver;
// Visits: Cloudflare Web Analytics. spa is off, as choosing a station changes the address but is not a new visit.
export function visit() {
  if (!live) return;
  const s = document.createElement('script'); s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.dataset.cfBeacon = JSON.stringify({ token: '021ee0b7b1e14531bdeeae26a6f5765b', spa: false }); document.body.append(s);
}
// Stations: one more listener for a station that has played for a minute, once a day from this browser. Nothing else is sent.
let now = null, sum = 0;
export function played(id, sec, keep, day, url) {
  if (now !== id) { now = id; sum = 0; }
  const before = sum; sum += sec;
  if (!live || before >= 60 || sum < 60) return;
  const told = () => { const x = keep.get('told'); return x?.day === day ? x.ids : []; };
  if (told().includes(id)) return;
  // Remembered only once it got through, so a failed one is tried again after another minute.
  fetch(`${url}?id=${id}`, { method: 'POST', keepalive: true }).then((r) => { if (r.ok) keep.set('told', { day, ids: [...told(), id] }); else throw r.status; }).catch(() => { if (now === id) sum = 0; });
}

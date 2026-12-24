import stations from '../data/stations.json';
import kinds from '../data/kinds.json';
import { parseSong, readIcy, watcher } from '../data/icy.js';
import * as sound from './sound.js';
import { weave } from './weave.js';
import * as globe from './world.js';

const SONGS = import.meta.env.PUBLIC_SONGS_URL, SNAP = import.meta.env.PUBLIC_PREVIEW;
const $ = (id) => document.getElementById(id);
const byId = new Map(stations.map((s) => [s.id, s]));
const keep = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('eteris.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('eteris.' + k, JSON.stringify(v)); } catch {} },
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mhz = (f) => f.toFixed(1).replace('.', ',');
const spotify = (g) => 'https://open.spotify.com/search/' + encodeURIComponent(g.artist + ' ' + g.title);

// Stations from abroad join the same map when they are first shown or remembered.
for (const s of keep.get('abroad', [])) byId.set(s.id, s);
const favs = new Set(keep.get('favs', []).filter((id) => byId.has(id)));
let city = keep.get('city', 'vilnius'), kind = 'all', cur = null, want = false, state = 'off', songs = {}, lines = [];

/* Station list */
let far = [];
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const rows = [...$('list').querySelectorAll('a')].map((a) => {
  const s = byId.get(a.dataset.id), mine = kinds.filter((k) => k.ids.includes(s.id));
  a.onclick = (e) => { e.preventDefault(); want = true; pick(s.id, true); };
  return { s, a, li: a.parentElement, kinds: mine.map((k) => k.id), words: plain([s.name, s.name.replace(/[\s-]/g, ''), s.about, ...s.tags, ...mine.map((k) => k.name)].join(' ')) };
});
const inKind = (r) => kind === 'all' || (kind === 'mine' ? favs.has(r.s.id) : r.kinds.includes(kind));
function sift() {
  const q = plain($('q').value).replace('.', ',').split(/\s+/).filter(Boolean);
  const text = (r) => r.words + ' ' + Object.keys(r.s.fm).join(' ') + ' ' + (r.s.fm[city] ? mhz(r.s.fm[city]) : '') + ' ' + (songs[r.s.id] ? plain(songs[r.s.id].artist + ' ' + songs[r.s.id].title) : '');
  // Typed words search everything. Lithuanian endings change ("roko", "rokas"), so a miss retries the stem.
  const has = (cut) => new Set(rows.filter((r) => q.every((w) => text(r).includes(w.length - cut > 2 ? w.slice(0, w.length - cut) : w))));
  let hit = q.length ? has(0) : new Set(rows.filter(inKind));
  for (let cut = 1; q.length && !hit.size && cut < 3; cut++) hit = has(cut);
  for (const r of rows) r.li.hidden = !hit.has(r);
  abroad(q.length ? $('q').value.trim() : '');
  $('none').hidden = hit.size > 0 || !$('world').hidden;
  document.querySelectorAll('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', !q.length && b.dataset.kind === kind));
}
const seen = () => [...rows.filter((r) => !r.li.hidden).map((r) => r.s.id), ...($('world').hidden ? [] : far.map((s) => s.id))];

/* Abroad: shown under its own tab, and under local results when searching */
let asked = '', land = '', timer;
function showFar(list, title, note = '') {
  far = list; for (const s of list) if (!byId.has(s.id)) byId.set(s.id, s);
  $('world-h').textContent = title; $('far-note').textContent = note;
  $('far').replaceChildren(...list.map((s) => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = '#' + s.id; a.dataset.id = s.id;
    a.append(...['b', 'span', 'i'].map((t) => document.createElement(t)));
    a.children[0].textContent = s.name;
    a.onclick = (e) => { e.preventDefault(); want = true; pick(s.id, true); };
    li.append(a); return li;
  }));
  fill();
}
async function ask(key, title, get) {
  if (asked === key) return; asked = key;
  showFar([], title, 'Ieškau');
  try {
    const list = await get(); if (asked !== key) return;
    showFar(list, list.length || kind === 'world' ? title : '', list.length ? '' : key[0] === 'q' ? 'Pasaulyje nieko neradau.' : 'Čia stočių neradau.');
  } catch { if (asked === key) { asked = ''; showFar([], title, 'Pasaulio stočių sąrašas dabar nepasiekiamas.'); } }
}
function abroad(q) {
  clearTimeout(timer);
  const saved = !q && kind === 'mine' ? [...favs].map((id) => byId.get(id)).filter((s) => s.land) : [];
  $('world').hidden = !(q.length > 2 || (!q && kind === 'world') || saved.length);
  $('lands').hidden = !!q || kind !== 'world';
  if ($('world').hidden) return;
  if (saved.length) { asked = 'mine'; showFar(saved, 'Iš pasaulio'); return; }
  if (q) timer = setTimeout(() => ask('q' + q, 'Pasaulyje', () => globe.search(q)), 350);
  else ask('l' + land, land ? globe.landName(land) : 'Klausomiausios pasaulyje', () => globe.top(land));
}
$('lands').append(...['', ...globe.LANDS].map((c) => {
  const b = document.createElement('button'); b.textContent = c ? globe.landName(c) : 'Visas pasaulis'; b.setAttribute('aria-pressed', !c);
  b.onclick = () => { land = c; [...$('lands').children].forEach((x) => x.setAttribute('aria-pressed', x === b)); abroad(''); };
  return b;
}));
function fill() {
  for (const { s, a } of rows) {
    const g = songs[s.id], [, sub, f] = a.children;
    sub.textContent = g ? `${g.artist}, ${g.title}` : s.about; sub.classList.toggle('song', !!g);
    f.textContent = s.fm[city] ? mhz(s.fm[city]) : '';
    a.toggleAttribute('aria-current', s.id === cur);
  }
  [...$('far').querySelectorAll('a')].forEach((a) => {
    const s = byId.get(a.dataset.id), g = songs[s.id], [, sub, f] = a.children;
    sub.textContent = g ? `${g.artist}, ${g.title}` : s.about; sub.classList.toggle('song', !!g);
    f.textContent = s.land; a.toggleAttribute('aria-current', s.id === cur);
  });
}
$('q').oninput = () => {
  const q = plain($('q').value).trim(), c = q.length > 3 && ['vilnius', 'kaunas', 'klaipeda'].find((x) => x.startsWith(q.slice(0, 5)));
  if (c && c !== city) setCity(c);
  sift();
};
$('q').onkeydown = (e) => {
  if (e.key === 'Enter') { document.querySelector('main li:not([hidden]) > a[data-id]')?.click(); $('q').value = ''; $('q').blur(); sift(); }
  if (e.key === 'Escape') { $('q').value = ''; sift(); $('q').blur(); }
};
document.querySelectorAll('[data-kind]').forEach((b) => { b.onclick = () => {
  kind = b.dataset.kind; $('q').value = ''; sift(); document.querySelector('main').scrollTop = 0;
  b.parentElement.scrollTo({ left: b.offsetLeft - 80, behavior: 'smooth' });
}; });

/* The poster */
function pick(id, tap) {
  const s = byId.get(id), same = id === cur;
  if (!same) { cur = id; if (s.land) { remember(); globe.count(s, want); } keep.set('last', id); history.replaceState(null, '', '#' + id); paint(); fill(); }
  if (!tap || !same) document.querySelector(`main a[data-id="${id}"]`)?.parentElement.scrollIntoView({ block: 'nearest' });
  if (want && (!same || state === 'off' || state === 'dead')) sound.play(s, tap ? 0 : 250);
  else if (state === 'dead') { state = 'off'; line(); }
}
const remember = () => keep.set('abroad', [...new Set([...favs, cur])].map((id) => byId.get(id)).filter((s) => s.land));
function paint() {
  const s = byId.get(cur), f = s.fm[city];
  document.body.style.setProperty('--bg', s.bg); document.body.style.setProperty('--ink', s.ink);
  $('freq').textContent = f ? mhz(f) + ' MHz' : s.land || 'Internetu';
  $('fav').setAttribute('aria-pressed', favs.has(cur));
  needle(f); $('needle').hidden = !f; $('scale').setAttribute('aria-valuetext', `${$('freq').textContent}, ${s.name}`);
  setName(s.name);
  line();
  const cv = $('weave'), box = cv.parentElement; if (!box.clientWidth) return;
  const cell = box.clientWidth / 17 > 9 ? box.clientWidth / 34 : box.clientWidth / 17;
  const d = weave(cv, s.id, s.bg, s.ink, Math.round(box.clientWidth / cell / 17), box.clientHeight / cell);
  cv.style.width = d.W * cell + 'px'; cv.style.height = cv.height * cell + 'px';
  box.style.setProperty('--loop', -d.H * cell + 'px');
}
// The name is set like a poster: each line is stretched to fill the same width.
function setName(name) {
  const el = $('name'), W = el.clientWidth, H = el.clientHeight;
  const split = (max) => name.split(' ').reduce((o, w) => {
    const last = o.at(-1);
    if (last && (last + ' ' + w).length <= max) o[o.length - 1] = last + ' ' + w; else o.push(w);
    return o;
  }, []);
  const guess = (o) => Math.min(H / (o.length * 0.92 + 0.26), W / (Math.max(...o.map((w) => w.length)) * 0.46));
  const out = [split(4), split(9), split(14), split(20), split(30)].reduce((a, b) => (guess(b) > guess(a) ? b : a));
  el.replaceChildren(...out.map((w) => { const e = document.createElement('span'); e.textContent = w; return e; }));
  el.setAttribute('aria-label', name);
  const els = [...el.children], wide = (e, w) => { e.style.fontStretch = w + '%'; return e.getBoundingClientRect().width; };
  let px = Math.min(H / (out.length * 0.92 + 0.26), W * 0.5); el.style.fontSize = px + 'px';
  const tight = Math.max(...els.map((e) => wide(e, 66)));
  if (tight > W) { px *= W / tight; el.style.fontSize = px - 0.5 + 'px'; }
  lines = els.map((e) => {
    const a = wide(e, 50), b = wide(e, 100), c = wide(e, 150);
    const w = clamp((W >= c ? 150 : W >= b ? 100 + (50 * (W - b)) / (c - b) : 50 + (50 * (W - a)) / (b - a || 1)) - 0.6, 50, 150);
    e.style.fontStretch = w + '%'; return { e, w };
  });
}
function line() {
  const s = byId.get(cur), g = songs[cur], p = $('line'); p.replaceChildren();
  const add = (tag, text) => { const e = document.createElement(tag); e.textContent = text; p.append(e); return e; };
  if (state === 'dead' && SNAP) { add('b', 'Peržiūroje garso nėra'); add('span', 'Tikroje svetainėje čia grotų radijas'); }
  else if (state === 'dead') { add('b', 'Stotis dabar neatsako'); add('span', 'Pasirink kitą arba bandyk dar kartą'); }
  else if (g) { add('b', g.title); add('span', g.artist); const a = add('a', 'Spotify'); a.href = spotify(g); a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Ieškoti dainos „Spotify“'); }
  else { add('b', s.about); if (state === 'load') add('span', 'Ieškau bangos'); }
  $('skip').disabled = !others().length;
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: g?.title ?? s.name, artist: g?.artist ?? s.about, album: s.name });
}

/* Controls */
function toggle() { if (want && state !== 'dead') { want = false; sound.stop(); } else { want = true; sound.play(byId.get(cur)); } }
function hop(by) { const ids = seen().length ? seen() : stations.map((s) => s.id), i = ids.indexOf(cur); pick(ids[i < 0 ? 0 : (i + by + ids.length) % ids.length]); }
// Another song: stay in the chosen music type if it has one, otherwise look everywhere.
function others() { const live = rows.filter((r) => songs[r.s.id] && r.s.id !== cur), near = live.filter(inKind); return (near.length ? near : live).map((r) => r.s.id); }
let passed = [];
function skip() {
  let ids = others().filter((id) => !passed.includes(id)); if (!ids.length) { passed = []; ids = others(); }
  if (!ids.length) return;
  passed.push(cur); want = true; pick(ids[Math.floor(Math.random() * ids.length)]);
}
$('play').onclick = toggle; $('prev').onclick = () => hop(-1); $('next').onclick = () => hop(1); $('skip').onclick = skip;
$('fav').onclick = () => {
  favs.has(cur) ? favs.delete(cur) : favs.add(cur); keep.set('favs', [...favs]); remember();
  $('fav').setAttribute('aria-pressed', favs.has(cur)); mine(); sift();
};
function mine() { document.querySelector('[data-kind=mine]').hidden = !favs.size; if (!favs.size && kind === 'mine') kind = 'all'; }
$('city').value = city;
$('city').onchange = () => setCity($('city').value);
function setCity(c) { city = $('city').value = c; keep.set('city', c); stops(); fill(); paint(); }
$('vol').value = keep.get('vol', 0.8); sound.setVolume(+$('vol').value);
$('vol').oninput = () => { sound.setVolume(+$('vol').value); keep.set('vol', +$('vol').value); };
let nap = 0, napTimer;
$('sleep').onclick = () => setNap({ 0: 15, 15: 30, 30: 60, 60: 0 }[nap]);
function setNap(m) {
  nap = m; clearTimeout(napTimer); $('sleep').lastElementChild.textContent = m ? m + ' min.' : '';
  $('sleep').setAttribute('aria-label', m ? `Miego laikmatis: ${m} min.` : 'Miego laikmatis išjungtas');
  if (m) napTimer = setTimeout(() => { if (want) toggle(); setNap(0); }, m * 60000);
}
sound.onState((s) => { state = s; document.body.dataset.sound = s; $('play').setAttribute('aria-label', s === 'live' || s === 'load' ? 'Sustabdyti' : 'Klausyti'); line(); note(); });
if ('mediaSession' in navigator) for (const [k, f] of [['play', toggle], ['pause', toggle], ['stop', toggle], ['nexttrack', () => hop(1)], ['previoustrack', () => hop(-1)]])
  try { navigator.mediaSession.setActionHandler(k, f); } catch {}
addEventListener('keydown', (e) => {
  if (e.target.matches('input, select') || e.metaKey || e.ctrlKey || e.altKey) return;
  const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (by) { e.preventDefault(); e.target === $('scale') ? along(by) : hop(by); }
  else if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); toggle(); }
  else if (/^[\p{L}\p{N}]$/u.test(e.key)) $('q').focus();
});

/* FM scale: a fixed ruler and a needle you can drag, as on an old set */
const scale = $('scale'), run = scale.firstElementChild, pos = (f) => (f - 87) / 21.5;
const onAir = () => stations.filter((s) => s.fm[city]).sort((a, b) => a.fm[city] - b.fm[city]);
function stops() { $('stops').replaceChildren(...onAir().map((s) => { const i = document.createElement('i'); i.style.left = pos(s.fm[city]) * 100 + '%'; i.title = s.name; return i; })); }
function needle(f) { if (f) { $('needle').style.left = pos(f) * 100 + '%'; scale.setAttribute('aria-valuenow', f); } }
function along(by) { const l = onAir(), i = l.findIndex((s) => s.id === cur); pick(l[i < 0 ? 0 : clamp(i + by, 0, l.length - 1)].id); }
let grip = false, near = null;
function slide(e) {
  const r = run.getBoundingClientRect(), f = clamp(87 + ((e.clientX - r.left) / r.width) * 21.5, 87.5, 108);
  near = onAir().reduce((a, b) => (Math.abs(b.fm[city] - f) < Math.abs(a.fm[city] - f) ? b : a));
  const off = clamp(Math.abs(near.fm[city] - f) / 0.5, 0, 1);
  if (near.id !== cur) { cur = near.id; paint(); fill(); }
  $('needle').hidden = false; needle(f); $('freq').textContent = mhz(f) + ' MHz';
  for (const l of lines) l.e.style.fontStretch = l.w + (50 - l.w) * off + '%';
  sound.detune(Math.max(0.35, off));
}
let before;
scale.onpointerdown = (e) => { grip = true; before = cur; scale.setPointerCapture(e.pointerId); scale.classList.add('grip'); slide(e); };
scale.onpointermove = (e) => grip && slide(e);
scale.onpointerup = scale.onpointercancel = () => {
  if (!grip) return; grip = false; scale.classList.remove('grip');
  const id = near.id; cur = before; if (id === before) { paint(); fill(); sound.detune(0); } else pick(id);
};

/* Songs playing now */
const fresh = watcher();
async function loadSongs() {
  if (SNAP) songs = JSON.parse(SNAP).songs;
  else {
    if (document.hidden && !want) return;
    const jobs = stations.filter((s) => s.song === 'direct').map((s) => readIcy(s.streams[0]).then((raw) => ({ [s.id]: parseSong(raw, s.name) })));
    const ids = stations.filter((s) => s.song === 'icy' || s.song === 'power').map((s) => s.id);
    const s = byId.get(cur);
    if (s?.land && want && !s.hls && s.quiet !== true) jobs.push(readIcy(s.streams[0]).then((raw) => ({ [s.id]: parseSong(raw, s.name) }), () => { s.quiet = true; return {}; }));
    if (SONGS) for (let i = 0; i < ids.length; i += 30) jobs.push(fetch(`${SONGS}?ids=${ids.slice(i, i + 30)}`).then((r) => r.json()));
    await Promise.all(jobs.map((j) => j.then((r) => { for (const id in r) songs[id] = fresh(id, r[id]); if (!grip) { fill(); line(); } }, () => {})));
  }
  if (grip) return;
  fill(); line(); note(); if ($('q').value) sift();
}
setInterval(loadSongs, 20000);
document.addEventListener('visibilitychange', () => document.hidden || loadSongs());

let log = keep.get('log', []);
function note() {
  const g = songs[cur];
  if (state === 'live' && g && !SNAP && !(log[0]?.title === g.title && log[0]?.artist === g.artist)) {
    log = [{ ...g, on: byId.get(cur).name, at: Date.now() }, ...log].slice(0, 30); keep.set('log', log); history_();
  }
}
function history_() {
  $('heard').hidden = !log.length;
  $('log').replaceChildren(...log.map((g) => {
    const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('span');
    a.textContent = `${g.artist}, ${g.title}`; a.href = spotify(g); a.target = '_blank'; a.rel = 'noopener';
    t.textContent = `${g.on} ${new Date(g.at).toLocaleTimeString('lt', { hour: '2-digit', minute: '2-digit' })}`;
    li.append(a, t); return li;
  }));
}

async function open(id) {
  if (!byId.has(id) && id.startsWith('w-')) { const s = await globe.one(id).catch(() => null); if (s) byId.set(id, s); }
  if (byId.has(id) && id !== cur) pick(id);
}
addEventListener('hashchange', () => open(location.hash.slice(1)));
function begin() {
  const h = location.hash.slice(1), last = keep.get('last', 'm1');
  mine(); setNap(0); stops(); sift(); history_();
  pick(byId.has(h) ? h : byId.has(last) ? last : 'm1');
  if (h && !byId.has(h)) open(h);
  document.body.classList.add('ready'); loadSongs();
  // Keep the page above an on-screen keyboard.
  const vv = window.visualViewport;
  vv?.addEventListener('resize', () => { document.body.style.height = vv.scale === 1 ? vv.height + 'px' : ''; scrollTo(0, 0); });
  new ResizeObserver(() => paint()).observe($('face'));
}
document.fonts.load('800 40px "Anybody Variable"', 'Žį').then(begin, begin);
if (!SNAP && import.meta.env.PROD) navigator.serviceWorker?.register(import.meta.env.BASE_URL.replace(/\/?$/, '/') + 'sw.js').catch(() => {});

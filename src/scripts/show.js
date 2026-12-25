// The moving picture for a full screen. Nothing on it stays in one place, so it leaves no marks on a TV:
// the cloth flows, the words wander, and the letters of the name swell and shrink in a wave.
import { weave } from './weave.js';
const box = document.getElementById('show'), cloth = box.querySelector('canvas'), words = box.querySelector('div'), [top, name, song, artist] = words.children;
const still = matchMedia('(prefers-reduced-motion:reduce)');
let letters = [], frame = 0, last = 0, slow = 0, wave = true, clock = 0, was = '', onEnd = () => {};
export const showing = () => box.open;

const split = (s, max) => s.split(' ').reduce((o, w) => { const l = o[o.length - 1]; if (l && (l + ' ' + w).length <= max) o[o.length - 1] = l + ' ' + w; else o.push(w); return o; }, []);
function place() {
  const W = innerWidth, H = innerHeight, lines = [...name.children];
  const cell = Math.max(5, Math.round(Math.max(W, H) / 150)), d = weave(cloth, box.dataset.id, box.dataset.bg, box.dataset.ink, Math.ceil(W / cell / 17), H / cell);
  cloth.style.width = d.W * cell + 'px'; cloth.style.height = cloth.height * cell + 'px'; box.style.setProperty('--loop', -d.H * cell + 'px');
  for (const l of letters) l.style.fontStretch = '100%';
  name.style.fontSize = '100px';
  const wide = Math.max(...lines.map((l) => l.offsetWidth)), px = Math.min((W * (W > H ? 0.56 : 0.84) * 100) / wide, (H * 0.4) / (lines.length * 0.92));
  name.style.fontSize = px + 'px'; words.style.fontSize = Math.max(17, Math.min(px * 0.24, Math.min(W, H) * 0.045)) + 'px';
  // How far the words may wander before they reach an edge.
  const edge = Math.min(W, H) * 0.05;
  box.style.setProperty('--x', Math.max(0, W - words.offsetWidth - 2 * edge) + 'px'); box.style.setProperty('--y', Math.max(0, H - words.offsetHeight - 2 * edge) + 'px'); box.style.setProperty('--edge', edge + 'px');
}
export function tell(s) {
  if (!box.open) return;
  Object.assign(box.dataset, { id: s.id, bg: s.bg, ink: s.ink }); box.style.setProperty('--bg', s.bg); box.style.setProperty('--ink', s.ink);
  time(); top.lastElementChild.textContent = s.place; song.textContent = s.song; artist.textContent = s.artist;
  if (was !== s.name) {
    was = s.name; letters = [];
    // Letters that join, as in Arabic or Hindi, must stay in one piece.
    const apart = !/[^\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{N}\p{P}\p{S}\s]/u.test(s.name);
    name.replaceChildren(...split(s.name, s.name.length > 24 ? 14 : 10).map((l) => {
      const row = document.createElement('span');
      if (!apart) { row.textContent = l; return row; }
      for (const c of l) { const i = document.createElement('i'); i.textContent = c; row.append(i); letters.push(i); } return row;
    }));
    name.setAttribute('aria-label', s.name);
  }
  place();
}
function time() { top.firstElementChild.textContent = new Date().toLocaleTimeString(document.documentElement.lang, { hour: '2-digit', minute: '2-digit' }); }
function roll(now) {
  frame = requestAnimationFrame(roll);
  if (!wave || document.hidden || now - last < 40) return;
  // Where the device cannot keep up, as on many TVs, the name keeps its shape and the sound stays smooth.
  if (last && now - last > 90 && ++slow > 12) { wave = false; for (const l of letters) l.style.fontStretch = '100%'; return; }
  last = now;
  letters.forEach((l, i) => { l.style.fontStretch = (98 + 46 * Math.sin(now / 1500 - i * 0.75)).toFixed(0) + '%'; });
}
export async function open(s, full, end) {
  if (box.open) return;
  onEnd = end; was = '';
  if (full) try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch {}
  box.showModal(); await document.fonts?.ready; tell(s);
  wave = !still.matches && letters.length > 0; slow = last = 0; frame = requestAnimationFrame(roll); clock = setInterval(time, 5000);
}
export function close() { if (box.open) box.close(); }
box.addEventListener('close', () => { cancelAnimationFrame(frame); clearInterval(clock); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); onEnd(); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) close(); });
addEventListener('resize', () => { if (box.open) place(); });

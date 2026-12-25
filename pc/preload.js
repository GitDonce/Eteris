// Tells the window which colour its corner has, so that the three window buttons blend into the site. Reads only, gives the site nothing.
const { ipcRenderer } = require('electron');
let last = '', wait;
function tell() {
  const tuner = document.getElementById('tuner'), main = document.querySelector('main'); if (!tuner) return;
  const m = main?.getBoundingClientRect(), page = m && m.width && m.top < 40 && m.right > innerWidth - 20;
  const drive = document.getElementById('drive'), d = drive?.getBoundingClientRect(), aside = d && d.width && d.top < 40 && d.right > innerWidth - 20;
  const s = getComputedStyle(page || aside ? document.body : tuner), got = { color: s.backgroundColor, symbolColor: s.color };
  if (JSON.stringify(got) !== last) { last = JSON.stringify(got); ipcRenderer.send('corner', got); }
}
const soon = () => { requestAnimationFrame(tell); clearTimeout(wait); wait = setTimeout(tell, 420); }; // again when the colour has finished changing
addEventListener('DOMContentLoaded', () => {
  const see = new MutationObserver(soon), what = { attributes: true, attributeFilter: ['class', 'style', 'hidden'] };
  for (const e of [document.documentElement, document.body, ...['app', 'tuner', 'drive'].map((id) => document.getElementById(id)), document.querySelector('main')]) if (e) see.observe(e, what);
  addEventListener('resize', soon); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', soon); soon();
});

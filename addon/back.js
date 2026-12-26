// The button wears the colours of the station that plays, and says what it is.
import { wish } from './ask.js';
const E = 'M2 5h7v2h-4v2h3v2h-3v2h4v2h-7zM10 9h1v-1h1v-1h1v1h1v1h1v1h-1v1h-1v1h-1v-1h-1v-1h-1zM12 9v1h1v-1z';
function icon(size, bg, ink) {
  const g = new OffscreenCanvas(size, size).getContext('2d'); g.scale(size / 16, size / 16);
  g.strokeStyle = bg; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(9.5, 4.5); g.lineTo(13.2, 0.8); g.stroke();
  g.fillStyle = bg; g.beginPath(); g.roundRect(0, 4, 16, 12, 2); g.fill(); g.fillStyle = ink; g.fill(new Path2D(E)); return g.getImageData(0, 0, size, size);
}
chrome.runtime.onMessage.addListener((m) => {
  if (m?.to !== 'all') return; const on = m.s && (m.state === 'live' || m.state === 'load'), [bg, ink] = on ? [m.s.bg, m.s.ink] : ['#a63a33', '#fbeadd'];
  chrome.action.setIcon({ imageData: { 16: icon(16, bg, ink), 32: icon(32, bg, ink) } });
  chrome.action.setTitle({ title: on ? [m.s.name, m.song && `${m.song.title} · ${m.song.artist}`].filter(Boolean).join('\n') : 'Eteris' });
  chrome.action.setBadgeText({ text: m.state === 'dead' ? '!' : '' }); // with the player closed nothing else would say it
});
chrome.commands.onCommand.addListener((c) => { wish({ do: c }); });

// A click opens the player, as people know it. Who likes one click to play and pause turns that on in the player: two clicks open it then.
const oneClick = async () => (await chrome.storage.local.get('oneClick')).oneClick === true;
const ready = async () => chrome.action.setPopup({ popup: await oneClick() ? '' : 'popup.html' });
chrome.storage.onChanged.addListener(ready); chrome.runtime.onStartup.addListener(ready);
const show = () => chrome.action.openPopup().catch(() => {});
const toggle = async () => { const r = await wish({ do: 'toggle' }); if (r && !r.s) show(); }; // nothing played yet: there is something to choose first
let second;
chrome.action.onClicked.addListener(() => {
  if (second) { clearTimeout(second); second = null; show(); return; }
  second = setTimeout(() => { second = null; toggle(); }, 260);
});
// The same with the right button.
chrome.runtime.onInstalled.addListener(() => { ready(); chrome.contextMenus.removeAll(() => { for (const [id, or] of [['toggle', 'Play or stop'], ['next', 'Next station']]) chrome.contextMenus.create({ id, title: chrome.i18n.getMessage(id) || or, contexts: ['action'] }); }); });
chrome.contextMenus.onClicked.addListener(({ menuItemId }) => { if (menuItemId === 'toggle') toggle(); else wish({ do: menuItemId }); });

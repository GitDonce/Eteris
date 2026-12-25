// TV remotes. Arrows walk between the things on screen, OK presses them, and the
// channel, next and previous buttons change the station.
export const isTv = () => new URLSearchParams(location.search).has('tv')
  || /smart-?tv|tizen.+tv|web0s|webos.?tv|netcast|hbbtv|vidaa|bravia|android ?tv|google ?tv|crkey|roku|\baft[a-z]/i.test(navigator.userAgent);

// Many TV browsers name no key and send only its number. Samsung, LG, HbbTV and Android TV each have their own.
const NUMBERS = {
  415: 'MediaPlay', 19: 'MediaPause', 413: 'MediaStop', 463: 'MediaPlayPause', 10252: 'MediaPlayPause', 179: 'MediaPlayPause', 178: 'MediaStop',
  417: 'MediaTrackNext', 425: 'MediaTrackNext', 10233: 'MediaTrackNext', 176: 'MediaTrackNext', 228: 'MediaTrackNext',
  412: 'MediaTrackPrevious', 424: 'MediaTrackPrevious', 10232: 'MediaTrackPrevious', 177: 'MediaTrackPrevious', 227: 'MediaTrackPrevious',
  427: 'ChannelUp', 428: 'ChannelDown', 461: 'GoBack', 10009: 'GoBack',
};
const NAMES = {
  MediaFastForward: 'MediaTrackNext', MediaSkipForward: 'MediaTrackNext', MediaStepForward: 'MediaTrackNext', MediaNextTrack: 'MediaTrackNext', NavigateNext: 'MediaTrackNext',
  MediaRewind: 'MediaTrackPrevious', MediaSkipBackward: 'MediaTrackPrevious', MediaStepBackward: 'MediaTrackPrevious', MediaPreviousTrack: 'MediaTrackPrevious', NavigatePrevious: 'MediaTrackPrevious',
  BrowserBack: 'GoBack', XF86Back: 'GoBack', Pause: 'MediaPause',
};
export const keyOf = (e) => NAMES[e.key] ?? (e.key && e.key !== 'Unidentified' && !/^XF86/.test(e.key) ? e.key : NUMBERS[e.keyCode] ?? e.key);

const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
// `picking` is an open menu, or an equalizer slider taken hold of with OK.
let last = null, picking = null;
const hold = (el) => { picking?.closest('.fader')?.classList.remove('held'); picking = el; el?.closest('.fader')?.classList.add('held'); };
addEventListener('focusin', (e) => { last = e.target; if (picking !== e.target) hold(null); });
addEventListener('change', (e) => { if (e.target.matches('select')) hold(null); });

const inside = () => document.querySelector('dialog[open]') ?? document;
const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden'; };
const targets = () => [...inside().querySelectorAll('a[href], button, input, select, [tabindex="0"]')].filter((el) => !el.disabled && el.tabIndex >= 0 && el.id !== 'scale' && seen(el));
// A list row can lie under the header that stays on top of it.
const covered = (el) => {
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return true;
  const top = document.elementFromPoint(x, y); return !top || !(el.contains(top) || top.closest('label')?.contains(el) || top.contains(el));
};
function step([dx, dy]) {
  const all = targets(), from = all.includes(document.activeElement) ? document.activeElement : all.includes(last) ? last : null;
  if (!from) { go(all.find((el) => el.id === 'play') ?? all[0]); return; }
  const a = from.getBoundingClientRect(), found = [];
  for (const el of all) {
    if (el === from) continue;
    const b = el.getBoundingClientRect();
    // How far ahead, and how far off to the side.
    const ahead = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : dy > 0 ? b.top - a.bottom : a.top - b.bottom;
    if (ahead < -4) continue;
    const off = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
    const skew = dx ? Math.abs(b.top + b.height / 2 - a.top - a.height / 2) : Math.abs(b.left - a.left);
    found.push([Math.max(0, ahead) + off * 3 + skew * 0.05, el]);
  }
  found.sort((x, y) => x[0] - y[0]);
  go((dx ? found.find(([, el]) => !covered(el)) : found[0])?.[1]);
}
function go(el) { if (!el) return; el.focus({ preventScroll: true }); el.scrollIntoView({ block: el.closest('li') ? 'center' : 'nearest', inline: 'nearest' }); }

// Returns true when the key has been dealt with.
export function walk(e, key) {
  const el = document.activeElement, dir = DIRS[key];
  if (key === 'GoBack' || key === 'Escape') {
    if (picking) { const own = picking.matches('.fader input'); hold(null); return own; }
    const d = document.querySelector('dialog[open]'); if (d) { d.close(); return true; }
    return false;
  }
  if (key === 'Enter' && el?.matches('select')) {
    if (picking) { hold(null); return false; }
    hold(el); try { el.showPicker(); return true; } catch { return false; }
  }
  if (key === 'Enter' && el?.matches('.fader input')) { hold(picking ? null : el); return true; }
  if (!dir || picking) return false;
  // The caret moves inside a typed word.
  if (el?.matches('input') && el.value && dir[0]) { const at = el.selectionStart; if (dir[0] < 0 ? at > 0 : at < el.value.length) return false; }
  step(dir); return true;
}

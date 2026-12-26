// What plays, what comes next, and the name of the song.
import Hls from 'hls.js/light';
import * as sound from '../src/scripts/sound.js';
import * as globe from '../src/scripts/world.js';
import { weave } from '../src/scripts/weave.js';
import { parseSong, readIcy, watcher } from '../src/data/icy.js';
import { blockedKept } from '../src/data/blocked.js';
import * as keep from './keep.js';

const SONGS = 'https://eteris-songs.rolledbytwo.workers.dev/songs';
Hls.DefaultConfig.enableWorker = false; // an extension may not make programs of its own while it runs
let s = keep.get('last', null), queue = keep.get('queue', []), state = 'off', song = null, spare = 0, asked = 0, quiet = false; const fresh = watcher();
if (s && blockedKept(s)) s = null; queue = queue.filter((x) => !blockedKept(x));

const now = () => ({ s, state, song, lost: sound.lost });
const tell = () => { chrome.runtime.sendMessage({ to: 'all', ...now() }).catch(() => {}); card(); return now(); };
sound.setVolume(keep.get('vol', 0.8));
sound.onState((x) => {
  state = x; if (x === 'live') spare = 0; tell();
  if (x === 'dead' && spare-- > 0) setTimeout(() => { if (state === 'dead') hop(1); });
});
function play(to) {
  if (to && to.id !== s?.id) { s = to; song = null; asked = 0; quiet = false; }
  if (!s) return; keep.set('last', s); sound.play(s); globe.count(s); ask();
}
const wants = () => state === 'live' || state === 'load';
function hop(by) { const i = queue.findIndex((x) => x.id === s?.id); if (queue.length) play(queue[(i + by + queue.length + (i < 0 && by < 0 ? 1 : 0)) % queue.length]); }
const does = {
  pick(m) { queue = m.queue; keep.set('queue', queue); spare = m.spare ?? 0; play(m.s); },
  play() { play(); }, stop() { sound.stop(); }, toggle() { if (wants()) sound.stop(); else play(); },
  next() { spare = 4; hop(1); }, prev() { spare = 0; hop(-1); },
  vol(m) { sound.setVolume(m.v); keep.set('vol', m.v); },
};
export function told(m) { does[m.do]?.(m); return now(); }

/* The song: the helper reads it out of the stream, as on the site */
async function ask() {
  if (!s || !wants() || quiet || Date.now() - asked < 14000) return; asked = Date.now(); const me = s, direct = async () => parseSong(await readIcy(me.streams[0]), me.name);
  try {
    if (me.cc === undefined ? !me.song : me.hls) return;
    const got = me.song === 'direct' ? await direct() : (await (await fetch(`${SONGS}?ids=${me.id}`)).json())[me.id];
    if (me !== s) return; const was = JSON.stringify(song); song = fresh(me.id, got, me.wary) ?? null; if (JSON.stringify(song) !== was) tell();
  } catch { if (me === s && me.song === 'direct') quiet = true; }
}
setInterval(ask, 15000);

/* The keys of a keyboard or headset, and Chrome's own little music card */
function card() {
  if (!s) return; const cv = document.createElement('canvas'), sash = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = 256;
  weave(sash, s.id, s.bg, s.ink, 2, 34); g.imageSmoothingEnabled = false; g.drawImage(sash, 0, 0, 34, 34, 0, 0, 256, 256);
  navigator.mediaSession.metadata = new MediaMetadata({ title: song?.title ?? s.name, artist: song?.artist ?? s.about, album: s.name, artwork: [{ src: cv.toDataURL(), sizes: '256x256', type: 'image/png' }] });
  navigator.mediaSession.playbackState = wants() ? 'playing' : 'paused';
}
for (const [k, f] of Object.entries({ play: does.play, pause: does.stop, stop: does.stop, nexttrack: does.next, previoustrack: does.prev })) navigator.mediaSession.setActionHandler(k, () => f());
sound.asked(() => play());

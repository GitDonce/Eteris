// Finds the song name a station sends inside its own stream (ICY metadata).
// Used by the helper in worker/ and, where a station allows it, by the page itself.
export function decode(bytes) {
  // Most stations send UTF-8; older Lithuanian encoders send windows-1257.
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { return new TextDecoder('windows-1257').decode(bytes); }
}

export function streamTitle(text) {
  return /StreamTitle='(.*?)';(?:\s*\w+='|\0|$)/s.exec(text)?.[1]?.replace(/[\s\uFEFF]+/g, ' ').trim() || null;
}

const nice = (s) => (/\p{Ll}/u.test(s) ? s
  : s.toLocaleLowerCase('lt').replace(/(^|[\s(/&.-])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('lt')));

// "ARTIST - Title" is a song. Anything else is a jingle, a show or a slogan.
export function parseSong(raw, name = '') {
  if (!raw) return null;
  const cut = raw.search(/\s[-–]\s/);
  if (cut < 1) return null;
  const artist = raw.slice(0, cut).trim();
  const title = raw.slice(cut).replace(/^\s[-–]\s+/, '').replace(/[\s*]+$/, '').trim();
  const flat = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  if (/https?:|www\.|\w\.(com|net|org|info|fm|de|lt|eu)\b/i.test(raw)) return null; // an advert, not a song
  if (/^\d{3,}$/.test(artist) && /^\d{3,}$/.test(title)) return null; // the station's own numbers for its songs
  if (!artist || !title || flat(artist) === flat(name) || (flat(name).length > 5 && flat(artist).includes(flat(name))) || flat(artist) === flat(title)
    || (/radio|fm\b/i.test(artist) && flat(name).includes(flat(artist)))) return null; // the station talking about itself
  return { artist: nice(artist), title: nice(title) };
}

export async function readIcy(url, get = fetch) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 6000);
  try {
    const res = await get(url, { headers: { 'icy-metadata': '1' }, signal: stop.signal });
    const every = Number(res.headers.get('icy-metaint'));
    if (!res.ok || !res.body || !(every > 0 && every <= 65536)) return null;
    const reader = res.body.getReader();
    let buf = new Uint8Array(0);
    const need = async (n) => {
      while (buf.length < n) {
        const { done, value } = await reader.read();
        if (done) return false;
        const next = new Uint8Array(buf.length + value.length);
        next.set(buf); next.set(value, buf.length); buf = next;
      }
      return true;
    };
    if (!(await need(every + 1))) return null;
    const len = buf[every] * 16;
    if (!len || !(await need(every + 1 + len))) return null;
    return streamTitle(decode(buf.subarray(every + 1, every + 1 + len)));
  } finally { clearTimeout(timer); stop.abort(); }
}

// Some stations get stuck on one song name for hours. A name that has not changed for ten minutes
// is hidden. A "wary" station, known to get stuck, shows a name only after it has been seen changing.
export function watcher(limit = 10 * 60 * 1000) {
  const seen = new Map();
  return (id, song, wary = false, now = Date.now()) => {
    if (!song) return null;
    const key = song.artist + '|' + song.title, old = seen.get(id);
    if (!old || old.key !== key) seen.set(id, { key, at: now, moved: !!old });
    const s = seen.get(id);
    return now - s.at > limit || (wary && !s.moved) ? null : song;
  };
}

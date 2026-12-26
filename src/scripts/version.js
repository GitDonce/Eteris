// The apps show the live site, so only the shell around it can be old. Says which app this is and whether a newer one is out.
// The newest numbers are in data/apps.json: raise them only once the files can be downloaded.
const PACK = 'android-app://io.github.rolledbytwo.eteris'; // the first Android apps were a Chrome window , up to number 3
const older = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i]; return false; };
export function shell({ ua = '', referrer = '' }, latest) {
  const android = /\bEterisAndroid\/(\d+)/.exec(ua)?.[1], pc = /\bEteris\/(\d+\.\d+\.\d+)/.exec(ua)?.[1];
  if (android) return { app: 'android', old: +android < latest.android };
  if (pc) return { app: 'pc', old: older(pc, latest.pc) };
  if (referrer === PACK || referrer.startsWith(PACK + '/')) return { app: 'android', old: latest.android > 3 };
  return { app: '', old: false };
}

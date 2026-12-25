// The site moved. The page left at the old address sends along what the browser kept there,
// because browsers keep favourites and history separately for every address.
const OLD = 'https://gitdonce.github.io';
const KEYS = 'abroad car favs fx homeland lang land last log period quiet stats vol who'.split(' ');
const [, packed, to = ''] = /^#bring=([^&]*)&?(.*)$/.exec(location.hash) ?? [];
if (packed !== undefined) {
  try {
    if (new URL(document.referrer).origin === OLD) {
      const all = JSON.parse(decodeURIComponent(packed));
      for (const k of KEYS) {
        if (typeof all[k] !== 'string' || localStorage.getItem('eteris.' + k) !== null) continue; // what is already here wins
        JSON.parse(all[k]); localStorage.setItem('eteris.' + k, all[k]);
      }
    }
  } catch {}
  history.replaceState(null, '', location.pathname + location.search + (to ? '#' + to : ''));
}

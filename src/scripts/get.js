// The download page: its words, the woven cloth, and the file for the device in hand put first.
import { lang } from './words.js';
import { weave } from './weave.js';
const T = {
  en: {
    title: 'Get the Eteris app', app: 'app', lead: 'The same radio, in its own window. Close it and it plays on.', phone: 'The same radio, one tap from your home screen.', get: 'Download', for: 'Download for', soon: 'Soon', back: 'Back to the radio',
    android: 'Open the file and allow the install when the phone asks. Android 7 or newer.',
    windows: 'Hides next to the clock and plays on. If Windows warns you, press “More info”, then “Run anyway”.',
    mac: 'Sits in the menu bar at the top. If the Mac will not open it: System Settings, Privacy & Security, “Open Anyway”.',
    linux: 'One file. Allow it to run in its properties, then open it.',
    iphone: 'Open Eteris in Safari, tap Share, then “Add to Home Screen”.',
  },
  lt: {
    title: 'Eterio programėlė', app: 'app', lead: 'Tas pats radijas savo lange. Uždarai, o jis groja toliau.', phone: 'Tas pats radijas, vienu paspaudimu iš pradžios ekrano.', get: 'Atsisiųsti', for: 'Atsisiųsti:', soon: 'Netrukus', back: 'Atgal į radiją',
    android: 'Atidaryk failą ir leisk įdiegti, kai telefonas paklaus. Nuo Android 7.',
    windows: 'Pasislepia prie laikrodžio ir groja toliau. Jei Windows įspėja, spausk „More info“, tada „Run anyway“.',
    mac: 'Gyvena meniu juostoje viršuje. Jei Mac neatidaro: System Settings, Privacy & Security, „Open Anyway“.',
    linux: 'Vienas failas. Savybėse leisk jį paleisti ir atidaryk.',
    iphone: 'Atidaryk Eterį Safari naršyklėje, spausk „Bendrinti“, tada „Pridėti prie pradžios ekrano“.',
  },
};
const t = T[lang] ?? T.en, at = (s) => document.querySelector(s), ua = navigator.userAgent;
const mine = /android/i.test(ua) ? 'android' : /iphone|ipad/i.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'iphone' : /windows/i.test(ua) ? 'windows' : /mac/i.test(ua) ? 'mac' : /linux/i.test(ua) && !/tizen|web0s|smart-?tv|CrOS/i.test(ua) ? 'linux' : '';
document.documentElement.lang = lang; document.title = t.title; at('#h2').textContent = t.app; at('#lead').textContent = /android|iphone/.test(mine) ? t.phone : t.lead; at('#back').setAttribute('aria-label', t.back);
for (const li of document.querySelectorAll('#apps li')) {
  const { id } = li.dataset, a = li.querySelector('a'), size = a && +a.dataset.mb ? `${a.dataset.mb.replace('.', lang === 'lt' ? ',' : '.')} MB` : '';
  li.querySelector('p').textContent = t[id];
  if (a) { a.textContent = 'ready' in li.dataset ? t.get : t.soon; if (a.href) a.setAttribute('aria-label', `${t.get}, ${li.querySelector('h2').textContent}`); }
  if (id !== mine) continue;
  li.parentElement.prepend(li); li.classList.add('mine');
  if (a?.href) { const m = at('#main'); m.href = a.href; m.children[0].textContent = `${t.for} ${li.querySelector('h2').textContent}`; m.children[1].textContent = size; m.hidden = false; }
}
function cloth() {
  const c = at('.cloth canvas'), box = c.parentElement, cell = box.clientWidth / 17 > 9 ? box.clientWidth / 34 : box.clientWidth / 17;
  const d = weave(c, 'eteris', '#a63a33', '#fbeadd', Math.round(box.clientWidth / cell / 17), box.clientHeight / cell);
  c.style.width = d.W * cell + 'px'; c.style.height = c.height * cell + 'px';
}
cloth(); addEventListener('resize', cloth);

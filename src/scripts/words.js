import { book, here, lang, tongues } from './tongue.js';
export { here, lang, tongues };
export const { ui: t, get, short, names } = book;
document.documentElement.lang = { pt: 'pt-BR', zh: 'zh-Hans' }[lang] ?? lang;
// Moments, genres and descriptions. The data files hold English and Lithuanian, the rest is in lang/.
export const phrase = (text) => names[text] ?? text;
export const called = (x) => (lang === 'lt' && x.lt) || phrase(x.en);
// "Klassik" or "ジャズ" typed in the search is a genre the world list knows by its English name.
const flat = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), back = new Map();
for (const [text, own] of Object.entries(names)) if (!back.has(flat(own))) back.set(flat(own), text.toLowerCase());
export const english = (q) => back.get(flat(q)) ?? q;
export const decimal = (n) => new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);

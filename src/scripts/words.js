const LT = {
  search: 'Ieškoti', all: 'Visos', mine: 'Mano', world: 'Pasaulis', whole: 'Visas pasaulis', lithuania: 'Lietuva', often: 'Dažniausios', countries: 'Šalys', place: 'Vieta',
  play: 'Klausyti', stop: 'Sustabdyti', prev: 'Ankstesnė stotis', next: 'Kita stotis', fav: 'Įsiminti stotį', skip1: 'Kita daina', skip2: 'kitoje stotyje', volume: 'Garsas',
  dead: 'Stotis dabar neatsako', dead2: 'Pasirink kitą arba bandyk vėl', mute: 'Peržiūroje garso nėra', mute2: 'Tikroje svetainėje čia grotų radijas', load: 'Ieškau bangos',
  busy: 'Ieškau', none: 'Nieko neradau. Pabandyk trumpesnį žodį.', blocked: 'Naršyklės plėtinys (pvz., reklamos blokatorius) paslėpė grotuvą. Išjunk jį šiai svetainei ir perkrauk.', gone: 'Tokios stoties sąraše nebėra.', empty: 'Čia tokių stočių neradau.', off: 'Pasaulio stočių sąrašas dabar nepasiekiamas.', again: 'Bandyti dar kartą', more: 'Rodyti daugiau',
  abroad: 'Pasaulyje', heard: 'Ką girdėjai', web: 'Internetu', radio: 'Radijas', spotify: 'Ieškoti dainos „Spotify“', napOff: 'Miego laikmatis išjungtas', nap: 'Miego laikmatis', min: 'min.', scale: 'FM skalė', stations: 'stotys',
  fine: 'Garsas eina tiesiai iš pačių stočių. Eteris nieko neįrašo ir neretransliuoja.', src: 'Pasaulio stočių sąrašas:', lang: 'In English',
};
const EN = {
  search: 'Search', all: 'All', mine: 'Mine', world: 'World', whole: 'Whole world', lithuania: 'Lithuania', often: 'Often used', countries: 'Countries', place: 'Place',
  play: 'Play', stop: 'Stop', prev: 'Previous station', next: 'Next station', fav: 'Remember station', skip1: 'Next song', skip2: 'on another station', volume: 'Volume',
  dead: 'This station is not answering', dead2: 'Pick another or try again', mute: 'No sound in this preview', mute2: 'The real site would be playing here', load: 'Finding the signal',
  busy: 'Searching', none: 'Nothing found. Try a shorter word.', blocked: 'A browser extension (such as an ad blocker) has hidden the player. Turn it off for this site and reload.', gone: 'That station is no longer in the list.', empty: 'No such stations here.', off: 'The world station list cannot be reached right now.', again: 'Try again', more: 'Show more',
  abroad: 'Around the world', heard: 'What you heard', web: 'Online', radio: 'Radio', spotify: 'Find the song on Spotify', napOff: 'Sleep timer is off', nap: 'Sleep timer', min: 'min', scale: 'FM scale', stations: 'stations',
  fine: 'Sound comes straight from the stations. Eteris records nothing and rebroadcasts nothing.', src: 'World station list:', lang: 'Lietuviškai',
};
let saved; try { saved = JSON.parse(localStorage.getItem('eteris.lang')); } catch {}
const home = Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Vilnius';
export const lang = saved ?? (home || /^lt\b/.test(navigator.language ?? '') ? 'lt' : 'en');
export const t = lang === 'lt' ? LT : EN;
export const atHome = home || lang === 'lt';

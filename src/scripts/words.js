import zones from '../data/zones.json';
const LT = {
  search: 'Ieškoti', all: 'Visos', mine: 'Mano', world: 'Pasaulis', other: 'Kita', place: 'Vieta',
  play: 'Klausyti', stop: 'Sustabdyti', prev: 'Ankstesnė stotis', next: 'Kita stotis', fav: 'Įsiminti stotį', favs: 'Mėgstamos stotys', noFavs: 'Paspausk širdelę prie bet kurios stoties ir ji atsiras čia.', name: 'Tavo vardas', top: 'Daugiausia klausyta', week: 'Savaitė', ever: 'Visas laikas', noTop: 'Klausyk, ir čia matysi, kurios stotys groja dažniausiai.', noWeek: 'Šią savaitę dar neklausei.', sum: (time, date) => `Klausei ${time} nuo ${date}`, taste: 'Dažniausiai', hour: 'val.', local: 'Mėgstamos stotys ir klausymo istorija saugomos šioje naršyklėje.', wipe: 'Išvalyti klausymo istoriją', sure: 'Tikrai išvalyti? Paspausk dar kartą', skip1: 'Atsitiktinė', skip2: 'stotis', volume: 'Garsas',
  dead: 'Stotis dabar neatsako', dead2: 'Pasirink kitą arba bandyk vėl', mute: 'Peržiūroje garso nėra', mute2: 'Tikroje svetainėje čia grotų radijas', load: 'Ieškau bangos', lost: 'Dingo ryšys, jungiuosi iš naujo', touch: 'Paliesk bet kur ir gros', title: 'Eteris radijas',
  moments: 'Ką veiki?', tab: 'Veiklos', fold: 'Sumažinti grotuvą', go: 'Arba keliauk', addTo: (n) => `Pridėti „${n}“ prie veiklos`, where: (n) => `Kur dėti „${n}“?`, cancel: 'Atšaukti', nap1: 'Išjungti po valandos',
  app: 'Atsisiųsti programėlę', app2: 'Telefonui ir kompiuteriui, groja ir pasislėpusi',
  car: 'Automobilio režimas', car2: 'Dideli mygtukai, vairo mygtukai ir tavo stotys', leave: 'Išeiti', night: 'Naktiniai ekrano atspalviai',
  busy: 'Ieškau', none: 'Nieko neradau. Pabandyk trumpesnį žodį.', blocked: 'Naršyklės plėtinys (pvz., reklamos blokatorius) paslėpė grotuvą. Išjunk jį šiai svetainei ir perkrauk.', gone: 'Tokios stoties sąraše nebėra.', empty: 'Čia tokių stočių neradau.', off: 'Pasaulio stočių sąrašas dabar nepasiekiamas.', again: 'Bandyti dar kartą', more: 'Rodyti daugiau',
  abroad: 'Pasaulyje', heard: 'Ką girdėjai', web: 'Internetu', radio: 'Radijas', seek: 'Rasti', seekSong: 'Rasti šią dainą', full: 'Visas ekranas', full2: 'Judantis vaizdas, tausoja televizoriaus ekraną', copy: 'Kopijuoti pavadinimą', copied: 'Nukopijuota', napOff: 'Išjungti po…', set: 'Nustatymai', close: 'Uždaryti', eq: 'Ekvalaizeris', bands: ['Bosai', 'Žemi', 'Balsas', 'Aiškumas', 'Aukšti'],
  presets: { flat: 'Įprastas', bass: 'Daugiau bosų', voice: 'Aiški kalba', bright: 'Skambiau', soft: 'Švelniau', hall: 'Koncertas' }, fixed: (n, a) => `${n} neleidžia svetainėms keisti savo garso. Tavo pasirinkimas išsaugotas ir veiks kitose stotyse, pvz., ${a}.`,
  even: 'Vienodas garsumas', even2: 'Pagarsina tylias vietas, pritildo garsias', hiss: 'Šnypštimas ieškant bangos', hiss2: 'Kaip sename radijuje, kol stotis jungiasi', tongue: 'Kalba', till: (x) => `iki ${x}`, cast: 'Groti per televizorių ar garsiakalbį', castOn: (n) => `Groja per: ${n}`, castEq: 'Dabar groja kitas įrenginys, todėl ekvalaizeris neveikia.', ends: 'Išsijungs', napH: 'Kada išjungti radiją?', napP: 'Radijas nutils pats, tad gali ramiai užmigti.', never: 'Neišjungti', hour1: '1 valanda', hour2: '2 valandos', minutes: 'minučių', keepIt: 'Įsiminti', kept: 'Įsiminta', min: 'min.', scale: 'FM skalė', stations: 'stotys',
 
};
const EN = {
  search: 'Search', all: 'All', mine: 'Mine', world: 'World', other: 'Other', place: 'Place',
  play: 'Play', stop: 'Stop', prev: 'Previous station', next: 'Next station', fav: 'Remember station', favs: 'Favourite stations', noFavs: 'Tap the heart next to any station and it will show up here.', name: 'Your name', top: 'Most played', week: 'This week', ever: 'All time', noTop: 'Listen, and the stations you play most will show up here.', noWeek: 'Nothing played this week yet.', sum: (time, date) => `You have listened for ${time} since ${date}`, taste: 'Mostly', hour: 'h', local: 'Favourites and listening history are kept in this browser.', wipe: 'Clear listening history', sure: 'Really clear it? Press again', skip1: 'Random', skip2: 'station', volume: 'Volume',
  dead: 'This station is not answering', dead2: 'Pick another or try again', mute: 'No sound in this preview', mute2: 'The real site would be playing here', load: 'Finding the signal', lost: 'Signal lost, reconnecting', touch: 'Tap anywhere to listen', title: 'Eteris radio',
  moments: 'What are you doing?', tab: 'Moments', fold: 'Make the player small', go: 'Or go somewhere', addTo: (n) => `Add ${n} to one of these`, where: (n) => `Where does ${n} go?`, cancel: 'Cancel', nap1: 'Turn off in an hour',
  app: 'Get the app', app2: 'For phones and computers, plays on when hidden',
  car: 'Car mode', car2: 'Big buttons, steering wheel buttons and your stations', leave: 'Exit', night: 'Night colours',
  busy: 'Searching', none: 'Nothing found. Try a shorter word.', blocked: 'A browser extension (such as an ad blocker) has hidden the player. Turn it off for this site and reload.', gone: 'That station is no longer in the list.', empty: 'No such stations here.', off: 'The world station list cannot be reached right now.', again: 'Try again', more: 'Show more',
  abroad: 'Around the world', heard: 'What you heard', web: 'Online', radio: 'Radio', seek: 'Find', seekSong: 'Find this song', full: 'Full screen', full2: 'A moving picture, gentle on TV screens', copy: 'Copy the name', copied: 'Copied', napOff: 'Turn off in…', set: 'Settings', close: 'Close', eq: 'Equalizer', bands: ['Bass', 'Low', 'Voice', 'Clarity', 'High'],
  presets: { flat: 'Normal', bass: 'More bass', voice: 'Clear speech', bright: 'Brighter', soft: 'Softer', hall: 'Concert' }, fixed: (n, a) => `${n} does not let websites change its sound. Your choice is saved and works on other stations, such as ${a}.`,
  even: 'Even loudness', even2: 'Raises quiet parts, lowers loud ones', hiss: 'Hiss between stations', hiss2: 'Like an old radio, while a station connects', tongue: 'Language', till: (x) => `until ${x}`, cast: 'Play on a TV or speaker', castOn: (n) => `Playing on ${n}`, castEq: 'Another device is playing, so the equalizer has no effect.', ends: 'Off at', napH: 'When should the radio turn off?', napP: 'It will go quiet by itself, so you can fall asleep.', never: 'Do not turn off', hour1: '1 hour', hour2: '2 hours', minutes: 'minutes', keepIt: 'Remember', kept: 'Remembered', min: 'min', scale: 'FM scale', stations: 'stations',
 
};
let saved; try { saved = JSON.parse(localStorage.getItem('eteris.lang')); } catch {}
// The country the device is in, told by its time zone. If that says nothing, by its language.
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
export const here = Object.keys(zones).find((c) => zones[c].split(' ').includes(zone)) ?? (() => { try { return new Intl.Locale(navigator.language).region ?? ''; } catch { return ''; } })();
// English everywhere, Lithuanian in Lithuania, and whatever is picked in the menu above both.
// The language menu is made from this. A new language is one more entry: its own name, and its texts.
export const tongues = { en: ['English', EN], lt: ['Lietuvių', LT] };
export const lang = saved ?? (here === 'LT' ? 'lt' : 'en');
export const t = tongues[lang][1];

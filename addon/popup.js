import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/roboto-flex/wdth.css';
import '../src/styles/site.css';
import './popup.css';
import { ready } from '../src/scripts/tongue.js';
ready.then(() => import('./small.js'));

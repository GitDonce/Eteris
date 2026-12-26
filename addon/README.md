# The small player for Chrome

A button next to the address bar. Press it, press play, and the radio goes on with no page open. Works in Chrome, Edge, Brave and Opera from version 116.

- `popup.*` is what opens under the button. It wears the site's own styles and shares its code.
- `player.*` is a page nobody sees. It makes the sound, and Chrome closes it half a minute after the sound ends.
- `back.js` colours the button like the station that plays and starts the player for keyboard shortcuts.

`node addon/build.mjs` makes `addon/dist`, the folder to load in Chrome, and `addon/eteris-chrome.zip`.
It asks for one permission, `offscreen`, which only means playing with no page open. It sees no pages and no history.

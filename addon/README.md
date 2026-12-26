# The small player for Chrome

A button next to the address bar. Press it, press play, and the radio goes on with no page open. Works in Chrome, Edge, Brave and Opera from version 116.

- `popup.*` is what opens under the button. It wears the site's own styles and shares its code.
- `player.*` is a page nobody sees. It makes the sound, and Chrome closes it half a minute after the sound ends.
- `back.js` colours the button like the station that plays and starts the player for keyboard shortcuts.

`node addon/build.mjs` makes `addon/dist`, the folder to load in Chrome, and `addon/eteris-chrome.zip`.
A click opens the player. With "One click plays and pauses" turned on in it, a click does that and two clicks open the player.

It asks for `offscreen` (playing with no page open), `storage` (whether one click plays) and `contextMenus` (play and next under the right button). None of them shows a warning. It sees no pages and no history.

# Eteris

Lithuanian radio in one place: search, see what each station is playing, tap to listen.
Static site built with Astro. Sound goes straight from each station to the listener.

    npm install
    npm run dev                                      # the site
    npm run songs                                    # song names, on your computer
    PUBLIC_SONGS_URL=http://localhost:8788/songs npm run dev

`npm test` checks the station list and the song reader. `BASE=/eteris/ npm run build` builds for GitHub Pages.

## Song names

Stations put the song name inside their own stream. Only a station that allows it can be read by a web page
(`"song": "direct"` in `src/data/stations.json`). The rest (`"icy"`) go through `worker/`, a small Cloudflare Worker:
`cd worker && npx wrangler deploy`, then build the site with `PUBLIC_SONGS_URL=https://<worker address>/songs`.
Without it the site works and shows what kind of music a station plays instead.

## Stations

`src/data/stations.json` holds names, FM frequencies by city, stream addresses and colours, most popular first.
Music types are in `src/data/kinds.json`. Streams must be https.

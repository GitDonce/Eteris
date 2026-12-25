// Counts visits with Cloudflare Web Analytics: no cookies. Only on the live site, and not for automatic checks.
// spa is off, as choosing a station changes the address but is not a new visit.
if (location.hostname === 'rolledbytwo.github.io' && !navigator.webdriver) {
  const s = document.createElement('script'); s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.dataset.cfBeacon = JSON.stringify({ token: '021ee0b7b1e14531bdeeae26a6f5765b', spa: false }); document.body.append(s);
}

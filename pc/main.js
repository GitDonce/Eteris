// Eteris for the computer. Shows the live site in its own window. Closing the window only hides it:
// the radio plays on, and the icon next to the clock brings it back.
const { app, BrowserWindow, ipcMain, Menu, Notification, Tray, nativeImage, screen, session, shell } = require('electron');
const fs = require('node:fs'), path = require('node:path');

const HOME = process.env.ETERIS_URL || 'https://rolledbytwo.github.io/Eteris/';
const mac = process.platform === 'darwin', hidden = process.argv.includes('--hidden');
const ours = (url) => { try { const a = new URL(url), b = new URL(HOME); return a.origin === b.origin && a.pathname.startsWith(b.pathname); } catch { return false; } };
app.setAppUserModelId('io.github.rolledbytwo.eteris');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// What is remembered between starts: where the window was, and that the hiding was explained.
const file = path.join(app.getPath('userData'), 'window.json');
let kept = {}; try { kept = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
const keep = (more) => { Object.assign(kept, more); try { fs.writeFileSync(file, JSON.stringify(kept)); } catch {} };

let win, tray, leaving = false, now = { on: false, name: '', song: '' }, t;
const KEYS = ['open', 'play', 'stop', 'next', 'prev', 'random', 'start', 'quit', 'here', 'here2'];
const WORDS = Object.fromEntries(Object.entries(require('./words.json')).map(([l, w]) => [l, Object.fromEntries(KEYS.map((k, i) => [k, w[i]]))]));

const LOOK = fs.readFileSync(path.join(__dirname, 'window.css'), 'utf8');
const page = (code) => win?.webContents.executeJavaScript(code, true).catch(() => null);
const press = (id) => page(`document.getElementById(${JSON.stringify(id)})?.click()`);
function show() { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
function hide() {
  win.hide(); if (mac) app.dock.hide();
  if (!kept.told && Notification.isSupported()) { new Notification({ title: t.here, body: t.here2, silent: true }).show(); keep({ told: true }); }
}
function menu() {
  const own = app.getLoginItemSettings(mac ? {} : { args: ['--hidden'] }).openAtLogin;
  return Menu.buildFromTemplate([
    ...(now.name ? [{ label: [now.name, now.song].filter(Boolean).join(' · ').slice(0, 70), enabled: false }, { type: 'separator' }] : []),
    { label: t.open, click: show },
    { label: now.on ? t.stop : t.play, click: () => press('play') },
    { label: t.next, click: () => press('next') }, { label: t.prev, click: () => press('prev') }, { label: t.random, click: () => press('skip') },
    { type: 'separator' },
    ...(process.platform === 'linux' ? [] : [{ label: t.start, type: 'checkbox', checked: own, click: (i) => app.setLoginItemSettings({ openAtLogin: i.checked, args: ['--hidden'] }) }]),
    { label: t.quit, click: () => { leaving = true; app.quit(); } },
  ]);
}
// The icon by the clock wears the colours of the station that plays. The page draws it, as there is nothing to draw with here.
const DRAW = `(() => { const s = getComputedStyle(document.getElementById('tuner')), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 32; g.scale(2, 2);
  g.strokeStyle = g.fillStyle = s.backgroundColor; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(9.5, 4.5); g.lineTo(13.2, .8); g.stroke();
  g.beginPath(); g.moveTo(2, 4); g.arcTo(16, 4, 16, 16, 2); g.arcTo(16, 16, 0, 16, 2); g.arcTo(0, 16, 0, 4, 2); g.arcTo(0, 4, 16, 4, 2); g.fill();
  g.fillStyle = s.color; g.fill(new Path2D('M2 5h7v2h-4v2h3v2h-3v2h4v2h-7zM10 9h1v-1h1v-1h1v1h1v1h1v1h-1v1h-1v1h-1v-1h-1v-1h-1zM12 9v1h1v-1z')); return c.toDataURL(); })()`;
let plain, worn;
async function dress() {
  if (mac) return; // the icons up there are all of one colour
  const url = now.on ? await page(DRAW) : ''; if (url === worn || url === null) return;
  const img = url && nativeImage.createFromDataURL(url); worn = url; tray.setImage(img && !img.isEmpty() ? img : plain);
}
// The icon tells what is playing, in the language picked in the site.
async function look() {
  const got = win.webContents.isLoading() ? null : await page(`({ on: ['live', 'load'].includes(document.body.dataset.sound), name: document.getElementById('name')?.getAttribute('aria-label') ?? '', song: document.querySelector('#line b')?.textContent ?? '', lang: document.documentElement.lang })`);
  if (!got) return; const same = JSON.stringify(got) === JSON.stringify(now); now = got; await dress(); if (same) return; // the colour can come a moment after the name
  t = WORDS[now.lang] ?? t; tray.setToolTip([now.name || 'Eteris', now.on && now.song].filter(Boolean).join('\n').slice(0, 120));
  if (process.platform === 'linux') tray.setContextMenu(menu());
}

function open() {
  const at = kept.box, seen = at && screen.getAllDisplays().some(({ workArea: d }) => at.x < d.x + d.width - 80 && at.x + at.width > d.x + 80 && at.y >= d.y - 10 && at.y < d.y + d.height - 80);
  win = new BrowserWindow({
    width: 1180, height: 760, ...(seen ? at : {}), minWidth: 360, minHeight: 480, show: false, title: 'Eteris', autoHideMenuBar: true, backgroundColor: '#171816',
    titleBarStyle: mac ? 'hiddenInset' : 'hidden', ...(mac ? {} : { titleBarOverlay: { color: '#171816', symbolColor: '#e9e8e2', height: 34 } }),
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false },
  });
  if (kept.full) win.maximize(); // also shows it, so a quiet start hides it again below
  if (hidden) win.hide(); else win.once('ready-to-show', () => win.show());
  win.on('close', (e) => {
    keep({ box: win.getNormalBounds(), full: win.isMaximized() });
    if (!leaving) { e.preventDefault(); if (win.isFullScreen()) { win.once('leave-full-screen', hide); win.setFullScreen(false); } else hide(); }
  });
  if (mac) win.on('show', () => app.dock.show());
  win.webContents.on('dom-ready', () => { if (ours(win.webContents.getURL())) win.webContents.insertCSS(LOOK); });
  // Everything that is not Eteris opens in the usual browser.
  const away = (url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => { away(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!ours(url)) { e.preventDefault(); away(url); } });
  // No internet at the very first start: wait and try again.
  win.webContents.on('did-fail-load', (e, code, why, url, main) => { if (main && code !== -3) { win.loadFile(path.join(__dirname, 'offline.html')); setTimeout(() => win.loadURL(HOME), 5000); } });
  win.webContents.on('render-process-gone', () => win.loadURL(HOME));
  win.loadURL(HOME);
}

if (!app.requestSingleInstanceLock()) app.exit(); // already running: that one shows itself
else {
  app.on('second-instance', () => win && show());
  app.on('activate', () => win && show());
  app.on('before-quit', () => { leaving = true; });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    t = WORDS[(app.getPreferredSystemLanguages()[0] ?? '').slice(0, 2).toLowerCase()] ?? WORDS.en;
    session.defaultSession.setPermissionRequestHandler((w, what, yes) => yes(['fullscreen', 'clipboard-sanitized-write'].includes(what) && ours(w.getURL())));
    // The usual shortcuts for copying and closing, without a menu bar in sight.
    Menu.setApplicationMenu(mac ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]) : null);
    ipcMain.on('corner', (e, c) => { if (!mac && ours(e.senderFrame?.url ?? '')) try { win.setTitleBarOverlay({ color: String(c.color), symbolColor: String(c.symbolColor), height: 34 }); } catch {} });
    open();
    const icon = nativeImage.createFromPath(path.join(__dirname, 'build', mac ? 'trayTemplate.png' : 'tray.png')); if (mac) icon.setTemplateImage(true); plain = icon;
    tray = new Tray(icon); tray.setToolTip('Eteris');
    if (process.platform === 'linux') tray.setContextMenu(menu());
    else { tray.on('click', () => (mac ? tray.popUpContextMenu(menu()) : win.isVisible() && win.isFocused() ? hide() : show())); tray.on('right-click', () => tray.popUpContextMenu(menu())); }
    setInterval(look, 2000);
  });
}
if (process.env.ETERIS_TEST) globalThis.eteris = { menu, state: () => ({ now, worn: worn ?? '', menu: menu().items.map((i) => i.label).filter(Boolean) }) };

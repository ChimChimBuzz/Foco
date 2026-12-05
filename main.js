const { app, BrowserWindow, ipcMain, Tray, Menu, Notification, globalShortcut, nativeImage, screen } = require('electron');
const path = require('path');
const fs = require('fs');

app.setAppUserModelId('com.foco.pomodoro');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let win = null;
let tray = null;
let quitting = false;
let closeToTray = true;
let isMini = false;
let normalBounds = null;
let shortcutAccel = null;

const statePath = () => path.join(app.getPath('userData'), 'window-state.json');
function loadWinState() {
  try { return JSON.parse(fs.readFileSync(statePath(), 'utf8')); } catch { return {}; }
}
function saveWinState() {
  if (!win || win.isDestroyed()) return;
  try {
    const b = isMini ? normalBounds : win.getBounds();
    if (b) fs.writeFileSync(statePath(), JSON.stringify(b));
  } catch {}
}

function iconPath() {
  const p = path.join(__dirname, 'assets', 'icon.png');
  return fs.existsSync(p) ? p : undefined;
}

function boundsVisible(b) {
  if (!b || b.x === undefined) return false;
  return screen.getAllDisplays().some(d => {
    const a = d.workArea;
    return b.x < a.x + a.width - 40 && b.x + b.width > a.x + 40 && b.y >= a.y - 10 && b.y < a.y + a.height - 40;
  });
}

function createWindow() {
  const saved = loadWinState();
  const opts = {
    width: saved.width || 400,
    height: saved.height || 580,
    minWidth: 320,
    minHeight: 420,
    frame: false,
    show: false,
    backgroundColor: '#111111',
    title: 'Foco',
    icon: iconPath(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  };
  if (boundsVisible(saved)) { opts.x = saved.x; opts.y = saved.y; }
  win = new BrowserWindow(opts);
  win.setMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => win.show());

  win.on('close', (e) => {
    saveWinState();
    if (!quitting && closeToTray && tray) {
      e.preventDefault();
      win.hide();
    }
  });
  win.on('resized', saveWinState);
  win.on('moved', saveWinState);
}

function createTray() {
  const img = iconPath() ? nativeImage.createFromPath(iconPath()).resize({ width: 16, height: 16 }) : nativeImage.createEmpty();
  tray = new Tray(img);
  tray.setToolTip('Foco');
  setTrayLanguage('es');
  tray.on('click', () => {
    if (win.isVisible() && win.isFocused()) win.hide(); else showWindow();
  });
}

const trayLabels = {
  es:['Mostrar','Iniciar / Pausar','Terminar fase','Reiniciar','Salir'],
  en:['Show','Start / Pause','End phase','Reset','Quit'],
  fr:['Afficher','Démarrer / Pause','Terminer la phase','Réinitialiser','Quitter'],
  pt:['Mostrar','Iniciar / Pausar','Terminar fase','Reiniciar','Sair'],
  de:['Anzeigen','Start / Pause','Phase beenden','Zurücksetzen','Beenden']
};
function setTrayLanguage(language) {
  if (!tray) return;
  const labels = trayLabels[language] || trayLabels.es;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: labels[0], click: showWindow },
    { label: labels[1], click: () => send('cmd', 'toggle') },
    { label: labels[2], click: () => send('cmd', 'skip') },
    { label: labels[3], click: () => send('cmd', 'reset') },
    { type: 'separator' },
    { label: labels[4], click: () => { quitting = true; app.quit(); } },
  ]));
}
ipcMain.on('app:language', (_event, language) => setTrayLanguage(language));

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function send(ch, ...args) {
  if (win && !win.isDestroyed()) win.webContents.send(ch, ...args);
}

app.on('second-instance', showWindow);

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('before-quit', () => { quitting = true; saveWinState(); });
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => app.quit());

/* ---------- IPC ---------- */
ipcMain.on('win:minimize', () => win && win.minimize());
ipcMain.on('win:close', () => win && win.close());
ipcMain.on('win:quit', () => { quitting = true; app.quit(); });
ipcMain.on('win:show', showWindow);
ipcMain.on('win:alwaysOnTop', (_e, v) => win && win.setAlwaysOnTop(!!v, 'floating'));
ipcMain.on('win:closeToTray', (_e, v) => { closeToTray = !!v; });

ipcMain.on('win:mini', (_e, v) => {
  if (!win) return;
  v = !!v;
  if (v === isMini) return;
  if (v) {
    normalBounds = win.getBounds();
    isMini = true;
    win.setMinimumSize(200, 70);
    win.setBounds({ x: normalBounds.x, y: normalBounds.y, width: 310, height: 86 });
    win.setAlwaysOnTop(true, 'floating');
  } else {
    isMini = false;
    win.setMinimumSize(320, 420);
    if (normalBounds) win.setBounds(normalBounds);
  }
});
ipcMain.on('win:miniTop', (_e, keepTop) => { if (win && !isMini) win.setAlwaysOnTop(!!keepTop, 'floating'); });

ipcMain.on('win:progress', (_e, value, mode) => {
  if (!win) return;
  try { win.setProgressBar(value, { mode: mode || 'normal' }); } catch {}
});

ipcMain.on('win:flash', () => { if (win && !win.isFocused()) win.flashFrame(true); });
ipcMain.on('win:front', () => { showWindow(); });

ipcMain.on('tray:tooltip', (_e, text) => { if (tray) tray.setToolTip(text || 'Foco'); });
ipcMain.on('win:title', (_e, text) => { if (win) win.setTitle(text || 'Foco'); });

ipcMain.on('notify', (_e, title, body, silent) => {
  if (!Notification.isSupported()) return;
  const n = new Notification({ title, body, silent: silent !== false, icon: iconPath() });
  n.on('click', showWindow);
  n.show();
});

ipcMain.on('app:loginItem', (_e, enabled) => {
  try {
    const exe = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    app.setLoginItemSettings({ openAtLogin: !!enabled, path: exe, args: [] });
  } catch {}
});

ipcMain.on('app:shortcut', (_e, accel) => {
  if (shortcutAccel) { try { globalShortcut.unregister(shortcutAccel); } catch {} shortcutAccel = null; }
  if (accel) {
    try {
      const ok = globalShortcut.register(accel, () => send('cmd', 'toggle'));
      if (ok) shortcutAccel = accel;
    } catch {}
  }
});

ipcMain.handle('app:version', () => app.getVersion());

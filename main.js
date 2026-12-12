const { app, BrowserWindow, dialog, ipcMain, screen } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

let mainWindow;

function readDisplaySettings(file) {
  try {
    const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!saved || !saved.bounds || !['x', 'y', 'width', 'height'].every(key => Number.isInteger(saved.bounds[key]))) return {};
    return saved;
  } catch {
    return {};
  }
}

function windowBounds(saved, area) {
  const width = Math.min(area.width, Math.max(720, saved?.width ?? 1280));
  const height = Math.min(area.height, Math.max(540, saved?.height ?? 800));
  const x = Math.max(area.x, Math.min(saved?.x ?? Math.round(area.x + (area.width - width) / 2), area.x + area.width - width));
  const y = Math.max(area.y, Math.min(saved?.y ?? Math.round(area.y + (area.height - height) / 2), area.y + area.height - height));
  return { x, y, width, height };
}

function createWindow() {
  const file = path.join(app.getPath('userData'), 'window.json');
  const saved = readDisplaySettings(file);
  const display = saved.bounds ? screen.getDisplayMatching(saved.bounds) : screen.getPrimaryDisplay();
  const area = display.workArea;
  const win = new BrowserWindow({
    ...windowBounds(saved.bounds, area),
    minWidth: Math.min(720, area.width),
    minHeight: Math.min(540, area.height),
    icon: path.join(__dirname, app.isPackaged ? 'IndieHeat.ico' : 'dist/IndieHeat.ico'),
    autoHideMenuBar: true,
    show: false,
    title: 'Indie Heat',
    backgroundColor: '#171219',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });
  mainWindow = win;
  const contents = win.webContents;
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  contents.on('will-navigate', event => event.preventDefault());
  contents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && !input.isAutoRepeat && (input.key === 'F11' || (input.alt && input.key === 'Enter'))) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });
  const notifyFullscreen = () => contents.send('indie-heat:fullscreen-changed', win.isFullScreen());
  win.on('enter-full-screen', notifyFullscreen);
  win.on('leave-full-screen', notifyFullscreen);
  win.once('ready-to-show', () => {
    // Default to fullscreen on first launch, but respect a player's windowed choice.
    if (saved.fullscreen !== false) win.setFullScreen(true);
    else if (saved.maximized === true) win.maximize();
    win.show();
  });
  win.on('close', () => {
    const state = {
      bounds: win.getNormalBounds(),
      maximized: win.isMaximized(),
      fullscreen: win.isFullScreen()
    };
    try {
      const temp = file + '.tmp';
      fs.writeFileSync(temp, JSON.stringify(state), { mode: 0o600 });
      fs.renameSync(temp, file);
    } catch (error) {
      console.warn('Could not save window settings', error.message);
    }
  });
  win.on('closed', () => { mainWindow = undefined; });
  win.loadFile(app.isPackaged ? 'IndieHeat.html' : 'index.html').catch(error => {
    dialog.showErrorBox('Indie Heat could not start', error.message);
    app.quit();
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  if (process.platform === 'win32') app.setAppUserModelId('org.thatcherproductions.indieheat');
  ipcMain.handle('indie-heat:get-fullscreen', event => event.sender === mainWindow?.webContents && mainWindow.isFullScreen());
  ipcMain.handle('indie-heat:toggle-fullscreen', event => {
    if (event.sender === mainWindow?.webContents) mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });
  ipcMain.handle('indie-heat:quit', event => {
    if (event.sender === mainWindow?.webContents) app.quit();
  });
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });
  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => { if (!mainWindow) createWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}

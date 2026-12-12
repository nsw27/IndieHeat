const { app, BrowserWindow, dialog, ipcMain, screen, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

let mainWindow;
let toggleFullscreen;
const DISPLAY_SETTINGS_VERSION = 2;

const CAREER_FILES = new Map([
  ['indieheat.save', 'Story Mode.json'],
  ['indieheat.circuit.save', 'The Circuit.json']
]);
const MAX_SAVE_BYTES = 2 * 1024 * 1024;
let saveDirectory;
let portableSaves = false;
function prepareSaveDirectory() {
  const target = process.platform === 'win32' && app.isPackaged
    ? path.join(process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(app.getPath('exe')), 'Indie Heat Saves')
    : null;
  for (const dir of [target, path.join(app.getPath('userData'), 'Indie Heat Saves')].filter(Boolean)) {
    try {
      fs.mkdirSync(dir, {recursive:true});
      // Verify write access before deciding; an installed copy may be read-only.
      const probe = fs.mkdtempSync(path.join(dir, '.write-check-'));
      fs.rmdirSync(probe);
      saveDirectory = dir;
      portableSaves = dir === target;
      return;
    } catch (error) {
      console.warn('Could not use save folder:', error.code);
    }
  }
}
function careerFile(event, operation, key, raw) {
  if (event.sender !== mainWindow?.webContents || !saveDirectory || !CAREER_FILES.has(key)) return {ok:false};
  const file = path.join(saveDirectory, CAREER_FILES.get(key));
  try {
    if (operation === 'read') {
      const stat = fs.lstatSync(file, {throwIfNoEntry:false});
      if (!stat) return {ok:true,raw:null};
      if (!stat.isFile() || stat.size > MAX_SAVE_BYTES) return {ok:false};
      return {ok:true,raw:fs.readFileSync(file, 'utf8')};
    }
    if (operation === 'clear') {
      fs.rmSync(file, {force:true});
      return {ok:true};
    }
    if (operation !== 'write' || typeof raw !== 'string' || Buffer.byteLength(raw) > MAX_SAVE_BYTES) return {ok:false};
    const save = JSON.parse(raw);
    if (!save || save.v !== 3 || typeof save.s?.name !== 'string' ||
        !!save.s.circuit !== (key === 'indieheat.circuit.save')) return {ok:false};
    const tmp = file + '.tmp-' + process.pid;
    try {
      fs.writeFileSync(tmp, raw, {mode:0o600,flag:'wx'});
      fs.renameSync(tmp, file);
    } finally {
      fs.rmSync(tmp, {force:true});
    }
    return {ok:true};
  } catch (error) {
    console.warn('Could not access career file:', error.code || error.name);
    return {ok:false};
  }
}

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
  // Legacy files recorded the observed mode, even when fullscreen failed to apply.
  // Try fullscreen again once on upgrade; remember deliberate opt-outs from now on.
  let preferredFullscreen = saved.version !== DISPLAY_SETTINGS_VERSION || saved.fullscreen !== false;
  const win = new BrowserWindow({
    ...windowBounds(saved.bounds, area),
    minWidth: Math.min(720, area.width),
    minHeight: Math.min(540, area.height),
    icon: path.join(__dirname, app.isPackaged ? 'IndieHeat.ico' : 'dist/IndieHeat.ico'),
    autoHideMenuBar: true,
    fullscreen: preferredFullscreen,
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
  toggleFullscreen = () => {
    preferredFullscreen = !win.isFullScreen();
    win.setFullScreen(preferredFullscreen);
  };
  const contents = win.webContents;
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  contents.on('will-navigate', event => event.preventDefault());
  contents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && !input.isAutoRepeat && (input.key === 'F11' || (input.alt && input.key === 'Enter'))) {
      event.preventDefault();
      toggleFullscreen();
    }
  });
  const notifyFullscreen = () => contents.send('indie-heat:fullscreen-changed', win.isFullScreen());
  win.on('enter-full-screen', notifyFullscreen);
  win.on('leave-full-screen', notifyFullscreen);
  win.once('ready-to-show', () => {
    win.show();
    // Some window managers defer native fullscreen until the window is visible.
    if (preferredFullscreen && !win.isFullScreen()) win.setFullScreen(true);
    else if (!preferredFullscreen && saved.maximized === true) win.maximize();
    notifyFullscreen();
  });
  win.on('close', () => {
    const state = {
      version: DISPLAY_SETTINGS_VERSION,
      bounds: win.getNormalBounds(),
      maximized: !preferredFullscreen && win.isMaximized(),
      fullscreen: preferredFullscreen
    };
    try {
      const temp = file + '.tmp';
      fs.writeFileSync(temp, JSON.stringify(state), { mode: 0o600 });
      fs.renameSync(temp, file);
    } catch (error) {
      console.warn('Could not save window settings', error.message);
    }
  });
  win.on('closed', () => { mainWindow = toggleFullscreen = undefined; });
  win.loadFile(app.isPackaged ? 'IndieHeat.html' : 'index.html').catch(error => {
    dialog.showErrorBox('Indie Heat could not start', error.message);
    app.quit();
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  if (process.platform === 'win32') app.setAppUserModelId('org.thatcherproductions.indieheat');
  ipcMain.on('indie-heat:career-file', (event, op, key, raw) => {
    event.returnValue = careerFile(event, op, key, raw);
  });
  ipcMain.handle('indie-heat:save-folder', event => event.sender === mainWindow?.webContents && saveDirectory
    ? {path:saveDirectory,portable:portableSaves} : null);
  ipcMain.handle('indie-heat:open-save-folder', event => event.sender === mainWindow?.webContents && saveDirectory
    ? shell.openPath(saveDirectory) : 'Save folder unavailable.');
  ipcMain.handle('indie-heat:get-fullscreen', event => event.sender === mainWindow?.webContents && mainWindow.isFullScreen());
  ipcMain.handle('indie-heat:toggle-fullscreen', event => {
    if (mainWindow && event.sender === mainWindow.webContents) toggleFullscreen();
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
    prepareSaveDirectory();
    createWindow();
    app.on('activate', () => { if (!mainWindow) createWindow(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}

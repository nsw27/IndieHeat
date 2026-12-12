const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8');
const work = { x: -1920, y: 0, width: 1920, height: 1040 };
const display = { workArea: work, bounds: {...work, height:1080} };
const normal = {x:-1700, y:30, width:1280, height:800};

async function launch(settings, native = 'works', borderlessWorks = true) {
  const app = new EventEmitter();
  Object.assign(app, { isPackaged:false, requestSingleInstanceLock:()=>true, setAppUserModelId(){},
    whenReady:()=>Promise.resolve(), getPath:()=>'/profile', quit(){} });
  const timers = [];
  const handlers = new Map();
  let win, written;
  class Window extends EventEmitter {
    constructor(config) {
      super();
      win = this;
      this.bounds = this.normal = Object.fromEntries(Object.keys(work).map(key => [key, config[key]]));
      assert.equal(config.fullscreen,false);
      assert.equal(config.frame,false);
      this.webContents = Object.assign(new EventEmitter(), {send(){}, setWindowOpenHandler(){}});
    }
    loadFile() { return Promise.resolve(); }
    show() { this.shown = true; }
    setFullScreen(on) {
      assert.ok(this.shown);
      this.full = on && native !== 'fails';
      this.bounds = on ? {...(native === 'works' ? display.bounds : work)} : this.normal;
      this.emit(on ? 'enter-full-screen' : 'leave-full-screen');
    }
    isFullScreen() { return !!this.full; }
    isFocused() { return this.focused !== false; }
    setAlwaysOnTop(value, level) {
      if (value) assert.equal(level,'screen-saver');
      this.top = value;
    }
    isDestroyed() { return false; }
    isMaximized() { return !!this.max; }
    maximize() { this.max = true; this.bounds = {...work}; }
    unmaximize() { this.max = false; this.bounds = this.normal; }
    getBounds() { return this.bounds; }
    getNormalBounds() { return this.normal; }
    setBounds(bounds) {
      if (bounds.height !== display.bounds.height || borderlessWorks) this.bounds = this.normal = bounds;
    }
  }
  const fsMock = {readFileSync:()=>JSON.stringify(settings),mkdirSync(){},mkdtempSync:()=>'/probe',
    rmdirSync(){},writeFileSync:(file, str)=>{written=JSON.parse(str);}, renameSync(){}};
  const electron = {app,BrowserWindow:Window,screen:{getPrimaryDisplay:()=>display,getDisplayMatching:()=>display},
    ipcMain:{on(){},handle:(name,fn)=>handlers.set(name,fn)}};
  vm.runInNewContext(source, {require: name=>({electron,'node:fs':fsMock,'node:path':path})[name],
    process:{platform:'win32',env:{}}, console, __dirname:'/app', setTimeout:fn=>timers.push(fn)});
  await Promise.resolve();
  win.emit('ready-to-show');
  return {win, written:()=>written, flush:()=>{while(timers.length) timers.shift()();},
    full:()=>handlers.get('indie-heat:get-fullscreen')({sender:win.webContents}),
    toggle:(key, alt=false)=>{
      let prevented=false;
      win.webContents.emit('before-input-event',{preventDefault(){prevented=true;}},{type:'keyDown',key,alt});
      assert.equal(prevented,true);
    }};
}

test('first launch uses the full monitor, not the taskbar work area; F11 and Alt+Enter round trip', async()=>{
  const m=await launch({}); m.flush(); assert.ok(m.full());
  m.toggle('F11'); assert.equal(m.full(),false);
  m.toggle('Enter',true); m.flush(); assert.ok(m.full());
});
test('legacy observed windowed preference migrates, deliberate v2 windowed stays maximized',async()=>{
  const m=await launch({version:1,bounds:normal,maximized:true,fullscreen:false}); m.flush(); assert.ok(m.full());
  const v2=await launch({version:2,bounds:normal,maximized:true,fullscreen:false}); v2.flush();
  assert.equal(v2.full(),false); assert.ok(v2.win.isMaximized());
  v2.toggle('F11'); v2.flush(); assert.ok(v2.full());
  v2.toggle('Enter',true); assert.ok(v2.win.isMaximized()); assert.deepEqual(v2.win.getNormalBounds(),normal);
});
for (const native of ['fails','false-positive']) {
  test('visible fallback corrects native '+native,async()=>{
    const m=await launch({bounds:normal},native); assert.equal(m.full(),false);
    m.flush(); assert.ok(m.full()); assert.ok(m.win.top);
    m.win.emit('blur'); assert.equal(m.win.top,false);
    m.win.emit('focus'); assert.equal(m.win.top,true);
    m.toggle('F11'); assert.equal(m.full(),false); assert.equal(m.win.top,false);
    m.win.emit('close'); assert.equal(m.written().fullscreen,false); assert.deepEqual(m.written().bounds,normal);
  });
}
test('failed fallback is not saved as an opt out; exit during pending cancels fallback',async()=>{
  const m=await launch({bounds:normal},'fails',false); m.flush(); assert.equal(m.full(),false);
  m.win.emit('close'); assert.equal(m.written().fullscreen,true);
  const n=await launch({bounds:normal},'fails'); n.toggle('F11'); n.flush();
  assert.ok(!n.win.top); assert.equal(n.full(),false);
});

// Exercise the production main-process entry point with a simulated native window manager.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {EventEmitter} = require('node:events');
const src = fs.readFileSync(path.join(__dirname,'../main.js'),'utf8');
const base = {x:380,y:240,width:1024,height:576};
function boot(saved, {testControls = false, deferFullscreen = false, refuseFullscreen = false} = {}) {
  const shown = [];
  const workArea = {x:0,y:0,width:1920,height:1040};
  const ipc = new Map(), notifications = [];
  let write, options, window;
  class BrowserWindow extends EventEmitter {
    constructor(opts) {
      super();
      options = opts; window = this;
      this.visible = !!opts.show;
      this.full = !!opts.fullscreen && !deferFullscreen && !refuseFullscreen;
      this.webContents = new EventEmitter();
      this.webContents.setWindowOpenHandler = () => {};
      this.webContents.send = (...args) => notifications.push(args);
    }
    loadFile(filename) { assert.equal(filename,'IndieHeat.html'); this.emit('ready-to-show'); return Promise.resolve(); }
    setFullScreen(flag) {
      shown.push(['fullscreen', flag]);
      if (flag && (!this.visible || refuseFullscreen)) return;
      const change = !!this.full !== flag; this.full = flag;
      if (change) this.emit(flag ? 'enter-full-screen' : 'leave-full-screen');
    }
    maximize() { shown.push(['maximized']); }
    show() { this.visible = true; shown.push(['shown']); }
    isFullScreen() { return !!this.full; }
    isMaximized() { return shown.some(([key])=>key==='maximized'); }
    getNormalBounds() { return base; }
  }
  const stubs = {
    electron:{
      app:{isPackaged:true,requestSingleInstanceLock:()=>true,quit(){},getPath:()=>'/data',
        setAppUserModelId(){},on(){},whenReady:()=>({then:f=>f()})},
      BrowserWindow, ipcMain:{handle:(name, fn)=>ipc.set(name,fn)}, dialog:{},
      screen:{getPrimaryDisplay:()=>({workArea}),getDisplayMatching:()=>({workArea})}
    },
    'node:fs': {
      readFileSync:()=>{if (!saved) throw Error('no saved window'); return JSON.stringify(saved);},
      writeFileSync:(_file,data)=>{write=JSON.parse(data);}, renameSync(){}
    },
    'node:path':path
  };
  vm.runInNewContext(src,{
    require:name=>stubs[name], __dirname:'/app', process:{platform:'win32'}, console
  },{filename:'main.js'});
  const launchMode = window.isFullScreen();
  if (testControls) {
    notifications.length = 0;
    const key = (args, expected) => {
      let prevented = false;
      window.webContents.emit('before-input-event',{preventDefault(){prevented=true;}},{type:'keyDown',...args});
      assert.equal(prevented,expected);
    };
    const sender = {sender:window.webContents};
    const get = () => ipc.get('indie-heat:get-fullscreen')(sender);
    assert.equal(get(),false);
    key({key:'F11'},true); assert.equal(get(),true);
    key({key:'F11',isAutoRepeat:true},false); assert.equal(get(),true);
    key({key:'Enter'},false); assert.equal(get(),true);
    key({key:'Enter',alt:true},true); assert.equal(get(),false);
    ipc.get('indie-heat:toggle-fullscreen')({sender:{}}); assert.equal(get(),false);
    ipc.get('indie-heat:toggle-fullscreen')(sender); assert.equal(get(),true);
    ipc.get('indie-heat:toggle-fullscreen')(sender); assert.equal(get(),false);
    assert.deepEqual(notifications.map(([event, on])=>[event,on]),[true,false,true,false].map(on=>['indie-heat:fullscreen-changed',on]));
  }
  window.emit('close');
  return {launchMode,shown,write,options};
}
for (const [setting,fullscreen,maximized] of [
  [null,true,false],
  [{bounds:base,fullscreen:true},true,false],
  [{bounds:base,fullscreen:false},true,false], // migrate a potentially failed legacy launch
  [{bounds:base,fullscreen:false,maximized:true},true,false],
  [{bounds:base},true,false],
  [{bounds:base,version:2,fullscreen:true},true,false],
  [{bounds:base,version:2,fullscreen:false},false,false],
  [{bounds:base,version:2,fullscreen:false,maximized:true},false,true]
]) {
  const {launchMode,shown,write,options}=boot(setting);
  assert.equal(options.fullscreen,fullscreen);
  assert.equal(launchMode,fullscreen);
  assert.deepEqual(shown,maximized ? [['shown'],['maximized']] : [['shown']]);
  assert.deepEqual(write.bounds,base);
  assert.equal(write.version,2);
  assert.equal(write.fullscreen,fullscreen);
  assert.equal(write.maximized,maximized);
  if(setting) assert.equal(options.width,base.width);
}
const deferred = boot(null,{deferFullscreen:true});
assert.deepEqual(deferred.shown,[['shown'],['fullscreen',true]]);
assert.equal(deferred.launchMode,true);
const refused = boot(null,{refuseFullscreen:true});
assert.equal(refused.launchMode,false);
assert.equal(refused.write.fullscreen,true); // an OS failure is not a user's windowed preference
assert.equal(boot(refused.write,{deferFullscreen:true}).launchMode,true);
assert.equal(boot({bounds:{x:9999,y:9999,width:300,height:320},fullscreen:false}).options.x,1200);
const toggled = boot({bounds:base,version:2,fullscreen:false},{testControls:true});
assert.equal(toggled.write.fullscreen,false);
assert.equal(boot(toggled.write).launchMode,false);
console.log('Desktop window: fullscreen launch/retry, legacy migration, explicit windowed restore, F11, Alt+Enter, and IPC passed.');

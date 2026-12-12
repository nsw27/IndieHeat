// Exercise the real ready-to-show path without installing a second Electron runtime.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {EventEmitter} = require('node:events');
const src = fs.readFileSync(path.join(__dirname,'../main.js'),'utf8');
const base = {x:380,y:240,width:1024,height:576};
function boot(saved, testControls = false) {
  const shown = [];
  const workArea = {x:0,y:0,width:1920,height:1080};
  const ipc = new Map(), notifications = [];
  let write, options, window;
  class BrowserWindow extends EventEmitter {
    constructor(opts) {
      super();
      options = opts; window = this;
      this.webContents = new EventEmitter();
      this.webContents.setWindowOpenHandler = () => {};
      this.webContents.send = (...args) => notifications.push(args);
    }
    loadFile() { this.emit('ready-to-show'); return Promise.resolve(); }
    setFullScreen(flag) {
      const change = !!this.full !== flag; this.full = flag;
      shown.push(['fullscreen', flag]);
      if (change) this.emit(flag ? 'enter-full-screen' : 'leave-full-screen');
    }
    maximize() { shown.push(['maximized']); }
    show() { shown.push(['shown']); }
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
  if (testControls) {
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
  return {shown,write,options};
}
for (const [setting,steps] of [
  [null,[['fullscreen',true],['shown']]],
  [{bounds:base,fullscreen:true},[['fullscreen',true],['shown']]],
  [{bounds:base,fullscreen:false},[['shown']]],
  [{bounds:base,fullscreen:false,maximized:true},[['maximized'],['shown']]],
  [{bounds:base},[['fullscreen',true],['shown']]]
]) {
  const {shown,write,options}=boot(setting);
  assert.deepEqual(shown,steps);
  assert.deepEqual(write.bounds,base);
  assert.equal(write.fullscreen,steps[0][0]==='fullscreen');
  assert.equal(write.maximized,steps[0][0]==='maximized');
  if(setting) assert.equal(options.width,base.width);
}
assert.equal(boot({bounds:{x:9999,y:9999,width:300,height:320},fullscreen:false}).options.x,1200);
boot({bounds:base,fullscreen:false},true);
console.log('Desktop window: launch/restore modes, offscreen recovery, F11, Alt+Enter, IPC toggle and state notifications passed.');

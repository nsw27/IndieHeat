// Exercise the real ready-to-show path without installing a second Electron runtime.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {EventEmitter} = require('node:events');
const src = fs.readFileSync(path.join(__dirname,'../main.js'),'utf8');
const base = {x:380,y:240,width:1024,height:576};
function boot(saved) {
  const shown = [];
  const workArea = {x:0,y:0,width:1920,height:1080};
  let write, options;
  class BrowserWindow extends EventEmitter {
    constructor(opts) {
      super();
      options = opts;
      this.webContents = new EventEmitter();
      this.webContents.setWindowOpenHandler = () => {};
    }
    loadFile() { this.emit('ready-to-show'); return Promise.resolve(); }
    setFullScreen(flag) { shown.push(['fullscreen', flag]); }
    maximize() { shown.push(['maximized']); }
    show() { shown.push(['shown']); }
    isFullScreen() { return shown.some(([key,value])=>key==='fullscreen' && value); }
    isMaximized() { return shown.some(([key])=>key==='maximized'); }
    getNormalBounds() { return base; }
  }
  const stubs = {
    electron:{
      app:{isPackaged:true,requestSingleInstanceLock:()=>false,quit(){},getPath:()=>'/data'},
      BrowserWindow, ipcMain:{}, dialog:{},
      screen:{getPrimaryDisplay:()=>({workArea}),getDisplayMatching:()=>({workArea})}
    },
    'node:fs': {
      readFileSync:()=>{if (!saved) throw Error('no saved window'); return JSON.stringify(saved);},
      writeFileSync:(_file,data)=>{write=JSON.parse(data);}, renameSync(){}
    },
    'node:path':path
  };
  vm.runInNewContext(src+'\ncreateWindow(); mainWindow.emit("close");',{
    require:name=>stubs[name], __dirname:'/app', process:{platform:'win32'}, console
  },{filename:'main.js'});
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
console.log('Desktop window: first launch, restore fullscreen/windowed/maximized, saved bounds and offscreen recovery passed.');

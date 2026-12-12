const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'indie-save-check-'));
const source=fs.readFileSync(path.join(__dirname,'../main.js'),'utf8');
try {
 const desktop=(preferred,blocked=false)=>{
  const fallback=path.join(root,blocked?'fallback2':'fallback1'), handlers={}, sender={};
  if(blocked) fs.writeFileSync(preferred,'not a directory');
  const mock={app:{getPath:key=>key==='exe'?path.join(root,'TEMP-EXTRACT','Indie Heat.exe'):fallback,isPackaged:true,requestSingleInstanceLock:()=>true,setAppUserModelId(){},on(){},whenReady:()=>({then(){}})},ipcMain:{on:(k,f)=>handlers[k]=f,handle:(k,f)=>handlers[k]=f},shell:{openPath:p=>p}};
  const sandbox={require:k=>k==='electron'?mock:require(k),process:{platform:'win32',pid:process.pid,env:{PORTABLE_EXECUTABLE_DIR:preferred}},console:{warn(){}},Buffer};
  vm.runInNewContext(source+'\nprepareSaveDirectory();mainWindow={webContents:testSender};',{...sandbox,testSender:sender});
  const send=(...args)=>{const event={sender}; handlers['indie-heat:career-file'](event,...args);return event.returnValue};
  return {handlers,sender,send,fallback};
 };
 const folder=path.join(root,'Alongside EXE');
 const {handlers,sender,send}=desktop(folder);
 assert.equal(handlers['indie-heat:save-folder']({sender}).path,path.join(folder,'Indie Heat Saves'));
 assert.equal(handlers['indie-heat:open-save-folder']({sender}),path.join(folder,'Indie Heat Saves'));
 const key='indieheat.save',other='indieheat.circuit.save', state=mon=>JSON.stringify({v:3,s:{name:'Test',mon}});
 assert.equal(send('read',key).raw,null);
 assert.equal(send('write',key,state(32)).ok,true);
 assert.equal(send('write',key,state(72)).ok,true);
 assert.equal(send('read',key).raw,state(72));
 assert.equal(JSON.parse(fs.readFileSync(path.join(folder,'Indie Heat Saves','Story Mode.json'),'utf8')).s.mon,72);
 assert.equal(send('write',other,state(9)).ok,false);
 const wrong={sender:{}};handlers['indie-heat:career-file'](wrong,'clear',key);assert.equal(wrong.returnValue.ok,false);
 assert.equal(send('write',other,JSON.stringify({v:3,s:{name:'Test',circuit:{}}})).ok,true);
 assert.equal(send('clear',key).ok,true);
 assert.equal(send('read',other).ok,true);
 assert.equal(send('read',key).raw,null);
 const f=desktop(path.join(root,'read-only'),true);
 const where=f.handlers['indie-heat:save-folder']({sender:f.sender});
 assert.equal(where.portable,false);
 assert.equal(where.path,path.join(f.fallback,'Indie Heat Saves'));
 assert.equal(f.send('write',key,state(100)).ok,true);
 console.log('Portable launcher directory, separate slots, replacement, sender checks, clear, and fallback passed.');
} finally {fs.rmSync(root,{recursive:true,force:true});}

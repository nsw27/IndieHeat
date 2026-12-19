/* Standard-mapped gamepads operate the same controls as keyboard/mouse.
   No save writes or game rules live here. */
const IndieController=(()=>{
  'use strict';
  const clickable='button,a[href],summary,select,input:not([type=hidden]):not([type=file]),textarea,[role=button][tabindex]';
  const editable='input[type=text],input[type=search],input:not([type]),textarea';
  const vectors={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
  const defaults=Object.freeze({accept:0,back:1,erase:2,previous:4,next:5,menu:9});
  const actionNames={accept:'Select / timing input',back:'Back / cancel',erase:'Delete on keyboard',
    previous:'Previous move',next:'Next move',menu:'Pause / keyboard done'};
  const buttonNames=Object.freeze({0:'A',1:'B',2:'X',3:'Y',4:'LB',5:'RB',6:'LT',7:'RT',8:'View',9:'Menu',10:'L3',11:'R3'});
  const bindingKey='indieheat.controller-bindings.v1';
  const actions=Object.keys(defaults);
  function loadBindings(){
    try {
      const saved=JSON.parse(localStorage.getItem(bindingKey));
      if(saved&&actions.every(key=>Object.hasOwn(buttonNames,saved[key])&&Number.isInteger(saved[key])) &&
         new Set(actions.map(key=>saved[key])).size===actions.length)
        return Object.fromEntries(actions.map(key=>[key,saved[key]]));
    }catch{}
    return {...defaults};
  }
  let bindings=loadBindings(), mappingDialog=null, capture=null;
  const padLabel=action=>buttonNames[bindings[action]]||'–';
  function padHint(action){
    const mark=document.createElement('kbd');mark.dataset.padBinding=action;mark.textContent=padLabel(action);return mark;
  }
  function refreshHints(){
    for(const key of actions)document.body.style.setProperty('--pad-'+key,JSON.stringify(padLabel(key)));
    for(const el of document.querySelectorAll('[data-pad-binding]'))el.textContent=padLabel(el.dataset.padBinding);
  }
  function saveBindings(){
    refreshHints();
    try{localStorage.setItem(bindingKey,JSON.stringify(bindings));return true;}catch{return false;}
  }
  let mode=false, textEntry=null, recentField=null;
  const previous=new Map();
  const repeat=new Map();

  function scope(){
    const active=document.activeElement?.closest('dialog[open]');
    if(active)return active;
    const dialogs=[...document.querySelectorAll('dialog[open]')];
    return dialogs.at(-1) || document.querySelector('.screen.active') || document.body;
  }
  function available(el){
    if(!el?.isConnected || el.matches(':disabled,[aria-disabled=true]') || el.closest('[hidden],[inert],[aria-hidden=true]'))return false;
    const r=el.getBoundingClientRect();
    return r.width>0&&r.height>0&&getComputedStyle(el).visibility==='visible';
  }
  function controls(root){return [...root.querySelectorAll(clickable)].filter(available);}
  function selectFocus(el, scroll=true){
    if(!el)return;
    el.focus({preventScroll:true});
    if(scroll)el.scrollIntoView({block:'nearest',inline:'nearest'});
    if(mode)el.dispatchEvent(new CustomEvent('indie-controller-focus',{bubbles:true}));
  }
  function prime(root){
    const active=document.activeElement;
    if(active&&root.contains(active)&&active.matches(clickable)&&available(active))return active;
    // Dynamic scenes replace the focused button. Return to the current action,
    // not the Pause button or a decorative link above it.
    const preferred=root.id==='play'?
      ['.timing-hit','.move-slide-confirm','button[data-primary=cont]','#choices button']:
      root.id==='chapter'?['#chBtn']:
      root.id==='kayfabe'?['.ring-walkout button','.ktv-roster [aria-pressed=true]','#ktvControls button']:
      root.id==='circuitMenu'?['#circuitRoster [aria-pressed=true]','#resumeCircuit','#showCircuitRoster']:
      root.id==='title'?['#contBtn','#startBtn']:
      root.id==='name'?['#nameIn']:['[autofocus]'];
    const fallback=preferred.flatMap(sel=>[...root.querySelectorAll(sel)]).find(available)||controls(root)[0];
    selectFocus(fallback,false);
    return fallback;
  }
  function padMode(enabled){
    mode=enabled;
    document.body.toggleAttribute('data-controller-active',enabled);
  }
  function spatial(current,list,dir){
    if(!current)return list[0];
    const rect=el=>el.getBoundingClientRect();
    const a=rect(current),[dx,dy]=vectors[dir], cx=a.x+a.width/2,cy=a.y+a.height/2;
    let best=null,min=Infinity;
    for(const el of list){
      if(el===current)continue;
      const b=rect(el),x=b.x+b.width/2-cx,y=b.y+b.height/2-cy;
      const toward=x*dx+y*dy,across=Math.abs(x*dy-y*dx);
      if(toward<=2)continue;
      const crossed=dx?Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top):Math.min(a.right,b.right)-Math.max(a.left,b.left);
      const score=toward+across*(crossed>4?1:3)+Math.max(0,across-toward)*.5;
      if(score<min){best=el;min=score;}
    }
    return best;
  }
  function changeSelect(el,step){
    const opts=[...el.options].map((option,i)=>[option,i]).filter(([o])=>!o.disabled&&!(o.parentElement?.tagName==='OPTGROUP'&&o.parentElement.disabled));
    if(!opts.length)return;
    const index=opts.findIndex(([,i])=>i===el.selectedIndex);
    const next=opts[(index+step+opts.length)%opts.length][1];
    if(next===el.selectedIndex)return;
    el.selectedIndex=next;
    for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}));
  }
  function cancelDialog(dialog){
    if(dialog.dispatchEvent(new Event('cancel',{cancelable:true})))dialog.close();
  }

  function button(label, onclick, cls){
    const el=document.createElement('button');el.type='button';el.textContent=label;
    if(cls)el.className=cls;
    el.addEventListener('click',onclick);
    return el;
  }
  function dialogShell(title,cls){
    const dialog=document.createElement('dialog');dialog.className='controller-panel '+cls;
    const heading=document.createElement('h2');heading.textContent=title;
    dialog.setAttribute('aria-label',title);dialog.append(heading);
    return dialog;
  }
  function openKeyboard(field){
    if(textEntry||!available(field)||field.readOnly)return false;
    const label=field.labels?.[0]?.textContent?.trim()||'Name';
    const panel=dialogShell('Enter '+label.toLowerCase(),'controller-keyboard');
    const value=document.createElement('output');value.className='controller-key-value';
    value.setAttribute('aria-live','polite');value.setAttribute('aria-label','Entered text');
    const grid=document.createElement('div');grid.className='controller-key-grid';
    const actions=document.createElement('div');actions.className='controller-key-actions';
    const tip=document.createElement('p');tip.className='controller-key-tip';
    tip.append('D-pad or stick to move · ',padHint('accept'),' select · ',padHint('erase'),' delete · ',
      padHint('back'),' cancel · ',padHint('menu'),' done');
    let draft=field.value, upper=!draft.length;
    const limit=field.maxLength>=0?field.maxLength:120;
    const letters=[];
    const refresh=()=>{
      value.textContent=draft||'Enter text…';
      panel.dataset.shift=String(upper);
      letters.forEach(([key,text])=>key.textContent=upper?text.toUpperCase():text);
    };
    const insert=text=>{
      if(draft.length+text.length<=limit){
        draft+=text;
        if(upper&&/^[A-Z]$/.test(text))upper=false;
        refresh();
      }
    };
    const erase=()=>{draft=[...draft].slice(0,-1).join('');refresh();};
    const finish=()=>{
      if(field.isConnected){
        field.value=draft;
        field.dispatchEvent(new Event('input',{bubbles:true}));
        field.dispatchEvent(new Event('change',{bubbles:true}));
      }
      panel.close();
    };
    for(const row of ['1234567890','qwertyuiop','asdfghjkl','zxcvbnm-\'.']){
      for(const char of row){
        const key=button(char,()=>insert(upper?char.toUpperCase():char));
        if(/[a-z]/.test(char))letters.push([key,char]);
        grid.append(key);
      }
      // Preserve the letter rows even when one of them has fewer than ten keys.
      if(row.length<10){
        const blank=document.createElement('span');blank.style.gridColumn='span '+(10-row.length);
        blank.setAttribute('aria-hidden','true');grid.append(blank);
      }
    }
    actions.append(button('Shift',()=>{upper=!upper;refresh();}),button('Space',()=>insert(' ')),
      button('Delete',erase),button('Cancel',()=>panel.close()),button('Done',finish,'controller-key-done'));
    panel.append(value,grid,actions,tip);
    panel.addEventListener('close',()=>{
      if(textEntry?.panel===panel)textEntry=null;
      panel.remove();
      if(available(field))selectFocus(field,false);
    },{once:true});
    panel.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.key==='Backspace'){e.preventDefault();erase();}
      else if(e.key.length===1&&e.key!==' '){e.preventDefault();insert(e.key);}
    });
    document.body.append(panel);textEntry={panel,erase,finish};
    refresh();panel.showModal();selectFocus(letters[0]?.[0],false);
    return true;
  }

  function openMappings(){
    if(mappingDialog?.open)return;
    const panel=dialogShell('Gamepad controls','controller-mappings');
    const intro=document.createElement('p');intro.className='pad-map-intro';
    intro.textContent='Choose an action, then press the button you want. D-pad and left stick always navigate.';
    const list=document.createElement('div');list.className='pad-map-grid';
    const status=document.createElement('p');status.className='pad-map-status';status.setAttribute('role','status');
    status.textContent='These bindings apply to all three modes on this device.';
    const rows=new Map();
    function ready(message){
      capture=null;panel.removeAttribute('data-capturing');status.textContent=message;
      for(const row of rows.values())row.removeAttribute('data-listening');
    }
    function start(action){
      capture={panel,action,status,ready};
      panel.dataset.capturing='';
      for(const [key,row] of rows)row.toggleAttribute('data-listening',key===action);
      status.textContent=(action==='test'?'Test mode: press any button.':'Press a button for '+actionNames[action]+'.')+
        ' Press the D-pad or Esc to stop.';
    }
    for(const action of actions){
      const row=button(actionNames[action],()=>{if(capture?.action===action)ready('Stopped listening.');else start(action);},'pad-map-row');
      row.dataset.remap=action;row.append(padHint(action));rows.set(action,row);list.append(row);
    }
    const tools=document.createElement('div');tools.className='controller-key-actions';
    const test=button('Test buttons',()=>{if(capture?.action==='test')ready('Test finished.');else start('test');});test.dataset.padTest='';
    const reset=button('Reset defaults',()=>{
      bindings={...defaults};const saved=saveBindings();ready(saved?'Default bindings restored.':'Defaults restored for this session only.');
    });reset.dataset.padReset='';
    const done=button('Done',()=>panel.close(),'controller-key-done');done.dataset.padDone='';
    tools.append(test,reset,done);
    panel.append(intro,list,status,tools);
    panel.addEventListener('cancel',ev=>{if(capture?.panel===panel){ev.preventDefault();ready('Stopped listening.');}});
    panel.addEventListener('close',()=>{if(capture?.panel===panel)capture=null;mappingDialog=null;panel.remove();},{once:true});
    document.body.append(panel);mappingDialog=panel;panel.showModal();selectFocus(rows.get('accept'),false);
  }
  function mappedPress(raw){
    if(!capture?.panel.open)return false;
    const {action,status,ready}=capture;
    if(raw>=12&&raw<=15){ready(action==='test'?'Test finished.':'Binding unchanged.');return true;}
    if(!Object.hasOwn(buttonNames,raw)){status.textContent='Choose a face button, trigger, bumper, stick click, View or Menu.';return true;}
    const prior=actions.find(key=>bindings[key]===raw);
    if(action==='test'){
      status.textContent=buttonNames[raw]+' · '+(prior?actionNames[prior]:'Not assigned')+'. Use the D-pad or Esc to stop.';
      return true;
    }
    const old=bindings[action];
    if(prior&&prior!==action)bindings[prior]=old;
    bindings[action]=raw;
    const saved=saveBindings();
    ready(actionNames[action]+' is now '+padLabel(action)+
      (prior&&prior!==action?'; '+actionNames[prior]+' moved to '+padLabel(prior):'')+
      (saved?'.':'. Settings could not be saved; this applies for the session.'));
    return true;
  }

  // Browser confirmation boxes block polling. Keep the familiar native prompt
  // for mouse/keyboard, and present controller users with the same decision.
  function confirmAction(message, proceed){
    if(!mode){if(window.confirm(message))proceed();return;}
    const before=document.activeElement;
    const panel=dialogShell('Please confirm','controller-confirm');
    const copy=document.createElement('p');copy.textContent=message;
    const actions=document.createElement('div');actions.className='controller-key-actions';
    const cancel=button('Cancel',()=>panel.close());
    const accept=button('Confirm',()=>{panel.close();proceed();},'controller-key-done');
    actions.append(cancel,accept);panel.append(copy,actions);
    panel.addEventListener('close',()=>{panel.remove();if(available(before)&&scope().contains(before)&&document.activeElement===document.body)selectFocus(before,false);},{once:true});
    document.body.append(panel);panel.showModal();selectFocus(cancel,false);
  }
  function act(action){
    const root=scope();
    // When a replay removes the focused move, a repeated A must not
    // fall through to Pause. Menu and B still pause on demand.
    const watching=root.id==='kayfabe'?root.querySelector('#ktvControls[data-settling]'):
      root.id==='play'&&root.querySelector('#vn.in-bout #choices :is(button[data-primary=cont]:disabled,.live-ring-status)');
    if(watching&&(action==='previous'||action==='next'||action==='accept'&&
      !document.activeElement?.matches('#kayfabePauseBtn,#notebookBtn')))return;
    const active=prime(root);
    if(action==='erase'){
      if(textEntry?.panel===root)textEntry.erase();
      return;
    }
    if(action==='back'||action==='menu'){
      if(textEntry?.panel===root){
        if(action==='menu')textEntry.finish();else cancelDialog(root);
        return;
      }
      if(root.tagName==='DIALOG'){cancelDialog(root);return;}
      if((action==='menu'&&root.id==='play')||root.id==='chapter'){
        root.querySelector('#notebookBtn,#pauseFromChapter')?.click();
        if(!document.getElementById('careerNotebook')?.open)window.openNotebook?.();
        return;
      }
      if(root.id==='circuitMenu')root.querySelector('#circuitBack')?.click();
      else if(root.id==='name')root.querySelector('#nameBack')?.click();
      else if(root.id==='kayfabe'){
        const rosterBack=root.querySelector('[data-controller-back]');
        const exit=root.querySelector('#kayfabePauseBtn:not([hidden]), #kayfabeMainMenu:not([hidden])');
        (action==='back'&&available(rosterBack)?rosterBack:exit)?.click();
      }
      else if(root.id==='play'){
        const cancel=[...root.querySelectorAll('#choices button')].find(x=>available(x)&&
          /^(back to calls|back to moves|back to match choices)$/i.test(x.textContent.trim()));
        (cancel||root.querySelector('#notebookBtn'))?.click();
      }
      return;
    }
    const direction=action==='previous'?'left':action==='next'?'right':action;
    const horizontal=direction==='left'||direction==='right';
    if(action==='accept'){
      if(active?.matches('#circuitRoster [data-circuit-wrestler]')){root.querySelector('#startCircuit:not(:disabled)')?.click();return;}
      if(active?.matches(editable)){openKeyboard(active);return;}
      if(active?.tagName==='SELECT'){changeSelect(active,1);return;}
      active?.click();return;
    }
    if(horizontal&&root.id==='careerNotebook'&&active?.closest('.notebook-exits')){
      const commands=[...root.querySelectorAll('.notebook-exits button')].filter(available);
      selectFocus(commands[commands.indexOf(active)+(direction==='left'?-1:1)]);
      return;
    }
    if(horizontal&&root.id==='title'&&active?.matches('.mode-panel')){
      const cards=[...root.querySelectorAll('.mode-panel')].filter(available);
      selectFocus(cards[cards.indexOf(active)+(direction==='left'?-1:1)]);
      return;
    }
    if(horizontal&&active?.tagName==='SELECT'){changeSelect(active,direction==='left'?-1:1);return;}
    if(root.id==='kayfabe'&&(action==='previous'||action==='next')){
      const calls=[...root.querySelectorAll('#ktvControls button[data-move]')].filter(available);
      if(calls.length){
        const i=calls.indexOf(active), step=action==='previous'?-1:1;
        selectFocus(calls[i<0?(step<0?calls.length-1:0):(i+step+calls.length)%calls.length]);
        return;
      }
    }
    if(horizontal&&root.id==='play'){
      const left=direction==='left';
      if((action==='previous'||action==='next') &&
        root.querySelector('#choices[data-call-deck=live] .match-call-heading')?.liveShift?.(left?-1:1))return;
      const drive=root.querySelector('.drive-arcade[data-live=true]');
      if(drive){drive.querySelector(left?'[aria-keyshortcuts^=ArrowLeft]':'[aria-keyshortcuts^=ArrowRight]')?.click();return;}
      const arrow=root.querySelector(left?'.move-slide-prev':'.move-slide-next');
      // The shoulder buttons work from anywhere; Left/Right stay spatial
      // outside the match controls, so the notebook and monitors are reachable.
      if(available(arrow)&&(action==='previous'||action==='next'||active?.closest('#choices'))){
        arrow.click();root.querySelector('.move-slide-confirm:not(:disabled)')?.focus({preventScroll:true});return;
      }
    }
    if(!vectors[direction])return;
    const options=controls(root);
    if(!options.includes(active)){selectFocus(options[0]);return;}
    const dest=spatial(active,options,direction);
    if(dest)selectFocus(dest);
    else if(direction==='up'||direction==='down'){
      const index=options.indexOf(active)+(direction==='up'?-1:1);
      if(options[index])selectFocus(options[index]);
    }
  }

  function controlsFor(pad){
    const on=idx=>!!pad.buttons[idx]?.pressed;
    const a=pad.axes||[];
    const x=Math.abs(a[0]||0)>.55?a[0]:0,y=Math.abs(a[1]||0)>.55?a[1]:0;
    const dir=on(14)?'left':on(15)?'right':on(12)?'up':on(13)?'down':
      !x&&!y?'':Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down';
    return {on,dir};
  }
  function poll(now){
    requestAnimationFrame(poll);
    if(document.hidden||typeof navigator.getGamepads!=='function')return;
    let pads;try{pads=Array.from(navigator.getGamepads()).filter(p=>p?.connected&&p.mapping==='standard');}catch{return;}
    const ids=new Set(pads.map(p=>p.index));
    for(const id of previous.keys())if(!ids.has(id)){previous.delete(id);repeat.delete(id);}
    const inputs=pads.map(pad=>{
      const {on,dir}=controlsFor(pad), was=previous.get(pad.index)||[];
      const pressed=Array.from(pad.buttons,(_,i)=>i).filter(i=>on(i)&&!was[i]);
      const raw=pressed.find(i=>i>=12&&i<=15)??pressed[0];
      const action=actions.find(key=>pressed.includes(bindings[key]));
      previous.set(pad.index,Array.from(pad.buttons,b=>b.pressed));
      if(!dir)repeat.delete(pad.index);
      return {id:pad.index,dir,action,raw};
    });
    if(capture?.panel.open){
      const input=inputs.find(input=>input.raw!==undefined);
      if(input){
        padMode(true);mappedPress(input.raw);
        if(input.dir)repeat.set(input.id,{dir:input.dir,root:null,at:Infinity});
      }
      // Never send the capture/test press into the game or the dialog.
      return;
    }
    const button=inputs.find(input=>input.action);
    if(button){padMode(true);act(button.action);return;}
    for(const {id,dir} of inputs){
      if(!dir)continue;
      const last=repeat.get(id), root=scope(), same=last?.dir===dir;
      // A held direction cannot spill into the next screen or dialog.
      if(same && (last.root!==root || now<last.at))continue;
      const arcade=root.id==='play'&&root.querySelector('.drive-arcade[data-live=true]');
      if(same&&(arcade||root===document.getElementById('careerNotebook') && document.activeElement?.closest('.notebook-exits')))continue;
      repeat.set(id,{dir,root,at:now+(same?125:315)});
      padMode(true);act(dir);return;
    }
  }

  function boot(){
    refreshHints();
    document.addEventListener('pointerdown',e=>{if(e.isTrusted)padMode(false);},true);
    document.addEventListener('keydown',e=>{if(e.isTrusted)padMode(false);},true);
    document.addEventListener('focusin',e=>{
      if(e.target.matches?.(editable))recentField=e.target;
    });
    document.addEventListener('click',e=>{
      if(e.target.closest?.('[data-controller-settings]')){openMappings();return;}
      const trigger=e.target.closest?.('[data-controller-keyboard]');
      const field=trigger&&(recentField&&scope().contains(recentField)&&available(recentField)?recentField:document.getElementById(trigger.dataset.controllerKeyboard));
      if(field)openKeyboard(field);
    });
    requestAnimationFrame(poll);
  }
  document.addEventListener('DOMContentLoaded',boot,{once:true});
  return {confirmAction,padLabel,padHint};
})();

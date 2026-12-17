/* Offline source controls. The native controller owns every device operation. */
(function(root){
'use strict';
const el=id=>document.getElementById(id);
const modes={designed:'library',library:'library',captured:'pattern',hybrid:'hybrid',scratch:'scratch'};
const all=Array.from({length:16},(_,i)=>i);
const amounts={follow:'Global edits',preserve:'Preserve',subtle:'Subtle',redesign:'Redesign'};
const sources={follow:'Follow global',scratch:'From Scratch',library:'Preset Library',pattern:'Saved DN2 Pattern',current:'Preserve current',unused:'Unused'};
const tag=i=>'T'+String(i+1).padStart(2,'0');
const slot=id=>el(id).value.trim().toUpperCase();
function mount({changed,apply}){
 const global=el('soundSource'),amount=el('soundAmount'),base=el('hybridBase');
 const rows=all.map(i=>{
  const parent=document.createElement('div'),name=document.createElement('strong');
  parent.className='part';name.textContent=tag(i)+' '+(i===12?'Upper part':root.Forge.layout[i][0]);parent.append(name);
  function control(type,id,label){
   const node=document.createElement(type);node.id=id+i;node.setAttribute('aria-label',tag(i)+' '+label);
   parent.append(node);return node;
  }
  function select(id,label,items){
   const node=control('select',id,label);
   for(const [value,text] of Object.entries(items))node.add(new Option(text,value));
   return node;
  }
  const kind=select('partSource','sound source',sources),edit=select('partAmount','modification amount',amounts);
  const input=control('input','partSlot','source pattern');input.placeholder='Slot';input.maxLength=3;input.className='slot';
  const track=select('partTrack','source track',Object.fromEntries(all.map(j=>[j+1,'From '+tag(j)])));
  track.value=i+1;
  const lock=control('input','keepSequence','keep sequence');lock.type='checkbox';
  const label=document.createElement('label');label.append(lock,'Keep sequence');parent.append(label);
  const buttons=document.createElement('div');buttons.className='actions';
  for(const [what,title] of [['Sound','Change only the sound'],['Sequence','Regenerate only the sequence'],['Both','Regenerate sound and sequence']]){
   const b=document.createElement('button');b.textContent=what;b.id='regen'+what+i;
   b.setAttribute('aria-label',tag(i)+' '+title);b.title=title;
   b.onclick=()=>apply(what,[i]);buttons.append(b);
  }
  parent.append(buttons);el('sourceRows').append(parent);
  return {kind,edit,input,track,lock};
 });
 function config(){
  return {mode:modes[global.value],amount:amount.value,hybridBase:base.value,slot:slot('kitSlot'),
   kitMix:el('useKitMix').checked,rows:rows.map(({kind,edit,input,track})=>({
    kind:kind.value,amount:edit.value,slot:input.value.trim().toUpperCase(),sourceTrack:+track.value}))};
 }
 const keeps=()=>all.filter(i=>rows[i].lock.checked);
 function custom(c=config()){
  return c.mode==='hybrid'||c.mode==='scratch'||c.amount==='subtle'||
   c.mode==='pattern'&&(c.amount!=='preserve'||!c.kitMix)||
   c.rows.some((r,i)=>r.kind!=='follow'||r.amount!=='follow'||r.sourceTrack!==i+1||r.slot);
 }
 function refresh(){
  const c=config();
  el('baseLabel').hidden=c.mode!=='hybrid';
  el('kitMixLabel').hidden=c.mode!=='pattern';
  el('useKitMix').disabled=c.amount!=='preserve'||c.rows.some(r=>r.kind!=='follow');
  let saved=false,imported=false,scratch=false;
  for(const [i,row] of rows.entries()){
   const k=c.mode?root.SourceEngine.request(c,i).kind:'procedural';
   const read=k==='pattern',editable=read||k==='library';
   saved||=read;imported||=editable;scratch||=k==='scratch';
   row.input.hidden=row.track.hidden=!read;row.edit.hidden=!editable;
  }
  amount.disabled=!imported;
  el('initState').hidden=!scratch;
  el('ownSounds').hidden=!saved&&c.mode!=='pattern';
  return {saved,scratch};
 }
 function modeChanged(){
  amount.value=global.value==='designed'?'redesign':'preserve';
  if(global.value==='hybrid')el('sourceDetails').open=true;
  el('initDetails').open=false;
  refresh();
 }
 function resetRows(c){
  rows.forEach(({kind,edit,input,track,lock},i)=>{
   const r=c?.rows?.[i];
   kind.value=r?.kind||'follow';edit.value=r?.amount||'follow';input.value=r?.slot||'';
   track.value=r?.sourceTrack??i+1;lock.checked=false;
  });
 }
 function restore(song){
  const c=song.sourceConfig;
  resetRows(c);base.value=c?.hybridBase||'scratch';
  el('useKitMix').checked=c?.kitMix??true;
  if(c)global.value=({library:c.amount==='preserve'?'library':'designed',pattern:'captured',scratch:'scratch',hybrid:'hybrid'})[c.mode];
  if(c?.slot||song.capturedSource?.slot)el('kitSlot').value=c?.slot||song.capturedSource.slot;
  modeChanged();if(c)amount.value=c.amount;refresh();
 }
 amount.onchange=()=>{
  if(modes[global.value]==='library')global.value=amount.value==='preserve'?'library':'designed';
  refresh();apply('Sound',all);
 };
 function pending(){const {scratch}=refresh();changed(undefined,scratch);}
 base.onchange=el('useKitMix').onchange=pending;
 el('sourceRows').onchange=e=>{
  if(e.target.type==='checkbox')return;
  refresh();changed(Number(e.target.id.match(/\d+$/)[0]),e.target.id.startsWith('partSource')&&e.target.value==='scratch');
 };
 el('followAll').onclick=()=>{for(const [i,{kind,edit,input,track}] of rows.entries()){
  kind.value=edit.value='follow';input.value='';track.value=i+1;
 }pending();};
 el('allSequences').onclick=()=>apply('Sequence',all);
 el('allBoth').onclick=()=>apply('Both',all);
 modeChanged();
 return {config,custom,keeps,modeChanged,restore,refresh};
}
root.SourceControls={mount};
})(window);

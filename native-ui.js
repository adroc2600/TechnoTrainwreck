'use strict';(()=>{const N=window.ForgeNative,B=window.ForgeLibrary,S=window.ForgeSynth,D=window.ForgeDiagnostics,R=window.ForgeReset;let sourceAction=false,lastPaletteChange=null;const keepSounds=new Set();window.forgeResetSoundKeeps=()=>{keepSounds.clear();lastPaletteChange=null;};let mismatch=null,failed=false,bankAudit=null,expectedBank=new Map(),lastGuideContext=null,previousWrite=false;let library=[],libraryIndex=new Map(),libraryRevision=0,compatCache=null,report={},captured={},roleOverrides={},failureInfo=null;try{captured=JSON.parse(localStorage.getItem('forge-captured-kits-v1')||'{}');roleOverrides=JSON.parse(localStorage.getItem('forge-role-overrides-v46')||'{}')}catch(e){};try{failureInfo=JSON.parse(localStorage.getItem('forge-upload-failure-v43')||'null');failed=!!failureInfo}catch(e){};const rememberFailure=()=>{try{localStorage.setItem('forge-upload-failure-v43',JSON.stringify(failureInfo))}catch(e){console.warn(e)}};const resetReport=kind=>{report={kind,firmware:identity||null,started:new Date().toISOString(),banks:[],versions:{},errors:{},samples:[],rawExamples:[],counts:{read:0,valid:0,matching:0,older:0,invalid:0}}};const recordError=(e,where)=>{let m=e.message||String(e);report.errors[m]=(report.errors[m]||0)+1;if(report.samples.length<30)report.samples.push({where,error:m})};const recordPreset=p=>{report.versions[p.version]=(report.versions[p.version]||0)+1;merge([p])};const E=window.SourceEngine,allTracks=Array.from({length:16},(_,i)=>i);
const defaults=window.Initializer.create();
let initSet=defaults.get(),sourcePending=false;
const pendingRows=new Set();
const controls=window.SourceControls.mount({
 changed(i,prepare){
  if(Number.isInteger(i))pendingRows.add(i);else sourcePending=true;
  buttonsNative();sourceFeedback('Settings pending. Apply a row, apply sounds or generate a song.');
  if(prepare)void prepareScratch(Number.isInteger(i)?[i]:allTracks);
 },
 apply(what,tracks){
  if(what==='Sound'&&tracks.length===16&&!selective())return applySelectedSource({reload:false});
  return applyParts(what,tracks,{discover:true});
 }
});
const custom=()=>controls.custom();
const selective=()=>custom()||controls.keeps().length>0;
const compatibleKits=v=>Object.fromEntries(Object.values(captured)
 .filter(k=>k?.sourceSlot&&k.version===v).map(k=>[k.sourceSlot,captured['slot|'+v+'|'+k.sourceSlot]??k]));
const isComplete=()=>{const v=version();return song.tracks.every(t=>t.presetBytes?.length===359&&t.presetVersion===v);};
const nextSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
function localVersion(){
 const mode=$('soundSource').value;
 const config=controls.config(),mixed=controls.custom(config);
 if(initSet&&mixed&&allTracks.some(i=>E.request(config,i).kind==='scratch'))return initSet.version;
 if(mode==='captured'||mixed){
  const slot=sourceLabel(),k=Object.values(captured).find(k=>k?.sourceSlot===slot);
  if(k)return k.version;
 }
 if(song?.sourceConfig&&mixed)return song.tracks.find(t=>t.presetVersion)?.presetVersion;
}
function alternativeSummary(){
 const adapted=allTracks.filter(i=>song?.tracks[i].recipe?.preferredMachine);
 return adapted.length?'FM Tone alternatives on '+adapted.map(trackLabel).join(', ')+'. ':'';
}
function canInitialize(set,required){
 return !!set?.records['FM Tone']||!window.Initializer.missing(set,required).length;
}
function draftMachines(){
 return [...new Set((song?.tracks||[]).filter(t=>!t.unused&&!t.presetBytes&&t.recipe).map(t=>t.machine))];
}
function showDefaults(){
 const s=defaults.get(version()),required=draftMachines();
 const ready=s&&canInitialize(s,required);
 $('initState').textContent=alternativeSummary()+(s?
  'Checked layout v'+s.version+' · '+Object.entries(s.records).map(([m,r])=>m+' ('+(r.sourceSlot??s.sourceSlot)+')').join(', ')+'. ':
  'From Scratch checks for compatible sounds automatically on a supported connection. ')+defaults.warning;
 $('forgetInit').disabled=!initSet||busy;
 $('bindDraft').disabled=busy||!ready||!required.length;
}
function refreshSources(connected){
 const {scratch}=controls.refresh();
 $('sourceTools').disabled=busy||sourceAction;
 $('readInit').disabled=$('readKit').disabled=!connected||busy||sourceAction;
 $('openKit').disabled=busy||sourceAction;
 $('soundAmount').disabled||=busy||sourceAction;
 $('useKitMix').disabled||=busy||sourceAction;
 $('hybridBase').disabled=busy||sourceAction;
 if(custom()||song?.sourceConfig){
  if(custom()){
   $('applySource').textContent='Apply unlocked sounds';
   $('applySource').disabled=busy||sourceAction;
   $('nativeAuto').disabled=busy||!eligible()||!assigned();
  }
  $('kitState').textContent='Captured slots for layout v'+version()+' · '+(Object.keys(compatibleKits(version())).join(', ')||'none');
  $('sourceState').textContent=sourcePending||pendingRows.size?'Source changes pending. Apply or generate before uploading.':
   song?.sourceConfig&&isComplete()?(verified===fingerprint()?'Current song verified on the Digitone II.':
    'Local sounds ready. Upload the current song to hear changes on the Digitone II.'):
   scratch&&draftMachines().length?'Scratch draft. Waiting for compatible native sounds.':'Apply settings to resolve your sounds.';
  $('sourceState').classList.toggle('warn',!assigned());
 }
 showDefaults();
}
function setDefaults(payload,slot){
 const v=new DataView(payload.buffer,payload.byteOffset,payload.byteLength).getUint32(0)-1;
 initSet=defaults.remember(B.captureInitializers(payload,v,slot,[]));
 $('initSlot').value=N.bank(slot);
 const persisted=defaults.persisted;
 showDefaults();
 sourceFeedback('Checked initialized records in '+initSet.sourceSlot+'. '+(persisted?'Cached in this browser. ':'Session only. ')+'Bind the current draft or generate a new song.');
}
function cacheKit(kit,key){
 captured[key]=kit;
 captured['slot|'+kit.version+'|'+kit.sourceSlot]=kit;
 try{localStorage.setItem('forge-captured-kits-v1',JSON.stringify(captured));return true}catch(e){return false}
}
function errorSource(e){
 sourcePending=true;
 const info='Source not applied. '+e.message+' Previous song retained.';
 msg(info,true);sourceFeedback(info,true);status(info,true);buttonsNative();
}
async function ensureMachines(required,v,discover){
 let set=defaults.get(v),reason='';
 if(!canInitialize(set,required)&&discover&&connectedNow()&&N.knownFirmware(identity)){
  const device=dev;
  stop();lock(true);
  try{
   const found=await defaults.discover({identity,version:v,required,allowTone:true,exclude:slots,
    read:slot=>device.read(slot),onProgress:slot=>{
     if(dev!==device||!connectedNow())return false;
     const label='Checking '+N.bank(slot)+' for compatible sounds · read only';
     $('initState').textContent=label;msg(label);
    }});
   reason=found.reason;
  }catch(e){reason='Automatic discovery stopped. '+e.message}
  finally{lock(false)}
  if(dev!==device||!connectedNow()||version()!==v)throw Error('Device connection changed during initialization.');
  set=defaults.get(v);
 }
 if(set)initSet=set;
 if(canInitialize(set,required))return {set,reason:''};
 return {reason:reason||'Connect a supported Digitone II for automatic read-only discovery.'};
}
// Hybrid rows stay pending until applied. A pending genre change also keeps
// the current song intact while we check the cache and connected device.
async function prepareScratch(tracks){
 if(busy||sourceAction)return;
 try{
  const config=controls.config(),fresh=tracks.filter(i=>!keepSounds.has(i)&&E.request(config,i).kind==='scratch');
  if(!fresh.length)return;
  const required=window.Scratch.machinesFor($('genre').value,fresh);
  const {reason}=await ensureMachines(required,version(),true);
  buttonsNative();
  const summary=(reason||'Native sounds available.')+' '+(song.genre!==$('genre').value?
   'Generate to apply the new genre.':'Apply sounds or generate when ready.');
  sourceFeedback(summary,!!reason);msg(summary,!!reason);
 }catch(e){errorSource(e)}
}
async function applyParts(what,tracks=allTracks,{generate=false,discover=generate}={}){
 if(busy||sourceAction)return false;
 try{
  if(!generate&&song.genre!==$('genre').value){
   if(discover&&what!=='Sequence'&&controls.refresh().scratch){
    await prepareScratch(tracks);
    return false;
   }
   throw Error('Generate first or return to '+song.genre+'.');
  }
  const config=controls.config(),seed=nextSeed(),versionNow=version();
  const newSong=generate?{root:$('rootNote').value,scale:$('musicalScale').value,genre:$('genre').value,bpm:+$('bpm').value,bars:+$('bars').value,
   complexity:+$('complexity').value,swing:+$('swing').value,seed,sidechain:window.forgeReadSidechain?.()}:null;
  const sounds=what==='Sequence'?[]:tracks,sequences=what==='Sound'?[]:tracks;
  const {held,preserved,eligible}=soundSelection(config,sounds);
  if(!generate&&tracks.every(i=>(!sounds.includes(i)||keepSounds.has(i))&&
     (!sequences.includes(i)||controls.keeps().includes(i)))){
   sourceFeedback(what==='Sound'?'Sound kept. Uncheck Keep Sound to change it.':
    what==='Sequence'?'Sequence kept. Uncheck Keep sequence to change it.':
    'Both requested changes are locked. Release a lock to regenerate.');return false;
  }
  const previous=song;
  const options={config,library,kits:compatibleKits(versionNow),
   version:versionNow,overrides:overrides(),keep:[...keepSounds],keepSequences:controls.keeps(),
   soundTracks:sounds,sequenceTracks:sequences,newSong,soundSeed:seed,sequenceSeed:generate?seed:sequences.length?nextSeed():song.seed};
  // Resolve sources, locks and exact machine choices before reading anything.
  // Reuse both seeds when binding. Explicitly retained voices never enter the request.
  let next=E.resolve(previous,options),reason='';
  const fresh=eligible.filter(i=>E.request(config,i).kind==='scratch');
  const required=[...new Set(fresh.map(i=>next.tracks[i].machine))];
  if(required.length){
   const found=await ensureMachines(required,versionNow,discover);
   reason=found.reason;
   if(found.set)next=E.resolve(previous,{...options,initializers:found.set,allowTone:true});
   else if(eligible.length<allTracks.length&&fresh.some(i=>previous.tracks[i].presetBytes)){
    // Apply and Generate pass all 16 rows even with just one sound unlocked.
    // Never replace a ready selection with unbound drafts.
    throw Error(reason);
   }
  }
  const changed=window.ForgeSourceSwitch.differences(previous,next);
  const details=changed.map(i=>[i,scratchChange(previous.tracks[i],next.tracks[i])]);
  stop();song=next;lastPaletteChange={song,tracks:changed,details:new Map(details)};verified=null;lastGuideContext=null;
  for(const i of sounds)pendingRows.delete(i);
  if(sounds.length===16||sounds.length&&song.sourceConfig?.mode===previous.sourceConfig?.mode)sourcePending=false;
  if(generate){muted.clear();selectedSection=1;}
  render(generate);buttonsNative();
  const draft=song.tracks.filter(t=>!t.presetBytes);
  const summary=changed.length+(draft.length?' sound assignment':' patch record')+(changed.length===1?'':'s')+' changed'+
   (changed.length?' ('+changed.map(trackLabel).join(', ')+')':'')+'. '+
   (held.length?held.length+' kept. ':'')+
   (preserved.length?'Preserve current on '+preserved.map(trackLabel).join(', ')+'. ':'')+(sequences.length?
   sequences.filter(i=>!controls.keeps().includes(i)&&!song.tracks[i].unused).length+' sequences generated. ':'Sequence retained except for unused tracks. ')+
   (draft.length?'Draft only. Missing native sounds on '+allTracks.filter(i=>!song.tracks[i].presetBytes).map(trackLabel).join(', ')+'. '+reason+' Upload disabled. ':'')+
   alternativeSummary()+song.sourceBalance.notes.join(' ');
  sourceFeedback(summary,!!draft.length);status(summary,!!draft.length);msg(summary,!!draft.length);
  return true;
 }catch(e){errorSource(e);return false;}
}
function soundSelection(config,tracks){
 const held=[],preserved=[],eligible=[];
 for(const i of tracks){
  if(keepSounds.has(i))held.push(i);
  else if(config.mode&&E.request(config,i).kind==='current')preserved.push(i);
  else eligible.push(i);
 }
 return {held,preserved,eligible};
}
// Show a real control from the most recent sound operation. Compare decoded
// native values only on the same machine, without presenting raw words.
function scratchChange(before,after){
 if(after.soundOrigin?.kind!=='scratch'||!after.presetBytes||!before.presetBytes)return '';
 if(before.machine!==after.machine)return before.machine+' → '+after.machine;
 const old=S.describePreset(before),next=S.describePreset(after);
 let largest=0,detail='';
 for(const {id,name} of S.describe(after)){
  if(id<33||id>91||!old[id].known||old[id].value>0x7fff)continue;
  const delta=Math.abs(next[id].value-old[id].value);
  if(delta<=largest)continue;
  largest=delta;
  detail=name+' '+Number((old[id].value/256).toFixed(2))+' → '+next[id].value/256;
 }
 return detail;
}
function bindDraft(set){
 const bound=E.bindDraft(song,set,version(),true);
 const changed=window.ForgeSourceSwitch.differences(song,bound);
 stop();song=bound;lastPaletteChange={song,tracks:changed};verified=null;lastGuideContext=null;
 render();buttonsNative();
 const summary='Prepared '+changed.length+' native sounds. '+alternativeSummary()+'Notes and mixer retained. No hardware writes.';
 sourceFeedback(summary);msg(summary);
}
async function finishScratchDraft(){
 if(!song?.sourceConfig||sourcePending||pendingRows.size||!N.knownFirmware(identity))return;
 const required=draftMachines();
 if(!required.length||!controls.refresh().scratch)return;
 const draft=song;
 try{
  const {set,reason}=await ensureMachines(required,version(),true);
  if(song!==draft)return;
  if(set)bindDraft(set);
  else{sourceFeedback(reason,true);msg(reason,true)}
 }catch(e){sourceFeedback(e.message,true);msg(e.message,true)}
}
function wireInputs(){
 window.forgeLoadSources=loaded=>{sourcePending=false;pendingRows.clear();controls.restore(loaded);};
 $('bindDraft').onclick=()=>{
  if(busy||!initSet)return;
  try{bindDraft(defaults.get(version()))}
  catch(e){sourceFeedback(e.message,true);msg(e.message,true)}
 };
 $('forgetInit').onclick=()=>{
  defaults.forget();initSet=null;
  buttonsNative();
 };
 const confirmInit=()=>confirm('Use only an empty saved pattern with untouched initialized machines. Did you initialize these machines and leave their sound settings unchanged?');
 $('readInit').onclick=async()=>{
  if(busy||!connectedNow())return;
  const label=$('initSlot').value.trim().toUpperCase();
  if(!/^[A-H](0[1-9]|1[0-6])$/.test(label)){sourceFeedback('Enter an init slot such as H14.',true);return;}
  if(!confirmInit())return;
  stop();lock(true);
  try{
   const slot=('ABCDEFGH'.indexOf(label[0])*16)+Number(label.slice(1))-1;
   const {payload}=await dev.read(slot);N.firmwareLayout(payload,identity);setDefaults(payload,slot);
  }catch(e){errorSource(e)}finally{lock(false)}
 };
 $('readKit').onclick=async()=>{if(await captureSource())sourceFeedback('Saved '+sourceLabel()+' in the source list. Apply a track or generate a song.');};
 for(const prefix of ['init','kit']){
  const input=$(prefix+'File');
  $(prefix==='init'?'openInit':'openKit').onclick=()=>input.click();
  input.onchange=async()=>{
   const f=input.files[0];if(!f||busy)return;
   lock(true);
   try{
    if(f.size!==114118)throw Error('Choose a single native pattern .syx file.');
    const raw=new Uint8Array(await f.arrayBuffer()),slot=raw[9],payload=N.parse(raw,slot);
    if(connectedNow())N.firmwareLayout(payload,identity);
    if(prefix==='init'){
     if(confirmInit())setDefaults(payload,slot);
    }else{
     const v=new DataView(payload.buffer,payload.byteOffset,payload.byteLength).getUint32(0)-1;
     const kit=B.captureKit(payload,v,slot);
     kit.sourceSlot=N.bank(slot);kit.capturedAt=new Date().toISOString();
     $('kitSlot').value=kit.sourceSlot;
     const cached=cacheKit(kit,$('genre').value+'|'+v);
     sourcePending=true;
     sourceFeedback('Imported '+kit.sourceSlot+(cached?' in this browser. ':' for this session. ')+'Apply sounds to use this capture.');
    }
   }catch(e){errorSource(e)}finally{input.value='';lock(false);}
  };
 }
}

const version=()=>identity?.version==='1.12'?3:identity?.version==='1.10D'?2:localVersion()??(($('soundSource').value==='captured'&&captured[$('genre').value+'|3'])?3:($('soundSource').value==='captured'&&captured[$('genre').value+'|2'])?2:library.some(p=>p.version===3)?3:2);let dev,identity,folder,busy=false,verified=null,connectedOutput=null;let slots=[0,1,2,3,4,5];const resetControl=()=>$('resetBeforeUpload');const resetRequested=()=>!!resetControl()?.checked;const clearReset=()=>{if(resetControl())resetControl().checked=false};const sectionNames=["Intro","Groove","Breakdown","Build","Peak","Outro"];function destinationChanged(){clearReset();$('autoPalette').checked=false;lastGuideContext=null;const bank=Number($("destinationBank").value);slots=N.destinationSlots(bank);verified=null;expectedBank.clear();bankAudit=null;$("nativeAuto").checked=false;$("pcSlot").replaceChildren(...slots.map((slot,i)=>new Option(N.bank(slot)+" "+sectionNames[i],slot)));$("nativeSlots").textContent=slots.map((slot,i)=>N.bank(slot)+" "+sectionNames[i]).join(" · ");$("bankAudit").textContent="No inspection for selected bank yet.";$("pcStatus").textContent="No selection command sent for this bank.";if(song)render();msg("Destination changed; upload targets "+N.bank(slots[0])+"–"+N.bank(slots[5])+".");buttonsNative();}const msg=(s,w=false)=>{$('operationStatus').textContent=s;$('operationStatus').classList.toggle('warn',w)};const fingerprint=()=>JSON.stringify([song,[...muted].sort()]);const curated=()=>$('soundSource').value==='captured';const kitKey=()=> $('genre').value+'|'+version();const sourceLabel=()=> $('kitSlot').value.trim().toUpperCase();const sourceIndex=()=>/^[A-H](0[1-9]|1[0-6])$/.test(sourceLabel())?'ABCDEFGH'.indexOf(sourceLabel()[0])*16+Number(sourceLabel().slice(1))-1:null;const matchingKit=()=>{const k=captured[kitKey()];return k&&k.sourceSlot===sourceLabel()?k:null};const loadSourceSlot=()=>{const k=captured[kitKey()];if(k?.sourceSlot)$('kitSlot').value=k.sourceSlot;};const overrides=()=>roleOverrides[kitKey()]||{};const saveOverrides=()=>{try{localStorage.setItem('forge-role-overrides-v46',JSON.stringify(roleOverrides))}catch(e){console.warn(e)}};function releaseOverrides(indices){const o=roleOverrides[kitKey()];if(!o)return [];const released=indices.filter(i=>Object.hasOwn(o,i));for(const i of released)delete o[i];if(released.length)saveOverrides();return released;}const legacy=()=>true;const compatibility=()=>{const key=version()+'|'+libraryRevision;if(compatCache?.key!==key)compatCache={key,value:B.compatibility(library,version(),legacy())};return compatCache.value};const readySource=()=>procedural()||(curated()?!!matchingKit():(()=>{let c=compatibility();return B.coverage(c.pool,B.resolveOverrides(overrides(),c.aliases),$('genre').value,$('soundSource').value==='designed').every(x=>x.count)})());const procedural=()=>$('soundSource').value==='procedural';const actualSource=()=>song?.sourceConfig?({library:song.sourceConfig.amount==='preserve'?'library':'designed',pattern:'captured',scratch:'scratch',hybrid:'hybrid'})[song.sourceConfig.mode]:song?.soundSource==='procedural'?'procedural':song?.soundSource==='captured'?'captured':song?.soundSource==='library'?(song.designMethod==='native-seeded'?'designed':'library'):'unassigned';const assigned=()=>!!song&&!sourcePending&&!pendingRows.size&&(song.sourceConfig?isComplete()&&song.genre===$('genre').value:!custom()&&actualSource()===$('soundSource').value&&(!curated()||(song.genre===$('genre').value&&song.capturedSource?.slot===sourceLabel()))&&(song.soundSource==='procedural'?S.ready(song):['library','captured'].includes(song.soundSource)&&song.tracks.every(t=>t.presetBytes&&t.presetVersion===version())));const eligible=()=>!failed&&!!dev&&N.knownFirmware(identity)&&connectedNow();function uploadBlockers(){const reasons=[];if(failed)reasons.push('A previous write or diagnostic stopped uploads. '+(failureInfo?.message||'Review the last diagnostic.')+' Use Review / recover upload; no restart needed.');if(!connectedNow())reasons.push('Detect Digitone II + firmware.');else if(!N.knownFirmware(identity))reasons.push('Detected firmware is not authorized for native writes.');const protectedSlots=E.sourceSlots(song);
 if(song?.tracks?.some((t,i)=>i!==12&&t.presetBytes?.[331]&&!t.unused))
  reasons.push('A source has ARP enabled or unknown outside T13. Select an ARP-off sound for that track.');
 if((curated()&&slots.includes(sourceIndex()))||protectedSlots.some(s=>slots.map(N.bank).includes(s)))reasons.push('Choose a destination outside the source pattern.');if((curated()||protectedSlots.length)&&resetRequested())reasons.push('Full project initialization is disabled when using your own sounds.');if(!song||!assigned())reasons.push(curated()?'Choose a saved source pattern and reload sounds or Generate.':'Load the selected sound source, or Generate.');return reasons}function updateQuick(){const reasons=uploadBlockers(),dest=N.bank(slots[0])+'–'+N.bank(slots[5]);$('quickUpload').disabled=busy;$('recoverUpload').disabled=busy||!failed||!connectedNow();$('nativeRecover').disabled=$('recoverUpload').disabled;$('quickMismatch').disabled=busy||(!mismatch&&!failureInfo);$('quickUpload').textContent=failed?'Recover blocked upload (read only)':'Upload current song to '+dest;$('uploadReady').textContent=busy?'Native operation in progress; controls will unlock when it ends.':reasons.length?'Upload blocked: '+reasons.join(' '):verified===fingerprint()?'Current song verified in '+dest+'. Generate another song or select a different bank.':'Ready to upload current song to '+dest+'.'+(previousWrite?' Stop playback and select a non-destination pattern before replacing it.':'');$('uploadReady').classList.toggle('warn',!busy&&reasons.length>0);$('parkingNotice').textContent='Before uploading: stop the Digitone II, exit Song/Perform Kit mode and select '+(slots[0]>=112?'A15':'H15')+' or another pattern outside '+dest+'. Use a disposable scratch project. Upload starts immediately; '+(folder?'verified backups are enabled.':'backups are off, so overwritten patterns cannot be recovered through Techno Trainwreck.')}function sourceFeedback(text,warn=false){$('sourceFeedback').textContent=text;$('sourceFeedback').classList.toggle('warn',warn)}
function renderKeeps(){const grid=$('keepSoundGrid');if(!grid)return;const canKeep=i=>!!song?.tracks?.[i]?.presetBytes&&!song.tracks[i].unused;for(const i of keepSounds)if(!canKeep(i))keepSounds.delete(i);grid.replaceChildren();for(let i=0;i<16;i++){const t=song?.tracks?.[i],label=document.createElement('label'),input=document.createElement('input'),name=document.createElement('span');input.type='checkbox';input.id='keepSound'+i;input.checked=keepSounds.has(i);input.disabled=busy||sourceAction||procedural()||!canKeep(i);input.onchange=()=>{if(input.checked)keepSounds.add(i);else {keepSounds.delete(i);releaseOverrides([i]);if($('overridesDetails').open){const c=compatibility();renderOverrides(c.pool,c)}}buttonsNative()};name.textContent='T'+String(i+1).padStart(2,'0')+' '+(t?displayRole(i):window.Forge.layout[i][0]);label.style.cssText='display:flex;align-items:center;gap:7px;margin:0;min-width:0';label.title=t?.presetName||'No native sound assigned';label.append(input,name);grid.append(label)}
 const {preserved,eligible}=soundSelection(controls.config(),allTracks);
 $('keepSoundCount').textContent=keepSounds.size+' kept · '+
  (preserved.length?'Preserve current on '+preserved.map(trackLabel).join(', ')+' · ':'')+
  eligible.length+' eligible to change';
 $('keepAllSounds').disabled=busy||sourceAction||procedural()||!song?.tracks?.some(t=>t.presetBytes);$('changeAllSounds').disabled=busy||sourceAction||(!keepSounds.size&&!Object.keys(overrides()).length);$('resetRoleOverrides').disabled=busy||sourceAction||!Object.keys(overrides()).length;const n=Object.keys(overrides()).filter(i=>!keepSounds.has(+i)).length;$('overrideNotice').textContent=n?n+' saved preset override(s) on unchecked tracks will be released on the next sound change.':'Preserve current also protects an unchecked track. Choose Follow global to let the selected source change it.';}
$('keepAllSounds').onclick=()=>{if(!busy&&!sourceAction){song?.tracks.forEach((t,i)=>{if(t.presetBytes&&!t.unused)keepSounds.add(i)});buttonsNative()}};
$('changeAllSounds').onclick=()=>{if(!busy&&!sourceAction){keepSounds.clear();releaseOverrides(Array.from({length:16},(_,i)=>i));libraryStatus()}};
$('resetRoleOverrides').onclick=()=>{if(busy||sourceAction)return;releaseOverrides(Array.from({length:16},(_,i)=>i));libraryStatus();sourceFeedback('Preset overrides cleared for this genre and firmware. Keep Sound checkboxes are unchanged.');};
function renderPalette(){const box=$('paletteDetails');if(!box)return;const last=lastPaletteChange?.song===song?lastPaletteChange:null;box.replaceChildren();if(!song)return;for(let i=0;i<song.tracks.length;i++){const t=song.tracks[i],line=document.createElement('div');if(t.unused){line.textContent=trackLabel(i)+' '+displayRole(i)+' · Unused · no trigs';box.append(line);continue;}line.textContent='T'+String(i+1).padStart(2,'0')+' '+displayRole(i)+' · '+(t.presetName||'Unassigned')+' · '+t.machine+' · patch '+(t.presetBytes||t.recipe?window.ForgeSourceSwitch.patchId(t):'—')+(t.soundVariant?' · '+t.soundVariant:'')+(t.nativeArp?' · ARP '+t.nativeArp.mode+' '+t.nativeArp.speed:'')+(t.voiceUnison?.enabled?' · UNISON '+t.voiceUnison.amount+'v':'')+(t.soundOrigin?' · '+t.soundOrigin.kind:'')+(keepSounds.has(i)?' · KEEP':'')+
  (last?.tracks.includes(i)?' · CHANGED last time'+(last.details?.get(i)?' · '+last.details.get(i):''):'');
  box.append(line);
 }
}
function buttonsNative(){let connected=connectedNow();$('diagnoseH01').disabled=busy||!connected;$('inspectBank').disabled=busy||!connected;$('soundAudit').disabled=busy||!connected;$('saveBankAudit').disabled=busy||!bankAudit;$('auditCompare').disabled=busy;$('selectHardware').disabled=busy||!connected;$('saveMismatch').disabled=busy||!mismatch;$('scanLibrary').disabled=busy||!connected;$('applySource').textContent=curated()?(connected?'Reload sounds from saved pattern':'Use captured sounds'):procedural()?'Generate different patches (legacy)':'designed'===$('soundSource').value?'Generate different patches':'Load different existing presets';$('applySource').disabled=busy||sourceAction||(curated()&&!connected&&!matchingKit());$('soundSource').disabled=busy||sourceAction;$('roleOverrides').querySelectorAll('select').forEach(el=>el.disabled=busy||sourceAction||curated()||procedural());$('genre').disabled=busy||sourceAction;$('kitSlot').disabled=busy||sourceAction;$('uploadPalette').disabled=busy||sourceAction||uploadBlockers().length>0||resetRequested();$('autoPalette').disabled=busy||sourceAction||!eligible();renderKeeps();renderPalette();const currentMode=actualSource();$('sourceState').textContent=(assigned()?'Current song uses: ':'Selected source not applied. Current song uses: ')+({designed:'generated native-seeded patches',library:'existing presets',captured:'your saved pattern sounds',procedural:'legacy generated patches',unassigned:'no complete sound assignment'}[currentMode])+'.'+(song?.keptSoundTracks?.length?' '+song.keptSoundTracks.length+' tracks retained from the previous palette.':'')+(assigned()?(verified===fingerprint()?' Current song verified on the DN2.':' Local changes only — upload to hear them on the DN2.'):' Choose a sound source or Generate before uploading.');$('sourceState').classList.toggle('warn',!assigned());$('ownSounds').hidden=!curated();const kit=matchingKit();$('kitState').textContent=kit?'Saved '+(kit.sourceSlot||'legacy')+' kit · '+$('genre').value+' · sound v'+kit.version+' · 16 ordered tracks'+((kit.fx?.reverbHP===undefined||kit.fx?.chorusVolume===undefined)?' · recapture for complete mapped FX':''):'Source will be read on Reload sounds or Generate.';$('importLibrary').disabled=busy;$('scanProject').disabled=busy||!connected;$('scanReport').disabled=busy;$('probeLibrary').disabled=busy||!connected;$('saveLibrary').disabled=busy||!library.length;if(resetControl())resetControl().disabled=busy;$('backupFolder').disabled=busy;$('nativeExport').disabled=busy||!connected||!assigned();$('nativeAuto').disabled=busy||!eligible()||(curated()?(sourceIndex()===null||slots.includes(sourceIndex())):!readySource());$('generate').textContent=$('nativeAuto').checked?'⟳ Generate & upload song':'⟳ Generate new song';refreshSources(connected);updateQuick()}function dirty(){buttonsNative()}window.forgeNativeDirty=dirty;
function lock(v){busy=v;for(const el of document.querySelectorAll('main input,main button,main select')){if(v){el.dataset.beforeNative=el.disabled?'1':'0';el.disabled=true}else if('beforeNative'in el.dataset){el.disabled=el.dataset.beforeNative==='1';delete el.dataset.beforeNative}}if(!v){if(portChangePending&&!detectionJob&&!scanJob){portChangePending=false;queueMicrotask(onPortsChanged)}try{buttons();buttonsNative()}catch(e){console.error(e);msg('Controls unlocked; status refresh failed: '+e.message,true)}}else{$('uploadReady').textContent='Native operation in progress; controls will unlock when it ends.'}}
let detectTimer=null, autoScanAttempted=false, scanJob=null, detectionJob=null, portChangePending=false;
function setScanState(text){$('autoScanState').textContent=text;$('startupScanStatus').textContent=text}
function connectedNow(){return !!dev&&!!output&&!!connectedOutput&&dev.input.state==='connected'&&dev.output.state==='connected'&&output.id===connectedOutput.id}
async function ensureLibrary({startup=false,force=false}={}){
 if(scanJob)return scanJob;
 if(custom()&&!force){setScanState('Choose source records per track. No automatic library scan.');return;}
 if(curated()){setScanState(readySource()?'Captured kit ready · no library scan needed.':'Captured kit mode · capture a source pattern for this genre; no library scan needed.');return;}
 if(busy||!connectedNow()||!['library','designed'].includes($('soundSource').value))return;
 if(!force&&readySource()){setScanState('Compatible library ready · '+compatibility().pool.length+' sounds (cached; no scan).');if(startup&&song&&!assigned())applyCurrentSource();return;}
 if(autoScanAttempted&&!startup&&!force)return;
 autoScanAttempted=true;
 scanJob=(async()=>{try{
  setScanState('Automatic project-kit scan started (read only). Cached sounds retained.');
  const result=await scanProject(true);
  if(!result){setScanState('Project scan interrupted. Use Scan again / reconnect; cached sounds are retained.');autoScanAttempted=false;return;}
  if(connectedNow()&&!readySource()){setScanState('Checking +Drive banks for missing roles (read only).');await scanDrive(false,true);}
  setScanState(readySource()?'Automatic scan complete — '+compatibility().pool.length+' usable sounds; all 16 roles covered.':'Automatic scan finished with missing roles. Import your saved library or load a factory/demo project and Scan again.');
  if(song&&!assigned()&&readySource())applyCurrentSource();
 }catch(e){autoScanAttempted=false;setScanState('Automatic scan interrupted: '+e.message);console.error(e)}finally{scanJob=null;if(portChangePending&&!detectionJob){portChangePending=false;queueMicrotask(onPortsChanged)}try{libraryStatus()}catch(e){console.error(e)}}})();
 return scanJob;
}
function onPortsChanged(){if(busy||detectionJob||scanJob){portChangePending=true;return;}if(!access)return;refreshPorts();if(connectedNow()){buttonsNative();return;}dev=null;identity=null;connectedOutput=null;verified=null;$('nativeAuto').checked=false;$('autoPalette').checked=false;$('nativeIdentity').textContent='Waiting for Digitone II';setScanState('Waiting for USB MIDI connection. Connect / allow MIDI access.');libraryStatus();clearTimeout(detectTimer);detectTimer=setTimeout(()=>{if(!busy&&[...access.outputs.values()].filter(p=>p.state==='connected'&&/digitone/i.test(p.name)).length===1)detect()},500)}
async function detect(){if(detectionJob)return detectionJob;if(busy||scanJob)return;clearTimeout(detectTimer);detectionJob=(async()=>{
 const previous=connectedNow()?{input:dev.input.id,output:dev.output.id,identity:{...identity}}:null;
 autoScanAttempted=false;stop();lock(true);setScanState('Connecting to Digitone II — allow USB MIDI / SysEx if prompted.');
 try{if(!navigator.requestMIDIAccess)throw Error("Web MIDI unavailable. Open in desktop Chrome or Edge using a trusted HTTPS site or the optional localhost launcher.");access=await navigator.requestMIDIAccess({sysex:true});access.onstatechange=onPortsChanged;refreshPorts();let ports=[...access.outputs.values()].filter(p=>p.state==='connected'&&/digitone/i.test(p.name));if(ports.length!==1)throw Error('Connect exactly one Digitone II over USB (found '+ports.length+').');output=ports[0];$('port').value=output.id;let ins=[...access.inputs.values()].filter(p=>p.state==='connected'&&/digitone/i.test(p.name));if(ins.length!==1)throw Error('Exactly one matching MIDI input is required.');let candidate=new N.Device(ins[0],output);await ins[0].open();await output.open();const fresh=await candidate.identity();const same=previous&&previous.input===ins[0].id&&previous.output===output.id&&previous.identity.version===fresh.version&&previous.identity.build===fresh.build;if(!same){verified=null;expectedBank.clear();bankAudit=null;$('nativeAuto').checked=false;$('autoPalette').checked=false;clearReset();}identity=fresh;dev=candidate;defaults.reconnect();connectedOutput=output;$('nativeIdentity').textContent='DNII '+identity.version+' / build '+identity.build;msg(N.knownFirmware(identity)?'Firmware recognized. Uploads available without a backup folder.':'Firmware detected; read-only scans available. Native writes blocked for this build.',!N.knownFirmware(identity));}
 catch(e){dev=null;identity=null;connectedOutput=null;verified=null;$('nativeAuto').checked=false;$('autoPalette').checked=false;msg(e.message,true);$('nativeIdentity').textContent='Not verified · retry detection';setScanState('Automatic scan cannot start: '+e.message+' Click Connect / Scan again after granting MIDI access. If local-file permissions are blocked, try Launch.command.');}
 finally{lock(false);try{libraryStatus()}catch(e){console.error(e)}}
 if(connectedNow()){await finishScratchDraft();if(curated()){loadSourceSlot();if(!custom()&&readySource()&&!assigned())applyCurrentSource();await ensureLibrary({startup:true});}else if(readySource())await ensureLibrary({startup:true});else setScanState('Connected. Choose a sound source; library scan starts on Generate only if needed.');}
 })();try{await detectionJob}finally{detectionJob=null;if(portChangePending){portChangePending=false;if(!connectedNow()&&access)onPortsChanged();else buttonsNative();}}
}
$('connect').onclick=detect;$('scanAgain').onclick=()=>connectedNow()?ensureLibrary({startup:true,force:true}):detect();$('backupFolder').onclick=async()=>{if(busy)return;if(folder){folder=null;$('backupFolder').textContent='Backups off — choose folder (optional)';msg('Backups disabled. Replaced data cannot be recovered through Techno Trainwreck.');buttonsNative();return}try{if(!window.showDirectoryPicker)throw Error('Use desktop Chrome or Edge with local file permissions.');folder=await window.showDirectoryPicker({mode:'readwrite'});$('backupFolder').textContent='Backups on: '+folder.name+' (click to disable)';buttonsNative()}catch(e){msg('Backup folder not selected: '+e.message,true)}};$('nativeAuto').onchange=buttonsNative;$('port').addEventListener('change',()=>{verified=null;dirty()});
async function saveBackup(name,bytes){if(!folder)return;let f=await folder.getFileHandle(name,{create:true}),w=await f.createWritable();await w.write(bytes);await w.close();let back=new Uint8Array(await (await f.getFile()).arrayBuffer());if(!N.verify(bytes,back))throw Error('Backup verification failed: '+name)}
async function sync(write){
 if(busy)return;stop();if(write)lastGuideContext=null;
 const reset=write&&resetRequested();
 if(write){const reasons=uploadBlockers();if(reasons.length){msg('Upload blocked: '+reasons.join(' '),true);updateQuick();return}}
 if(!assigned()){msg('No complete sound assignment. Generate original sounds or select a compatible library.',true);return}
 if(!dev||output!==connectedOutput){msg('Detect the device first.',true);return}
 if(reset&&!confirm('Prepare pattern/kit initialization for the CURRENTLY LOADED scratch project? This reads all 128 patterns before any write. '+(folder?'Backups will be saved.':'NO BACKUP will be saved; overwritten data cannot be recovered through Techno Trainwreck.')+' Stop hardware playback, exit Song/Perform Kit mode, select untouched H16, and do not switch projects or edit the hardware until completion. The final typed confirmation is required before writes.')){msg('Initialization canceled; no hardware writes.');return}
 const snapshot=structuredClone(song),m=[...muted];let written=0,attempt=null,stamp=null,guideError=null,guideVerified=[],resetWritten=0,resetPlanned=0,resetSkipped=0,started=false;lock(true);
 if(write){mismatch=null;expectedBank.clear();bankAudit=null;$('bankAudit').textContent='Inspect after upload to confirm stored patterns.';}
 $('nativeProgress').max=reset?128:6;$('nativeProgress').value=0;
 try{
  let plan=[],dest=[],all=[],reference=null;
  const keyboards=new Set();
  if(reset){
   msg('Checking untouched H16 initialization source (read only)…');let ref=await dev.read(127);reference=R.validateBlank(ref.payload,identity);
   for(let slot=0;slot<128;slot++){if(!eligible())throw Error('Connection or supported firmware verification lost');msg('Reading project pattern '+N.bank(slot)+' · '+(slot+1)+'/128 · no writes');let original=slot===127?ref:await dev.read(slot);R.checkSlot(original.payload,slot,identity);all.push({slot,original});}
   dest=slots.map(slot=>all[slot]);
  }else for(let j=0;j<6;j++){msg('Reading destination '+N.bank(slots[j])+'…');let original=await dev.read(slots[j]);if(write)N.firmwareLayout(original.payload,identity);if(write&&N.hasNotes(original.payload)&&!N.appGeneratedName(N.nameOf(original.payload)))throw Error(N.bank(slots[j])+' contains non-app-generated material; no patterns written.');dest.push({slot:slots[j],original})}
  if(snapshot.soundSource==='procedural'){let init=null;if(reference)init=S.findBase(reference,version());else{msg('Reading untouched H16 initialization record (read only)…');try{const r=await dev.read(127);N.firmwareLayout(r.payload,identity);init=S.findBase(r.payload,version())}catch(e){console.warn(e)}}if(!init)for(const d of dest){init=S.findBase(d.original.payload,version());if(init)break}if(!init)throw Error('No current-format initialized sound found. Use a fresh empty scratch project; do not configure its machines. No patterns written.');S.materialize(snapshot,init,version());}
  for(let j=0;j<6;j++){let {slot,original}=dest[j],target=reference?R.blankFor(reference,slot):original.payload;plan.push({slot,original,encoded:N.build(target,B.makeKit(target,snapshot),snapshot,j,slot,m)})}
  if(!write){let combined=new Uint8Array(114118*6);plan.forEach((p,j)=>combined.set(N.frame(80,p.slot,p.encoded),j*114118));dl(base()+'-native-'+N.bank(slots[0])+'-'+N.bank(slots[5])+'.syx',combined,'application/octet-stream');msg('Native export created; not sent or hardware-verified.');return}
  stamp=new Date().toISOString().replace(/[:.]/g,'-')+'-'+snapshot.seed;
  let resetPlan=null;
  if(reset){resetPlan=R.plan(all,identity,plan);resetPlanned=resetPlan.resets.length;resetSkipped=resetPlan.unchanged;if(folder){msg('Saving and verifying all 128 original pattern/kit dumps…');await saveBackup(stamp+'-ALL-128-PATTERNS-BEFORE-RESET.syx',R.backup(all));await saveBackup(stamp+'-reset-plan.json',new TextEncoder().encode(JSON.stringify({scope:'pattern/kit slots only; not a complete project backup',firmware:identity,source:'H16',reset:resetPlan.resets.map(p=>N.bank(p.slot)),unchanged:resetSkipped,destinations:slots.map(N.bank)},null,2)));}}
  for(let p of plan)await saveBackup(stamp+'-'+N.bank(p.slot)+'.syx',p.original.raw);
  await saveBackup(stamp+'-song.json',new TextEncoder().encode(JSON.stringify(snapshot,null,2)));await saveBackup(stamp+'-muted.json',new TextEncoder().encode(JSON.stringify(m)));
  if(reset){
   const typed=prompt('FINAL CONFIRMATION — CURRENT PROJECT PATTERNS\n'+(folder?'All 128 pattern/kit backups verified on disk.':'NO BACKUP saved. Overwritten patterns and kits cannot be recovered through Techno Trainwreck.')+'\n'+resetPlanned+' other slots will be replaced by the H16 blank pattern; '+resetSkipped+' already-blank/reference slots stay untouched; 6 slots ('+N.bank(slots[0])+'–'+N.bank(slots[5])+') will receive the new song. This can erase non-app-generated patterns and custom kits. Song Mode, project preset pool and saved project settings are not initialized. Keep H16 selected and do not switch projects.\nType '+R.token+' to proceed, or Cancel.','');
   if(!R.authorized(typed)){guideError='Pattern initialization canceled before writes';msg('Initialization canceled. No hardware writes.');return}
   if(!eligible())throw Error('Connection or supported firmware verification lost');
   let current=await dev.read(127);if(!N.verify(reference,current.payload))throw Error('H16 changed after initial read; no patterns written.');
   $('nativeProgress').max=resetPlanned+6;
   for(let p of resetPlan.resets){if(!eligible())throw Error('Connection or supported firmware verification lost');msg('Resetting '+N.bank(p.slot)+' · '+(resetWritten+1)+'/'+resetPlanned+' · checking original and verifying read-back…');let current=await dev.read(p.slot);if(!N.verify(current.payload,p.original.payload))throw Error(N.bank(p.slot)+' changed since initial read; stopped.');attempt=p;started=true;await dev.write(p.slot,p.encoded);attempt=null;resetWritten++;$('nativeProgress').value=resetWritten;}
  }
  for(let p of plan){if(!eligible())throw Error('Connection or supported firmware verification lost');msg('Writing '+N.bank(p.slot)+' · verifying read-back…');if(reset){let current=await dev.read(p.slot);if(!N.verify(current.payload,p.original.payload))throw Error(N.bank(p.slot)+' changed since initial read; stopped.');}await saveBackup(stamp+'-'+N.bank(p.slot)+'-intended.syx',N.frame(80,p.slot,p.encoded));attempt=p;started=true;const readback=await dev.write(p.slot,p.encoded,{fast:$('fastVerify').checked&&!reset});keyboards.add(D.keyboardSummary(readback.payload));expectedBank.set(p.slot,p.encoded.slice());guideVerified.push(N.bank(p.slot));attempt=null;written++;$('nativeProgress').value=resetWritten+written}
  if(snapshot.soundSource==='procedural'){song.tracks.forEach((t,i)=>{t.presetBytes=snapshot.tracks[i].presetBytes;t.presetVersion=snapshot.tracks[i].presetVersion});}verified=fingerprint();previousWrite=true;render();msg((reset?'Pattern reset: '+resetWritten+' cleared, '+resetSkipped+' already blank/reference. ':'')+'Verified '+written+'/6 native patterns and kit bytes (including sidechain). '+N.bank(slots[0])+'–'+N.bank(slots[5])+' match the uploaded data. '+(keyboards.size===1?'Keyboard read-back · '+[...keyboards][0]+'. ':'Keyboard settings vary by slot. Inspect the bank for details. ')+'Save the scratch project on the Digitone II. Song Mode rows still manual.');if($('autoSelectPattern').checked){try{selectHardware()}catch(e){$('pcStatus').textContent='Patterns verified, but selection command failed: '+e.message;}}
 }catch(e){guideError=e.message;verified=null;if(write&&(attempt||started)&&written<6){failed=true;failureInfo={slot:attempt?.slot??null,bank:+$('destinationBank').value,stamp,reset,firmware:identity?{...identity}:null,message:e.message,written,resetWritten};rememberFailure();$('nativeAuto').checked=false;$('autoPalette').checked=false;if(attempt&&e.readback){try{mismatch=D.report(attempt.slot,attempt.original.payload,e.readback.payload,attempt.encoded,{firmware:identity,source:'exact intended and first read-back'});await saveBackup(stamp+'-'+N.bank(attempt.slot)+'-readback.syx',e.readback.raw);await saveBackup(stamp+'-mismatch.json',new TextEncoder().encode(JSON.stringify(mismatch,null,2)));}catch(err){console.error(err)}}}msg('Stopped after '+(reset?resetWritten+'/'+resetPlanned+' reset writes and ':'')+written+'/6 verified song writes: '+e.message+(failed?' The failed slot may have changed. Review any available backups and use Review / recover upload; no automatic rollback.':started?' Native writes were attempted; inspect the bank and any available backups.':' No pattern writes were sent.'),true)}finally{if(write)lastGuideContext={fingerprint:fingerprint(),bank:+$('destinationBank').value,attempted:true,verifiedSlots:guideVerified,failedSlot:attempt?N.bank(attempt.slot):null,firmware:identity?{...identity}:null,status:guideError?'Upload stopped: '+guideError+(attempt?' The failed slot may have changed.':''):(reset?'Pattern/kit reset: '+resetWritten+' cleared, '+resetSkipped+' unchanged; ':'')+'All six intended native patterns matched read-back. Active pattern and audio not verified.'};lock(false)}
}
$('recoverUpload').onclick=async()=>{if(busy||!failed||!connectedNow())return;const full=!!failureInfo?.reset;if(failureInfo&&failureInfo.bank!==+$('destinationBank').value){msg('Select the bank of the interrupted upload before recovery.',true);return}if(!confirm('READ-ONLY RECOVERY: save any mismatch report, review any available original backups and restore if necessary. Stop hardware playback and select an outside pattern. Read '+(full?'all 128 project slots':'the six destination slots')+' twice to check stable data? No hardware writes.'))return;lock(true);try{let audit=[];for(let slot of (full?Array.from({length:128},(_,i)=>i):slots)){msg('Recovery: checking '+N.bank(slot)+' twice (read only)…');let a=await dev.read(slot),b=await dev.read(slot);N.firmwareLayout(a.payload,identity);if(!N.verify(a.payload,b.payload))throw Error(N.bank(slot)+' is not stable');if(a.payload[88816]!==slot)throw Error(N.bank(slot)+' has shared kit');if(full&&slot===127)R.validateBlank(a.payload,identity);if(!full&&N.hasNotes(a.payload)&&!N.appGeneratedName(N.nameOf(a.payload)))throw Error(N.bank(slot)+' contains non-app-generated material; restore or change destination');audit.push({pattern:N.bank(slot),name:N.nameOf(a.payload),matchesLastIntended:expectedBank.has(slot)?N.verify(expectedBank.get(slot),a.payload):null})}dl('trainwreck-recovery-report.json',JSON.stringify({failure:failureInfo,audit,firmware:identity},null,2),'application/json');if(!confirm(''+(full?'All 128 project slots':'Six destination slots')+' are stable; this does not prove the last upload succeeded. Confirm you reviewed any available backups, are using the scratch project and accept replacing these slots again. The next upload will require a new explicit upload action; backups are optional.'))return;failed=false;failureInfo=null;rememberFailure();previousWrite=true;verified=null;$('nativeAuto').checked=false;$('autoPalette').checked=false;clearReset();msg('Recovery checks passed. Upload the current song when ready. Automatic upload is off. No writes performed.');}catch(e){msg('Recovery blocked: '+e.message,true)}finally{lock(false)}};
$('nativeRecover').onclick=()=>$('recoverUpload').click();$('quickMismatch').onclick=()=>dl('trainwreck-upload-error.json',JSON.stringify(mismatch||{format:'ForgeUploadFailure1',failure:failureInfo,firmware:identity},null,2),'application/json');
function selectHardware(){if(!connectedNow())throw Error('Detect the Digitone II first.');const slot=+$('pcSlot').value,channel=+$('pcChannel').value;dev.output.send(N.programChange(channel,slot));$('pcStatus').textContent='Selection requested: '+N.bank(slot)+' on MIDI channel '+channel+'. Confirm active pattern on Digitone II screen; press PLAY on hardware to audition.';}
$('selectHardware').onclick=()=>{try{stop();selectHardware()}catch(e){$('pcStatus').textContent=e.message}};
$('auditCompare').onclick=()=>$('auditFiles').click();
$('auditFiles').onchange=async()=>{try{let loaded=new Map();for(let f of $('auditFiles').files){let raw=new Uint8Array(await f.arrayBuffer()),slot=raw[9];if(!/-[A-H]0[1-6]-intended\.syx$/i.test(f.name)||!slots.includes(slot))throw Error('Select the timestamped intended.syx files for the selected bank, not original backups.');if(loaded.has(slot))throw Error('Duplicate slot '+N.bank(slot));loaded.set(slot,N.parse(raw,slot));}if(loaded.size){expectedBank=loaded;$('bankAudit').textContent=loaded.size+' intended files loaded. Click Inspect selected bank to compare against hardware.';bankAudit=null;buttonsNative();}}catch(e){$('bankAudit').textContent='Compare setup: '+e.message}finally{$('auditFiles').value=''}};
$('inspectBank').onclick=async()=>{if(busy||!connectedNow())return;stop();lock(true);bankAudit={format:'ForgeBankAudit1',firmware:identity,created:new Date().toISOString(),slots:[]};try{for(let slot of slots){$('bankAudit').textContent='Reading '+N.bank(slot)+' (no writes)…';let r=await dev.read(slot),d=D.describe(r.payload),expected=expectedBank.get(slot);bankAudit.slots.push({slot:N.bank(slot),...d,totalTrigs:d.trigCounts.reduce((a,b)=>a+b,0),hasData:N.hasNotes(r.payload),comparison:expected?D.compare(expected,r.payload):null});}const lines=bankAudit.slots.map(r=>r.slot+' · '+(r.name||'(unnamed)')+' · '+r.bpm+' BPM · '+r.steps+' steps · '+r.totalTrigs+' trigs · '+r.keyboard+' · '+(r.comparison?(r.comparison.identical?'EXACT MATCH':r.comparison.differingBytes+' bytes DIFFER'):'no intended file for comparison'));$('bankAudit').textContent=lines.join('\n')+'\nStored data only. This does not verify which pattern is active or whether it sounds as intended.';}catch(e){bankAudit.error=e.message;$('bankAudit').textContent='Read-only inspection stopped: '+e.message;}finally{lock(false)}};
$('soundAudit').onclick=async()=>{if(busy||!connectedNow())return;stop();lock(true);try{const slot=+$('pcSlot').value;msg('Reading '+N.bank(slot)+' sound audit (no writes)…');const r=await dev.read(slot);const audit=D.soundAudit(slot,r.payload,identity,expectedBank.get(slot));dl('trainwreck-sound-audit-'+N.bank(slot)+'.json',JSON.stringify(audit,null,2),'application/json');msg('Sound audit exported for '+N.bank(slot)+'; no hardware writes.')}catch(e){msg('Read-only sound audit failed: '+e.message,true)}finally{lock(false)}};
$('saveBankAudit').onclick=()=>{if(bankAudit)dl('trainwreck-bank-audit.json',JSON.stringify(bankAudit,null,2),'application/json')};
$('quickUpload').onclick=()=>{if(busy)return;if(failed&&connectedNow())return $('recoverUpload').click();const reasons=uploadBlockers();if(reasons.length){msg('Upload blocked: '+reasons.join(' '),true);updateQuick();return}return sync(true)};$('nativeExport').onclick=()=>sync(false);function renderOverrides(pool,compat){let box=$('roleOverrides');box.replaceChildren();const choices=pool.filter(B.usable).sort((a,b)=>a.name.localeCompare(b.name)).map(p=>({p,key:B.recordKey(p)}));const autoCounts=B.coverage(pool,{},$('genre').value,$('soundSource').value==='designed'),resolved=B.resolveOverrides(overrides(),compat.aliases);if(!choices.length){box.textContent='No current-format usable presets. Load and capture hardware sounds first.';return}B.coverage(pool,resolved,$('genre').value,$('soundSource').value==='designed').forEach((role,i)=>{let label=document.createElement('label'),sel=document.createElement('select');label.textContent='T'+String(i+1).padStart(2,'0')+' '+(i===12?'Upper part':role.name)+' ';sel.add(new Option('Auto ('+autoCounts[i].count+' matches)',''));choices.forEach(({p,key})=>sel.add(new Option(p.name+' · '+p.machine+(p.migration?' · experimental v'+p.sourceVersion+'→v3':''),key)));if(resolved[i]&&!choices.some(x=>x.key===resolved[i]))sel.add(new Option('Unavailable saved override — select Auto',resolved[i]));sel.value=resolved[i]||'';sel.disabled=busy||sourceAction;sel.onchange=async()=>{let key=kitKey();roleOverrides[key]||={};const selected=sel.value;if(selected)roleOverrides[key][i]=selected;else delete roleOverrides[key][i];saveOverrides();keepSounds.delete(i);libraryStatus();if(!curated()&&!procedural()&&(readySource()||custom())&&await applyCurrentSource(i)&&selected){keepSounds.add(i);buttonsNative();sourceFeedback('T'+String(i+1).padStart(2,'0')+' selected preset applied and Keep Sound checked. Uncheck it to allow random changes.');}};label.append(sel);box.append(label)})}function libraryStatus(){let compat=compatibility(),pool=compat.pool,c=B.coverage(pool,B.resolveOverrides(overrides(),compat.aliases),$('genre').value,$('soundSource').value==='designed'),missing=c.filter(x=>!x.count);$('libraryState').textContent=pool.length+' usable destination-format sounds ('+compat.native+' native + '+compat.converted+' experimental legacy conversions) · '+compat.matched+' legacy records matched to native copies · '+compat.unresolved+' v1/v2 unresolved · '+(16-missing.length)+'/16 instrument roles'+(missing.length?' · missing '+missing.map(x=>x.name).join(', '):' · ready to generate. Check T08 and T09 in the arrangement for the active low end.');$('libraryState').textContent+=' · stored versions: '+[0,1,2,3].map(v=>'v'+v+': '+library.filter(p=>p.version===v).length).join(', ');if(curated())$('libraryState').textContent='Captured kit mode · preset library coverage is not required. '+(captured[kitKey()]?'16 ordered sound records saved.':'Capture a source pattern first.');$('libraryState').classList.toggle('warn',curated()?!captured[kitKey()]:!!missing.length);if($('overridesDetails').open)renderOverrides(pool,compat);buttonsNative()}

$('overridesDetails').ontoggle=()=>{if($('overridesDetails').open){const c=compatibility();renderOverrides(c.pool,c)}};
function merge(presets){for(let p of presets){const key=B.recordKey(p);if(!libraryIndex.has(key)){libraryIndex.set(key,p);library.push(p);libraryRevision++;}}}
function cacheLibrary(){try{localStorage.setItem('forge-library-v1',JSON.stringify(library.map(p=>p.bytes)))}catch(e){setScanState('Library is available this session; cache save failed. Use Save sound library to retain it.');console.warn(e)}}
try{let cached=JSON.parse(localStorage.getItem('forge-library-v1')||'[]');if(Array.isArray(cached)&&cached.length<=10000)for(const raw of cached){try{merge([B.preset(raw)])}catch(e){console.warn('Skipped invalid cached record',e)}}}catch(e){}
if(Array.isArray(window.ForgePersonalLibrary)){for(const raw of window.ForgePersonalLibrary){try{merge([B.preset(raw)])}catch(e){console.warn('Skipped invalid bundled record',e)}}delete window.ForgePersonalLibrary;cacheLibrary()}

function assignTo(target){S.plan(target);if(procedural())return target;if(curated())return B.useCaptured(target,matchingKit(),version());return B.assign(target,library,version(),overrides(),legacy(),$('soundSource').value==='designed');}
function assignNow(){try{assignTo(song);sourcePending=false;pendingRows.clear();if(!procedural())E.describeLegacy(song,curated()?[]:compatibility().pool);return true}catch(e){song.soundSource='unassigned';song.tracks.forEach(t=>{delete t.recipe;delete t.presetBytes;delete t.presetVersion;delete t.presetName;delete t.presetMigration;delete t.presetSelection});status(e.message,true);return false}}
function applyCurrentSource(editTrack){if(selective()){
 if(Number.isInteger(editTrack)){
  $('partSource'+editTrack).value='library';$('partAmount'+editTrack).value='preserve';controls.refresh();
 }
 return applyParts('Sound',Number.isInteger(editTrack)?[editTrack]:allTracks);
}if(!song){sourceFeedback('Generate a song first.',true);return false;}if(song.genre!==$('genre').value){const text='The current song belongs to '+song.genre+'. Select that genre to swap its sounds, or Generate a new song for '+$('genre').value+'.';sourceFeedback(text,true);msg(text,true);buttonsNative();return false;}if(!readySource()){const text=curated()?'Choose a saved source pattern and click Reload sounds from saved pattern.':'Compatible presets are missing. Connect and load sounds, or import a sound library.';sourceFeedback(text,true);msg(text,true);buttonsNative();return false;}try{const previous=song;
 const single=Number.isInteger(editTrack)&&assigned()&&!curated()&&!procedural();
 const keep=single?song.tracks.flatMap((_,i)=>i===editTrack?[]:[i]):[...keepSounds];if(keep.length===16){sourceFeedback('All 16 sounds are kept. Uncheck at least one track to change sounds.');return false;}const result=single?window.ForgeSourceSwitch.replaceTrack(song,assignTo,editTrack):curated()?{song:window.ForgeSourceSwitch.swap(song,assignTo,{keep}),changed:true}:window.ForgeSourceSwitch.reroll(song,assignTo,()=>crypto.getRandomValues(new Uint32Array(1))[0],{keep});const changed=window.ForgeSourceSwitch.differences(previous,result.song),timbre=window.ForgeSourceSwitch.timbreDifferences(previous,result.song),unchanged=Array.from({length:16},(_,i)=>i).filter(i=>!keep.includes(i)&&!timbre.includes(i));if(!procedural()){
 if(single){
  const t=result.song.tracks[editTrack];
  const wrapped={...result.song,tracks:[t]};
  E.describeLegacy(wrapped,compatibility().pool,[],'retained');
 }else E.describeLegacy(result.song,curated()?[]:compatibility().pool,keep,'retained');
}
sourcePending=false;if(single)pendingRows.delete(editTrack);else pendingRows.clear();stop();song=result.song;lastPaletteChange={song,tracks:changed};verified=null;lastGuideContext=null;render();sourceFeedback((changed.length?changed.length+" of "+(16-keep.length)+" eligible patch records changed ("+changed.map(i=>"T"+String(i+1).padStart(2,"0")).join(", ")+").":"No patch records changed. Compatible choices, fixed overrides or the same saved kit may limit variation.")+" "+keep.length+" tracks kept. "+timbre.length+" tracks have different sound parameter data. "+(unchanged.length?"Unchanged sound parameters: "+unchanged.map(i=>"T"+String(i+1).padStart(2,"0")).join(", ")+". ":"")+"Composition unchanged. "+(!curated()&&!procedural()?(keepSounds.has(0)?"T01 kick kept by Keep Sound. ":overrides()[0]?"T01 kick is locked by your manual role override. ":timbre.includes(0)?"T01 kick sound parameters changed. ":"T01 kick unchanged: compatible choices or source parameters limit variation. "):"")+(changed.length?"Upload current sounds to hear them on the DN2.":""),!changed.length);const message=single?'Track selection applied.':curated()?'Saved pattern sounds loaded.':result.changed?'Fresh sound palette loaded.':'Same sound palette: available compatible sounds or manual overrides limit variation.';msg(message+' Notes, timing, arrangement, mutes and composition seed retained. No hardware writes; use Upload current song to hear it on the DN2.',!result.changed);status(message+' Composition unchanged.',!result.changed);return true}catch(e){sourceFeedback('Sound source not applied: '+e.message+'. Previous song retained.',true);msg('Sound source not applied: '+e.message+'. Previous song retained.',true);buttonsNative();return false}}
async function uploadChangedPalette(){if(resetRequested()){sourceFeedback('Sound upload blocked: turn off full project initialization first.',true);return;}const reasons=uploadBlockers();if(reasons.length){sourceFeedback('Sound upload blocked: '+reasons.join(' '),true);return;}await sync(true);sourceFeedback(verified===fingerprint()?'Sound palette uploaded and verified on the Digitone II. Select a destination pattern on the hardware to audition.':'Sound upload not verified. See upload status and recovery controls.',verified!==fingerprint());}
async function applySelectedSource({reload=true,discover=reload}={}){
 if(curated()&&matchingKit()&&!connectedNow())reload=false;
 if(selective()){
  if(curated()&&!matchingKit()&&reload&&connectedNow()&&!await captureSource())return;
  const before=song;
  if(await applyParts('Sound',allTracks,{discover})&&assigned()&&$('autoPalette').checked&&window.ForgeSourceSwitch.differences(before,song).length)await uploadChangedPalette();
  return;
 }
 if(keepSounds.size===16){sourceFeedback('All 16 sounds are kept. Uncheck at least one track to change sounds.');return;}
 if(sourceAction||busy){sourceFeedback('Another operation is running. Try again when the controls unlock.',true);return;}
 sourceAction=true;const released=(!curated()&&!procedural()&&song?.genre===$('genre').value)?releaseOverrides(Array.from({length:16},(_,i)=>i).filter(i=>!keepSounds.has(i))):[];if(released.length)libraryStatus();buttonsNative();const before=song;
 try{
  if(detectionJob||scanJob){sourceFeedback('Waiting for the current MIDI detection or library scan…');if(detectionJob)await detectionJob;if(scanJob)await scanJob;}
  if(song?.genre!==$('genre').value){applyCurrentSource();return;}
  if(curated()&&(reload||!matchingKit())){if(!reload&&!matchingKit()){applyCurrentSource();return;}if(!connectedNow()){sourceFeedback('Connect the Digitone II to reload your saved pattern.',true);return;}sourceFeedback('Reading saved pattern sounds…');if(!await captureSource({generate:true})){sourceFeedback($('operationStatus').textContent,true);return;}}
  else {if(!readySource()){sourceFeedback('Loading compatible sounds…');const prior=song;await ensureLibrary();if(song===prior&&!applyCurrentSource())return;}else if(!applyCurrentSource())return;}
  if(song!==before&&$('autoPalette').checked&&window.ForgeSourceSwitch.differences(before,song).length)await uploadChangedPalette();
 }catch(e){sourceFeedback('Sound change failed: '+e.message,true);msg('Sound change failed: '+e.message,true);}finally{sourceAction=false;buttonsNative();}
}
$('uploadPalette').onclick=()=>uploadChangedPalette();
window.forgeAutoAssign=assignNow;
$('scanReport').onclick=()=>dl('trainwreck-scan-report.json',JSON.stringify({...report,firmware:identity||null,compatible:library.filter(p=>p.version===version()).length,coverage:B.coverage(compatibility().pool,{},$('genre').value),migration:{native:compatibility().native,matched:compatibility().matched,experimental:compatibility().converted,unresolved:compatibility().unresolved},total:library.length},null,2),'application/json');
$('saveMismatch').onclick=()=>{if(mismatch)dl('trainwreck-native-mismatch.json',JSON.stringify(mismatch,null,2),'application/json')};
$('diagnoseH01').onclick=()=>$('diagnoseFiles').click();
$('diagnoseFiles').onchange=async()=>{if(busy||!connectedNow())return;const files=[...$('diagnoseFiles').files];$('diagnoseFiles').value='';if(!files.length)return;const backup=files.find(f=>/-[A-H]01\.syx$/i.test(f.name)),saved=files.find(f=>/-song\.json$/i.test(f.name)),sent=files.find(f=>/-[A-H]01-intended\.syx$/i.test(f.name)),mutefile=files.find(f=>/-muted\.json$/i.test(f.name));if(!backup){msg('Select the original timestamped slot 01 .syx backup; optionally also the matching -song.json and intended file.',true);return}if([saved,sent,mutefile].filter(Boolean).some(f=>!f.name.startsWith(backup.name.slice(0,-8)+'-'))){msg('Select backup files from the same generation timestamp and seed.',true);return}if(!confirm('Read the current slot 01 from the backup bank and optionally H16 from the SAME scratch project? This diagnostic sends read requests only. Stop the hardware sequencer first.'))return;stop();lock(true);try{const slot="ABCDEFGH".indexOf(backup.name.match(/-([A-H])01\.syx$/i)[1].toUpperCase())*16,original=N.parse(new Uint8Array(await backup.arrayBuffer()),slot);msg('Reading current '+N.bank(slot)+' (no writes)…');const a=await dev.read(slot);msg('Reading '+N.bank(slot)+' again to check stability…');const b=await dev.read(slot);let expected=null,source='Original backup and current hardware; no intended data',reconstructionError=null;if(sent){expected=N.parse(new Uint8Array(await sent.arrayBuffer()),slot);source='Exact intended frame from backup'}else if(saved){try{let snap=JSON.parse(await saved.text());let m=mutefile?JSON.parse(await mutefile.text()):[];if(snap.soundSource==='procedural'){msg('Reading H16 for intended-pattern reconstruction (no writes)…');const initRead=await dev.read(127);N.firmwareLayout(initRead.payload,identity);let init=S.findBase(initRead.payload,version());if(!init)init=S.findBase(original,version());if(!init)throw Error('No untouched initialized sound record found');S.materialize(snap,init,version());}expected=N.build(original,B.makeKit(original,snap),snap,0,slot,m);source=mutefile?'Reconstructed from saved song and mute list':'Reconstructed from saved song; assumes no tracks were manually muted and H16 unchanged';}catch(e){reconstructionError=e.message}}mismatch=D.report(slot,original,a.payload,expected,{firmware:identity,source,reconstructionError,backupName:backup.name,secondRead:D.compare(a.payload,b.payload)});failed=true;failureInfo={slot,bank:Math.floor(slot/16),reset:false,firmware:identity,message:'Read-only diagnostic requested recovery'};rememberFailure();$('nativeAuto').checked=false;$('autoPalette').checked=false;dl('trainwreck-native-mismatch.json',JSON.stringify(mismatch,null,2),'application/json');msg('Read-only diagnosis complete. '+mismatch.originalVsActual.differingBytes+' bytes differ from backup. '+(mismatch.expectedVsActual?mismatch.expectedVsActual.differingBytes+' bytes differ from intended pattern. ':'')+'Upload trainwreck-native-mismatch.json for analysis. Writes disabled for this session.',true)}catch(e){msg('Read-only diagnosis failed: '+e.message,true)}finally{lock(false)}};
async function scanDrive(probe=false,automatic=false){if(busy||!connectedNow())return;if(!automatic&&!confirm('Read +Drive sound banks? Save the project, stop playback and close Transfer/Overbridge first. This experimental scan does not write.'))return;stop();lock(true);resetReport(probe?'quick probe':'drive');let c=report.counts,consecutiveInvalid=0;try{let banks=probe?'A':automatic||$('bankSelect').value==='all'?'ABCDEFGH':$('bankSelect').value;outer:for(let bank of banks){msg('Listing +Drive bank '+bank+'…');let entries=await B.list(dev,bank);report.banks.push({bank,occupiedCandidates:entries.length});for(let e of entries){if(probe&&c.read>=8)break outer;msg('Reading '+bank+e.index+' · '+c.matching+' matching · '+c.older+' other versions · '+c.invalid+' invalid');let raw;try{raw=await B.read(dev,bank,e.index)}catch(err){recordError(err,bank+e.index);throw err}c.read++;let where=bank+e.index;try{let p=B.unwrap(raw);recordPreset(p);c.valid++;consecutiveInvalid=0;if(p.version===version())c.matching++;else{c.older++;recordError(Error('Preset version '+p.version+'; expected '+version()),where)}}catch(err){c.invalid++;consecutiveInvalid++;recordError(err,where+' ('+raw.length+' bytes)')}if(report.rawExamples.length<4)report.rawExamples.push({where,...B.describeRaw(raw),bytes:Array.from(raw)});if(!probe&&!automatic&&!$('fullScan').checked&&consecutiveInvalid>=8&&c.valid===0){report.earlyStop='First eight records failed parsing';break outer}}}if(probe){try{msg('Checking A01 native pattern format (read only)…');let r=await dev.read(0),k=B.inspectPattern(r.payload);report.nativeKitProbe={pattern:'A01',patternVersion:k.patternVersion,kitVersion:k.kitVersion,versions:k.versions,errors:k.errors,names:k.records.map(p=>({name:p.name,version:p.version,machine:p.machine}))};merge(k.records)}catch(e){report.nativeKitProbe={error:e.message}}}let details=c.read+' read · '+c.matching+' matching · '+c.older+' other versions · '+c.invalid+' invalid';let first=Object.keys(report.errors)[0];msg((probe?'Quick probe: ':'Scan '+(report.earlyStop?'paused early: ':'complete: '))+details+(first?' · '+first:'')+(report.earlyStop?' · '+report.earlyStop:'')+(!compatibility().pool.length?' · No upload-compatible library records; scan current project kits (factory/demo project).':' · Check role coverage.'),!compatibility().pool.length)}catch(e){recordError(e,'scan stopped');msg('Scan stopped: '+e.message+'. Save scan report. No +Drive writes.',true)}finally{cacheLibrary();lock(false);libraryStatus()}}
$('scanLibrary').onclick=()=>scanDrive(false);$('probeLibrary').onclick=()=>scanDrive(true);
async function scanProject(automatic=false){if(busy||!connectedNow())return;if(!automatic&&!confirm('Read kits from the currently loaded project? Save and stop playback first. For a broad sound selection, load the factory PRESETS project if available, after saving your current project. No patterns are written.'))return;stop();lock(true);resetReport('project kits');try{for(let i=0;i<128;i++){msg('Reading kit '+N.bank(i)+' ('+(i+1)+'/128) · '+library.length+' stored records');if(automatic)setScanState('Automatic project scan · '+(i+1)+'/128 · '+N.bank(i));let r=await dev.read(i);
 if(N.knownFirmware(identity)&&!slots.includes(i)&&defaults.observe({identity,slot:i,...r}))initSet=defaults.get(version());
 let k=B.inspectPattern(r.payload),ps=k.records;report.banks.push({pattern:N.bank(i),records:ps.length,patternVersion:k.patternVersion,kitVersion:k.kitVersion,versions:k.versions,errors:k.errors});for(let p of ps)recordPreset(p);}msg('Kit scan finished. '+library.filter(p=>p.version===version()).length+' native-version sounds cached. Check coverage; return to scratch project before uploading.',B.coverage(compatibility().pool,{},$('genre').value).some(x=>!x.count));return true}catch(e){recordError(e,'project kit scan');msg('Kit scan stopped: '+e.message+'. Save scan report.',true);return false}finally{cacheLibrary();lock(false);libraryStatus()}}
$('scanProject').onclick=()=>scanProject(false);
$('saveLibrary').onclick=()=>dl('trainwreck-sound-library.json',JSON.stringify({format:'ForgeSoundLibrary1',presets:library.map(p=>p.bytes)}),'application/json');$('importLibrary').onclick=()=>$('libraryFiles').click();$('libraryFiles').onchange=async()=>{if(busy)return;stop();lock(true);resetReport('file import');let accepted=0;try{for(let f of $('libraryFiles').files){try{if(f.size>30e6)throw Error('File too large');if(/\.(json|js)$/i.test(f.name)){let j=f.name.toLowerCase().endsWith('.js')?B.parseLegacyBundle(await f.text()):JSON.parse(await f.text());if(j.format!=='ForgeSoundLibrary1'||!Array.isArray(j.presets)||j.presets.length>2048)throw Error('Not a compatible Techno Trainwreck sound library');for(let bytes of j.presets){try{recordPreset(B.preset(bytes));accepted++}catch(e){recordError(e,f.name)}}}else{let r=await B.fromFile(new Uint8Array(await f.arrayBuffer()));for(let p of r.result){recordPreset(p);accepted++}for(let e of r.errors)recordError(Error(e),f.name)}}catch(e){recordError(e,f.name)}}msg('Imported '+accepted+' valid records. Check matching firmware and role coverage. Save scan report for rejected files.',!accepted)}finally{cacheLibrary();libraryStatus();$('libraryFiles').value='';lock(false);if(!custom()&&!curated()&&!assigned()&&readySource())applyCurrentSource()}};
async function captureSource({generate=false}={}){if(busy||!connectedNow()){msg('Connect Digitone II before reading your source pattern.',true);return false}const label=sourceLabel(),slot=sourceIndex();if(slot===null){msg('Enter a source pattern such as H15.',true);return false}const key=kitKey(),genre=$('genre').value;stop();lock(true);try{msg('Reading '+label+' sounds (no writes)…');const r=await dev.read(slot);N.firmwareLayout(r.payload,identity);const kit=B.captureKit(r.payload,version(),slot);kit.sourceSlot=label;kit.capturedAt=new Date().toISOString();const persisted=cacheKit(kit,key);lastGuideContext=null;if(generate)applyCurrentSource();const warnings=kit.presets.map((b,i)=>!B.usable(B.preset(b))||kit.levels[i]===0?'T'+String(i+1).padStart(2,'0'):null).filter(Boolean);libraryStatus();setScanState('Your sounds ready · no library scan needed.');msg('Captured '+label+' for '+genre+'. '+(persisted?'Saved in this browser.':'Session only; storage unavailable.')+(warnings.length?' Check initialized/generated or silent tracks: '+warnings.join(', ')+'.':'')+' No hardware writes during capture.',!persisted||warnings.length>0);return true}catch(e){msg('Source read refused: '+e.message,true);return false}finally{lock(false)}}
$('kitSlot').onchange=()=>{lastGuideContext=null;verified=null;if(custom()){sourcePending=true;buttonsNative()}else if(curated()&&matchingKit())applyCurrentSource();else buttonsNative()};
const oldGenre=$('genre').onchange;$('genre').onchange=()=>{if(curated())loadSourceSlot();oldGenre();if(curated()){lastGuideContext=null;ensureLibrary();}libraryStatus()};
$('soundSource').onchange=()=>{if(keepSounds.size===16){$('soundSource').value=actualSource();sourceFeedback('All 16 sounds are kept. Uncheck at least one track to change sources.');buttonsNative();return;}if(procedural()&&keepSounds.size){$('soundSource').value=actualSource();sourceFeedback('Clear Keep Sound locks before switching to legacy procedural mode.',true);buttonsNative();return;}controls.modeChanged();sourcePending=true;if(curated()){loadSourceSlot();$('libraryDetails').open=false;}else $('libraryDetails').open=!procedural()&&!custom();lastGuideContext=null;verified=null;libraryStatus();void applySelectedSource({reload:false,discover:controls.refresh().scratch});};$('applySource').onclick=()=>applySelectedSource({reload:true});function saveGuide(){try{let bank=+$('destinationBank').value,c=lastGuideContext&&lastGuideContext.fingerprint===fingerprint()&&lastGuideContext.bank===bank?lastGuideContext:{bank,verifiedSlots:[],firmware:identity,status:'Local song snapshot; no matching verified upload captured.'};dl(window.ForgeReport.filename(song),window.ForgeReport.make(song,{
 ...c,muted:[...muted],depth:$('guideDepth').value,keptTracks:[...keepSounds],
 changedTracks:lastPaletteChange?.song===song?lastPaletteChange.tracks:undefined,
 expectedBank:c===lastGuideContext?expectedBank:undefined
}),'text/html;charset=utf-8');}catch(e){status('HTML guide could not be created: '+e.message,true)}}
$('saveGuide').onclick=saveGuide;const originalGenerate=$('generate').onclick;$('generate').onclick=async()=>{if(busy||detectionJob||scanJob)return;
 if(selective()||keepSounds.size){
  if(curated()&&!matchingKit()&&connectedNow()&&!await captureSource())return;
  if(!await applyParts('Both',allTracks,{generate:true}))return;
  if($('nativeAuto').checked&&assigned())await sync(true);
  if($('autoGuide').checked)saveGuide();buttonsNative();return;
 }
 if(curated()){if(!matchingKit()&&!await captureSource())return;}else await ensureLibrary();if(busy)return;lastGuideContext=null;originalGenerate();const autoGuide=$('autoGuide').checked;if($('nativeAuto').checked&&assigned())await sync(true);if(autoGuide&&assigned())saveGuide();buttonsNative()};$("destinationBank").onchange=destinationChanged;wireInputs();destinationChanged();libraryStatus();buttonsNative();originalGenerate();if(document.readyState==='complete')queueMicrotask(detect);else window.addEventListener("load",()=>detect(),{once:true});})();

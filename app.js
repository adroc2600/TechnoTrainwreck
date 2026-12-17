'use strict';const $=id=>document.getElementById(id), F=window.Forge;let song,access,output,playing=false,timer,playMode,selectedSection=null,selectedTrack=0,muted=new Set(),queue=[],queueIndex=0,nextCycle=0,cycle=0,startTime=0,stepMs=0,sectionIndex=0,sectionLoop=0,finished=false,lastPlayhead=-1,runToken=0;
const status=(s,w=false)=>{$('status').textContent=s;$('status').classList.toggle('warn',w)};const safe=(fn)=>{try{fn()}catch(e){stop();status(e.message,true)}};const ccNames={95:'Track level',90:'Amp volume',84:'Amp attack',85:'Amp hold',86:'Amp decay',87:'Amp sustain',88:'Amp release',91:'Amp mode',92:'Envelope reset',89:'Pan',16:'Filter cutoff',17:'Resonance / filter B',20:'Filter attack',21:'Filter decay',22:'Filter sustain',23:'Filter release',24:'Filter env depth',81:'Overdrive',30:'Delay send',31:'Reverb send',29:'Chorus send',78:'Bit reduction',79:'Sample-rate reduction'};
for(const [name,g] of Object.entries(F.genres)){$('genre').add(new Option(name==='Detroit'?'Detroit Techno':name,name))}function genreChanged(){const g=F.genres[$('genre').value];$('bpm').value=g.bpm;$('swing').value=g.swing;$('range').textContent=`(${g.range.join('–')})`;$('swval').textContent=g.swing+'%'}$('genre').onchange=genreChanged;genreChanged();$('complexity').oninput=()=>$('modval').textContent=$('complexity').value+'%';$('swing').oninput=()=>$('swval').textContent=$('swing').value+'%';
for(const note of F.roots)$('rootNote').add(new Option(note,note));
for(const mode of Object.keys(window.ForgeHarmony.modes))$('musicalScale').add(new Option(mode,mode));
const displayRole=i=>window.SongState.role(song,i,[...muted]);
function keyStatus(){
 const h=song?.harmonyScale,el=$('scaleStatus');
 if(!h){el.textContent='No stored scale. Upload keeps the destination keyboard settings.';return;}
 const plan=window.ForgeNative.keyboardPlan(song);
 const action=!plan.root?'Upload keeps the destination keyboard settings.':
  plan.scale?'Upload sets keyboard ROOT '+plan.root+' and SCALE '+plan.scale+'. Octave stays unchanged.':
  'Upload sets ROOT '+plan.root+' and keeps the current keyboard SCALE. '+
   (h.panel?'For live input, use FUNC + KEYBOARD and set SCALE to '+h.panel+'.':'Use Chromatic for live input.');
 const pending=$('rootNote').value!==(song.keySelection?.root||'auto')||
  $('musicalScale').value!==(song.keySelection?.scale||'auto');
 el.textContent='Current song · '+song.root+' '+h.name+'. '+action+
  (pending?' New selections apply on Generate. Locked sequences keep the current key.':'');
}
$('rootNote').onchange=$('musicalScale').onchange=keyStatus;
function generate(){stop();window.forgeResetSoundKeeps?.();song=F.generate({root:$('rootNote').value,scale:$('musicalScale').value,genre:$('genre').value,bpm:+$('bpm').value,bars:+$('bars').value,complexity:+$('complexity').value,swing:+$('swing').value,seed:crypto.getRandomValues(new Uint32Array(1))[0]});if(window.forgeReadSidechain)song.sidechain=window.forgeReadSidechain();let auto=window.forgeAutoAssign?.();muted.clear();selectedSection=song.sections[1]?.notes?1:null;render(true);if(auto===false)return;status(auto===true?(song.soundSource==='procedural'?'Original patches and machine assignments generated. Upload native patterns to apply them.':song.designMethod==='native-seeded'?'Native-seeded techno patches generated. Upload current song to apply them.':'Existing preset kit selected. Upload native patterns to apply the machines and presets.'):'New song generated.')} $('generate').onclick=generate;
const trackLabel=i=>'T'+String(i+1).padStart(2,'0');
function render(reset=false){
 keyStatus();
 const hook=song.genreCore?.phrase?.track,voice=song.tracks[hook],comparison=$('savePhraseComparison');
 comparison.hidden=!(Number.isInteger(hook)&&song.designMethod==='native-seeded'&&!song.phraseComparison&&
   voice?.nativeDesign&&voice.melodicDesign?.filterLock&&!voice.keptSound&&!voice.presetMigration&&
   song.sections[1]?.name==='Groove'&&song.sections[1].tracks.includes(hook)&&song.sections[1].notes?.[hook]?.length);
 if(!comparison.hidden)comparison.textContent='Save '+trackLabel(hook)+' comparison JSON';
 const keys=song.tracks[9];
 $('saveDetroitComparison').hidden=!(song.genre==='Detroit'&&song.genreCore?.detroit&&song.designMethod==='native-seeded'&&keys.melodicDesign?.filterLock&&!keys.keptSound&&!keys.presetMigration&&!song.detroitComparison);
 $('saveAcidComparison').hidden=!(song.genre==='Acid Techno'&&song.designMethod==='native-seeded'&&song.tracks[7].acidVoice&&!song.acidComparison);
 $('key').textContent=song.root+(song.harmonyScale?' '+song.harmonyScale.name:'');$('steps').textContent=song.steps;$('count').textContent=song.tracks.reduce((n,t,i)=>n+F.sectionNotes(song,i,selectedSection).reduce((a,b)=>a+b.pitches.length,0),0);let sec=Math.round(song.sections.reduce((n,s)=>n+s.loops,0)*song.bars*240/song.bpm);$('duration').textContent=`${Math.floor(sec/60)}:${String(Math.round(sec%60)).padStart(2,'0')}`;$('seed').textContent=song.seed; if($('musicalDirection'))$('musicalDirection').textContent=song.composition?.variation?.style||'—';if(reset){$('view').replaceChildren();for(let i=0;i<song.bars;i++)$('view').add(new Option('Bar '+(i+1),i));if(song.bars>1)$('view').add(new Option('All bars','all'));$('view').value=song.bars<=4&&song.bars>1?'all':'0'}$('arr').replaceChildren();song.sections.forEach((s,i)=>{let b=document.createElement('button');b.textContent='ABCDEFGH'[Number($('destinationBank')?.value||0)]+String(i+1).padStart(2,'0')+' · '+s.name+' · '+s.loops+'×';b.classList.toggle('selected',selectedSection===i);b.onclick=()=>{if(playing)stop();selectedSection=selectedSection===i?null:i;render()};$('arr').append(b)});drawGrid();if($('detail'))showParams(selectedTrack);window.ForgeRecipeUI?.render(song,[...muted]);buttons();window.forgeNativeDirty?.()}
// LEN is a pattern duration. A faster local clock fits more cells under
// the same gate. Draw a continuation when the onset is on a previous page.
function drawGates(notes,cells,first,clock){
 const limit=Math.min(first+cells.length,clock?.steps??song.steps);
 let upperEnd=0;
 for(const nt of notes.slice().sort((a,b)=>a.step-b.step)){
  if(!Number.isInteger(nt.step)||nt.step<0||nt.step>=limit)continue;
  const len=window.ForgeNative.gateSteps(nt.len);
  const start=Math.max(first,nt.step),end=nt.step+len*(clock?.speed??1);
  const span=Math.min(limit,end)-start;
  if(span<=0)continue;
  const cell=cells[start-first],gate=document.createElement('span');
  gate.className='gate'+(nt.pitches.length>1?' poly':'')+(nt.step<first?' carry':'')+(end>limit?' clipped':'');
  // A second lane keeps an overlapping legato note distinct from the first.
  if(start<upperEnd)gate.classList.add('lower');
  else upperEnd=end;
  gate.setAttribute('aria-hidden','true');
  gate.dataset.cells=span;
  gate.style.setProperty('--cells',span);
  gate.style.setProperty('--room',limit-start);
  cell.append(gate);
  if(nt.step<first){
   cell.title+=' / held from step '+(nt.step+1)+' / LEN '+window.ForgeNative.gateLabel(len);
   cell.setAttribute('aria-label',cell.title);
  }else cell.dataset.gate=len;
 }
}
function drawGrid(){
 const grid=$('grid'),v=$('view').value,first=v==='all'?0:+v*16,n=v==='all'?song.steps:16;
 grid.replaceChildren();
 grid.style.gridTemplateColumns=`168px repeat(${n},minmax(8px,1fr))`;
 const h=document.createElement('div');
 h.textContent='TRACK / MACHINE';h.className='sub';grid.append(h);
 for(let j=0;j<n;j++){
  const d=document.createElement('div');
  d.className='rowlabel';d.textContent=j%4===0?first+j+1:'';grid.append(d);
 }
 song.tracks.forEach((t,i)=>{
  const section=song.sections[selectedSection],clock=section?.clocks?.[i];
  let line=document.createElement('div');line.className='track';let m=document.createElement('button');m.textContent=muted.has(i)?'M✓':'M';m.onclick=()=>{if(playing)stop();muted.has(i)?muted.delete(i):muted.add(i);drawGrid();if($('detail'))showParams(selectedTrack);window.forgeNativeDirty?.()};let b=document.createElement('button');b.className='name';b.textContent=`${String(i+1).padStart(2,'0')} ${displayRole(i)}`;let sm=document.createElement('small');sm.textContent=t.unused?'Unused':t.machine+(t.presetName?' · '+t.presetName:' · planned');if(clock)sm.textContent=clock.steps+' steps · '+clock.speed+'× · '+sm.textContent;sm.title=sm.textContent;b.append(sm);b.onclick=()=>{if($('detail'))showParams(i);const d=document.querySelector('#recipeList details[data-track="'+i+'"]');if(d){d.open=true;d.scrollIntoView({block:'nearest',behavior:'smooth'})}};line.append(m,b);grid.append(line);
  const active=!t.unused&&!muted.has(i)&&(!section||section.tracks.includes(i));
  const ns=F.sectionNotes(song,i,selectedSection),cells=[];
  for(let j=0;j<n;j++){
   const s=first+j,nt=ns.find(x=>x.step===s),cell=document.createElement('button');
   cell.dataset.step=s;cell.dataset.track=i;
   cell.className='step'+(active&&nt?' hit':'')+(active&&nt?.pitches.length>1?' chord':'')+
    (s%16===0?' bar':'')+(active?'':' muted');
   grid.append(cell);cells.push(cell);
   cell.title=trackLabel(i)+' / step '+(s+1);
   if(clock&&s>=clock.steps){
    cell.disabled=true;cell.classList.add('muted');cell.title+=' / outside the local cycle';
    cell.setAttribute('aria-label',cell.title);continue;
   }
   if(!active)cell.title+=' / '+(t.unused?'unused':muted.has(i)?'muted':'inactive');
   if(nt)cell.title+=' / MIDI '+nt.pitches.join(',')+' / vel '+nt.vel+
    ' / LEN '+window.ForgeNative.gateLabel(nt.len)+' / micro '+Math.round(nt.micro*24)+' ticks';
   cell.setAttribute('aria-label',cell.title);
   cell.onclick=()=>{if(t.unused)return status('Choose a sound for this unused track first.',true);if(playing)stop();if(song.sections[1]?.notes&&(selectedSection===null||!song.sections[selectedSection].tracks.includes(i)))return status("Select a section and an active track to edit its actual notes.",true);if(nt)ns.splice(ns.indexOf(nt),1);else{let template=ns[0]||{pitches:[60+([7,9,10,11,12,13].includes(i)?F.roots.indexOf(song.root):0)],vel:85,len:.65,micro:0};ns.push({...template,step:s,pitches:[...template.pitches]});ns.sort((a,b)=>a.step-b.step)}render()};
  }
  if(active)drawGates(ns,cells,first,clock);
 });
}
function showParams(i){selectedTrack=i;let t=song.tracks[i];$('detailtitle').textContent=`T${i+1} ${displayRole(i)} / ${t.machine}${t.presetName?' · '+t.presetName:' — legacy live CCs'}`;$('params').replaceChildren();if(song.preservePresetSounds&&t.presetBytes){let info=document.createElement('p');
 const sections=song.sections.map((sec,k)=>({sec,k})).filter(({k})=>selectedSection===null||selectedSection===k);
 const active=sections.filter(({k})=>window.ForgeNative.activeTracks(song,k,[...muted]).has(i));
 const count=active.flatMap(({k})=>window.ForgeNative.planLocks(t,song,k,i)).reduce((sum,l)=>sum+l.values.length,0);
 info.textContent=[t.unused?'Unused':t.soundOrigin?.kind|| (t.keptSound?'Kept sound':t.nativeDesign?'Native-seeded design':'Retained preset'),selectedSection===null?'All patterns':song.sections[selectedSection].name,active.length?count+' lock values':'Muted or inactive'].join(' · ');
 $('params').append(info);return}if(t.recipe){$('detailtitle').textContent=`T${i+1} ${displayRole(i)} / ${t.machine} — ${t.soundDesign||'generated native recipe'}`;for(const p of window.ForgeSynth.describe(t)){let d=document.createElement('div'),l=document.createElement('label'),inp=document.createElement('input');l.textContent=p.name;inp.type='number';inp.value=p.value;inp.readOnly=true;d.append(l,inp);$('params').append(d)}return}for(const [cc,v] of Object.entries(t.cc)){if(t.presetBytes&&![81,30,31].includes(+cc))continue;let d=document.createElement('div'),l=document.createElement('label'),inp=document.createElement('input');l.textContent=`${ccNames[cc]||'Machine parameter'} · CC ${cc}`;inp.type='number';inp.min=0;inp.max=127;inp.value=v;inp.onchange=()=>{if(playing)stop();t.cc[cc]=F.clamp(+inp.value);inp.value=t.cc[cc];window.forgeNativeDirty?.()};d.append(l,inp);$('params').append(d)}}$('view').onchange=drawGrid;$('all').onclick=()=>{if(playing)stop();selectedSection=null;muted.clear();render()};
function buttons(){let connected=!!output&&output.state==='connected',armed=$('armed').checked;for(let id of ['play','songplay','apply'])$(id).disabled=!connected||!armed||playing;$('apply').disabled=!connected||!armed||playing||!!song?.tracks.some(t=>t.presetBytes||t.recipe);$('test').disabled=!connected||!armed||playing;$('stop').disabled=!connected&&!playing;$('connection').textContent=connected?'CONNECTED / '+output.name:'OFFLINE / GENERATE ANYTIME'}$('armed').onchange=()=>{if(!$('armed').checked&&playing){$('armed').checked=true;stop();$('armed').checked=false}buttons()};
async function connect(){try{if(!navigator.requestMIDIAccess)throw Error('Web MIDI unavailable. Use desktop Chrome or Edge; try the optional localhost launcher if opening a file fails.');access=await navigator.requestMIDIAccess({sysex:true});access.onstatechange=refreshPorts;refreshPorts();status(output?'MIDI output selected. Confirm scratch setup to enable playback.':'No MIDI output found. Check USB mode and close Overbridge.')}catch(e){status('MIDI connection: '+e.message,true)}}$('connect').onclick=connect;
function refreshPorts(){let old=output?.id,ports=[...access.outputs.values()].filter(p=>p.state==='connected');$('port').replaceChildren(new Option('Choose output',''));for(const p of ports)$('port').add(new Option(p.name,p.id));let choice=ports.find(p=>p.id===old)||ports.find(p=>/digitone/i.test(p.name));if(playing&&(!choice||choice.id!==old))stop();output=choice||null;$('port').value=output?.id||'';buttons()}$('port').onchange=()=>{stop();output=access.outputs.get($('port').value)||null;buttons()};
function send(data,when){if(!output||output.state!=='connected')throw Error('MIDI output disconnected');if(when===undefined)output.send(data);else output.send(data,when)}
function panic(){if(!output||!$('armed').checked)return;try{output.clear();for(let ch=0;ch<16;ch++){send([0xb0+ch,123,0]);send([0xb0+ch,120,0]);for(let p=0;p<128;p++)send([0x80+ch,p,0])}}catch(e){}}
function stop(){runToken++;if(playing||timer){clearInterval(timer);timer=null;playing=false;panic()}document.querySelectorAll('.playhead').forEach(e=>e.classList.remove('playhead'));lastPlayhead=-1;$('transport').textContent='Stopped';buttons()}$('stop').onclick=()=>{stop();panic();status('Stopped; queued MIDI cleared and note-offs sent.')};
function apply(){if(!$('armed').checked)throw Error('Confirm scratch setup first');if(song.tracks.some(t=>t.presetBytes||t.recipe))throw Error('Native auto-selected kits must be uploaded through Native Sync, not legacy CCs.');let t=performance.now()+30;for(let i=0;i<16;i++){for(const [cc,v] of Object.entries(song.tracks[i].cc)){send([0xb0+i,+cc,v],t);t+=1.5}}status('Sound CCs queued for all 16 tracks. Machine selection remains manual.');return t} $('apply').onclick=()=>safe(apply);$('test').onclick=()=>safe(()=>{let t=performance.now()+20;send([0x90,36,75],t);send([0x80,36,0],t+200);status('Sent a quiet T1 MIDI test note.')});
function appendCycle(){if(playMode==='song'&&sectionIndex>=song.sections.length){finished=true;return}let sec=playMode==='song'?sectionIndex:(selectedSection??(song.sections[1]?.notes?1:null));let es=F.events(song,sec,[...muted],!song.tracks.some(t=>t.presetBytes||t.recipe),cycle);for(const e of es)queue.push({when:nextCycle+e.t*stepMs,data:e.data});if($('clock').checked)for(let j=0;j<song.steps*6;j++)queue.push({when:nextCycle+j*stepMs/6,data:[0xf8]});queue.sort((a,b)=>a.when-b.when);nextCycle+=song.steps*stepMs;cycle++;if(playMode==='song'){sectionLoop++;if(sectionLoop>=song.sections[sectionIndex].loops){sectionIndex++;sectionLoop=0}}}
function play(mode){if(playing||!output||!$('armed').checked)return;let t=performance.now()+100;if($('patch').checked&&!song.tracks.some(t=>t.presetBytes||t.recipe))t=Math.max(t,apply()+200);playing=true;playMode=mode;queue=[];queueIndex=0;cycle=0;sectionIndex=0;sectionLoop=0;finished=false;stepMs=60000/song.bpm/4;startTime=nextCycle=t;buttons();status('Streaming MIDI to '+output.name+' · '+song.bpm+' BPM.');timer=setInterval(()=>safe(tick),20);tick()}
function tick(){let now=performance.now();if(now-startTime>0&&nextCycle<now-500&&!finished)throw Error('Timing interrupted (Mac sleep or browser throttling). Playback stopped.');if(!finished&&nextCycle<now+160)appendCycle();while(queueIndex<queue.length&&queue[queueIndex].when<now+110){let e=queue[queueIndex++];send(e.data,Math.max(now,e.when))}if(queueIndex>0){queue.splice(0,queueIndex);queueIndex=0}if(finished&&now>nextCycle+50){stop();status('Arrangement finished.');return}if(now>=startTime){let st=Math.floor((now-startTime)/stepMs),s=st%song.steps,loop=Math.floor(st/song.steps);if(s!==lastPlayhead){document.querySelectorAll('.playhead').forEach(e=>e.classList.remove('playhead'));for(const cell of document.querySelectorAll('#grid [data-step]')){
 const clock=song.sections[selectedSection]?.clocks?.[cell.dataset.track];
 const local=clock?Math.floor(s*clock.speed)%clock.steps:s;
 if(+cell.dataset.step===local)cell.classList.add('playhead');
}lastPlayhead=s;let label='Loop';if(playMode==='song'){let x=loop;for(const sec of song.sections){if(x<sec.loops){label=sec.name;break}x-=sec.loops}}$('transport').textContent=`${label} · bar ${Math.floor(s/16)+1} · step ${s%16+1}`}}}
$('play').onclick=()=>safe(()=>play('loop'));$('songplay').onclick=()=>safe(()=>play('song'));window.addEventListener('pagehide',()=>{if(playing)stop()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();status('Playback paused for reliable timing. Keep this tab visible.',true)}});
$('saveAcidComparison').onclick=()=>saveComparison('acidComparison','T08');
$('saveDetroitComparison').onclick=()=>saveComparison('detroitComparison','T10');
$('savePhraseComparison').onclick=()=>saveComparison('phraseComparison',trackLabel(song.genreCore.phrase.track));
function saveComparison(method,track){
 try{
  const comparison=window.ForgeComposition[method](song);
  dl(base()+'-'+track+'-comparison.json',JSON.stringify(comparison,null,2),'application/json');
  status('Private comparison saved. Load song JSON to open six Groove patterns. The current song is unchanged. Temporary mutes are excluded.');
 }catch(e){status(e.message,true)}
};
function dl(name,data,type){let url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}const base=()=>`techno-trainwreck-${song.genre.replaceAll(' ','-')}-${song.seed}`;$('save').onclick=()=>dl(base()+'.json',JSON.stringify(song,null,2),'application/json');$('mid').onclick=()=>dl(base()+'-loop.mid',F.midi(song),'audio/midi');$('fullmid').onclick=()=>dl(base()+'-song.mid',F.midi(song,true),'audio/midi');$('ccmid').onclick=()=>dl(base()+'-song-cc.mid',F.midi(song,true,!song.tracks.some(t=>t.presetBytes||t.recipe)),'audio/midi');$('trackmid').onclick=()=>dl(base()+'-setup.txt',`${song.genre} / ${song.bpm} BPM / ${song.bars} bars / seed ${song.seed}\n\n`+song.tracks.map((t,i)=>`T${i+1} / MIDI channel ${i+1} / ${displayRole(i)} / ${t.machine}\n`+Object.entries(t.cc).map(([k,v])=>`CC ${k}: ${v}`).join(', ')).join('\n\n'),'text/plain');$('load').onclick=()=>$('file').click();$('file').onchange=async()=>{try{let j=JSON.parse(await $('file').files[0].text());if(j.version!==1||!F.genres[j.genre]||![1,2,4,8].includes(j.bars)||j.steps!==j.bars*16||!Number.isInteger(j.bpm)||j.bpm<60||j.bpm>220||!Array.isArray(j.tracks)||j.tracks.length!==16||!Array.isArray(j.sections)||j.sections.length!==6)throw Error('Not a valid Techno Trainwreck song');F.migrateSong(j);
 for(const section of j.sections){
  if(section.clocks&&(!Array.isArray(section.clocks)||section.clocks.length!==16||
    section.clocks.some((c,i)=>c&&(!Number.isInteger(c.steps)||c.steps<2||c.steps>j.steps||
    !window.ForgeNative.speeds.includes(c.speed)||section.notes?.[i]?.some(n=>n.step>=c.steps)))))throw Error('Invalid local sequencer clock');
 }for(let i=0;i<16;i++){let t=j.tracks[i];if(!(t.recipe?([t.soundOrigin?.kind,t.soundOrigin?.previous?.kind].includes('scratch')?window.Scratch.validateTrack(t,i):window.ForgeSynth.validateRecipe(t,i)):t.unused&&!t.presetBytes?t.soundOrigin?.kind==='unused'&&!t.notes?.length:t.presetBytes?window.ForgeLibrary.preset(t.presetBytes,t.presetVersion).machine===t.machine&&window.ForgeLibrary.preset(t.presetBytes,t.presetVersion).name===t.presetName:t.machine===F.layout[i][1])||!Array.isArray(t.notes)||!t.cc||!Number.isFinite(t.mod)||!Number.isFinite(t.phase))throw Error('Invalid track');for(const [k,v] of Object.entries(t.cc))if(!/^\d+$/.test(k)||+k<0||+k>127||!Number.isInteger(v)||v<0||v>127)throw Error('Invalid CC');for(const n of t.notes)if(!Number.isInteger(n.step)||n.step<0||n.step>=j.steps||!Array.isArray(n.pitches)||!n.pitches.length||n.pitches.some(p=>!Number.isInteger(p)||p<0||p>127)||!Number.isInteger(n.vel)||n.vel<1||n.vel>127||!Number.isFinite(n.len)||n.len<=0||n.len>128||!Number.isFinite(n.micro)||Math.abs(n.micro)>.5)throw Error('Invalid note')}for(const s of j.sections)if(!Number.isInteger(s.loops)||s.loops<1||s.loops>32||!Array.isArray(s.tracks)||s.tracks.some(t=>!Number.isInteger(t)||t<0||t>15))throw Error('Invalid arrangement');if(!Number.isFinite(j.swing)||j.swing<0||j.swing>30||!Number.isFinite(j.complexity))throw Error('Invalid modulation');if(j.sidechain)window.ForgeNative.normalizeSidechain(j.sidechain);if(j.soundSource==='procedural'&&!window.ForgeSynth.ready(j))throw Error('Invalid procedural song');stop();window.forgeResetSoundKeeps?.();song=j;$('rootNote').value=j.keySelection?.root||'auto';$('musicalScale').value=j.keySelection?.scale||'auto';$('soundSource').value=j.soundSource==='procedural'?'procedural':j.soundSource==='captured'?'captured':j.designMethod==='native-seeded'?'designed':'library';window.forgeLoadSources?.(j);window.forgeLoadSidechain?.(j.sidechain);muted.clear();selectedSection=null;$('genre').value=j.genre;genreChanged();$('bpm').value=j.bpm;$('bars').value=j.bars;$('complexity').value=j.complexity;$('swing').value=j.swing;$('modval').textContent=j.complexity+'%';$('swval').textContent=j.swing+'%';render(true);status(j.acidComparison?.kind==='groove'?'T08 comparison loaded. Groove repeats at 0, 25, 50, 75, 100 and 0% with the same filter envelope.':j.detroitComparison?'T10 comparison loaded. Groove repeats at 0, 25, 50, 75, 100 and 0% with the same key sound.':j.phraseComparison?trackLabel(j.phraseComparison.track)+' comparison loaded. Groove repeats at 0, 25, 50, 75, 100 and 0% with the same sounds.':'Song loaded.')}catch(e){status(e.message,true)}finally{$('file').value=''}};generate();

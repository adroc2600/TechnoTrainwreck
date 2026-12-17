/* Final guide data, using the same kit builder and pattern encoder as Upload.
 * No device access. Unknown destination settings stay unknown. A synthetic
 * envelope is only scratch space for projection and must never be uploaded. */
(function(root){
'use strict';
const N=root.ForgeNative||(typeof require==='function'&&require('./native'));
const B=root.ForgeLibrary||(typeof require==='function'&&require('./library'));
const S=root.ForgeSynth||(typeof require==='function'&&require('./synth'));
const KIT=89088, PRESETS=89148, NOTES=18996, LOCKS=68148;
const FX={...N.FX,...N.RUMBLE_FX};
const check=(ok,msg)=>{if(!ok)throw Error('Song projection: '+msg);};
const view=p=>new DataView(p.buffer,p.byteOffset,p.byteLength);
const label=i=>'T'+String(i+1).padStart(2,'0');

// Inverse of native.js lengthCode. One step here is a sixteenth note.
function gate(code){
 check(Number.isInteger(code)&&code>=0&&code<127,'unrecognized note length');
 return code<=14?(code+2)/16:(1+(code-14)%16/16)*2**Math.floor((code-14)/16);
}
function scratch(layout,slot){
 const p=new Uint8Array(99840), v=view(p);
 v.setUint32(0,layout); v.setUint32(KIT,0xbeefbace); v.setUint32(KIT+4,layout);
 p[88816]=slot;
 return p;
}

// Model the same rounding for a draft before hardware initialization and
// cross-check against emitted notes for a complete kit.
function planned(n){
 check([n.len,n.micro,n.vel].every(Number.isFinite),'missing gate, velocity or timing');
 const ticks=Math.max(-23,Math.min(23,Math.round(n.micro*24)))||0;
 return {step:n.step,pitches:[...n.pitches],vel:Math.max(1,Math.min(127,Math.round(n.vel))),
  len:gate(N.lengthCode(n.len)),micro:ticks/24,ticks};
}
function decodeSequence(p,tracks,steps){
 const v=view(p), rows=tracks.map(()=>new Map());
 // Extra pitches follow all principal notes. Keep chord order, even when
 // the first pitch is higher than a later one.
 for(let j=NOTES;j<LOCKS&&p[j]!==255;j+=6){
  const i=p[j], step=p[j+1], ticks=v.getInt8(j+5);
  check(i<16&&step<steps&&(p[5+i*1187+2*step]&1),'note without a trig');
  const row=rows[i], note=row.get(step)||{step,pitches:[],vel:p[j+3],len:gate(p[j+4]),ticks,micro:ticks/24};
  check(note.vel===p[j+3]&&note.len===gate(p[j+4])&&note.ticks===ticks,'inconsistent chord articulation');
  note.pitches.push(p[j+2]); row.set(step,note);
 }
 const lanes=tracks.map(()=>[]);
 for(let q=LOCKS;q<88788&&p[q]!==255;q+=258){
  const id=p[q],i=p[q+1], lock=tracks[i]?.locks.find(x=>x.id===id);
  check(lock,'unexpected automation lane');
  const values=[];
  for(let step=0;step<128;step++){
   const word=v.getUint16(q+2+step*2);
   if(word===65535)continue;
   check(rows[i].has(step),'automation without an encoded note');
   values.push({step,value:word/256});
  }
  lanes[i].push({id,name:lock.name,values});
 }
 for(const t of tracks){
  const i=t.i, notes=Array.from(rows[i].values()).sort((a,b)=>a.step-b.step);
  check(t.notes.length===notes.length&&notes.every((n,j)=>{
   const x=t.notes[j];
   return x.step===n.step&&x.len===n.len&&x.ticks===n.ticks&&x.vel===n.vel&&
    n.pitches.length===x.pitches.length&&n.pitches.every((pitch,m)=>pitch===x.pitches[m]);
  }),label(i)+' note mismatch');
  check(JSON.stringify(lanes[i])===JSON.stringify(t.locks),label(i)+' lock mismatch');
  t.notes=notes; t.locks=lanes[i];
 }
}

function voice(t,p,i,matched){
 if(!t.voiceUnison&&!t.unused&&!matched)return null;
 if(!p){
  if(t.unused)return {enabled:false,amount:2,spread:0,allocation:0};
  const u=t.voiceUnison;
  return {enabled:u.enabled,amount:u.amount,spread:u.spread,allocation:u.allocation??0};
 }
 return N.readVoice(p,i);
}
// An enabled ARP switch alone says nothing about the input or the playback
// order. Interpret only the combinations supported by the native writer.
function arp(t,notes,written,clock=null){
 const b=t.presetBytes,mode=['OFF','TRUE','UP','DOWN','CYCL'][b?.[331]]??null;
 const enabled=mode===null?null:mode!=='OFF';
 const speed=enabled?({9:'1/8',13:'1/16'}[b[332]]??null):null;
 const noteLength=enabled?({14:'1/32',30:'1/16'}[b[334]]??null):null;
 const range=enabled&&b[333]===0?1:null;
 const length=enabled&&b[335]===15?16:null;
 const steps=length&&b[336]===255&&b[337]===255?Array.from({length},(_,j)=>j+1):null;
 const offsets=length&&b.length>=354&&b.slice(338,354).every(x=>x===0)?Array(length).fill(0):null;
 const varied=new Set(notes.flatMap(n=>n.pitches)).size>1, poly=notes.some(n=>n.pitches.length>1);
 const held=notes.some(n=>new Set(n.pitches).size>1&&n.len>=2);
 const spacing=speed==='1/8'?2:speed==='1/16'?1:null;
 const playable=!!(enabled&&spacing&&steps&&offsets&&range&&notes.some(n=>
  new Set(n.pitches).size>1&&n.len>spacing));
 let type;
 if(!notes.length)type='No input trigs';
 else if(mode===null)type='ARP state unknown';
 else if(enabled)type=held?'Native ARP with held chord input':varied?'Native ARP with changing input':'Native ARP with one pitch supplied';
 else if(poly)type='Written chord input, ARP off';
 else if(varied&&written)type='Written arpeggio, ARP off';
 else type=varied?'Written pitch sequence, ARP off':'One pitch, ARP off';

 // Only draw the first traversal. Do not infer end-point repetition, resets,
 // unknown octave/step data, or rates on an unverified track time base.
 let cycle=null;
 if(playable&&noteLength&&clock?.speed===1){
  for(const [j,n] of notes.entries()){
   if(new Set(n.pitches).size<2)continue;
   const next=notes[j+1], stop=next?next.step+next.micro:clock.steps;
   const span=Math.min(n.len,stop-n.step-n.micro);
   const pitches=[...n.pitches];
   if(mode!=='TRUE')pitches.sort((a,b)=>mode==='DOWN'?b-a:a-b);
   const order=pitches.filter((_,k)=>k*spacing<span);
   if(order.length>1){cycle={step:n.step,input:n.pitches,gate:n.len,spacing,order};break;}
  }
 }
 return {mode,enabled,active:!!(enabled&&notes.length),type,speed,noteLength,range,length,steps,offsets,held,varied,playable,cycle};
}

function roleFor(a,notes,muted){
 if(muted)return 'Muted';
 if(!notes.length)return 'Unused';
 if(a.playable)return 'Arpeggio';
 if(a.active&&a.held)return 'ARP input';
 if(notes.some(n=>n.pitches.length>1))return 'Chord answer';
 return a.varied?'Melodic reply':'Pulse';
}
// The persisted layout name remains stable for migration and preset matching.
function role(song,i,muted=[]){
 const t=song.tracks[i];
 if(i!==12)return t.name;
 const notes=song.sections.flatMap((s,k)=>N.activeTracks(song,k,muted).has(i)?s.notes?.[i]||t.notes:[]).map(planned);
 return roleFor(arp(t,notes,false),notes,muted.includes(i));
}
// Local notation is authoritative. This separate straight-grid projection
// lets comparisons and density calculations include shorter track repeats.
function timeline(notes,clock){
 if(!clock?.perTrack||!clock.speed)return notes.map(n=>({note:n,position:n.step}));
 const {speed,steps,master}=clock;
 check(speed>0&&speed<=2&&steps>=1&&steps<=128&&master>=1&&master<=128,'invalid track clock');
 check(notes.every(n=>n.step<steps),'trig outside track length');
 const attacks=[];
 for(let start=0;start<master*speed;start+=steps){
  for(const note of notes){
   const position=(start+note.step)/speed;
   if(position<master)attacks.push({note,position});
  }
 }
 return attacks;
}

// Only report settings written by the encoder, carried by the captured kit,
// or available from an exact, previously verified destination snapshot.
function fxValues(song,k,muted,p,matched){
 const v=p&&view(p), base=song.kitFX;
 const captured=(song.soundSource==='captured'||song.retainCapturedMix===true)?song.capturedMix?.fx:null;
 const tail=song.rumbleDesign, active=N.activeTracks(song,k,muted);
 const useTail=N.sharedRumble(song,muted)||(tail?.kind==='native reverb-fed rumble'&&active.has(8));
 const out={};
 for(const [key,off] of Object.entries(FX)){
  const bytes=captured?.[key];
  let value=bytes?bytes[0]+bytes[1]/256:null;
  if(base&&Object.hasOwn(N.FX,key))value=base[key]??(key==='chorusVolume'?100:null);
  if(useTail&&Object.hasOwn(N.RUMBLE_FX,key))value=tail[key];
  if(v&&(matched||value!=null))value=v.getUint16(KIT+off)/256;
  out[key]=Number.isFinite(value)&&value>=0&&value<128?value:null;
 }
 return out;
}
function compressor(song,k,p,levels,matched,muted){
 const sc=N.normalizeSidechain(song.sidechain);
 const decoded=p&&N.readCompressor(p);
 if(sc?.enabled){
  const wet=song.rumbleDesign?.kind==='native reverb-fed rumble'&&!!song.rumbleDesign.duckWetFX&&
   N.activeTracks(song,k,muted).has(8)&&sc.tracks.includes(8);
  const data=decoded||{...sc,source:2,filter:64,levels,mask:sc.tracks.reduce((mask,i)=>mask|1<<i,0),routingExtra:wet?4:0};
  return {...data,levels,known:true,enabled:true,wet:!!(data.routingExtra&4)};
 }
 if(matched)return {...decoded,known:true,enabled:sc?.enabled??null,wet:!!(decoded.routingExtra&4)};
 return {known:false,enabled:sc?.enabled??null,mix:sc?0:null,tracks:[],levels,source:null,mask:null,wet:null,
  threshold:null,ratio:null,makeup:null,filter:null,attack:null,release:null,routingExtra:null};
}

// Additional names are already mapped by techno-design.js. The filter page
// depends on the machine, so suppress frequency/resonance on unknown models.
const extra={77:'Multimode filter type',85:'Filter envelope reset',86:'Amp delay',105:'Base/width routing',106:'Overdrive routing'};
const play=b=>({0:'POLY',2:'MONO',3:'MONO LEGATO'})[b?.[324]]??null;
function setup(b){
 if(!b)return {};
 const a=arp({presetBytes:b},[],false);
 const glide=[0,1].includes(b[244])&&play(b)==='MONO LEGATO'&&b[326]===100&&b[327]===2&&b[328]===0&&
  b[329]===1&&b[330]===0&&b[226]===64&&b[227]===0;
 return {filter:['Multimode','Lowpass 4'][b[245]],play:play(b),
  glide:glide?'Constant time · amount 100':null,
  arp:a.mode,speed:a.speed,gate:a.noteLength,octaves:a.range,arpLength:a.length,
  arpSteps:a.steps?'All on':null,arpOffsets:a.offsets?'All zero':null};
}
// The most recent operation determines the comparison. For a kept sound the
// original patch can predate several sequence-only edits.
function soundOrigin(t){
 const origin=t.soundOrigin;
 if(!origin)return null;
 const history=new Set();
 let source=origin;
 while(source.kind==='current'&&source.previous&&!history.has(source)){
  history.add(source); source=source.previous;
 }
 const bytes=t.presetBytes, original=origin.originalBytes;
 // The encoder canonicalizes the preset name and its padding. A change in
 // that field alone does not constitute a change in the synthesis controls.
 const named=bytes&&original&&bytes.slice(12,28).some((v,i)=>v!==original[12+i]);
 const changed=bytes&&original?bytes.some((v,i)=>(i<12||i>=28)&&v!==original[i]):
  origin.kind==='library'&&bytes&&t.nativeDesign?.changes?.some(x=>x.after===bytes[28+x.id*2]*256+bytes[29+x.id*2]&&x.before!==x.after)?true:null;
 const label=({
  scratch:'Synthesized from scratch',current:'Preserved current sound',unused:'Unused track',
  library:changed==null?'Library preset':changed?'Modified library preset':'Original library preset',
  pattern:changed==null?'Saved-pattern sound':changed?'Modified saved-pattern sound':'Original saved-pattern sound'
 })[origin.kind];
 return {label,kind:origin.kind,root:source.kind,amount:origin.amount,changed,
  name:source.originalName,slot:source.slot,sourceTrack:source.sourceTrack,
  machine:source.originalMachine,reason:origin.reason,selection:source.reason,initialized:!!source.initialized,
  automatic:source.kind==='scratch'&&source.automatic===true,witnessTrack:source.witnessTrack,
  materialized:!!bytes,nameChanged:!!named,originalLevel:origin.originalLevel,originalVoice:origin.originalVoice,
  before:setup(original),after:setup(bytes)};
}
function parameters(t){
 if(t.unused)return [];
 const b=t.presetBytes, changes=t.nativeDesign?.changes||[];
 const original=t.soundOrigin?.originalBytes;
 const fields=b?S.describePreset(t):t.recipe?S.describe(t).map(x=>({...x,known:true})):[];
 if(!b&&t.recipe)for(const id of Object.keys(extra).map(Number)){
  if(Object.hasOwn(t.recipe.params,id)&&!fields.some(x=>x.id===id))fields.push({id,value:t.recipe.params[id]});
 }
 return fields.flatMap(({id,name,known,value})=>{
  if(!known&&!extra[id]||b&&value>0x7fff)return [];
  if(b&&![0,1].includes(b[245])&&[74,75,76,77].includes(id))return [];
  if(id===77&&b?.[245]!==0)return [];
  const delta=!original&&changes.find(x=>x.id===id&&x.after===value&&x.before!==value);
  const comparable=original&&b&&(id<33||id>=73||original[244]===b[244])&&
   (![74,75,76,77].includes(id)||[0,1].includes(original[245])&&(id!==77||original[245]===0));
  const prior=comparable?original[28+2*id]*256+original[29+2*id]:delta?delta.before:null;
  const generated=!!t.recipe&&(!t.soundOrigin||t.soundOrigin.kind==='scratch')&&
   Object.hasOwn(t.recipe.params,id)&&t.recipe.params[id]===(b?value/256:value);
  return [{id,name:known?name:extra[id],value:b?value/256:value,
   generated,changed:prior!=null&&prior!==value,before:prior!=null&&prior<=0x7fff?prior/256:null}];
 });
}
function describe(t,i,song,context,patterns,record,muted){
 const rows=patterns.map(x=>x.tracks[i]),active=rows.some(x=>x.active);
 const events=rows.flatMap(x=>x.notes);
 const b=record?.bytes??t.presetBytes;
 t={...t,presetBytes:b,machine:record?.machine??t.machine};
 const params=parameters(t),origin=soundOrigin(t);
 const kept=origin?origin.kind==='current':!!(t.keptSound||song.keptSoundTracks?.includes(i));
 const modified=origin?origin.changed===true:!!b&&(!!t.nativeDesign?.changes?.some(x=>x.after===b[28+x.id*2]*256+b[29+x.id*2]&&x.before!==x.after)
  ||!!t.nativeDesign?.byteChanges?.some(x=>x.after===b[x.offset]&&x.before!==x.after));
 const manual=t.presetSelection?.reason==='Manual role override';
 const source=origin?origin.label:kept?'Kept sound':t.recipe?'Generated sound':!b?'Unassigned':modified?'Modified preset':
  manual?'Manual override':song.soundSource==='captured'?'Captured preset':t.presetMigration?'Migrated preset':'Unchanged preset';
 const arpState=arp(t,events,i===12&&(song.arpInputTrack===12||!!song.arpPlan));
 const playMode=play(b),glide=setup(b).glide?true:null;
 const voices=rows.map(x=>x.voice);
 const sameVoice=voices.every(x=>JSON.stringify(x)===JSON.stringify(voices[0]));
 return {i,name:i===12?roleFor(arpState,events,muted.includes(i)):t.name,machine:t.unused?'—':record?.machine??t.machine,presetName:t.unused?null:record?.name??t.presetName??null,
  active,muted:muted.includes(i),source,kept,modified,selectedKeep:!!context.keptTracks?.includes(i),
  origin,changed:context.changedTracks?.includes(i)??null,sequence:!active?'Inactive':
   (t.sequenceOrigin?t.sequenceOrigin==='retained':song.soundSourceSwap)?'Retained sequence':'Generated sequence',
  voice:sameVoice?voices[0]:null,arp:arpState,parameters:params,playMode,glide,filter:b?.[245]===1?'Lowpass 4':null};
}

function project(song,context={}){
 check(song?.tracks?.length===16&&song.sections?.length>0&&song.sections.length<=6,'require 16 tracks and one to six patterns');
 const bank=Number.isInteger(context.bank)&&context.bank>=0&&context.bank<8?context.bank:0;
 const muted=[...new Set(context.muted||[])], slots=N.destinationSlots(bank), warnings=[];
 const count=song.tracks.filter(t=>t.presetBytes).length;
 const drafting=song.tracks.every(t=>t.presetBytes||t.soundOrigin?.kind==='unused'||
  (soundOrigin(t)?.root==='scratch'&&t.recipe));
 check(count===16||drafting||(count===0&&!song.tracks.some(t=>t.soundOrigin)),'incomplete native kit');
 const serialized=count===16,keyboardPlan=N.keyboardPlan(song);
 const layout=serialized?B.preset(song.tracks[0].presetBytes).version+1:null;
 if(serialized)check([3,4].includes(layout),'unsupported kit format');
 else warnings.push('Draft only. The sequencer uses projected timing. Some or all sound records still need initialization.');
 let records;
 const patterns=song.sections.map((s,k)=>{
  const slot=slots[k],name=N.bank(slot),active=N.activeTracks(song,k,muted);
  let p=null,matched=false,verified=!!(serialized&&context.verifiedSlots?.includes(name)&&context.failedSlot!==name);
  if(serialized){
   const build=base=>N.build(base,B.makeKit(base,song),song,k,slot,muted);
   if(verified&&context.expectedBank){
    const prior=context.expectedBank.get(slot);
    if(prior&&prior.length===99840&&view(prior).getUint32(0)===layout&&prior[88816]===slot){
     p=build(Uint8Array.from(prior));
     matched=N.verify(p,prior);
    }
    if(!matched){
     warnings.push(name+' differs from the available upload snapshot. Verification does not apply.');
     verified=false; p=null;
    }
   }
   p=p||build(scratch(layout,slot));
   if(!records)records=song.tracks.map((_,i)=>B.preset(p.slice(PRESETS+359*i,PRESETS+359*(i+1)),layout-1));
  }
  const v=p&&view(p), steps=v?v.getUint16(88808):song.steps;
  check(steps===song.steps&&steps>=1&&steps<=128,'invalid pattern length');
  const base=(song.soundSource==='captured'||song.retainCapturedMix===true)?song.capturedMix?.levels:song.mixLevels;
  const levels=song.tracks.map((_,i)=>{
   if(!active.has(i))return 0;
   if(base==null&&!matched)return null;
   return v?v.getUint16(KIT+28+i*2,true):base[i];
  });
  const tracks=song.tracks.map((t,i)=>{
   const data=active.has(i)?s.notes?.[i]||t.notes:[];
   const notes=data.map(planned).sort((a,b)=>a.step-b.step);
   const lanes=data.length&&(t.presetBytes||t.recipe)?N.planLocks(t,song,k,i,data):[];
   const locks=lanes.filter(l=>l.values.length).map(({id,name,values})=>({id,name,
    values:values.map(x=>({step:x.step,value:x.value})).sort((a,b)=>a.step-b.step)}));
   const perTrack=!!s.clocks?.some(Boolean);
   const clock=p?N.clock(p,i):{master:steps,steps,speed:1,perTrack,change:perTrack?1:null,...s.clocks?.[i]};
   const keyboard=p?N.keyboard(p,i):null;
   // A local projection uses an empty scratch destination. Its zero bytes
   // cannot tell us what CONFIG or an untouched SCALE will be on hardware.
   if(keyboard&&!matched){
    keyboard.rootPerTrack=keyboard.scalePerTrack=null;
    if(!keyboardPlan.root)keyboard.root=null;
    if(!keyboardPlan.scale)keyboard.scale=null;
   }
   return {i,active:active.has(i),level:levels[i],notes,locks,clock,keyboard,voice:voice(t,p,i,matched)};
  });
  if(p)decodeSequence(p,tracks,steps);
  for(const t of tracks){
   t.timeline=timeline(t.notes,t.clock);
   t.arp=arp(records?.[t.i]?{presetBytes:records[t.i].bytes}:song.tracks[t.i],t.notes,
    t.i===12&&(song.arpInputTrack===12||!!song.arpPlan),t.clock);
  }
  const fx=fxValues(song,k,muted,p,matched), comp=compressor(song,k,p,levels,matched,muted);
  return {k,slot:name,name:s.name,loops:s.loops,steps,bpm:v?v.getUint32(88804)/120:song.bpm,swing:p?p[88812]:song.swing,
   verified,matched,tracks,fx,compressor:comp};
 });
 const tracks=song.tracks.map((t,i)=>describe(t,i,song,context,patterns,records?.[i],muted));
 const key={root:song.root,name:song.harmonyScale?.name,notes:song.harmonyScale?.notes||[],
  panel:song.harmonyScale?.panel??null,keyboardPlan};
 return {serialized,bank,muted,warnings,tracks,patterns,key};
}
root.SongState={project,gate,parameters,arp,role,timeline,soundOrigin};
if(typeof module!=='undefined')module.exports=root.SongState;
})(typeof window!=='undefined'?window:globalThis);

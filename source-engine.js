/* Resolve only requested sounds and sequences, entirely before touching the live song. */
(function(root){
'use strict';
const F=root.Forge||require('./engine'), B=root.ForgeLibrary||require('./library'),
 S=root.ForgeSynth||require('./synth'), Scratch=root.Scratch||require('./scratch');
const all=Array.from({length:16},(_,i)=>i), copy=structuredClone;
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const label=i=>'T'+String(i+1).padStart(2,'0');
const levels=s=>s?.capturedMix?.levels??s?.mixLevels;
const voice=()=>({enabled:false,amount:2,spread:0,allocation:0,why:'Dynamic allocation leaves voices available to the chord and sustained parts.'});
function selection(values){
 const set=new Set(values);
 for(const i of set)check(all.includes(i),'Invalid destination track');
 return set;
}
function origin(kind,t,amount,reason,extra={}){
 return {kind,amount,reason,originalName:t.presetName,originalMachine:t.machine,
  originalBytes:t.presetBytes?.slice()??null,initialized:false,...extra};
}
function keep(t,level){
 const previous=t.soundOrigin?.kind==='current'?t.soundOrigin.previous:t.soundOrigin;
 return origin('current',t,'preserve','The current sound was explicitly retained.',{
  previous,originalVoice:copy(t.voiceUnison),originalLevel:level});
}
// Recover the existing native-seeded baseline by undoing its recorded changes.
// Only accept an exact match when a pool is available, including name and tags.
function describeLegacy(song,pool=[],kept=[],sequences='generated'){
 const byKey=new Map(pool.map(p=>[B.recordKey(p),p]));
 song.tracks.forEach((t,i)=>{
  if(!t.presetBytes)return;
  t.sequenceOrigin=sequences;
  if(kept.includes(i)){t.soundOrigin=keep(t,levels(song)?.[i]);return;}
  if(song.soundSource==='captured'){
   t.soundOrigin=origin('pattern',t,'preserve','Ordered sound from the selected genre kit.',{
    slot:song.capturedSource?.slot,sourceTrack:song.capturedSource?.sourceTracks?.[i]??i+1,originalVoice:copy(t.capturedVoice),originalLevel:levels(song)?.[i]});
  }else if(song.soundSource==='library'){
   const b=t.presetBytes.slice();
   for(const d of t.nativeDesign?.changes||[]){
    b[28+2*d.id]=d.before>>8;b[29+2*d.id]=d.before&255;
   }
   for(const d of t.nativeDesign?.byteChanges||[])b[d.offset]=d.before;
   if(t.nativeDesign?.originalNameBytes)b.splice(12,16,...t.nativeDesign.originalNameBytes);
   const p=byKey.get(B.recordKey(B.preset(b)));
   const original=p?.bytes.every((x,j)=>x===b[j])?b:t.nativeDesign?null:b;
   t.soundOrigin=origin('library',t,t.nativeDesign?'redesign':'preserve',
    t.presetSelection?.reason||'Compatible library sound.',{originalBytes:original,originalName:p?.name||t.nativeDesign?.seed||t.presetName});
  }
 });
 return song;
}
// Use only continuous controls in known pages. Leave operator ratios, oscillator
// tables, mode switches, modulation routes and all unrecognized words intact.
const toneFields={
 'FM Tone':[37,39,40,44,46,48,50],
 'Wavetone':[37,38,43,44,46,50,51],
 'FM Drum':[34,35,36,38,41,44,45,48,53,54,55,56],
 'Swarmer':[34,37,39,40]
};
function adjust(song,i,t,amount,seed){
 if(amount==='preserve')return;
 const design=Scratch.designFor(song,i,t.machine,seed),target=design.params;
 const b=t.presetBytes, fields=S.describePreset(t),subtle=amount==='subtle';
 const filter=[0,1].includes(b[245]);
 const candidates=new Set([93,94,104]);
 if([0,256].includes(fields[97].value))candidates.add(89);
 if(filter)for(const id of [74,75,76,79])candidates.add(id);
 if(!subtle){
  for(const id of [...toneFields[t.machine],87,92,95,96])candidates.add(id);
  if(fields[97].value===256)for(const id of [90,91])candidates.add(id);
  if(filter)for(const id of [78,80,81,83,84])candidates.add(id);
 }
 const changes=[];
 for(const {id,name,value:before,known} of fields){
  if(!candidates.has(id)||!known||before>0x7fff||!Number.isInteger(target[id])||target[id]<0||target[id]>127)continue;
  // Let the cutoff contour do more work at the top of the range.
  // Keep low-frequency attacks stable and retain the source modulation matrix.
  const contour=!([0,7,8].includes(i))&&id===76;
  const degree=contour?Math.round(song.complexity/25):0;
  const emphasis=degree>=3?(target[id]>=64?1:-1)*(degree-2)*3:0;
  const goal=Math.max(0,Math.min(127,target[id]+emphasis))*256,delta=goal-before;
  // Restrict level increases and avoid adding wet low end to the kick.
  const cap=256*(subtle?4:id===96?8:id===75?14:24);
  const step=Math.max(-cap,Math.min(cap,Math.round(delta*(subtle ? .14 : .58)/256)*256));
  const after=Math.max(0,Math.min(0x7fff,before+step));
  if(before===after||i===0&&[92,93,94].includes(id)&&step>0)continue;
  b[28+2*id]=after>>8;b[29+2*id]=after&255;
  changes.push({id,name,before,after});
 }
 t.nativeDesign={seed:t.presetName,changes,why:'Move the '+t.name+' envelope and spectrum toward the '+song.genre+' target while retaining the source machine and modulation routing.'};
 t.soundVariant=amount==='subtle'?'Subtle genre edits':'Genre redesign';
}
function imported(song,i,p,source,seed){
 const t={name:song.tracks[i].name,machine:p.machine,presetName:p.name,presetVersion:p.version,
  presetBytes:p.bytes.slice(),voiceUnison:copy(p.voiceUnison??voice()),mod:0,cc:{},phase:0};
 check((i===12&&p.bytes[331]<=4)||!p.bytes[331],'Active or unknown ARP mode is only permitted on T13. Choose an ARP-off sound.');
 if(p.migration)t.presetMigration={sourceVersion:p.sourceVersion,method:p.migration};
 t.presetSelection=p.selection||{role:t.name,reason:'Selected by source slot and physical track.'};
 t.soundOrigin=origin(source.kind,t,source.amount,t.presetSelection.reason,source.kind==='pattern'?{
  slot:source.slot,sourceTrack:p.sourceTrack,originalLevel:p.level,originalVoice:copy(p.voiceUnison)
 }:{});
 adjust(song,i,t,source.amount,seed);
 for(const [cc,id] of [[16,74],[17,75],[81,104],[30,93],[31,94]])t.cc[cc]=t.presetBytes[28+id*2];
 return t;
}
function request(config,i){
 const row=config.rows?.[i]||{},base=config.mode==='hybrid'?config.hybridBase||'scratch':config.mode;
 const kind=row.kind&&row.kind!=='follow'?row.kind:base;
 const amount=row.amount&&row.amount!=='follow'?row.amount:config.amount||'preserve';
 check(['pattern','library','scratch','current','unused'].includes(kind),label(i)+' unsupported source');
 check(['preserve','subtle','redesign'].includes(amount),label(i)+' unsupported modification amount');
 return {kind,amount,slot:String(row.slot||config.slot||'').trim().toUpperCase(),sourceTrack:row.sourceTrack??i+1};
}
function sourceSlots(song){
 const slots=new Set();
 if(song?.capturedSource?.slot)slots.add(song.capturedSource.slot);
 for(const t of song?.tracks||[]){
  const o=t.soundOrigin;
  if(o?.slot)slots.add(o.slot);
  if(o?.previous?.slot)slots.add(o.previous.slot);
 }
 return [...slots];
}
function silence(t,carrier,v){
 const blank={name:t.name,unused:true,notes:[],mod:0,phase:0,cc:{},voiceUnison:voice(),
  sequenceOrigin:'unused',soundOrigin:{kind:'unused',amount:'preserve',reason:'No trigs, locks or active mixer level.'}};
 // The native kit always has 16 records. A carrier is inert, never a requested sound.
 if(carrier){
  const p=B.preset(carrier,v);p.bytes[331]=0;
  Object.assign(blank,{presetBytes:p.bytes,presetVersion:v,machine:p.machine,presetName:p.name});
 }else blank.machine=t.machine;
 return blank;
}
function sequence(result,i,from){
 const t=result.tracks[i],original=from?.tracks[i];
 t.notes=copy(original?.notes||[]);
 for(const [k,s] of result.sections.entries()){
  const donor=from?.sections[k],active=donor?.tracks.includes(i);
  s.notes??=result.tracks.map(x=>copy(x.notes));
  s.notes[i]=copy(donor?.notes?.[i]??original?.notes??[]);
  if(s.clocks||donor?.clocks?.[i]){
   s.clocks??=Array(16).fill(null);
   s.clocks[i]=copy(donor?.clocks?.[i]??null);
   if(!s.clocks.some(Boolean))delete s.clocks;
  }
  if(active&&!s.tracks.includes(i))s.tracks.push(i);
  if(!active)s.tracks=s.tracks.filter(j=>j!==i);
  s.tracks.sort((a,b)=>a-b);
 }
}
function balance(song,editable){
 const mix=levels(song),voices=song.tracks.map(t=>t.voiceUnison);
 const reserved=voices.reduce((n,u)=>n+(u?.allocation||0),0);
 check(reserved<=16,'Saved sounds reserve more than 16 voices. Reduce duplicate reservations or change the source.');
 const lockedLow=[0,7,8].filter(i=>!editable.has(i)&&!song.tracks[i].unused&&mix[i]>=84);
 const limits=new Map([[0,94],[7,88],[8,62]]);
 const notes=[];
 for(const i of editable){
  const t=song.tracks[i];
  if(t.unused)continue;
  const cap=limits.get(i);
  if(cap&&lockedLow.length){
   const target=cap-(i===8?12:0);
   if(mix[i]>target){mix[i]=target;notes.push(label(i)+' level limited to '+target+' beside '+lockedLow.map(label).join(', ')+'.');}
  }
  if(t.voiceUnison?.enabled&&voices.some((u,j)=>!editable.has(j)&&u?.enabled)){
   t.voiceUnison=voice();notes.push(label(i)+' uses one voice per note beside a retained unison part.');
  }
 }
 let peak=0;
 for(const [k,s] of song.sections.entries()){
  const counts=new Map();
  for(const i of s.tracks)for(const n of F.timedNotes(song,i,k)){
   const u=song.tracks[i].voiceUnison;
   const cost=(u?.enabled?Math.max(2,u.amount):1)*n.pitches.length;
   counts.set(n.step,(counts.get(n.step)||0)+cost);
  }
  peak=Math.max(peak,...counts.values());
 }
 if(peak>16)notes.push('The busiest step requests up to '+peak+' voices before releases. Check stealing on the hardware.');
 song.sourceBalance={reserved,peak,notes};
}

// If the final T13 sound has no arpeggiator, use the newly composed chord
// tones as separate steps. Never rewrite a retained or hand-edited pattern.
function writeCycle(notes,steps){
 return notes.flatMap((n,j)=>{
  if(n.pitches.length===1)return [n];
  const end=Math.min(steps,notes[j+1]?.step??steps,n.step+Math.ceil(n.len));
  return n.pitches.slice(0,end-n.step).map((pitch,index)=>({
   ...n,step:n.step+index,pitches:[pitch],len:.65
  }));
 });
}
function resolve(current,opts){
 const {config,version=3,library=[],kits={},initializers,overrides={},newSong}=opts;
 const sound=selection(opts.soundTracks??all), seq=selection(opts.sequenceTracks??(newSong?all:[]));
 const locks=selection(opts.keep||[]),fixed=selection(opts.keepSequences||[]);
 const requests=all.map(i=>request(config,i));
 const changing=all.filter(i=>sound.has(i)&&!locks.has(i)&&requests[i].kind!=='current');
 const chosen=new Set(changing);
 const replacing=all.filter(i=>seq.has(i)&&!fixed.has(i));
 const regenerate=new Set(replacing);
 const needOld=changing.length<16||replacing.length<16;
 if(needOld)check(current?.trackLayout===F.layoutId,'Generate a current song before retaining tracks.');
 if(newSong&&replacing.length<16)check(newSong.bars===current.bars,'Keep the current bar length or release the sequence locks.');
 const baseline=newSong||current, soundSeed=opts.soundSeed??baseline.soundSeed??baseline.seed;
 const key=!newSong||replacing.length<16?current:null;
 const fresh=F.generate({genre:baseline.genre,seed:opts.sequenceSeed??baseline.seed,bars:baseline.bars,
  bpm:baseline.bpm,swing:baseline.swing,complexity:baseline.complexity,root:baseline.root,scale:baseline.scale??baseline.harmonyScale?.name,retainKey:key});
 if(baseline.sidechain)fresh.sidechain=copy(baseline.sidechain);
 const required=changing.filter(i=>requests[i].kind==='scratch');
 // A sound-only reroll cannot create the input required by the native arp.
 const allowArp=regenerate.has(12)||current?.sections.some(s=>s.tracks.includes(12)&&
  s.notes?.[12]?.some(n=>n.pitches.length>1&&n.len>=2));
 // Both and Generate also reroll sounds. Only requested, unlocked scratch
 // rows compare against the previous palette, independently of note locks.
 const candidate=Scratch.create(S.plan(fresh),{version,soundSeed,required,allowArp,previous:current?.tracks});
 const result=copy(newSong?candidate:current);
 if(!newSong&&result.soundSource==='captured')result.retainCapturedMix=true;
 result.mixLevels??=copy(candidate.mixLevels);
 if(changing.length)result.soundSeed=soundSeed;
 result.preservePresetSounds=true;
 const previous=levels(current), mix=levels(result),used=new Set();
 const compat=changing.some(i=>requests[i].kind==='library')?B.compatibility(library,version,true):null;
 const editables=new Set();
 for(const i of all){
  const source=requests[i],old=current?.tracks[i],regrow=regenerate.has(i);
  const change=chosen.has(i),explicit=locks.has(i)||sound.has(i)&&source.kind==='current';
  if(!newSong&&!sound.has(i)&&!regrow)continue;
  try{
   let t;
   if(!change){
    check(old?.unused||old?.presetBytes||old?.soundOrigin&&old.recipe,'No current sound to retain. Assign a sound first.');
    if(old.presetBytes)B.preset(old.presetBytes,version);
    t=copy(old);
    if(!old.unused){
     if(explicit||regrow){
      t.keptSound=true;t.soundOrigin=keep(t,previous?.[i]);
     }
    }
    if(previous)mix[i]=previous[i];
   }else if(source.kind==='unused'){
    check(!fixed.has(i)||current.tracks[i].unused,
     'A locked sequence cannot be erased. Release Keep sequence first.');
    t=silence(candidate.tracks[i],null,version);
    mix[i]=0;
   }else if(source.kind==='scratch'){
    t=copy(candidate.tracks[i]);editables.add(i);
   }else{
    let p;
    if(source.kind==='pattern'){
     const kit=kits[source.slot];
     check(kit&&kit.sourceSlot===source.slot,'Capture or import saved pattern '+(source.slot||'(missing slot)')+' first.');
     p=B.captureSound(kit,version,source.sourceTrack);
     check(p.voiceUnison,'Legacy capture lacks voice settings. Recapture '+source.slot+' for individual transfers.');
    }else p=B.selectSound(library,baseline,i,version,overrides[i],soundSeed,{compat,used});
    t=imported(candidate,i,p,source,soundSeed);
    if(source.kind==='library'&&source.amount!=='preserve')editables.add(i);
   }
   if(change&&!t.unused&&(newSong||old?.unused||!Number.isInteger(mix[i])))mix[i]=candidate.mixLevels[i];
   result.tracks[i]=t;
   if(t.unused){
    sequence(result,i,null);mix[i]=0;continue;
   }
   if(newSong||regrow)sequence(result,i,regrow?candidate:current);
   else if(change)t.notes=copy(old.notes);
   t.sequenceOrigin=regrow?'generated':'retained';
   if(regrow)t.sequenceSeed=fresh.seed;
   else if(old?.sequenceSeed!=null)t.sequenceSeed=old.sequenceSeed;
   // Locks are events in the destination sequence, independent of the source patch.
   const locksPresent=result.sections.some(s=>s.notes?.[i]?.some(n=>Number.isInteger(n.cutoffLock)));
   if(locksPresent&&(!t.presetBytes||[0,1].includes(t.presetBytes[245]))){
    t.melodicDesign??={filterLock:true};result.transitionDesign??={sharedFX:false};
   }else if(t.presetBytes&&![0,1].includes(t.presetBytes[245])){
    check(!(locksPresent&&fixed.has(i)),'This filter cannot reproduce the locked cutoff events. Choose a compatible sound.');
    delete t.melodicDesign;
   }
   if(regrow||newSong){
    result.harmonyChords??={};
    const reference=regrow?candidate:current;
    if(reference.harmonyChords?.[i])result.harmonyChords[i]=copy(reference.harmonyChords[i]);
    else delete result.harmonyChords[i];
    if(i===12){
     if(reference.arpDecision)result.arpDecision=copy(reference.arpDecision);else delete result.arpDecision;
     if(reference.arpPlan)result.arpPlan=copy(reference.arpPlan);
     else delete result.arpPlan;
     if(reference.arpInputTrack===12&&t.presetBytes?.[331]!==0)result.arpInputTrack=12;
     else{
      delete result.arpInputTrack;
      if(regrow&&reference.arpInputTrack===12){
       delete result.harmonyChords[i];
       t.notes=writeCycle(t.notes,result.steps);
       for(const s of result.sections)s.notes[i]=writeCycle(s.notes[i],result.steps);
      }
     }
    }
   }
  }catch(e){throw Error(label(i)+' · '+e.message);}
 }
 // Bind scratch voices after resolving the actual sources, locks and note
 // rows. In particular, T13 must use the available voices and held inputs of
 // this arrangement, even on a sound-only reroll.
 if(initializers&&required.length){
  const built=Scratch.materialize(result,initializers,version,required,opts.allowTone);
  for(const i of required)result.tracks[i]=built.tracks[i];
  const t=result.tracks[12];
  if(required.includes(12)&&result.arpInputTrack===12&&!t.presetBytes[331]){
   if(regenerate.has(12)){
    t.notes=writeCycle(t.notes,result.steps);
    for(const s of result.sections)s.notes[12]=writeCycle(s.notes[12],result.steps);
    if(result.harmonyChords)delete result.harmonyChords[12];
   }
   result.arpDecision={why:regenerate.has(12)?'The final voice budget favors a written answer.':'The retained sequence stays intact with ARP off.'};
  }
 }
 let carrier;
 if(result.tracks.some(t=>t.unused&&!t.presetBytes)){
  if(initializers){B.validateInitializers(initializers,version,[]);carrier=initializers.records['FM Tone']?.bytes??Object.values(initializers.records)[0].bytes;}
  carrier??=result.tracks.find(t=>t.presetBytes)?.presetBytes;
  for(const [i,t] of result.tracks.entries())if(t.unused&&!t.presetBytes){
   result.tracks[i]=silence(t,carrier,version);
   if(initializers)result.tracks[i].soundOrigin.slot=(initializers.records['FM Tone']??Object.values(initializers.records)[0]).sourceSlot??initializers.sourceSlot;
  }
 }
 if(newSong||changing.length){
  const onlyScratch=result.tracks.every(t=>t.soundOrigin?.kind==='scratch');
  result.soundSource=onlyScratch?'scratch':'hybrid';
  result.designMethod=result.soundSource;
  delete result.presetSelection;
  if(chosen.has(8)&&requests[8].kind==='scratch'&&candidate.rumbleDesign)result.rumbleDesign=Scratch.tail(result);
  else if(chosen.has(8)||newSong)delete result.rumbleDesign;
  if(result.transitionDesign&&!result.rumbleDesign)result.transitionDesign.sharedFX=false;
 }
 if(!newSong&&replacing.length){
  delete result.acidComparison;delete result.detroitComparison;delete result.phraseComparison;
 }
 if(chosen.has(7))delete result.acidComparison;
 if(chosen.has(9))delete result.detroitComparison;
 if(chosen.has(result.phraseComparison?.track))delete result.phraseComparison;
 if(result.tracks[12].unused||result.tracks[12].presetBytes?.[331]===0)delete result.arpInputTrack;
 if(result.tracks[12].unused)delete result.arpPlan;
 for(const [i,t] of result.tracks.entries()){
  if(t.unused&&result.harmonyChords)delete result.harmonyChords[i];
  if(!t.unused&&!t.presetBytes&&!t.soundOrigin)throw Error(label(i)+' has no sound. Generate with complete source settings first.');
 }
 result.keptSoundTracks=all.filter(i=>result.tracks[i].keptSound);
 if(newSong||sound.size)result.sourceConfig=copy(config);
 (root.Rhythms||require('./Resources/rhythms')).fitGates(result,replacing);
 balance(result,editables);
 if(result.rumbleDesign)result.rumbleDesign.trackLevel=mix[8];
 return result;
}
function bindDraft(song,initializers,version,allowTone=false){
 const result=Scratch.materialize(song,initializers,version,undefined,allowTone);
 for(const [i,t] of result.tracks.entries()){
  if(t.unused&&!t.presetBytes){
   const record=initializers.records['FM Tone']??Object.values(initializers.records)[0];
   result.tracks[i]=silence(t,record.bytes,version);
   result.tracks[i].soundOrigin.slot=record.sourceSlot??initializers.sourceSlot;
  }else{
   check(t.presetBytes&&t.presetVersion===version,label(i)+' is missing a compatible native record.');
  }
 }
 return result;
}
root.SourceEngine={request,resolve,sourceSlots,describeLegacy,bindDraft};
if(typeof module!=='undefined')module.exports=root.SourceEngine;
})(typeof window!=='undefined'?window:globalThis);

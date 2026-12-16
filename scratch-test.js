/* Software-only records with recognizable unmapped bytes. No hardware,
 * private captures, default values or installed library are loaded. */
'use strict';
const assert=require('node:assert/strict');
const F=require('./engine'),N=require('./native'),S=require('./synth'),B=require('./library');
const X=require('./scratch'),Styles=require('./style-rules');
const {profiles}=require('./Resources/synthesis');
function empty(version,slot=116){
 const p=new Uint8Array(99840),d=new DataView(p.buffer);
 d.setUint32(0,version+1);d.setUint32(89088,0xbeefbace);d.setUint32(89092,version+1);
 p[88816]=slot;p.fill(255,18996,68148);
 for(let q=68148;q<88788;q+=258)p[q]=p[q+1]=255;
 for(let i=0;i<16;i++){
  const o=89148+359*i;
  d.setUint32(o,0xbeefbace);d.setUint32(o+4,version);d.setUint32(o+355,0xbacef00c);
  p.set(Buffer.from('PRESET '+(i+1)),o+12);
  p[o+244]=(i+1)%4;p[o+247]=i+11;p[o+354]=i+21;
  d.setUint16(o+28+2*73,0x0137+i);
 }
 return p;
}
function plan(genre,seed,complexity,bars=4,bpm=F.genres[genre].bpm){
 return S.plan(F.generate({genre,seed,bars,bpm,complexity}));
}
function checkRecipe(t,i,init){
 const {originalMachine,originalName,sourceTrack,originalBytes,slot,initialized}=t.soundOrigin;
 assert.equal(initialized,true);assert.equal(slot,'H05');
 assert.equal(originalMachine,t.machine);assert.equal(originalName,'PRESET '+sourceTrack);
 assert.equal(sourceTrack,init.records[t.machine].sourceTrack);
 assert.deepEqual(originalBytes,init.records[t.machine].bytes);
 const bytes=t.presetBytes,rec=B.preset(bytes,init.version);
 assert.equal(rec.machine,t.machine);assert.equal(rec.name,t.presetName);
 assert.equal(t.recipe.engine,bytes[244]);
 assert.equal(bytes[245],1);
 assert.equal(bytes[247],originalBytes[247]);assert.equal(bytes[354],originalBytes[354]);
 assert.ok(!bytes[331]||i===12&&t.nativeArp);
 const decoded=S.describePreset(t);
 for(const [id,val] of Object.entries(t.recipe.params)){
  assert.ok(Number.isInteger(val)&&val>=0&&val<=127);
  assert.ok(decoded[id].known,decoded[id].name);
  assert.equal(decoded[id].value,val*256,decoded[id].name);
 }
 for(const {id,value} of decoded){
  if(!Object.hasOwn(t.recipe.params,id))assert.equal(value,originalBytes[28+id*2]*256+originalBytes[29+id*2]);
 }
}
function roundTrip(song,version){
 const pattern=empty(version),kit=B.makeKit(pattern,song);
 for(const [k,section] of song.sections.entries()){
  pattern[88816]=k;
  const raw=N.build(pattern,kit,song,k,k),decoded=N.parse(N.frame(80,k,raw),k);
  assert.ok(N.verify(raw,decoded));
  const capture=B.captureKit(decoded,version);
  song.tracks.forEach((t,i)=>{
   assert.deepEqual(capture.presets[i],t.presetBytes);
   assert.equal(capture.levels[i],section.tracks.includes(i)?song.mixLevels[i]:0);
   const v=capture.voices[i];
   assert.equal(v.enabled,t.voiceUnison.enabled);
   if(v.enabled)assert.equal(v.amount,2);
   for(const lock of N.planLocks(t,song,k,i)){
    assert.equal(lock.id,74);
    const row=Array.from({length:80},(_,j)=>68148+j*258).find(o=>decoded[o]===74&&decoded[o+1]===i);
    assert.ok(row);
    for(const {step,value} of lock.values)assert.equal(decoded[row+2+2*step],value);
   }
  });
 }
}
assert.deepEqual(Object.keys(profiles).sort(),Object.keys(F.genres).sort());
const sets={};
for(const version of [2,3]){
 const p=empty(version),before=p.slice();
 sets[version]=B.captureInitializers(p,version,116);
 assert.deepEqual(p,before);
}
const original=structuredClone(sets);
const source=plan('Acid Techno',19,75),snapshot=structuredClone(source);
const draft=X.create(source),initializers=sets[3],bound=X.create(source,{initializers});
assert.deepEqual(source,snapshot);
assert.deepEqual(draft.sections,bound.sections);
assert.deepEqual(X.materialize(JSON.parse(JSON.stringify(draft)),initializers),bound);
assert.ok(draft.tracks.every(t=>t.recipe&&!t.presetBytes&&!t.soundOrigin.initialized&&t.soundOrigin.originalBytes===null));
assert.throws(()=>B.makeKit(empty(3),draft),/Invalid preset/);
const partial=X.create(source,{initializers,required:[7]});
assert.deepEqual(partial.tracks.filter(t=>t.presetBytes),[bound.tracks[7]]);
assert.deepEqual(X.materialize(partial,initializers),bound);
assert.deepEqual(X.materialize(bound,initializers),bound);
const rerolled=X.create(source,{previous:draft.tracks,soundSeed:draft.soundSeed});
assert.ok(rerolled.tracks.every((t,i)=>JSON.stringify(t.recipe.params)!==JSON.stringify(draft.tracks[i].recipe.params)));
assert.deepEqual(X.materialize(rerolled,initializers),X.create(source,{previous:draft.tracks,initializers}));
for(const mutate of [
 t=>{t.recipe.params[74]=128;},t=>{t.recipe.params[73]=1;},t=>{t.recipe.setup[244]=2;},
 t=>{t.recipe.params[74]++;},t=>{t.recipe.engine=3;},t=>{t.machine='Swarmer';},t=>{t.presetName='FOREIGN';}
]){
 const bad=structuredClone(draft);mutate(bad.tracks[7]);
 assert.throws(()=>X.materialize(bad,initializers),/T08.*recipe/);
}
let held;
for(let seed=1;seed<=20&&!held;seed++){
 const song=X.create(plan('Detroit',seed,75));
 if(song.arpInputTrack===12)held=song;
}
assert.ok(held);
const programmed=X.materialize(held,initializers);
assert.ok(programmed.tracks[12].nativeArp&&programmed.tracks[12].presetBytes[331]>0);
assert.deepEqual(programmed.sections,held.sections);
assert.deepEqual(programmed.tracks.map(t=>t.voiceUnison),held.tracks.map(t=>t.voiceUnison));
const kept=held.tracks[12];
kept.soundOrigin={kind:'current',previous:kept.soundOrigin,originalBytes:null};
kept.keptSound=true;held.soundSeed=0x318;
const retained=X.materialize(held,initializers,3,[12]);
assert.deepEqual(retained.tracks[12].presetBytes,programmed.tracks[12].presetBytes);
assert.deepEqual(retained.tracks[12].soundOrigin.originalBytes,programmed.tracks[12].presetBytes);
assert.deepEqual(retained.tracks[12].soundOrigin.previous,programmed.tracks[12].soundOrigin);
assert.equal(retained.tracks.filter(t=>t.presetBytes).length,1);
const oneMachine=empty(3);
for(let i=0;i<16;i++)oneMachine[89148+359*i+244]=1;
const waveOnly=B.captureInitializers(oneMachine,3,116,['Wavetone']);
assert.deepEqual(X.create(source,{initializers:waveOnly,required:[7]}).tracks[7],bound.tracks[7]);
assert.throws(()=>X.create(source,{initializers:waveOnly}),/T01.*FM Drum/);
for(const [k,sec] of draft.sections.entries())for(const i of sec.tracks)
 assert.deepEqual(N.planLocks(draft.tracks[i],draft,k,i),N.planLocks(bound.tracks[i],bound,k,i));
assert.throws(()=>X.create(source,{initializers,version:2}),/layout|version/);
assert.throws(()=>X.create(source,{initializers,required:[16]}),/track/);
assert.throws(()=>X.designFor(source,0,'MIDI'),/machine/);
assert.throws(()=>X.designFor({...source,complexity:101},0),/depth/);
const invalid=structuredClone(initializers);invalid.records.Wavetone.bytes[80]^=1;
assert.throws(()=>X.create(source,{initializers:invalid}),/checksum/);
const protectedTemplate=empty(3);protectedTemplate[89148+28+74*2]=255;
const protectedSet=B.captureInitializers(protectedTemplate,3,116);
assert.throws(()=>X.create(source,{initializers:protectedSet}),/T08.*cutoff/i);
const sounds=new Set(),machines=new Set(),arps=new Set(),sweeps=new Set();
const depths=[0,25,50,75,100];
let count=0,roundTrips=0;
for(const genre of Object.keys(F.genres)){
 const modulation=new Set();
 const example=plan(genre,1,50);
 for(const machine of B.machines)for(let i=0;i<16;i++){
  const recipe=X.designFor(example,i,machine);
  assert.equal(B.machines[recipe.engine],machine);
  assert.equal(Object.keys(recipe.params).length,S.describe({recipe}).length);
 }
 for(let seed=1;seed<=20;seed++){
  const bars=[4,2,1,8][(seed-1)%4],version=seed%2?3:2,init=sets[version];
  for(const complexity of depths){
   const base=plan(genre,seed,complexity,bars),song=X.create(base,{initializers:init});
   assert.equal(song.soundSource,'scratch');assert.equal(song.trackLayout,F.layoutId);
   assert.equal(song.sections.length,6);
   const analysis=Styles.validate(song);
   assert.ok(analysis.metrics.maxVoices<=16);
   assert.equal(analysis.metrics.transitions,5);
   const invalid=analysis.issues.filter(x=>['machine','identity','anchor','pulse','arp','silent','layers','tail','hook','lock'].includes(x.code));
   assert.deepEqual(invalid,[],JSON.stringify({genre,seed,complexity,invalid}));
   const v=i=>song.tracks[i].recipe.params;
   assert.equal(song.tracks[0].machine,'FM Drum');
   assert.equal(song.tracks[8].machine,'FM Drum');
   assert.ok(v(0)[35]>v(8)[35]&&v(0)[55]>v(8)[55]);
   assert.ok(v(2)[53]<v(3)[53]&&v(2)[89]<v(3)[89]);
   for(const i of [0,7,8]){
    assert.equal(v(i)[95],64);
    assert.equal(song.tracks[i].voiceUnison.enabled,false);
   }
   assert.equal(v(0)[92]+v(0)[93]+v(0)[94],0);
   if(genre==='Acid Techno'){
    assert.equal(song.tracks[7].machine,'Wavetone');
    assert.ok(v(7)[75]>=91&&v(7)[76]>64&&v(7)[99]===64);
    assert.equal(song.tracks[7].presetBytes[324],3);
    assert.ok(song.sections[1].notes[7].some(n=>n.len>1&&Number.isInteger(n.cutoffLock)));
   }
   if(genre==='Detroit')assert.ok([7,9].every(i=>song.tracks[i].machine==='FM Tone'&&v(i)[44]<v(i)[89]));
   if(genre==='Dub Techno')assert.ok(v(9)[93]>60&&v(9)[74]<50);
   arps.add(!!song.tracks[12].nativeArp);sweeps.add(song.tracks[15].soundVariant);
   if(seed===1){
    const before=base.tracks.map(t=>t.recipe);
    song.tracks.forEach((t,i)=>{checkRecipe(t,i,init);machines.add(t.machine);});
    assert.deepEqual(X.create(base,{initializers:init}),song);
    assert.deepEqual(X.create(base).sections,song.sections);
    const reroll=X.create(base,{initializers:init,soundSeed:0x12ab});
    const notes=s=>s.sections.map(sec=>sec.notes.map(ns=>ns.map(({cutoffLock,...n})=>n)));
    assert.deepEqual(notes(song),notes(reroll));
    assert.notDeepEqual(reroll.tracks.map(t=>t.recipe),song.tracks.map(t=>t.recipe));
    assert.deepEqual(before,base.tracks.map(t=>t.recipe));
    modulation.add(JSON.stringify(song.sections.flatMap(sec=>sec.notes.flatMap(row=>row.map(n=>n.cutoffLock)))));
    if(complexity===50)sounds.add(JSON.stringify(song.tracks.map(t=>t.recipe.params)));
   }
   if(seed===1&&complexity===50||seed===2&&complexity===100){
    roundTrip(song,version);roundTrips+=6;
   }
   count++;
  }
 }
 assert.equal(modulation.size,5,genre+' needs five distinct lock contours');
 const slow=X.designFor(plan(genre,6,50),0),fast=X.designFor(plan(genre,6,50,4,F.genres[genre].range[1]),0);
 assert.ok(slow.params[56]>fast.params[56],genre);
}
assert.deepEqual(sets,original);
assert.equal(sounds.size,21);assert.equal(machines.size,4);assert.equal(arps.size,2);assert.equal(sweeps.size,2);
console.log(count+' initialized scratch songs across 21 genres, 20 seeds, 5 depths, 4 lengths and 2 layouts. '+roundTrips+' synthetic native frame round trips.');

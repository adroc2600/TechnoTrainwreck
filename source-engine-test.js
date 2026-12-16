'use strict';
// In-memory fixtures only. No user sound library, MIDI device or network.
const assert=require('node:assert/strict');
const F=require('./engine'),E=require('./source-engine');
const N=require('./native'),B=require('./library'),H=require('./harmony');
const Swap=require('./source-switch'),A=require('./study-fixture');
const tracks=Array.from({length:16},(_,i)=>i);
function fixture(slot,blank=false){
 const b=new Uint8Array(99840),v=new DataView(b.buffer);
 v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);
 b[88816]=slot;b.fill(255,18996,68148);
 for(let q=68148;q<88788;q+=258)b[q]=b[q+1]=255;
 for(const i of tracks){
  const o=89148+i*359;
  b.set(A.preset((blank?'PRESET ':'OWN ')+(i+1),i%4,3).bytes,o);
  if(!blank){
   // Data markers for protected words, modulation routes and unknown bytes.
   b[o+28+2*13]=31;b[o+28+2*45]=2;b[o+28+2*74]=43;
   b[o+28+2*79]=226;b[o+296]=i;b[o+323]=66;b[o+354]=12;
  }
  b.set([0,129,0],99353+i*5);
  v.setUint16(89088+28+i*2,88+i,true);
 }
 return b;
}
const init=B.captureInitializers(fixture(125,true),3,125),src=fixture(126);
src.set([2,1,27],99353+5);
const kit=B.captureKit(src,3,126),before=JSON.stringify(kit),original=src.slice();
const options={initializers:init,kits:{H15:kit},library:A.lib,version:3};
const acid=A.plan('Acid Techno',23,75);
const create=(newSong,config,extra={})=>E.resolve(null,{...options,newSong,config,...extra});
const fromScratch={mode:'scratch'};
const base=create(acid,fromScratch,{library:[]});
const start=structuredClone(base);
const Scratch=require('./scratch');
assert(base.tracks.every(Scratch.validateTrack));
const forged=structuredClone(base.tracks[7]);
forged.recipe.params[74]++;
assert.throws(()=>Scratch.validateTrack(forged,7),/modified scratch recipe/);
const pattern={kind:'pattern',slot:'H15',sourceTrack:2};
const choose=(i,row)=>({mode:'hybrid',rows:{[i]:row}});
const change=(config,extra={},song=base)=>E.resolve(song,{...options,config,soundTracks:[7],...extra});
const transferred=change(choose(7,pattern));
const t=transferred.tracks[7];
assert.deepEqual(t.presetBytes,kit.presets[1]);assert.deepEqual(t.voiceUnison,kit.voices[1]);
assert.deepEqual(t.soundOrigin.originalBytes,kit.presets[1]);
assert.equal(t.soundOrigin.sourceTrack,2);
assert.equal(t.soundOrigin.originalLevel,89);
assert.deepEqual(transferred.sections,base.sections);
assert.deepEqual(transferred.kitFX,base.kitFX);assert.deepEqual(transferred.sidechain,base.sidechain);
assert.deepEqual(transferred.mixLevels,base.mixLevels);
assert.deepEqual(Swap.differences(base,transferred),[7]);
assert.deepEqual(E.sourceSlots(transferred).sort(),['H14','H15']);
for(const i of tracks)if(i!==7)assert.deepEqual(transferred.tracks[i],base.tracks[i]);
const saved=change(choose(7,{kind:'current'}),{library:[],kits:{}},transferred);
assert.deepEqual(saved.tracks[7].presetBytes,kit.presets[1]);
assert(E.sourceSlots(saved).includes('H15'));
for(const kind of ['library','pattern']){
 const c=amount=>choose(7,{...pattern,kind,amount});
 const preserve=change(c('preserve')),soft=change(c('subtle')),full=change(c('redesign'));
 const src=preserve.tracks[7].presetBytes;
 assert.deepEqual(preserve.tracks[7].soundOrigin.originalBytes,src);
 const count=[];
 for(const s of [soft,full]){
  const t=s.tracks[7],b=t.presetBytes;
  assert.deepEqual(t.soundOrigin.originalBytes,src);
  assert.deepEqual(b.slice(0,28),src.slice(0,28));
  assert.deepEqual(b.slice(244),src.slice(244));
  assert.equal(b[28+26],src[28+26]);if(kind==='pattern')assert.equal(b[28+158],src[28+158]);
  if(t.machine==='Wavetone')assert.equal(b[28+90],src[28+90]);
  const changes=t.nativeDesign.changes;
  assert(changes.length);count.push(changes.length);
  for(const {id,before,after} of changes){
   assert.equal(src[28+2*id]*256+src[29+2*id],before);
   assert.equal(b[28+2*id]*256+b[29+2*id],after);
   assert(Math.abs(after-before)<=(s===soft?4:24)*256);
  }
 }
 assert(count[0]<count[1]);
}
const kick=change(choose(0,{kind:'library'}),{soundTracks:[0],library:[A.preset('BD SINE 2',2,3)]});
assert.equal(kick.tracks[0].presetName,'BD SINE 2');
const unused=change(choose(7,{kind:'unused'}));
assert.equal(unused.mixLevels[7],0);assert.equal(unused.tracks[7].notes.length,0);
for(let k=0;k<6;k++){
 assert(!unused.sections[k].tracks.includes(7));assert.deepEqual(unused.sections[k].notes[7],[]);
 const dest=fixture(k),p=N.build(dest,B.makeKit(dest,unused),unused,k,k);
 assert.equal(new DataView(p.buffer).getUint16(89088+28+14,true),0);
 assert.deepEqual(N.planLocks(unused.tracks[7],unused,k,7),[]);
}
const rejected=(row,extra,pattern)=>assert.throws(()=>change(choose(7,row),extra),pattern);
rejected(pattern,{kits:{}},/T08.*H15/);
rejected({...pattern,sourceTrack:17},{},/T08.*source track/);
rejected({kind:'unused'},{keepSequences:[7]},/locked sequence/);
rejected({kind:'library'},{library:[]},/T08/);
const legacy=structuredClone(kit);delete legacy.voices;
rejected(pattern,{kits:{H15:legacy}},/Recapture/);
const arped=structuredClone(kit);arped.presets[1][331]=2;
rejected(pattern,{kits:{H15:arped}},/T13/);
const unknown=structuredClone(kit);unknown.presets[1][245]=8;
assert(base.sections.some(s=>s.notes[7].some(n=>n.cutoffLock!=null)));
rejected(pattern,{kits:{H15:unknown},keepSequences:[7]},/locked cutoff/);
const reserve=structuredClone(kit);reserve.voices[1].allocation=9;
assert.throws(()=>change({mode:'hybrid',rows:{0:pattern,7:pattern}},
 {soundTracks:[0,7],kits:{H15:reserve}}),/16 voices/);
const pinned=change(choose(7,pattern),{kits:{},keep:[7],keepSequences:[7],newSong:A.plan('Acid Techno',5,50),soundTracks:tracks,sequenceTracks:tracks});
assert.deepEqual(pinned.tracks[7].presetBytes,base.tracks[7].presetBytes);
assert.equal(pinned.root,base.root);
pinned.sections.forEach((s,k)=>assert.deepEqual(s.notes[7],base.sections[k].notes[7]));
assert.throws(()=>change(fromScratch,{newSong:A.plan('Detroit',9,50,{bars:2}),keepSequences:[7]}),/bar length/);
// A retained kit's reservations must be considered before scratch T13 is
// committed. Keep the source record untouched and print the chord tones.
const reserved=structuredClone(kit);
reserved.voices[1].allocation=16;
const leader=A.plan('Classic Techno',29,75);
const available=create(leader,fromScratch);
assert(available.tracks[12].nativeArp);
const limited=create(leader,choose(7,pattern),{kits:{H15:reserved}});
assert.equal(limited.tracks[12].presetBytes[331],0);
assert(limited.sections.flatMap(s=>s.notes[12]).length>0);
assert(limited.sections.every(s=>s.notes[12].every(n=>n.pitches.length===1)));
assert.deepEqual(limited.tracks[7].presetBytes,reserved.presets[1]);
const seq=change(choose(7,pattern),{soundTracks:[],sequenceTracks:[7],sequenceSeed:22,kits:{}});
assert.deepEqual(Swap.differences(base,seq),[]);
assert.notDeepEqual(seq.sections.map(s=>s.notes[7]),base.sections.map(s=>s.notes[7]));
for(const i of tracks)if(i!==7)assert.deepEqual(seq.tracks[i],base.tracks[i]);
const restored=change(choose(7,pattern),{sequenceTracks:[7],sequenceSeed:22},unused);
assert(!restored.tracks[7].unused&&restored.mixLevels[7]>0);
assert.deepEqual(restored.tracks[7].presetBytes,kit.presets[1]);
const draft=create(acid,{mode:'hybrid',rows:{15:{kind:'unused'}}},{initializers:null,library:[]});
const material=E.bindDraft(draft,init,3);
assert.deepEqual(draft.sections,material.sections);
assert(draft.tracks.every((t,i)=>t.unused||Scratch.validateTrack(t,i)));
assert(material.tracks.every(t=>t.presetBytes?.length===359));
assert(!draft.tracks.some(t=>t.presetBytes));
assert.deepEqual(base,start);
const captured=A.plan('Detroit',18,50);B.useCaptured(captured,kit,3);E.describeLegacy(captured);
const part=change(fromScratch,{soundTracks:[5]},captured);
assert.deepEqual(part.capturedMix,captured.capturedMix);assert(part.retainCapturedMix);
const originalKit=B.makeKit(fixture(0),captured),newKit=B.makeKit(fixture(0),part);
assert.deepEqual(originalKit.slice(89088,89148),newKit.slice(89088,89148));
assert.deepEqual(originalKit.slice(89148+359*16),newKit.slice(89148+359*16));
let songs=0,cycles=0,frames=0;
for(const genre of Object.keys(F.genres))for(const complexity of [0,25,50,75,100]){
 const c={mode:'hybrid',rows:{0:{kind:'library'},3:{kind:'pattern',slot:'H15',sourceTrack:7,amount:'subtle'},
  7:pattern,10:{kind:'library',amount:'redesign'},12:{kind:'pattern',slot:'H15',sourceTrack:1},15:{kind:'unused'}}};
 for(let seed=1;seed<=20;seed++){
  const a=A.plan(genre,seed,complexity,{bars:seed%2?4:2});
  const m=create(a,c);
  assert.deepEqual(m.tracks[7].presetBytes,kit.presets[1]);
  assert(m.tracks[3].nativeDesign.changes.length>0);
  assert(m.tracks[10].nativeDesign.changes.length>0);
  assert(m.tracks.every(t=>t.presetBytes.length===359&&t.presetBytes[331]===0));
  assert(!m.sections.some(s=>s.tracks.includes(15)));
  assert(m.arpInputTrack==null);
  if(m.arpPlan&&m.sections.some(s=>s.notes[12].length))cycles++;
  if(seed===1){
   assert.deepEqual(m,create(a,c));
   const fresh=change(c,{soundTracks:[],sequenceTracks:tracks,sequenceSeed:9},m);
   assert.equal(fresh.root,m.root);
   assert.deepEqual(fresh.harmonyScale,m.harmonyScale);
   for(const sec of fresh.sections)for(const i of [7,9,10,11,12,13]){
    for(const n of sec.notes[i])assert(n.pitches.every(p=>H.isIn(p,fresh)),genre+' T'+(i+1));
   }
   for(let k=0;k<6;k++){
    const d=fixture(k),p=N.build(d,B.makeKit(d,m),m,k,k);
    assert(N.verify(p,N.parse(N.frame(80,k,p),k)));frames++;
    assert.deepEqual(Array.from(p.slice(89148+7*359,89148+8*359)),kit.presets[1]);
   }
  }
  songs++;
 }
}
assert.deepEqual(src,original);assert.equal(JSON.stringify(kit),before);
assert(cycles>0);
console.log('Source resolver and hybrid regressions passed',{songs,cycles,frames});

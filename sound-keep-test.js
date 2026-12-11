'use strict';
const assert=require('node:assert/strict'),F=require('./engine'),B=require('./library'),N=require('./native'),S=require('./synth'),Swap=require('./source-switch'),Report=require('./song-report');
const names=['BD SINE 2','RUMBLE','BASS','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX'];
function raw(name,i,version){const b=new Uint8Array(359),v=new DataView(b.buffer);v.setUint32(0,0xbeefbace);v.setUint32(4,version);b.set(Buffer.from(name),12);b[244]=i%4;v.setUint16(28+2*33,32*256);v.setUint32(355,0xbacef00c);return [...b]}
function target(ver){let p=new Uint8Array(99840),v=new DataView(p.buffer);v.setUint32(0,ver+1);v.setUint32(89088,0xbeefbace);v.setUint32(89092,ver+1);p[88816]=0;p.fill(255,18996,68148);for(let j=68148;j<88788;j+=258)p[j]=p[j+1]=255;for(let i=0;i<16;i++)p.set(raw('INIT',i,ver),89148+i*359);return p;}
const levels=s=>s.soundSource==='captured'?s.capturedMix.levels:s.mixLevels;
const musical=s=>JSON.stringify([s.seed,s.root,s.bpm,s.swing,s.sections.map(sec=>[sec.loops,sec.tracks,sec.notes.map(ns=>ns.map(({cutoffLock,...n})=>n))]),s.tracks.map(t=>t.notes.map(({cutoffLock,...n})=>n)),s.sidechain]);
let swaps=0,encodes=0,retained=0;
for(const ver of [2,3]){const lib=names.flatMap(n=>[0,1,2,3].map(i=>B.preset(raw(n,i,ver))));const assign=mode=>s=>{S.plan(s);return mode==='captured'?B.useCaptured(s,{version:ver,sourceSlot:'B07',trackLayout:F.layoutId,presets:names.map((_,i)=>raw('OWN '+i,i,ver)),levels:names.map((_,i)=>70+i),fx:Object.fromEntries(Object.keys({...N.FX,...N.RUMBLE_FX}).map(k=>[k,[50,0]]))},ver):B.assign(s,lib,ver,{},true,mode==='designed')};
for(const genre of Object.keys(F.genres)){
 let s=F.generate({genre,bpm:137,bars:2,complexity:58,seed:42});assign('designed')(s);s.sidechain={enabled:true,tracks:[7,8],makeup:24,threshold:70,attack:5,release:45,ratio:3,mix:127};
 const keep=[0,7,9];const before=musical(s);const keepData=keep.map(i=>structuredClone(s.tracks[i]));const oldLevels=keep.map(i=>levels(s)[i]);const oldLocks=keep.map(i=>s.sections.map((sec,k)=>N.planLocks(s.tracks[i],s,k,i,sec.notes[i])));
 for(const mode of ['designed','library','captured','designed']){
  const prev=s;const r=mode==='captured'?{song:Swap.swap(s,assign(mode),{keep})}:Swap.reroll(s,assign(mode),()=>1024+swaps*37,{keep});s=r.song;assert.equal(musical(s),before);assert.deepEqual(s.keptSoundTracks,keep);assert(!Swap.differences(prev,s).some(i=>keep.includes(i)));for(const [j,i] of keep.entries()){assert.deepEqual(s.tracks[i].presetBytes,keepData[j].presetBytes);assert.deepEqual(s.tracks[i].notes,keepData[j].notes);assert.equal(levels(s)[i],oldLevels[j]);assert.deepEqual(s.sections.map((sec,k)=>N.planLocks(s.tracks[i],s,k,i,sec.notes[i])),oldLocks[j]);retained++}
  const p=target(ver),out=N.build(p,B.makeKit(p,s),s,0,0);for(const i of keep)assert.deepEqual([...out.slice(89148+i*359,89148+(i+1)*359)],s.tracks[i].presetBytes);encodes++;swaps++;
 }
 const all=Array.from({length:16},(_,i)=>i);const unchanged=Swap.reroll(s,()=>{throw Error('must not assign')},()=>1,{keep:all});assert.equal(unchanged.song,s);assert.equal(unchanged.changed,false);
 assert(Report.make(s).includes('Kept sounds:'));
 assert.throws(()=>Swap.swap(s,ns=>{assign('library')(ns);ns.tracks[0].presetVersion=ver===2?3:2},{keep:[0]}),/incompatible/);
 const released=Swap.swap(s,assign('captured'));assert.equal(released.keptSoundTracks,undefined);assert(!released.tracks.some(t=>t.keptSound));
}}
console.log(`PASS: ${swaps} selective sound swaps, ${retained} exact retained patch/level/automation comparisons, ${encodes} native encodes, all genres and both record versions; all-keep no-op, unlock and incompatible format guards.`);

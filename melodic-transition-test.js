'use strict';
const assert=require('node:assert/strict'),F=require('./engine'),S=require('./synth'),B=require('./library'),N=require('./native'),R=require('./song-report');
const path=require('node:path');const previous=process.argv[2]?require(path.resolve(process.argv[2],'library.js')):null;const l=require('./test-fixtures').records().map(x=>B.preset(x));const pool=B.compatibility(l,3,true).pool, original=JSON.stringify(l.map(p=>p.bytes));const w=(t,id)=>t.presetBytes[28+2*id]*256+t.presetBytes[29+2*id];
const make=(genre,bars,seed,complexity=75)=>S.plan(F.generate({genre,bpm:F.genres[genre].bpm,bars,seed,complexity}));
function fixture(slot){let p=new Uint8Array(99840),v=new DataView(p.buffer);v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);p[88816]=slot;p.fill(255,18996,68148);for(let j=68148;j<88788;j+=258)p[j]=p[j+1]=255;return p;}
const matched=(a,b)=>a.some(n=>b.some(q=>q.step===n.step&&q.pitches.join(',')===n.pitches.join(',')));
let songs=0,patterns=0,boundaries=0,locks=0,unchangedDrumAndRumble=0,maxGates=0,machines=new Set(),minCommon=16;
for(const genre of require('./test-fixtures').genres(F))for(const bars of [1,2,4,8])for(const seed of [2,122,917,4294967295]){
 const s=make(genre,bars,seed);B.assign(s,l,3,{},true,true);assert.equal(s.designVersion,4);assert(s.transitionDesign);const hook=s.tracks.findIndex(t=>t.name===s.transitionDesign.hookRole);const acid=genre==='Acid Techno';
 if(acid)assert.equal(hook,7);
 else assert.equal(s.tracks[hook].name,s.genreCore.foreground);
 assert(s.tracks.every((t,i)=>!!t.notes.length===s.sections.some(sec=>sec.notes[i].length)));
 if(previous){const old=make(genre,bars,seed);previous.assign(old,l,3,{},true,true);for(const i of [0,1,2,3,4,5,6,8]){
  if(s.genreCore?.phrase){
   if(i===8)assert.equal(!!s.tracks[i].nativeDesign,!!s.rumbleDesign);
   else {assert.equal(w(s.tracks[i],97),0);assert(w(s.tracks[i],104)<=24*256);}
   continue;
  }
  if(genre==='Detroit'){
   if(i===8)assert(!s.tracks[i].nativeDesign);
   else {assert.equal(w(s.tracks[i],97),0);assert(w(s.tracks[i],104)<=12*256);}
   continue;
  }
  // Acid intentionally changes the kick. Keep the other drums and tail exact.
  if(acid&&i===0){assert(s.mixLevels[i]<=91);assert(w(s.tracks[i],104)<=16*256);continue;}
  assert.deepEqual(s.tracks[i].presetBytes,old.tracks[i].presetBytes,`${genre} track ${i+1}`);assert.equal(s.mixLevels[i],old.mixLevels[i]);unchangedDrumAndRumble++;}}
 for(const i of [7,9,10,11,12,13,14,15]){const t=s.tracks[i];assert(t.melodicDesign);assert.equal(t.melodicDesign.machine,t.machine);machines.add(t.machine);if(acid&&i===7)assert([18,24,39].includes(w(t,104)/256));else assert(w(t,104)<=30*256);assert(w(t,29)===64*256&&w(t,30)===64*256&&w(t,31)===64*256);if(t.machine==='FM Tone'){assert.equal(w(t,34),3*256);assert(w(t,39)<=14*256);}if(t.machine==='Wavetone'){assert.equal(w(t,33),64*256);assert.equal(w(t,39),64*256);}if(t.machine==='Swarmer'){assert(w(t,34)<=24*256);} }
 let referenceFX=null;for(let k=0;k<6;k++){const sec=s.sections[k];assert.equal(!!sec.notes[0].length,!(genre!=='Acid Techno'&&k===2));if(acid&&k===5)assert.equal(sec.notes[hook].length,0);else assert(sec.notes[hook].length);assert(!sec.notes[7].length||!sec.notes[8].length);assert(sec.notes.every((ns,i)=>!!ns.length===sec.tracks.includes(i)));assert(sec.notes[9].every(n=>n.pitches.length>=2));const events=sec.notes.flatMap(ns=>ns.flatMap(n=>[[n.step,n.pitches.length],[n.step+n.len,-n.pitches.length]]));let running=0;for(const [,d] of events.sort((a,b)=>a[0]-b[0]||a[1]-b[1])){running+=d;maxGates=Math.max(running,maxGates);}
 const t=fixture(k),p=N.build(t,B.makeKit(t,s),s,k,k),v=new DataView(p.buffer);assert(N.verify(p,N.parse(N.frame(80,k,p),k)));const fx=Object.values(N.RUMBLE_FX).map(off=>v.getUint16(89088+off));if(referenceFX)assert.deepEqual(fx,referenceFX);else referenceFX=fx;let lane=0;
 for(const [i,tr] of s.tracks.entries()){if(!sec.tracks.includes(i))continue;for(const lock of R.locks(tr,s,k,i)){assert.equal(lock.id,74);assert(tr.melodicDesign);const q=68148+lane++*258;assert.equal(p[q],lock.id);assert.equal(p[q+1],i);for(const n of lock.values){assert.equal(v.getUint16(q+2+n.step*2),n.value*256);assert(sec.notes[i].some(x=>x.step===n.step));locks++;}}}patterns++;
 if(k>0){const a=s.sections[k-1];if(!(acid&&k===5))assert(matched(a.notes[hook],sec.notes[hook]),`${genre}/${bars}/${seed} hook discontinuity ${k}`);if(acid||(k!==2&&k!==3))assert(matched(a.notes[0],sec.notes[0]));const common=a.tracks.filter(i=>matched(a.notes[i],sec.notes[i]));minCommon=Math.min(minCommon,common.length);assert(common.length>=2);boundaries++;}
 }
 songs++;
}
// Zero complexity and manual overrides must not acquire cutoff locks or changed sound bytes.
const zero=make('Dub Techno',4,99,0);B.assign(zero,l,3,{},true,true);assert(zero.sections.every((sec,k)=>zero.tracks.every((tr,i)=>!R.locks(tr,zero,k,i).length)));const source=pool.find(p=>p.name==='LD FIJI'&&p.machine==='Wavetone');assert(source);const override=make('Dub Techno',4,99);B.assign(override,l,3,{10:B.recordKey(source)},true,true);assert.deepEqual(override.tracks[10].presetBytes,source.bytes);assert(!override.tracks[10].melodicDesign);assert(override.sections.every((sec,k)=>!R.locks(override.tracks[10],override,k,10).length));assert.equal(JSON.stringify(l.map(p=>p.bytes)),original);
console.log({songs,patterns,boundaries,locks,unchangedDrumAndRumble,minCommon,maxNominalGates:maxGates,machines:[...machines],manualAndZeroComplexity:true});

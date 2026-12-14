'use strict';
const assert=require('node:assert/strict'),F=require('./engine'),S=require('./synth'),R=require('./song-report');
const old=process.argv[2]?require(process.argv[2]):null;
const roots=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const signature=sec=>JSON.stringify(sec.notes.map(ns=>ns.map(n=>[n.step,n.pitches])));
let count=0,drums=0,sections=0,peak=0;
for(const genre of Object.keys(F.genres))for(const bars of [1,2,4,8]){
 const seen=new Set();
 for(let seed=0;seed<18;seed++){
  const opts={genre,bars,seed,complexity:[0,75,100][seed%3],bpm:F.genres[genre].bpm};
  const s=S.plan(F.generate(opts));
  assert(S.ready(s));assert.deepEqual(s,S.plan(F.generate(opts)));
  assert.equal(new Set(s.tracks.map(t=>t.machine)).size,4);
  assert.equal(s.trackLayout,'drums-first-v46');
  assert.equal(s.tracks[7].name,'Bass');assert.equal(s.tracks[8].name,'Rumble');
  const bass=s.tracks[7].recipe.params;
  assert.equal(bass[36],50);assert.equal(bass[42],50);assert.equal(bass[44],0);
  assert.equal(s.kitFX.masterDrive,0);
  assert(s.tracks.every((t,i)=>!!t.notes.length===s.sections.some(sec=>sec.notes[i].length)),genre);
  const prior=old?.plan(F.generate(opts));
  if(prior)for(const i of [0,1,2,3,4,6]){
   const previous=prior.trackLayout===s.trackLayout?i:F.order[i];
   assert.deepEqual(s.tracks[i].recipe,prior.tracks[previous].recipe);drums++;
  }
  const root=roots.indexOf(s.root),scale=s.harmonyScale?.notes||F.genres[genre].scale;
  for(let k=0;k<6;k++){
   const sec=s.sections[k],gates=[];
   assert(![7,8].every(i=>sec.tracks.includes(i)));
   for(let i=0;i<16;i++){
    const ns=F.sectionNotes(s,i,k);
    assert.equal(ns.length>0,sec.tracks.includes(i));
    assert.equal(new Set(ns.map(n=>n.step)).size,ns.length);
    for(const n of ns){
     assert(n.step>=0&&n.step<s.steps&&n.len>0&&n.step+n.len<=s.steps);
     if(i===7||i>=9)assert(n.pitches.every(p=>scale.includes((p-root+120)%12)));
     gates.push([n.step,n.pitches.length],[n.step+n.len,-n.pitches.length]);
    }
    for(const l of R.locks(s.tracks[i],s,k,i))assert(l.values.every(x=>ns.some(n=>n.step===x.step)));
   }
   let running=0;
   for(const [,d] of gates.sort((a,b)=>a[0]-b[0]||a[1]-b[1])){running+=d;peak=Math.max(peak,running);}
   sections++;
  }
  const patterns=s.sections.map(signature);
  assert.equal(new Set(patterns).size,6);seen.add(JSON.stringify(patterns));count++;
 }
 assert(seen.size>=8,genre+' '+bars+' distinct '+seen.size);
}
console.log({count,sections,priorDrumComparisons:drums,peakNominalGates:peak});

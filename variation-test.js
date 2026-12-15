'use strict';
// No fixture data is shipped. Test with an exported local library.
const assert=require('node:assert/strict'),F=require('./engine'),S=require('./synth'),B=require('./library'),N=require('./native'),R=require('./song-report');
const lib=require('./test-fixtures').records(process.argv[2]).map(x=>B.preset(x));
const pool=B.compatibility(lib,3,true).pool, original=JSON.stringify(lib.map(p=>p.bytes));
const roots=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const make=(genre,seed,designed)=>{const s=S.plan(F.generate({genre,seed,bars:4,bpm:F.genres[genre].bpm,complexity:75}));return B.assign(s,lib,3,{},true,designed)};
const notes=(s,ids,k)=>JSON.stringify(ids.map(i=>s.sections[k].notes[i].map(n=>[n.step,n.pitches.map(p=>(p-roots.indexOf(s.root)+120)%12)])));
const rhythm=(s,ids,k)=>JSON.stringify(ids.map(i=>s.sections[k].notes[i].map(n=>n.step)));
const target=k=>{const p=new Uint8Array(99840),v=new DataView(p.buffer);v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);p[88816]=k;p.fill(255,18996,68148);for(let j=68148;j<88788;j+=258)p[j]=p[j+1]=255;return p};
let songs=0,patterns=0,boundaries=0, min={drum:16,phrase:16,palette:16,arrangement:16,styles:4};
for(const designed of [true,false])for(const genre of require('./test-fixtures').genres(F)){
 const sets={drum:new Set(),phrase:new Set(),palette:new Set(),arrangement:new Set(),styles:new Set()};
 for(let i=0;i<16;i++){
  const seed=Math.imul(i+1,0x9e3779b9)>>>0,s=make(genre,seed,designed);const root=roots.indexOf(s.root),hook=s.tracks.findIndex(t=>t.name===s.transitionDesign.hookRole);
  sets.drum.add(rhythm(s,[1,2,3,4,5,6],4));// For percussion hooks the second phrase is the call and answer, even when no pitched track plays.
  const foreground=[4,5].includes(hook)?JSON.stringify([hook,6,7].map(j=>s.sections[4].notes[j].map(n=>[n.step,n.vel,n.len,n.micro]))):notes(s,[7,9,10,11,12],4);
  sets.phrase.add(foreground);sets.palette.add(JSON.stringify(s.tracks.map(t=>[t.machine,t.nativeDesign?.seed||t.presetName])));sets.arrangement.add(JSON.stringify(s.sections.map(x=>[x.tracks,x.loops])));sets.styles.add(s.composition.variation.style);
  assert(s.tracks.every((t,j)=>!!t.notes.length===s.sections.some(sec=>sec.notes[j].length)),genre+' track summary');
  if(genre==='Acid Techno')assert.equal(hook,7);
  if(!designed)for(const t of s.tracks)assert(pool.some(p=>p.bytes.every((b,j)=>b===t.presetBytes[j])),'Changed preset');
  for(let k=0;k<6;k++){const sec=s.sections[k];const acidExit=genre==='Acid Techno'&&k===5;assert.equal(!!sec.notes[0].length,!(genre!=='Acid Techno'&&k===2));assert.equal(!!sec.notes[hook].length,!acidExit);assert(!sec.notes[7].length||!sec.notes[8].length);assert(sec.notes.every((ns,j)=>!!ns.length===sec.tracks.includes(j)));for(const [j,ns] of sec.notes.entries()){assert.equal(new Set(ns.map(n=>n.step)).size,ns.length);for(const n of ns){assert(n.step>=0&&n.step<s.steps&&n.len>0&&n.step+n.len<=s.steps);if([7,9,10,11,12,13,14,15].includes(j))assert(n.pitches.every(p=>(s.harmonyScale?.notes||F.genres[genre].scale).includes((p-root+120)%12)),genre+' outside scale');}if(!designed)assert.equal(N.planLocks(s.tracks[j],s,k,j).length,0);}
   if(k){const prev=s.sections[k-1],anchor=acidExit?0:hook;assert(prev.notes[anchor].some(n=>sec.notes[anchor].some(q=>n.step===q.step&&n.pitches.join()===q.pitches.join())));boundaries++;}
   const t=target(k),p=N.build(t,B.makeKit(t,s),s,k,k);assert(N.verify(p,N.parse(N.frame(80,k,p),k)));patterns++;
  }
  if(i===0){assert.deepEqual(s,make(genre,seed,designed));assert(R.make(s).includes(s.composition.variation.style));}
  songs++;
 }
 const counts=Object.fromEntries(Object.entries(sets).map(([key,v])=>[key,v.size]));for(const key in min)min[key]=Math.min(min[key],counts[key]);assert(counts.drum>=12&&counts.phrase>=12&&counts.palette>=8&&counts.arrangement>=8&&counts.styles>=3,JSON.stringify({genre,designed,counts}));console.log(genre,designed?'designed':'unchanged',counts);
}
assert.equal(JSON.stringify(lib.map(p=>p.bytes)),original);console.log({songs,patterns,boundaries,min,unchangedLibrary:true});

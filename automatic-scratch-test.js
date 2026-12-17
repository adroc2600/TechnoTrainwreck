'use strict';
// Synthetic blank patterns only. Distinct markers identify which native
// record was used and catch attempts to convert a machine by changing its ID.
const assert=require('node:assert/strict');
const F=require('./engine'),N=require('./native'),B=require('./library'),A=require('./study-fixture');
const I=require('./initializer'),S=require('./scratch'),E=require('./source-engine'),X=require('./song-state');
const Report=require('./song-report');
const identities={2:{version:'1.10D',build:'0049'},3:{version:'1.12',build:'0062'}};
function blank(version,slot,engines=[0]){
 const p=new Uint8Array(99840),v=new DataView(p.buffer);
 v.setUint32(0,version+1);v.setUint32(89088,0xbeefbace);v.setUint32(89092,version+1);
 p[88816]=slot;p.fill(255,18996,68148);
 for(let q=68148;q<88788;q+=258)p[q]=p[q+1]=255;
 for(let i=0;i<16;i++){
  const m=engines[i%engines.length],o=89148+i*359;
  p.set(A.preset('PRESET '+(i+1),m,version).bytes,o);
  p[o+28+2*33]=32+m;p[o+354]=version*10+m;
  p.set([0,129,0],99353+i*5);
 }
 return p;
}
const json=value=>JSON.parse(JSON.stringify(value));
let songs=0,frames=0;
async function test(version){
 const identity=identities[version],cache=I.create(null),reads=[];
 const request={identity,allowTone:true,exclude:[127],read:async slot=>{
  reads.push(slot);
  const payload=blank(version,slot);
  if(slot===126)payload[89148+354]++; // conflicting copies disqualify this kit
  return {raw:N.frame(80,slot,payload),payload};
 }};
 const {set,missing}=await cache.discover(request);
 assert.deepEqual(reads,[126,125]);
 assert.deepEqual(missing,B.machines.slice(1));
 assert.deepEqual(Object.keys(set.records),['FM Tone']);
 assert.equal((await cache.discover({...request,required:['FM Drum']})).reads,0);
 assert.equal(cache.get(5-version),null);
 const before=structuredClone(set),options={version,initializers:set,allowTone:true};
 const config={mode:'scratch'};
 function checkFrame(newSong){
  const resolved=E.resolve(null,{...options,config,newSong});
  for(const [i,t] of resolved.tracks.entries()){
   assert(S.validateTrack(t,i));assert.equal(t.machine,'FM Tone');
   if(t.presetBytes[331])assert.equal(i,12);
  }
  const k=songs%6,p=blank(version,k),raw=N.build(p,B.makeKit(p,resolved),resolved,k,k);
  const parsed=N.parse(N.frame(80,k,raw),k);
  assert(N.verify(raw,parsed));frames++;
  assert.deepEqual(B.captureKit(parsed,version).presets,resolved.tracks.map(t=>t.presetBytes));
  songs++;
 }
 const seen=new Set();
 for(const [j,genre] of Object.keys(F.genres).entries()){
  const source=A.plan(genre,j+1,25*(j%5));
  const draft=S.create(source,{version}),song=S.materialize(json(draft),set,version,undefined,true);
  assert.deepEqual(song.sections,json(draft.sections));
  assert.deepEqual(song.tracks.map(t=>t.presetBytes),S.create(source,options).tracks.map(t=>t.presetBytes));
  assert(draft.tracks.every(t=>!t.presetBytes));
  for(const [i,t] of json(song).tracks.entries()){
   const preferred=draft.tracks[i].machine;
   seen.add(preferred);
   assert.equal(t.recipe.preferredMachine,preferred==='FM Tone'?undefined:preferred);
   assert.equal(t.machine,'FM Tone');assert.equal(t.recipe.engine,0);
   assert.equal(t.presetBytes[244],0);assert.equal(t.presetBytes[354],version*10);
   assert.equal(t.soundOrigin.originalMachine,t.machine);
   assert.deepEqual(t.soundOrigin.originalBytes,set.records['FM Tone'].bytes);
   assert(t.soundOrigin.automatic&&t.soundOrigin.witnessTrack!==t.soundOrigin.sourceTrack);
   assert(S.validateTrack(t,i));
   if(i!==12)assert.equal(t.presetBytes[331],0);
  }
  if(process.argv.includes('--matrix')){
   for(let seed=1;seed<=20;seed++)for(const depth of [0,25,50,75,100])checkFrame(A.plan(genre,seed,depth));
  }else checkFrame(source);
 }
 assert.equal(seen.size,4);
 const newSong=A.plan('Acid Techno',19,75);
 const draft=E.resolve(null,{config,version,newSong});
 assert.throws(()=>E.bindDraft(draft,set,version),/FM Drum/);
 assert.throws(()=>E.bindDraft(draft,set,5-version,true),/layout/);
 const pinned=E.resolve(draft,{config,version,soundTracks:[0],keep:[0]});
 assert.throws(()=>E.bindDraft(pinned,set,version,true),/FM Drum/);
 const changed=json(draft);changed.tracks[0].recipe.params[74]++;
 assert.throws(()=>E.bindDraft(changed,set,version,true),/recipe/);
 const bound=E.bindDraft(draft,set,version,true);
 assert.deepEqual(bound.sections,draft.sections);assert.deepEqual(bound.mixLevels,draft.mixLevels);
 const state=X.project(bound);
 assert.equal(state.tracks[7].machine,'FM Tone');
 assert(state.tracks[7].glide);assert.equal(state.tracks[7].playMode,'MONO LEGATO');
 const html=Report.make(bound,{depth:'full'});
 const bass=html.split('id="track8"')[1].split('</section>')[0];
 assert(bass.includes('FM Tone alternative for Wavetone'));
 assert(bass.includes('Automatic baseline')&&bass.includes(bound.tracks[7].presetName));
 assert(!/\bundefined\b|\bNaN\b/.test(html));
 assert.equal(bound.rumbleDesign.sourceName,bound.tracks[8].presetName);
 assert.equal(bound.rumbleDesign.ampDecay,bound.tracks[8].recipe.params[89]);
 assert.equal(bound.rumbleDesign.fold,undefined);
 // Reusing the current seed must retry against the final FM Tone patch.
 const reroll=E.resolve(bound,{...options,config,soundTracks:[0],soundSeed:bound.soundSeed});
 assert.notDeepEqual(reroll.tracks[0].presetBytes,bound.tracks[0].presetBytes);
 assert.deepEqual(reroll.tracks.slice(1),bound.tracks.slice(1));
 assert.deepEqual(reroll.sections,bound.sections);
 const forged=json(bound.tracks[7]);forged.recipe.preferredMachine='FM Drum';
 assert.throws(()=>S.validateTrack(forged,7),/recipe/);
 const mixed=B.captureInitializers(blank(version,124,[0,1]),version,124,[],true);
 assert.deepEqual(E.bindDraft(bound,mixed,version,true),bound);
 const exact=E.resolve(null,{...options,config,newSong,initializers:mixed});
 assert.equal(exact.tracks[7].machine,'Wavetone');
 assert.equal(exact.tracks[7].presetBytes[354],version*10+1);
 assert.equal(exact.tracks[7].recipe.preferredMachine,undefined);
 assert.equal(exact.tracks[0].machine,'FM Tone');
 const locked=E.resolve(exact,{...options,config,keep:[7],soundTracks:[0,7],soundSeed:870});
 for(let i=1;i<16;i++)assert.deepEqual(locked.tracks[i].presetBytes,exact.tracks[i].presetBytes);
 assert.deepEqual(locked.sections,exact.sections);
 const hybrid=E.resolve(null,{config:{mode:'hybrid',rows:{7:{kind:'library'},15:{kind:'unused'}}},
  newSong,version,library:A.pool(version)});
 const ready=E.bindDraft(hybrid,set,version,true);
 assert.deepEqual(ready.tracks[7],hybrid.tracks[7]);
 assert(ready.tracks[15].unused&&ready.sections.every(s=>!s.tracks.includes(15)));
 assert.deepEqual(set,before);
}
(async()=>{
 for(const version of [2,3])await test(version);
 console.log('Automatic From Scratch with FM Tone-only defaults passed',{songs,frames});
})().catch(e=>{console.error(e);process.exitCode=1});

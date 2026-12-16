'use strict';
// Offline protocol fixtures, deliberately unlike real synthesizer patches.
const assert=require('node:assert/strict'),I=require('./initializer'),B=require('./library');
const N=require('./native'),S=require('./scratch'),E=require('./source-engine'),A=require('./study-fixture');
const firmware={2:{version:'1.10D',build:'0049'},3:{version:'1.12',build:'0062'}};
function storage(){
 const values=new Map();
 return {getItem:key=>values.get(key),setItem:(key,v)=>values.set(key,v),removeItem:key=>values.delete(key)};
}
function pattern(version,slot,engines=[0,1,2,3]){
 const p=new Uint8Array(99840),v=new DataView(p.buffer);
 v.setUint32(0,version+1);v.setUint32(89088,0xbeefbace);v.setUint32(89092,version+1);
 p[88816]=slot;p.fill(255,18996,68148);
 for(let q=68148;q<88788;q+=258)p[q]=p[q+1]=255;
 for(let i=0;i<16;i++){
  const o=89148+i*359,m=engines[i%engines.length];
  p.set(A.preset('PRESET '+(i+1),m,version).bytes,o);
  p[o+28+33*2]=32+m; // synthetic SYN differences independent of the machine ID
  p[o+354]=version*10+m; // reserved marker must survive independently
  p.set([0,129,0],99353+i*5);
 }
 return p;
}
const reply=payload=>({payload,raw:N.frame(80,payload[88816],payload)});
async function checks(version){
 const identity=firmware[version],store=storage(),cache=I.create(store),required=B.machines.slice();
 const noRead=()=>{throw Error('Unexpected read')};
 const calls=[],opts={version,identity,required,exclude:[127,'H15']};
 const one=pattern(version,125,[0,2]),two=pattern(version,124,[1,3]),before=one.slice();
 opts.read=async slot=>{calls.push(slot);return reply(slot===125?one:two)};
 assert.equal((await cache.discover({...opts,required:[]})).reads,0);
 const r=await cache.discover(opts);
 assert.deepEqual(calls,[125,124]);assert.equal(r.reads,2);
 assert.deepEqual(r.missing,[]);assert.equal(r.reason,'');assert(cache.persisted);
 assert.deepEqual(one,before);
 assert.equal(B.validateInitializers(r.set,version),r.set);
 for(const [i,m] of B.machines.entries()){
  const t=r.set.records[m];
  assert(t.automatic);assert.notEqual(t.sourceTrack,t.witnessTrack);
  assert.equal(t.sourceSlot,i%2?'H13':'H14');
  assert.equal(t.bytes[354],version*10+i);
 }
 const frozen=cache.get();
 r.set.records.Wavetone.bytes[354]=99;
 assert.throws(()=>B.validateInitializers(r.set,version),/checksum/);
 assert.deepEqual(cache.get(version),frozen);
 const rehydrated=I.create(store);
 assert.deepEqual(rehydrated.get(),frozen);
 const again=await rehydrated.discover({...opts,read:noRead});
 assert.equal(again.reads,0);assert.deepEqual(again.set,frozen);
 assert.equal(rehydrated.get(5-version),null);
 await assert.rejects(cache.discover({...opts,read:noRead,identity:firmware[5-version]}),/firmware/);
 await assert.rejects(cache.discover({...opts,read:noRead,identity:{...identity,build:'new'}}),/firmware/);
 await assert.rejects(cache.discover({...opts,read:noRead,required:['not a machine']}),/machine/);
 const generated=new Set();
 for(const genre of ['Acid Techno','Detroit','Dub Techno','Hard Techno']){
  const plan=A.plan(genre,48,75);
  const draft=S.create(plan,{version});
  const song=S.materialize(draft,again.set,version);
  const direct=S.create(plan,{version,initializers:again.set});
  for(const [i,t] of song.tracks.entries()){
   generated.add(t.machine);
   assert.deepEqual(t.presetBytes,direct.tracks[i].presetBytes);
   assert.equal(t.presetBytes[354],version*10+B.machines.indexOf(t.machine));
   assert.equal(t.presetVersion,version);assert(!draft.tracks[i].presetBytes);
   const previous=direct.tracks[i].presetBytes.slice();
   t.presetBytes[354]^=1;
   assert.deepEqual(direct.tracks[i].presetBytes,previous);
  }
  assert.deepEqual(again.set,frozen);
 }
 assert.equal(generated.size,4);
 const single=I.create(null);
 const onlyBass=await single.discover({...opts,required:['Wavetone'],read:async slot=>reply(pattern(version,slot,[1]))});
 assert.deepEqual(Object.keys(onlyBass.set.records),['Wavetone']);
 const initialized=E.resolve(null,{version,initializers:onlyBass.set,newSong:A.plan('Acid Techno',12,75),
  config:{mode:'hybrid',rows:Array.from({length:16},(_,i)=>i===7?{kind:'scratch'}:{kind:'unused'})}});
 assert(initialized.tracks.every((t,i)=>i===7?t.machine==='Wavetone'&&t.presetBytes:t.unused));
 const prior=B.captureInitializers(pattern(version,1,[2]),version,1,[]);
 const manual=single.remember(prior);
 assert.equal(manual.records.Wavetone.sourceSlot,'H14');assert.equal(manual.records['FM Drum'].sourceSlot,'A02');
 assert.equal(manual.records['FM Drum'].automatic,undefined);
 const replaced=single.remember(B.captureInitializers(pattern(version,125,[0]),version,125,[]));
 assert.equal(replaced.records['FM Tone'].sourceSlot,'H14');
 assert(!replaced.records.Wavetone);
 assert.equal(single.observe({identity,slot:125,payload:pattern(version,125,[1])}),false);
 assert.deepEqual(single.get(),replaced);
 const staleKit=pattern(version,127);staleKit.set(Buffer.from('TTW ACID'),89096);
 assert.equal(I.create(null).observe({identity,slot:127,payload:staleKit}),false);
 const changedAmp=pattern(version,127),onlyID=pattern(version,127);
 for(let i=1;i<16;i+=4){
  changedAmp[89148+i*359+28+96*2]=15;
  onlyID[89148+i*359+28+33*2]=32;
 }
 for(const payload of [changedAmp,onlyID])assert.equal(I.create(null).observe({identity,slot:127,payload}),false);
 for(const [offset,value] of [[88788,65],[5,1],[18996,0],[68148,0],[88816,56],[89148+8,1],
  [89148+12,0],[89148+245,1],[89148+331,2],[89148+355,0],[99348,1]]){
  const p=pattern(version,127);p[offset]=value;
  assert.equal(I.create(null).observe({version,identity,slot:127,payload:p}),false);
 }
 // A single edited byte anywhere in an otherwise uniform machine excludes
 // that machine. A unique occurrence is also insufficient for auto use.
 const changed=pattern(version,127);
 changed[89148+354]^=1;
 const partial=I.create(null);assert(partial.observe({identity,payload:changed,slot:127}));
 assert(!partial.get().records['FM Tone']);
 const unique=pattern(version,123,[0]);unique[89148+244]=1;unique[89148+28+33*2]=33;
 const first=I.create(null);assert(first.observe({identity,payload:unique,slot:123}));
 assert(!first.get().records.Wavetone);
 const corrupted=reply(pattern(version,127));corrupted.raw[1234]^=1;
 assert.throws(()=>first.observe({identity,...corrupted,slot:127}),/checksum/);
 await assert.rejects(I.create(null).discover({...opts,read:async()=>{throw Error('Disconnected')}}),/Disconnected/);
 const none=I.create(null),empty=await none.discover({version,required:['Swarmer']});
 assert.equal(empty.set,null);assert.match(empty.reason,/Swarmer.*Connect/);
 const skip=Array.from({length:127},(_,i)=>i);
 const missed=await none.discover({...opts,exclude:skip,read:async slot=>reply(pattern(version,slot,[0]))});
 assert.equal(missed.reads,1);assert(missed.missing.includes('Wavetone'));
 assert.equal((await none.discover({...opts,exclude:skip,read:noRead})).reads,0);
 none.reconnect();
 assert.equal((await none.discover({...opts,exclude:skip,read:async slot=>reply(pattern(version,slot,[0]))})).reads,1);
 assert.equal((await none.discover({...opts,exclude:skip,force:true,read:async slot=>reply(pattern(version,slot))})).reads,1);
 const corrupt=JSON.parse(store.getItem('trainwreck-initialized-machines-v2'));
 corrupt.sets[version].records.Wavetone.bytes[300]^=1;
 store.setItem('trainwreck-initialized-machines-v2',JSON.stringify(corrupt));
 const rejected=I.create(store);assert.equal(rejected.get(version),null);assert(rejected.warning);
 const migrate=storage();
 migrate.setItem('trainwreck-initialized-machines-v1',JSON.stringify(prior));
 const old=I.create(migrate);assert.deepEqual(old.get(),prior);
 assert.equal(migrate.getItem('trainwreck-initialized-machines-v1'),undefined);
 const alternate=B.captureInitializers(pattern(5-version,1,[1]),5-version,1,[]);
 old.remember(alternate);
 assert.deepEqual(I.create(migrate).get(version),prior);
 assert.deepEqual(I.create(migrate).get(),alternate);
 old.forget();assert.equal(I.create(migrate).get(),null);
 const failed=I.create({...storage(),setItem:()=>{throw Error('Quota')}});
 assert.deepEqual(failed.remember(prior),prior);
 assert.equal(failed.persisted,false);assert.match(failed.warning,/session/);
}
(async()=>{
 for(const v of [2,3])await checks(v);
 console.log('PASS · automatic initialization, two layouts, all machines, independent copies, incremental cache, no writes, unavailable and corrupt sources.');
})().catch(e=>{console.error(e);process.exitCode=1});

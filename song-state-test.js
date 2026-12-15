'use strict';
// Synthetic native records only. Run from the repository root, without a device.
const assert=require('node:assert/strict');
const F=require('./engine'), S=require('./synth'), B=require('./library'), N=require('./native');
const Swap=require('./source-switch');
const {lib,sc,plan,pool,design}=require('./study-fixture');
const K=89088,P=89148;
let frames=0,notes=0,locks=0;
function encode(s,k,muted=[]){
 const p=new Uint8Array(99840),v=new DataView(p.buffer);
 v.setUint32(0,s.tracks[0].presetVersion+1);v.setUint32(K,0xbeefbace);v.setUint32(K+4,v.getUint32(0));
 p[88816]=k;p.fill(255,18996,68148);p[K+N.SC.routingExtra]=7;
 for(let j=68148;j<88788;j+=258)p[j]=p[j+1]=255;
 const data=N.build(p,B.makeKit(p,s),s,k,k,muted);
 const parsed=N.parse(N.frame(80,k,data),k);
 assert(N.verify(parsed,data));frames++;
 return parsed;
}

const X=require("./song-state");

for(let i=0;i<127;i++)assert.equal(N.lengthCode(X.gate(i)),i);
assert.throws(()=>X.gate(127));
for(const [j,g] of Object.keys(F.genres).entries()){
 const s=design(g,29+j*11939,[0,25,50,75,100][j%5],{bars:[1,2,4,8][j%4],library:pool(2+j%2)});
 const muted=[3,10], before=JSON.stringify(s);
 const state=X.project(s,{muted});
 assert(state.serialized);assert.equal(before,JSON.stringify(s));
 for(const pattern of state.patterns){
  const p=encode(s,pattern.k,muted),v=new DataView(p.buffer),comp=N.readCompressor(p);
  assert.equal(pattern.steps,v.getUint16(88808));assert.equal(pattern.swing,p[88812]);assert(!pattern.verified);
  for(const key of Object.keys(comp))assert.deepEqual(pattern.compressor[key],comp[key]);
  for(const [key,n] of Object.entries(pattern.fx))if(n!=null)
   assert.equal(n,v.getUint16(K+({...N.FX,...N.RUMBLE_FX})[key])/256);
  let count=0;
  for(const t of pattern.tracks){
   const i=t.i,b=P+i*359;
   assert.equal(t.level,comp.levels[i]);assert.equal(t.active,N.activeTracks(s,pattern.k,muted).has(i));
   if(!t.active){assert.equal(t.notes.length+t.locks.length,0);assert(!t.arp.active);}
   assert.equal(t.arp.mode,['OFF','TRUE','UP','DOWN','CYCL'][p[b+331]]);
   assert.equal(t.voice.enabled,!(p[K+10266+i*5]&128));
   for(const field of state.tracks[i].parameters)assert.equal(field.value,v.getUint16(b+28+2*field.id)/256);
   for(const lane of t.locks){
    const q=68148+258*count++;
    assert.equal(p[q],lane.id);assert.equal(p[q+1],i);
    for(const a of lane.values){assert.equal(v.getUint16(q+2+2*a.step),256*a.value);locks++;}
   }
  }
  for(let q=18996;q<68148&&p[q]!==255;q+=6){
   const n=pattern.tracks[p[q]].notes.find(x=>x.step===p[q+1]);
   assert(n.pitches.includes(p[q+2]));assert.equal(n.vel,p[q+3]);
   assert.equal(N.lengthCode(n.len),p[q+4]);assert.equal(n.ticks,v.getInt8(q+5));notes++;
  }
 }
}
const s=design('Acid Techno',29,75),a=X.project(s);
assert(a.tracks[7].glide);assert(a.tracks[12].arp.active&&a.tracks[12].arp.held);
const muted=X.project(s,{muted:[12]});
assert(!muted.tracks[12].arp.active&&muted.tracks[12].arp.enabled);
const changed=structuredClone(s);
changed.tracks[12].presetBytes[331]=0;
changed.tracks[12].voiceUnison={enabled:true,amount:2,spread:24};
for(const section of changed.sections)for(const n of section.notes[12])n.pitches=[61];
let t=X.project(changed).tracks[12];
assert(!t.arp.active&&t.voice.enabled);assert.equal(t.arp.type,'One pitch, ARP off');
changed.tracks[12].presetBytes[331]=20;
assert.equal(X.project(changed).tracks[12].arp.mode,null);
const swapped=Swap.swap(s,x=>B.assign(S.plan(x),lib,3,{},false,false),{keep:[7,8]});
const kept=X.project(swapped,{keptTracks:[2],changedTracks:Swap.differences(s,swapped)});
assert(kept.tracks[2].selectedKeep&&!kept.tracks[2].kept);
assert.equal(kept.tracks[7].source,'Kept sound');assert(!kept.tracks[7].changed);
assert.equal(kept.tracks[0].sequence,'Retained sequence');assert.equal(kept.tracks[0].source,'Unchanged preset');
assert.deepEqual(swapped.tracks[7].presetBytes,s.tracks[7].presetBytes);
const draft=X.project(plan('Detroit',77,50),{verifiedSlots:['A01']});
assert(!draft.serialized&&!draft.patterns[0].verified);
assert.equal(draft.tracks[12].arp.mode,null);
const p=encode(s,1), prior=p.slice();
const ctx={expectedBank:new Map([[1,p]]),verifiedSlots:['A02']};
const verified=X.project(s,ctx);
assert.deepEqual(verified.patterns.map(x=>x.matched),[false,true,false,false,false,false]);
assert(!X.project(s,{...ctx,failedSlot:'A02'}).patterns[1].verified);
const stale=X.project(s,{...ctx,muted:[7]});
assert(!stale.patterns[1].verified&&stale.warnings.length===1);
assert.deepEqual(p,prior);
delete s.sidechain;
assert.equal(X.project(s).patterns[1].compressor.mix,null);
s.sidechain={...sc,enabled:false};
const off=X.project(s).patterns[1].compressor;
assert.equal(off.mix,0);assert.equal(off.source,null);assert(!off.known);
s.tracks[7].presetBytes[176]=255;
assert(!X.project(s).tracks[7].parameters.some(x=>x.id===74));
delete s.tracks[7].presetBytes;
assert.throws(()=>X.project(s),/incomplete native kit/);
console.log('Song state projection passed',{frames,notes,locks});

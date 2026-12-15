'use strict';
// Synthetic native records only. Run from the repository root, without a device.
const assert=require('node:assert/strict');
const F=require('./engine'), S=require('./synth'), B=require('./library'), N=require('./native');
const H=require('./harmony'), R=require('./song-report'), Swap=require('./source-switch');
const names=['BD SINE 2','RUMBLE','BASS','ACID 303','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX'];
function preset(name,m,v){
 const b=new Uint8Array(359),d=new DataView(b.buffer);
 d.setUint32(0,0xbeefbace);d.setUint32(4,v);b.set(Buffer.from(name),12);b[244]=m;
 d.setUint16(28+2*33,32*256);d.setUint32(355,0xbacef00c);
 return B.preset([...b]);
}
const pool=v=>names.flatMap(n=>(n==='ACID 303'?[1]:[0,1,2,3]).map(m=>preset(n,m,v)));
const lib=pool(3),sc={enabled:true,tracks:[7,8,9,10,11,12,13,14,15],threshold:24,attack:0,release:40,ratio:5,mix:127,makeup:0};
function plan(seed,complexity,bars=4,bpm=138,swing=12){
 const s=S.plan(F.generate({genre:'Detroit',seed,complexity,bpm,swing,bars}));
 s.sidechain=structuredClone(sc);return s;
}
function design(seed,c,bars=4,library=lib,overrides={},designed=true){
 const s=plan(seed,c,bars);B.assign(s,library,library[0].version,overrides,false,designed);return s;
}
const levels=[0,25,50,75,100],seeds=Array.from({length:24},(_,i)=>29+11939*i);
const C=require('./composition');
const K=89088,P=89148;
let frames=0;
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
function records(p,i){
 const a=[];
 for(let q=18996;q<68148&&p[q]!==255;q+=6)if(p[q]===i)a.push([...p.slice(q+1,q+6)]);
 return a;
}
function cutoff(p){
 for(let q=68148;q<88788;q+=258)if(p[q]===74&&p[q+1]===9)
  return Array.from({length:128},(_,i)=>new DataView(p.buffer).getUint16(q+2+2*i));
 return [];
}

const bar=(ns,b)=>ns.filter(n=>Math.floor(n.step/16)===b).map(n=>({...n,step:n.step%16}));
const phrase=ns=>ns.map(n=>[n.step,n.len,n.micro,n.pitches]);
const patches=s=>s.tracks.map(t=>t.presetBytes);
const variant=new Set(),shapes=new Set(),arpCases=new Map();
function checkPatches(s,p){
 const word=(i,id)=>new DataView(p.buffer).getUint16(P+359*i+28+2*id)/256;
 function eq(i,values){for(const [id,v] of Object.entries(values))assert.equal(word(i,id),v,'T'+(i+1)+' control '+id);}
 const range=(i,id,min,max)=>assert(word(i,id)>=min&&word(i,id)<=max,'T'+(i+1)+' control '+id);
 assert.deepEqual(s.mixLevels.slice(0,8),[90,58,44,43,46,32,32,85]);
 assert.deepEqual(s.mixLevels.slice(9),[69,38,26,31,20,30,24]);
 variant.add(s.tracks[0].soundVariant);
 eq(0,{49:3,57:105,87:0,88:4,90:0,91:6,92:0,93:0,94:0,95:64,96:100,97:0,98:1});
 range(0,56,58,74);range(0,89,50,63);range(0,104,6,12);
 for(let i=1;i<7;i++){
  eq(i,{88:1,89:[0,32,17,38,22,25,18][i],97:0,104:[0,12,4,4,9,7,5][i]});
  if(s.tracks[i].machine==='FM Drum')eq(i,{49:0,53:[0,30,16,36,11,18,14][i],61:0});
 }
 assert.equal(s.tracks[7].machine,'Wavetone');assert.equal(s.tracks[9].machine,'FM Tone');
 eq(7,{38:114,44:0,87:0,90:60,91:5,92:0,93:0,94:0,95:64,96:107,104:7});
 range(7,74,43,62);range(7,89,33,45);
 eq(9,{33:32,34:3,35:7,43:0,45:0,47:0,48:12,49:0,75:10,76:78,77:0,83:25,
       87:0,90:34,91:12,92:9,93:11,94:14,96:100,104:5});
 range(9,44,14,20);range(9,46,28,46);range(9,74,59,78);range(9,89,40,52);
 assert.equal(p[P+9*359+324],0);
 assert(!s.tracks[8].nativeDesign&&!s.rumbleDesign&&!s.transitionDesign.sharedFX);
 for(let i=0;i<16;i++){
  const t=s.tracks[i];assert(!t.voiceUnison.enabled);
  const mode=p[P+359*i+331];
  if(i===12&&t.nativeArp)assert([2,3,4].includes(mode));
  else assert.equal(mode,0);
 }
}
function checkFrame(s,k,depth,html){
 const sec=s.sections[k],ns=sec.notes,p=encode(s,k),mix=N.readCompressor(p);
 const view=new DataView(p.buffer);
 N.firmwareLayout(p,s.tracks[0].presetVersion===2?{version:'1.10D',build:'0049'}:{version:'1.12',build:'0062'});
 assert.equal(view.getUint32(88804),s.bpm*120);assert.equal(view.getUint16(88808),s.steps);
 assert.equal(p[88812],s.swing);assert.equal(p[88816],k);
 for(let i=0;i<16;i++)assert.equal(view.getUint16(4+i*1187+1164),s.steps);
 assert.deepEqual(mix.levels,s.mixLevels.map((l,i)=>ns[i].length?l:0));
 assert.deepEqual(mix.tracks,sc.tracks);assert.equal(mix.source,2);assert.equal(mix.routingExtra&7,0);
 for(const id of ['threshold','attack','release','ratio','mix','makeup'])assert.equal(mix[id],sc[id]);
 for(const [key,off] of Object.entries(N.FX))assert.equal(p[K+off],s.kitFX[key]);
 for(const [i,row] of ns.entries()){
  assert.equal(!!row.length,sec.tracks.includes(i));
  const expected=row.flatMap(n=>n.pitches.map(pitch=>[n.step,pitch,n.vel,N.lengthCode(n.len),Math.round(n.micro*24)]));
  assert.deepEqual(records(p,i).sort(),expected.sort());
 }
 const lane=cutoff(p),values=ns[9].map(n=>n.cutoffLock);
 if(!depth)assert.deepEqual(lane,[]);
 else for(const n of ns[9]){
  assert(n.cutoffLock>=14&&n.cutoffLock<=112);assert.equal(lane[n.step],256*n.cutoffLock);
 }
 assert.equal(lane.filter(n=>n!==65535).length,depth?values.length:0);
 const range=depth?values.length+' · '+Math.min(...values)+'–'+Math.max(...values):'None';
 const cells=[N.bank(k)+' '+sec.name,ns[4].length,ns[7].length,ns[9].length,0,range,0];
 assert(html.includes('<tr><td>'+cells.join('</td><td>')+'</td></tr>'));
 if(k===1)checkPatches(s,p);
 return p;
}
function music(s){
 const [intro,g,br,build,peak,exit]=s.sections.map(sec=>sec.notes);
 assert(!br[0].length&&!br[7].length&&br[11].length);
 assert(intro[9].length<g[9].length&&br[9].some(n=>n.len>1));
 assert.notDeepEqual(phrase(build[9]),phrase(peak[9]));
 assert(peak[7].length>exit[7].length&&!exit[12].length);
 assert(build[7].every(n=>n.step<s.steps-3));
 assert(!g[10].length&&!g[12].length);
 const shape=s.genreCore.detroit.shape;shapes.add(shape);
 for(const [k,{notes:a}] of s.sections.entries()){
  assert.equal(a[0].length,k===2?0:s.bars*4);
  assert(a[0].every((n,j)=>n.step===4*j&&n.micro===0&&n.vel===109));
  assert(a[8].length===0);
  const taken=[...a[0],...a[7],...a[9],...a[4]].map(n=>n.step);
  assert.equal(new Set(taken).size,taken.length);
  assert(a[2].every(n=>!a[3].some(o=>o.step===n.step)));
  for(const [i,row] of a.entries())for(const n of row){
   if(i>=7)assert(n.pitches.every(p=>H.isIn(p,s)));
   assert(n.step+n.len<=s.steps);
   if(i!==2&&i!==4)assert.equal(n.micro,0);
   if(i===9&&k!==2&&a[7].some(b=>b.step===n.step+1))assert(n.len+(n.step%2?s.swing/100:0)<1);
   if(i===7){
    const end=n.step+n.len+(n.step%2?s.swing/100:0);
    const next=Math.min(...[...a[7],...a[0],...a[9]].filter(v=>v.step>n.step).map(v=>v.step),s.steps);
    assert(end<next);
   }
  }
  for(let b=0;b<s.bars;b++){
   const low=bar(a[7],b),key=bar(a[9],b);
   if(k!==2)assert.equal(low[0].pitches[0]%12,key[0].pitches[0]%12);
   for(const n of key){
    const offsets=n.pitches.map(p=>p-n.pitches[0]);
    assert.equal(offsets.length,H.shapes[shape].steps.length);assert.equal(offsets[2],7);
    if(shape==='sus4')assert.equal(offsets[1],5);
    if(shape==='add9')assert.equal(offsets[3],14);
   }
   if(k===1)assert(new Set(taken.filter(x=>x>=16*b&&x<16*b+16)).size<16);
  }
 }
 if(s.bars>1){
  for(const i of [2,3,4,7,9])assert.notDeepEqual(bar(g[i],0),bar(g[i],1));
  assert.equal(bar(g[3],1).length,5);
 }
 const input=s.sections.flatMap(sec=>sec.notes[12]),native=!!s.tracks[12].nativeArp;
 if(native)assert(input.length&&input.every(n=>n.pitches.length>=3&&n.len>=2));
 else if(input.length)assert(input.every(n=>n.pitches.length===1)&&new Set(input.flatMap(n=>n.pitches)).size>=2);
 arpCases.set(native?'native':input.length?'written':'off',s.seed);
 const saved=structuredClone(s.sections);H.compose(s,{designed:true});
 assert.deepEqual(s.sections,saved);
}
function comparison(s,grooves){
 const saved=JSON.stringify(s),c=C.detroitComparison(s);
 assert.equal(JSON.stringify(s),saved);assert.deepEqual(patches(c),patches(s));
 assert.deepEqual(c.detroitComparison.levels,[...levels,0]);
 assert.throws(()=>C.detroitComparison(c),/Generate/);
 const html=R.make(c);assert(html.includes('T10 Groove comparison'));
 const frames=c.sections.map((sec,k)=>{
  const depth=c.detroitComparison.levels[k];
  assert.equal(sec.loops,1);
  assert.deepEqual(sec.notes,grooves.get(depth));
  return checkFrame(c,k,depth,html);
 });
 // Permit only slot names, slot index, T10 velocity and one T10 cutoff lane.
 const normalize=p=>{
  const bytes=p.slice();
  bytes.fill(0,88788,88804);bytes.fill(0,K+8,K+24);bytes[88816]=0;
  for(let q=18996;q<68148&&bytes[q]!==255;q+=6)if(bytes[q]===9)bytes[q+3]=0;
  if(cutoff(bytes).length){
   assert.equal(bytes[68148],74);assert.equal(bytes[68149],9);
   bytes.set(frames[0].subarray(68148,68148+258),68148);
  }
  return bytes;
 };
 const same=normalize(frames[0]);
 for(const p of frames)assert.deepEqual(normalize(p),same);
 assert.deepEqual(frames[0].slice(18996,88788),frames[5].slice(18996,88788));
}
const before=JSON.stringify(lib);
for(const seed of seeds){
 const grooves=new Map(),velocities=new Set(),locks=new Set();
 let first;
 for(const c of levels){
  const s=design(seed,c);music(s);
  const g=s.sections[1].notes;
  if(!first)first=s;
  assert.deepEqual(patches(s),patches(first));
  assert.deepEqual(g.map(phrase),first.sections[1].notes.map(phrase));
  grooves.set(c,g);
  velocities.add(JSON.stringify(g[9].map(n=>n.vel)));
  locks.add(JSON.stringify(g[9].map(n=>n.cutoffLock)));
  const snap=JSON.stringify(s),html=R.make(s);
  assert.equal(JSON.stringify(s),snap);
  assert(html.includes('id="detroit-phrasing"')&&html.includes('T09 participation</td><td>Muted or unused'));
  assert(html.includes('T10 FM Tone A decay / level'));
  assert(!html.includes('Mapped control 41'));
  assert(s.tracks[11].nativeDesign.changes.some(c=>c.id===35&&c.name==='Main waveform'));
  for(const n of g[9])assert(html.includes('<td>'+n.pitches.map(p=>p-n.pitches[0]).join(' · ')+'</td>'));
  for(let k=0;k<6;k++)checkFrame(s,k,c,html);
  if(c===75){
   const classic=S.plan(F.generate({genre:'Classic Techno',seed,complexity:c,bpm:138,bars:4}));
   B.assign(classic,lib,3,{},false,true);
   for(const i of [4,7,9])assert.notDeepEqual(phrase(g[i]),phrase(classic.sections[1].notes[i]));
   const muted=encode(s,1,[12]);assert.deepEqual(records(muted,9),records(encode(s,1),9));
  }
 }
 assert.equal(velocities.size,5);assert.equal(locks.size,5);
 for(const library of [lib,pool(2)])comparison(design(seed,75,4,library),grooves);
}
assert.equal(variant.size,4);assert.equal(shapes.size,4);assert.equal(arpCases.size,3);

// Boundary tempos, gate lengths, swing and both native preset revisions.
let boundarySongs=0;
for(const version of [2,3])for(const bars of [1,2,4,8])for(const [bpm,swing] of [[125,0],[145,30]]){
 const library=pool(version);
 for(const seed of [29,11968,23907]){
  const s=plan(seed,100,bars,bpm,swing);
  B.assign(s,library,version,{},false,true);
  assert.equal(s.swing,swing);assert.equal(s.bpm,bpm);music(s);
  const html=R.make(s);
  for(let k=0;k<6;k++)checkFrame(s,k,100,html);
  boundarySongs++;
 }
}
// Read an export with temporary mutes and with a manually cleared key row.
const base=design(29,75);
for(const clear of [false,true]){
 const s=structuredClone(base),muted=clear?[]:[9];
 if(clear)for(const sec of s.sections)sec.notes[9]=[];
 const html=R.make(s,{muted}),p=encode(s,1,muted);
 assert(html.includes('No active T10 notes in this export.')&&html.includes('T10 has no active cutoff locks'));
 assert(!records(p,9).length&&!cutoff(p).length&&!N.readCompressor(p).levels[9]);
}
const bypass=structuredClone(base);bypass.sidechain.enabled=false;
assert.equal(N.readCompressor(encode(bypass,1)).mix,0);
const librarySong=design(29,75,4,lib,{},false);
for(const t of librarySong.tracks)assert(lib.some(p=>JSON.stringify(p.bytes)===JSON.stringify(t.presetBytes)));
assert(!cutoff(encode(librarySong,1)).length);
const retained=plan(29,75);
const kit={version:3,trackLayout:F.layoutId,presets:structuredClone(patches(librarySong)),
 levels:Array.from({length:16},(_,i)=>70+i),fx:Object.fromEntries(Object.keys({...N.FX,...N.RUMBLE_FX}).map(k=>[k,[20,128]]))};
kit.presets[12][331]=2;
B.useCaptured(retained,kit,3);assert.deepEqual(patches(retained),kit.presets);
assert(R.make(retained).includes('Captured · '));
for(let k=0;k<6;k++){
 const p=encode(retained,k);
 assert.deepEqual(N.readCompressor(p).levels,kit.levels.map((x,i)=>retained.sections[k].tracks.includes(i)?x:0));
 assert.deepEqual([...p.slice(K+N.FX.feedback,K+N.FX.feedback+2)],[20,128]);
 assert.equal(p[P+12*359+331],2);
}
const assign=overrides=>s=>B.assign(S.plan(s),lib,3,overrides,false,true);
const manual=lib.find(p=>p.name==='CHORD'&&p.machine==='FM Tone');
const override=assign({9:B.recordKey(manual)});
const selected=Swap.replaceTrack(base,override,9).song;
assert.deepEqual(Swap.differences(base,selected),[9]);
assert.deepEqual(selected.tracks[9].presetBytes,manual.bytes);
assert.deepEqual(base.mixLevels,selected.mixLevels);assert(!cutoff(encode(selected,1)).length);
for(let i=0;i<16;i++)if(i!==9){
 assert.deepEqual(selected.tracks[i],base.tracks[i]);
 for(let k=0;k<6;k++)assert.deepEqual(selected.sections[k].notes[i],base.sections[k].notes[i]);
}
assert(R.make(selected).includes('Manual override · CHORD · FM Tone'));
const copy=C.detroitComparison(base),changed=Swap.replaceTrack(copy,override,9).song;
assert(!changed.detroitComparison&&!R.make(changed).includes('T10 velocity and cutoff at'));
assert.deepEqual(Swap.replaceTrack(copy,assign({}),4).song.detroitComparison,copy.detroitComparison);
const reroll=Swap.reroll(base,assign({}),()=>4380,{keep:[0,7,9]}).song;
assert(Swap.differences(base,reroll).length>0);
for(const i of [0,7,9]){
 assert.deepEqual(reroll.tracks[i].presetBytes,base.tracks[i].presetBytes);
 assert.equal(reroll.mixLevels[i],base.mixLevels[i]);
 for(const [k,sec] of reroll.sections.entries())assert.deepEqual(sec.notes[i],base.sections[k].notes[i]);
}
assert(R.make(reroll).includes('Kept · '+base.tracks[9].presetName+' · FM Tone'));
for(const s of [selected,reroll,librarySong,retained])assert.throws(()=>C.detroitComparison(s),/Generate/);
const edited=structuredClone(base);edited.sections[1].notes[9][0].vel=31;
assert.throws(()=>C.detroitComparison(edited),/accents/);
// Exercise loud templates, sentinel words, inherited arp bytes and machine fallbacks.
const hot=structuredClone(lib);
for(const p of hot){
 p.bytes[331]=3;
 for(const id of [38,44,48,54,56,57,89,96,104])p.bytes[28+2*id]=127;
 if(p.machine==='FM Tone'){p.bytes[28+2*40]=47;p.bytes[29+2*40]=123;}
}
const trimmed=design(23907,75,4,hot);checkPatches(trimmed,encode(trimmed,1));
assert.deepEqual(trimmed.tracks[9].presetBytes.slice(108,110),[47,123]);
for(const [id,max] of [[38,14],[44,36],[48,26],[54,12]])assert(trimmed.tracks[0].presetBytes[28+2*id]<=max);
for(const p of hot){
 const id=p.machine==='FM Tone'?74:96;
 p.bytes[28+2*id]=p.bytes[29+2*id]=255;
}
const limited=design(29,75,4,hot);
assert.equal(limited.mixLevels[0],78);assert(!cutoff(encode(limited,1)).length);
for(const [i,id] of [[0,96],[9,74]]){
 assert(limited.tracks[i].nativeDesign.protectedIds.includes(id));
 assert.deepEqual(limited.tracks[i].presetBytes.slice(28+2*id,30+2*id),[255,255]);
}
assert.throws(()=>C.detroitComparison(limited),/Generate/);
const alt=design(29,75,4,lib.filter(p=>p.machine!=='FM Tone'));
assert.notEqual(alt.tracks[9].machine,'FM Tone');
assert(R.make(alt).includes('T10 FM Tone A decay / level</td><td>Other machine'));
assert.equal(JSON.stringify(lib),before);
console.log({seeds:seeds.length,levels,songs:seeds.length*levels.length,boundarySongs,frames,
 comparisons:2*seeds.length,shapes:[...shapes],kickVariants:variant.size,arp:[...arpCases.keys()],
 mixAndRouting:true,overrideAndKeep:true,protectedControls:true,capturedKit:true});

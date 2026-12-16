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
const C=require('./composition');
const styles=Object.keys(F.genres).filter(g=>g!=='Detroit'&&g!=='Acid Techno');
const seeds=Array.from({length:20},(_,i)=>29+11939*i),levels=[0,25,50,75,100];
function plan(genre,seed,complexity,{bars=4,bpm=F.genres[genre].bpm,swing}={}){
 const s=S.plan(F.generate({genre,seed,bars,bpm,complexity,swing}));
 s.sidechain=structuredClone(sc);return s;
}
function design(genre,seed,c,opts={}){
 const s=plan(genre,seed,c,opts),library=opts.library||lib;
 B.assign(s,library,library[0].version,opts.overrides||{},false,opts.designed!==false);return s;
}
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

const mainRoles={
 'Hard Techno':9,'Dub Techno':9,'Classic Techno':10,'Hypnotic Techno':10,'Industrial Techno':5,
 'Minimal Techno':10,'Melodic Techno':10,'Ambient Techno':11,'Bleep Techno':10,'Breakbeat Techno':9,
 'Deep Techno':10,'Electro-Techno':10,Hardgroove:4,Schranz:4,'Tribal Techno':4,'Dark Techno':10,
 'Peak Time Techno':9,'Progressive Techno':10,'Ethereal Techno':11
};
assert.deepEqual(styles.slice().sort(),Object.keys(mainRoles).sort());
const kicks={'Breakbeat Techno':new Set(),'Electro-Techno':new Set()},peak=new Set(),arps=new Set();
const patches=s=>s.tracks.map(t=>t.presetBytes),bar=(row,b)=>row.filter(n=>Math.floor(n.step/16)===b).map(n=>({...n,step:n.step%16}));
const source=(t,id)=>t.presetBytes[28+id*2];
const name=i=>'T'+String(i+1).padStart(2,'0');
const noMotion=ns=>ns.map(({vel,cutoffLock,...n})=>n);
let comparisons=0,songs=0,boundaries=0,maxGates=0;
function checkVoice(s){
 const g=s.genre,h=mainRoles[g],w=(i,id)=>source(s.tracks[i],id);
 const range=(i,id,lo,hi)=>assert(w(i,id)>=lo&&w(i,id)<=hi,[g,i,id,w(i,id)].join(' '));
 assert(s.mixLevels[0]>=88&&s.mixLevels[0]<=95);
 range(0,56,49,76);range(0,89,41,68);range(0,104,3,20);
 assert.deepEqual([49,57,87,88,92,93,94,95,96,97].map(id=>w(0,id)),[3,105,0,4,0,0,0,64,100,0]);
 assert(w(2,89)<w(3,89));
 assert.deepEqual([38,44,51,92,93,94,95].map(id=>w(7,id)),[114,0,0,0,0,0,64]);
 range(7,91,3,12);
 assert.equal(s.tracks[h].presetBytes[245],1);
 if(g==='Industrial Techno'){assert.equal(w(5,104),22);assert.equal(s.tracks[5].machine,'FM Drum');}
 if(h===4){assert(w(4,56)>w(6,56));assert(w(4,89)>w(6,89));}
 if(h===11)assert.equal(w(h,87),g==='Ambient Techno'?43:28);
 if(g==='Dub Techno')assert.deepEqual([w(h,93),w(h,94),s.kitFX.delayTime,s.kitFX.feedback],[76,23,23,49]);
 if(g==='Minimal Techno'||g==='Bleep Techno')assert.deepEqual([w(h,90),w(h,91)],[0,3]);
 if(g==='Classic Techno')assert.equal(w(h,45),15);
 if(kicks[g])assert.equal(w(1,89),g==='Breakbeat Techno'?32:18);
 if(s.rumbleDesign){
  range(8,94,80,92);assert.equal(w(8,96),118);assert.equal(w(8,97),1);
  assert.equal(s.mixLevels[8],s.rumbleDesign.trackLevel);
 }else assert(!s.tracks[8].nativeDesign);
}
function checkStructure(s){
 const g=s.genre,h=mainRoles[g],plan=s.genreCore.phrase,groove=s.sections[1].notes;
 assert.equal(h,plan.track);assert.equal(s.genreCore.foreground,s.tracks[h].name);
 assert.equal(plan.low==='tail',!!s.rumbleDesign);
 const first=bar(groove[h],0);
 if(s.bars>1){
  for(const ids of [[1,2,3,4,5,6],[h],[7,8]])assert.notDeepEqual(ids.map(i=>bar(groove[i],0)),ids.map(i=>bar(groove[i],1)),g);
 }
 if(kicks[g])kicks[g].add(bar(groove[0],0).map(n=>n.step).join());
 if(g==='Peak Time Techno'){
  peak.add(plan.low);assert.equal(s.sections[3].loops,1);
  assert(s.sections[3].notes.flat().every(n=>n.step<s.steps-4));
 }
 if(g==='Hypnotic Techno'){
  assert.equal(groove[h].length,5*s.bars);
  for(const [j,n] of groove[h].entries()){
   assert.equal(n.vel>80,j%4===0);assert.deepEqual(n.pitches,first[j%5].pitches);
  }
 }
 if(g==='Dub Techno'&&s.bars>1){assert.equal(first.length,2);assert.equal(bar(groove[h],1).length,1);}
 if(g==='Dark Techno'){
  const pitches=first.map(n=>n.pitches[0]);assert.equal(pitches[0],pitches[2]);
  assert.equal(pitches[1]-pitches[0],s.harmonyScale.notes[1]);assert(Math.max(...pitches)<=61);
 }
 if(g==='Minimal Techno'||g==='Bleep Techno'){
  assert(!s.tracks.some(t=>t.voiceUnison?.enabled));
  assert(!s.sections.some(sec=>sec.notes[12].length||sec.notes[11].length));
  if(g==='Minimal Techno'){assert.equal(first.length,2);assert(new Set(groove[h].flatMap(n=>n.pitches)).size<=2);}
  else assert(Math.min(...groove[h].flatMap(n=>n.pitches))>=72);
 }
 if(g==='Electro-Techno'){
  assert(groove[7].every(n=>!groove[10].some(x=>n.step===x.step)));
  assert(first.length===4&&groove[7].some(n=>n.pitches[0]>=48));
  if(plan.rigid)assert(groove.flat().every(n=>n.micro===0));
 }
 if(g==='Breakbeat Techno'&&s.bars>=2)assert(bar(groove[1],1).some(n=>n.vel<60));
 if(h===4){
  const doubles=groove[6].filter(n=>groove[4].some(x=>x.step===n.step));
  assert.deepEqual(doubles.map(n=>n.step),plan.doubles);assert(doubles.every(n=>n.vel<=44));
 }
 if(h===11)assert.equal(first[0].pitches.length,3);
 if(g==='Melodic Techno'||g==='Progressive Techno'){
  const tonic=groove[7][0].pitches[0];
  for(const [b,d] of s.genreCore.progression.entries()){
   const root=(tonic+s.harmonyScale.notes[d])%12;
   assert.equal(bar(groove[7],b)[0].pitches[0]%12,root);
   for(const i of [9,11])for(const n of bar(F.timedNotes(s,i,4),b))assert.equal(n.pitches[0]%12,root);
  }
 }
 const native=s.tracks[12].nativeArp,inputs=s.sections.flatMap(x=>x.notes[12]);
 arps.add(native?'native':inputs.length?'written':'off');
 if(native)assert(inputs.length&&inputs.every(n=>n.pitches.length>1&&n.len>=2));
 else if(inputs.length)assert(inputs.every(n=>n.pitches.length===1));
 for(const [i,t] of s.tracks.entries())if(i!==12||!native)assert.equal(t.presetBytes[331],0);
 for(const [k,sec] of s.sections.entries()){
  const ns=sec.notes;
  assert.equal(!!ns[0].length,k!==2);
  assert.equal(!!ns[7].length,k!==2&&!s.rumbleDesign);
  assert.equal(!!ns[8].length,k!==2&&!!s.rumbleDesign);
  assert(ns[h].length);assert(ns[2].every(n=>!ns[3].some(x=>x.step===n.step)));
  const events=[];
  for(const [i,row] of ns.entries())for(const n of row){
   assert(n.step>=0&&n.len>0&&n.step+n.len<=s.steps);
   if(i>=7&&i!==8&&i!==15)assert(n.pitches.every(p=>H.isIn(p,s)));
   if(i===7||i===8){
    const next=Math.min(...ns[0].filter(x=>x.step>=n.step).map(x=>x.step),s.steps);
    assert(n.step+n.len+(n.step%2?s.swing/100:0)<next);
    if(i===8)assert(ns[0].some(x=>x.step===n.step-1));
   }
   const count=n.pitches.length*(s.tracks[i].voiceUnison?.enabled?2:1);
   const clock=sec.clocks?.[i]||{speed:1,steps:s.steps};
   for(let position=n.step;position<s.steps*clock.speed;position+=clock.steps)
    events.push([position/clock.speed,count],[(position+n.len)/clock.speed,-count]);
  }
  let live=0;
  for(const [,v] of events.sort((a,b)=>a[0]-b[0]||a[1]-b[1]))maxGates=Math.max(maxGates,live+=v);
  assert(maxGates<=12);
 }
 const before=JSON.stringify(s.sections);H.compose(s,{designed:true});assert.equal(JSON.stringify(s.sections),before);
}
function checkWire(s,k,c,html){
 const ns=s.sections[k].notes,h=mainRoles[s.genre],p=encode(s,k),d=new DataView(p.buffer),mix=N.readCompressor(p);
 assert.equal(d.getUint32(88804),s.bpm*120);assert.equal(d.getUint16(88808),s.steps);assert.equal(p[88812],s.swing);
 assert.equal(mix.source,2);assert.equal(mix.mix,127);assert.deepEqual(mix.tracks,sc.tracks);assert.equal(mix.routingExtra&7,0);
 assert.deepEqual(mix.levels,s.mixLevels.map((n,i)=>ns[i].length?n:0));
 for(const [id,offset] of Object.entries(N.FX))assert.equal(p[K+offset],s.rumbleDesign?.[id]??s.kitFX[id]);
 for(let i=0;i<16;i++)assert(Buffer.from(p.subarray(P+i*359,P+(i+1)*359)).equals(Buffer.from(s.tracks[i].presetBytes)));
 const records=[];
 for(let q=18996;q<68148&&p[q]!==255;q+=6)records.push([...p.slice(q,q+6)].join());
 const expected=ns.flatMap((row,i)=>row.flatMap(n=>n.pitches.map(pitch=>[i,n.step,pitch,n.vel,N.lengthCode(n.len),Math.round(n.micro*24)&255].join())));
 assert.deepEqual(records.sort(),expected.sort());
 const filter=ns[h].map(n=>n.cutoffLock),vel=ns[h].map(n=>n.vel);
 if(!c)assert.equal(p[68148],255);
 else{
  assert.equal(p[68148],74);assert.equal(p[68149],h);assert.equal(p[68148+258],255);
  const lane=Array(128).fill(65535);
  for(const n of ns[h])lane[n.step]=n.cutoffLock*256;
  for(const [j,v] of lane.entries())assert.equal(d.getUint16(68150+2*j),v);
 }
 if(html){
  const range=v=>Math.min(...v)+'–'+Math.max(...v);
  const row=[N.bank(k)+' '+s.sections[k].name,ns[0].length,ns[7].length,ns[8].length,ns[h].length,range(vel),c?filter.length+' · '+range(filter):'None',ns[12].length];
  assert(html.includes('<tr><td>'+row.join('</td><td>')+'</td></tr>'));
 }
 return p;
}
function compare(s,grooves){
 const h=mainRoles[s.genre],before=JSON.stringify(s),copy=C.phraseComparison(s);
 assert.equal(JSON.stringify(s),before);
 assert.throws(()=>C.phraseComparison(copy),/fresh/);
 const html=R.make(copy);assert(html.includes(name(h)+' Groove comparison'));
 let ref;
 for(const [k,c] of [...levels,0].entries()){
  assert.deepEqual(copy.sections[k].notes,grooves.get(c));
  const p=checkWire(copy,k,c,html);
  // Whitelist only the slot, names, foreground velocity and its one lock lane.
  p[88816]=0;p.fill(0,88788,88804);p.fill(0,K+8,K+24);
  for(let q=18996;q<68148&&p[q]!==255;q+=6)if(p[q]===h)p[q+3]=0;
  p.fill(0,68148,68148+258);if(!ref)ref=p;else assert.deepEqual(p,ref);
 }
 comparisons++;
}
// Incompatible templates, edited or muted rows, retained sources and single-role swaps.
function checkSources(g){
 const h=mainRoles[g],s=design(g,11968,75);
 const assign=(overrides={},designed=true,library=lib)=>x=>B.assign(S.plan(x),library,3,overrides,false,designed);
 const muted=encode(s,1,[h,8]);
 assert(!N.readCompressor(muted).levels[h]&&!N.readCompressor(muted).levels[8]);
 assert.equal(muted[68148],255);
 assert.equal(muted[K+N.FX.feedback],s.kitFX.feedback);
 assert(R.make(s,{muted:[h,8]}).includes('T09 has no active trigs'));
 const cleared=structuredClone(s);cleared.sections[1].notes[h]=[];
 assert(!N.readCompressor(encode(cleared,1)).levels[h]);
 assert.throws(()=>C.phraseComparison(cleared));
 const manual=lib.find(x=>x.name==='CHORD'&&x.machine==='FM Tone');
 for(const i of [0,7,12,h]){
  const next=Swap.replaceTrack(s,assign({[i]:B.recordKey(manual)}),i).song;
  assert.deepEqual(Swap.differences(s,next),[i]);
  assert.deepEqual(next.tracks[i].presetBytes,manual.bytes);
  assert.deepEqual(next.mixLevels,s.mixLevels);assert.deepEqual(next.sidechain,s.sidechain);
  for(const [k,sec] of s.sections.entries())for(let j=0;j<16;j++)if(i!==j)
   assert.deepEqual(next.sections[k].notes[j],sec.notes[j]);
  if(i===h){
   assert.equal(encode(next,1)[68148],255);assert.throws(()=>C.phraseComparison(next));
   assert(R.make(next).includes('Manual override · CHORD · FM Tone'));
  }
 }
 const kept=Swap.swap(s,assign(),{keep:[0,7,h],soundSeed:930});
 assert.throws(()=>C.phraseComparison(kept));
 for(const i of [0,7,h]){
  assert.deepEqual(kept.tracks[i].presetBytes,s.tracks[i].presetBytes);
  assert.equal(kept.mixLevels[i],s.mixLevels[i]);
  assert.deepEqual(kept.presetSelection.tracks[i],kept.tracks[i].presetSelection);
  for(const [k,sec] of s.sections.entries())assert.deepEqual(kept.sections[k].notes[i],sec.notes[i]);
 }
 const c=C.phraseComparison(s),library=Swap.swap(c,assign({},false));
 assert(!library.phraseComparison);assert.throws(()=>C.phraseComparison(library));
 const back=Swap.swap(library,assign());
 for(const [k,sec] of back.sections.entries()){
  assert(sec.notes[h].every(n=>n.cutoffLock===undefined));assert.equal(encode(back,k)[68148],255);
 }
 const protectedPool=structuredClone(lib);
 for(const p of protectedPool)for(const id of [74,96])p.bytes[28+2*id]=p.bytes[29+2*id]=255;
 const locked=design(g,29,100,{library:protectedPool});
 assert.equal(locked.mixLevels[0],78);
 assert.deepEqual(locked.tracks[h].presetBytes.slice(176,178),[255,255]);
 assert(!locked.tracks[h].melodicDesign.filterLock);
 assert.equal(encode(locked,1)[68148],255);
 assert.throws(()=>C.phraseComparison(locked));
 const retained=design(g,29,75,{designed:false});
 assert(retained.tracks.every(t=>lib.some(p=>Buffer.from(p.bytes).equals(Buffer.from(t.presetBytes)))));
 const captured=plan(g,29,75);
 const kit={version:3,trackLayout:F.layoutId,presets:structuredClone(patches(retained)),
  levels:Array.from({length:16},(_,i)=>70+i),
  fx:Object.fromEntries(Object.keys({...N.FX,...N.RUMBLE_FX}).map(id=>[id,[20,128]]))};
 B.useCaptured(captured,kit,3);
 const p=encode(captured,1);assert.deepEqual(patches(captured),kit.presets);
 assert.deepEqual(N.readCompressor(p).levels,kit.levels.map((v,i)=>captured.sections[1].tracks.includes(i)?v:0));
 assert.deepEqual([...p.slice(K+N.FX.feedback,K+N.FX.feedback+2)],[20,128]);
 assert.equal(p[68148],255);assert.throws(()=>C.phraseComparison(captured));
 if(!C.prefersTail(s))return;
 const unsafe=structuredClone(lib);
 for(const tpl of unsafe)if(tpl.machine==='FM Drum')tpl.bytes[28+2*33]=0;
 const fallback=design(g,11968,75,{library:unsafe});
 assert.equal(fallback.genreCore.phrase.low,'fallback');
 assert(fallback.sections[1].notes[7].length&&!fallback.sections.some(x=>x.notes[8].length));
 assert(!fallback.rumbleDesign&&!fallback.transitionDesign.sharedFX);
 assert(R.make(fallback).includes('T08 pitched bass fallback'));
 assert.throws(()=>Swap.swap(s,assign({},true,unsafe)),/T09/);
 const alt=preset('CLASSIC BD 2',2,3);
 const kick=unsafe.find(t=>t.name==='BD SINE 2'&&t.machine==='FM Drum');
 const qualified=design(g,11968,75,{library:[...unsafe,alt],overrides:{0:B.recordKey(kick)}});
 assert.equal(qualified.rumbleDesign.sourceName,alt.name);
 const own=Swap.replaceTrack(s,assign({8:B.recordKey(manual)}),8).song;
 const same=Swap.swap(own,assign(),{keep:[8],soundSeed:123});
 assert(!same.rumbleDesign&&!same.transitionDesign.sharedFX&&same.sections[1].notes[8].length);
 assert.deepEqual(same.tracks[8].presetBytes,manual.bytes);assert.deepEqual(same.presetSelection.tracks[8],same.tracks[8].presetSelection);
 assert.equal(same.genreCore.phrase.low,'retained');
}
for(const g of styles)checkSources(g);
// Separate tempo challenges for fast kick recovery and dense upper loops.
for(const [g,tempos] of [['Hard Techno',[145,155,170]],['Schranz',[145,158,180]]])for(const bpm of tempos){
 const s=design(g,29,100,{bpm,swing:30,bars:8});
 checkStructure(s);
 for(let k=0;k<6;k++)checkWire(s,k,100);
 boundaries++;
}
const noTail=lib.filter(x=>x.name!=='RUMBLE').concat(preset('LOW GUST',2,3));
const substitute=design('Hard Techno',29,75,{library:noTail,designed:false});
assert.equal(substitute.genreCore.phrase.low,'fallback');
assert(!substitute.sections.some(sec=>sec.notes[8].length));
for(const g of ['Classic Techno','Progressive Techno','Deep Techno']){
 const active=design(g,29,75),written=design(g,g==='Classic Techno'?42:303,75);
 assert(active.tracks[12].nativeArp);
 assert(!written.tracks[12].nativeArp&&written.sections[4].notes[12].length);
}
const melodic=design('Melodic Techno',29,75).sections[1].notes[10];
assert.deepEqual(melodic.map(n=>n.pitches[0]),[65,73,69,69,74,81,77,77,70,77,74,74,73,79,76,76]);
assert.deepEqual(bar(melodic,0).map(n=>n.step),[1,5,8,13]);
const oldPool=pool(2),original=JSON.stringify([lib,oldPool]);
for(const g of styles){
 const h=mainRoles[g];
 for(const [j,seed] of seeds.entries()){
  const library=j%2?oldPool:lib;
  const grooves=new Map(),vel=new Set(),cut=new Set();
  let ref;
  for(const complexity of levels){
   const s=design(g,seed,complexity,{library});
   if(!ref)ref=s;
   assert.deepEqual(patches(s),patches(ref));
   checkStructure(s);checkVoice(s);
   const row=s.sections[1].notes[h];
   assert.deepEqual(noMotion(row),noMotion(ref.sections[1].notes[h]));
   grooves.set(complexity,s.sections[1].notes);
   vel.add(row.map(n=>n.vel).join());cut.add(row.map(n=>n.cutoffLock).join());
   const html=j===0?R.make(s):null;
   for(let k=0;k<6;k++)checkWire(s,k,complexity,html);
   songs++;
  }
  assert.equal(vel.size,5);assert.equal(cut.size,5);
  compare(design(g,seed,75,{library}),grooves);
 }
 for(const bars of [1,2,4,8])for(const [bpm,swing,c] of [[138,0,35],[F.genres[g].bpm,30,36]]){
  const s=design(g,42,c,{bars,bpm,swing});
  checkStructure(s);
  for(let k=0;k<6;k++)checkWire(s,k,c);
  boundaries++;
 }
 console.log(g,'passed');
}
assert.equal(peak.size,2);assert.equal(arps.size,3);
for(const patterns of Object.values(kicks))assert.equal(patterns.size,3);
assert.equal(JSON.stringify([lib,oldPool]),original);
console.log({styles:styles.length,seeds:seeds.length,levels,songs,boundaries,comparisons,frames,maxGates});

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
function plan(seed,complexity,bars=4,swing,bpm=140){
 const s=S.plan(F.generate({genre:'Acid Techno',seed,complexity,bpm,bars,swing}));
 s.sidechain=structuredClone(sc);return s;
}
function design(seed,c,bars=4,library=lib,overrides={},designed=true,swing,bpm){
 const s=plan(seed,c,bars,swing,bpm);B.assign(s,library,library[0].version,overrides,false,designed);return s;
}
const levels=[0,25,50,75,100],seeds=Array.from({length:24},(_,i)=>29+11939*i);
const sig=ns=>JSON.stringify(ns.map(n=>[n.step%16,n.pitches,n.vel,n.len]));

const K=89088,P=89148;
let frames=0,lines=0,native=0,songs=0;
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
 for(let q=68148;q<88788;q+=258)if(p[q]===74&&p[q+1]===7)
  return Array.from({length:128},(_,i)=>new DataView(p.buffer).getUint16(q+2+2*i));
 return [];
}
// Acid listening follow-up. These are wire ranges, not measured loudness.
function checkBacking(song,sec,k,p){
 const dv=new DataView(p.buffer),control=(i,id)=>dv.getUint16(P+i*359+28+2*id)/256;
 const mixer=N.readCompressor(p);
 assert.equal(mixer.levels[0],91);
 for(const [id,value] of [[49,3],[57,105],[87,0],[88,4],[96,100],[97,0],[98,1],[92,0],[93,0],[94,0]])assert.equal(control(0,id),value);
 assert(control(0,56)>=61&&control(0,56)<=79);
 assert(control(0,89)>=52&&control(0,89)<=66);
 assert(control(0,104)<=16);
 const occupied=new Set([0,7,8].flatMap(i=>sec.notes[i].map(n=>n.step)));
 for(let i=9;i<16;i++){
  const events=sec.notes[i];
  assert.equal(mixer.levels[i],events.length?song.mixLevels[i]:0);
  assert.deepEqual([...p.slice(P+i*359,P+(i+1)*359)],song.tracks[i].presetBytes);
  assert.equal(records(p,i).length,events.reduce((n,e)=>n+e.pitches.length,0));
  assert(control(i,83)>=30&&control(i,104)<=30);
  if([9,10,14].includes(i))assert(control(i,104)>=22);
  for(const n of events){
   assert(!occupied.has(n.step),'layered upper attack at '+n.step);
   occupied.add(n.step);
   assert(n.pitches.every(x=>H.isIn(x,song)));
   if(i===9){assert.equal(n.pitches.length,2);assert.equal(n.pitches[1]-n.pitches[0],7);}
   if([9,10,14].includes(i))assert(n.len<=.625);
   if(!song.complexity)assert.equal(n.cutoffLock,undefined);
  }
 }
 assert(!sec.notes[11].length||!sec.notes[13].length);
 if(k===1||k===4)assert(sec.notes[9].length);
 if(k===1)assert(sec.notes[14].length);
 if(k===2)assert(sec.notes[10].length);
 assert.equal(sec.notes[15].length,k===3?1:0);
 if(k===3){
  assert.equal(p[P+15*359+244],1);
  assert.equal(control(15,38),0);assert.equal(control(15,44),0);assert(control(15,51)>0);
 }
}
function checkFrame(song,k){
 const sec=song.sections[k],ns=sec.notes[7],tail=sec.notes[8],p=encode(song,k);
 const dv=new DataView(p.buffer),sc=N.readCompressor(p);
 checkBacking(song,sec,k,p);
 const word=(track,id)=>dv.getUint16(P+track*359+28+2*id)/256;
 assert.equal(sc.source,2);assert.deepEqual(sc.tracks,song.sidechain.tracks);
 for(const key of ['threshold','attack','release','ratio','mix','makeup'])assert.equal(sc[key],song.sidechain[key]);
 assert.equal(sc.routingExtra&7,0);
 for(const [id,off] of Object.entries(N.RUMBLE_FX))assert.equal(dv.getUint16(K+off),song.rumbleDesign[id]*256);
 for(const i of [0,2,7,8,12]){
  const events=sec.notes[i];
  assert.equal(sc.levels[i],events.length?song.mixLevels[i]:0);
  const planned=events.flatMap(n=>n.pitches.map(x=>[n.step,x,n.vel,N.lengthCode(n.len),Math.round(n.micro*24)&255]));
  const order=(a,b)=>a[0]-b[0]||a[1]-b[1];
  assert.deepEqual(records(p,i).sort(order),planned.sort(order));
  assert.deepEqual([...p.slice(P+i*359,P+(i+1)*359)],song.tracks[i].presetBytes);
  assert.equal(!!events.length,sec.tracks.includes(i));
 }
 assert.equal(p[P+8*359+244],2);
 for(const [id,val] of [[55,0],[56,123],[57,127],[87,8],[89,112],[90,98],[91,12],[93,49],[94,102],[96,118],[97,1],[98,1]])
  assert.equal(word(8,id),val);
 if(k===5){
  assert.equal(ns.length,0);assert.equal(tail.length,song.bars*4);assert.equal(sc.levels[8],84);
  assert.deepEqual(tail.map(n=>n.step),sec.notes[0].map(n=>n.step+1));
  assert(tail.every(n=>n.vel>=100&&n.len>2&&n.len<3&&n.pitches[0]===60));
  assert.deepEqual(cutoff(p),[]);
 }else{
  assert.equal(tail.length,0);assert(ns.length>0);
  const values=cutoff(p);
  assert.equal(values.filter(x=>x!==65535).length,ns.length);
  for(const [j,n] of ns.entries()){
   assert(H.isIn(n.pitches[0],song));assert(n.cutoffLock>=18&&n.cutoffLock<=100);
   assert.equal(values[n.step],n.cutoffLock*256);
   if(n.len>1){
    const next=ns[j+1];assert.equal(n.step+1,next.step);assert.notEqual(n.pitches[0],next.pitches[0]);
    assert.equal(N.lengthCode(n.len),song.swing===30&&n.step%2?16:20);lines++;
   }
  }
 }
 const arp=sec.notes[12],mode=p[P+12*359+331];
 assert.equal(!!mode,!!song.tracks[12].nativeArp);
 if(mode){
  assert([2,3,4].includes(mode));assert([9,13].includes(p[P+12*359+332]));
  assert(arp.every(n=>n.pitches.length>1&&n.len>=3&&!ns.some(q=>q.step===n.step)));
 }
 for(let i=0;i<16;i++)if(i!==12)assert.equal(p[P+359*i+331],0);
 return p;
}
const snapshot=JSON.stringify(lib),masks=new Set(),variants=new Set();
for(const seed of seeds){
 const contours=new Set(),locks=new Set(),velocities=new Set();
 let phrase;
 for(const c of levels){
  const song=design(seed,c),bass=song.tracks[7],b=bass.presetBytes,word=id=>b[28+id*2];
  assert.deepEqual(song,design(seed,c));songs++;
  assert.equal(b[245],1);assert.equal(b[324],3);assert.equal(b[327],2);assert.equal(b[329],1);
  assert.equal(word(99),64);assert([28,32,35].includes(word(100)));assert([80,120].includes(word(34)));
  assert(word(75)>=91&&word(75)<=100&&word(76)>90&&word(79)<=53);
  assert.equal(word(80),0);assert.equal(word(44),0);assert.equal(word(51),0);assert([18,24,39].includes(word(104)));
  masks.add(song.acidStudy.mask.join());variants.add(bass.soundVariant);
  contours.add([word(76),word(79)].join());
  const groove=song.sections[1].notes,ns=groove[7];
  const pitches=JSON.stringify(ns.map(n=>[n.step,n.pitches,n.len]));
  phrase??=pitches;assert.equal(phrase,pitches);
  velocities.add(ns.map(n=>n.vel).join());
  const byBar=(ns,b)=>sig(ns.filter(n=>Math.floor(n.step/16)===b));
  assert.notEqual(byBar(ns,0),byBar(ns,1));assert.notEqual(byBar(groove[2],0),byBar(groove[2],1));
  assert.deepEqual(groove[0].map(n=>n.step),Array.from({length:16},(_,j)=>4*j));
  assert.equal(new Set(song.sections.map(s=>sig(s.notes[7]))).size,6);
  assert.equal(song.sections[3].notes[7].length,ns.length-1);
  assert.deepEqual(ns.slice(0,song.acidStudy.mask.length).map(n=>n.step),song.acidStudy.mask);
  const heard=structuredClone(song);
  H.compose(heard,{designed:true});
  assert.deepEqual(heard.sections.map(s=>s.notes[7]),song.sections.map(s=>s.notes[7]));
  if(song.tracks[12].nativeArp){native++;assert(c>=50);assert(song.sections.some(s=>s.notes[12].length));}
  for(let k=0;k<6;k++){
   const p=checkFrame(song,k);
   if(k===1){
    const values=cutoff(p).filter(n=>n!==65535).map(n=>n/256);
    locks.add(values.join());
    if(!c)assert.equal(new Set(values).size,2);
    const row=[N.bank(N.destinationSlots(0)[1])+' Groove',ns.length,ns.filter(n=>n.vel>=100).length,ns.filter(n=>n.len>1).length,
     values.length+' · '+Math.min(...values)+'–'+Math.max(...values),0,0];
    const html=R.make(song);
    assert(html.includes('<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>'));
    assert(!html.includes('with no generated parameter locks'));
    assert(html.includes('ADSR · 8 / 112 / 98 / 12')&&html.includes('Legato only · glide'));
    assert.equal(html.includes('Native ARP — held chord input'),!!song.tracks[12].nativeArp);
   }
  }
 }
 assert.equal(locks.size,5);assert.equal(contours.size,5);assert.equal(velocities.size,5);
}
assert.equal(masks.size,4);assert.equal(variants.size,3);assert(native>0&&native<songs);

// Boundaries include maximum swing delay, both format pairs and both tempo extremes.
for(const v of [2,3])for(const bars of [1,2,8])for(const c of levels){
 const s=design(29,c,bars,pool(v),{},true,v===2?0:30,v===2?125:155);
 for(let k=0;k<6;k++)checkFrame(s,k);
}
// Resolve releases against the next onset in the app timing model. The
// hardware swing field and actual envelope retriggers still need calibration.
for(const swing of [0,5,10,20,25,30])for(const seed of seeds){
 const s=design(seed,75,4,lib,{},true,swing);
 for(const sec of s.sections.slice(0,5)){
  const notes=sec.notes[7],on=n=>n.step+(n.step%2?swing/100:0);
  for(const [j,n] of notes.entries()){
   const off=on(n)+n.len,next=notes[j+1];
   if(n.len>1){
    assert.equal(next.step,n.step+1);
    assert(off>on(next)&&off<on(next)+next.len);
   }else assert(off<(next?on(next):s.steps+on(notes[0])));
  }
 }
}
const base=design(29,75),off=structuredClone(base);
off.sidechain.enabled=false;
assert.equal(N.readCompressor(encode(off,5)).mix,0);
assert(R.make(off).includes('Only zero compressor mix is applied'));
const dry=structuredClone(base);dry.sidechain.tracks=[7];
assert.deepEqual(N.readCompressor(encode(dry,5)).tracks,[7]);
assert(R.make(dry).includes('T09 direct path</td><td>Direct bypass'));
const silent=R.make(base,{muted:[7,8,12]});
assert(silent.includes('T09 participation</td><td>Muted or unused'));
assert(!silent.includes('Stable / applied')&&!silent.includes('Native ARP — held chord input'));
for(let k=0;k<6;k++){
 const p=encode(base,k,[7,8]),sc=N.readCompressor(p);
 for(const i of [7,8]){assert.equal(sc.levels[i],0);assert(!records(p,i).length);}
 assert.deepEqual(cutoff(p),[]);assert.equal(p[K+N.FX.feedback],base.kitFX.feedback);
}
const missing=lib.filter(x=>x.machine!=='FM Drum'||!x.name.startsWith('BD'));
const noTail=design(29,75,4,missing);
assert(!noTail.rumbleDesign&&noTail.tracks[8].presetSelection.rumbleSubstitute);
assert(!records(encode(noTail,5),8).length);assert(!R.make(noTail).includes('Stable / applied'));
const kickOnly=lib.filter(x=>!['RUMBLE','BD SINE 2'].includes(x.name)).concat(preset('KICK LOW',2,3));
assert.equal(B.coverage(kickOnly,{},'Acid Techno',true)[8].count,1);
const fromKick=design(29,75,4,kickOnly);
assert.equal(fromKick.rumbleDesign.sourceName,'KICK LOW');
checkFrame(fromKick,5);
const unsafe=structuredClone(lib);
for(const x of unsafe)if(x.machine==='Wavetone')x.bytes[28+34*2]=255;
assert.throws(()=>design(29,75,4,unsafe),/T08 Wavetone/);
assert.equal(B.coverage(unsafe,{},'Acid Techno',true)[7].count,0);
const alternative=design(29,75,4,[...unsafe,preset('SAFE WAVE',1,3)]);
assert.equal(alternative.tracks[7].nativeDesign.seed,'SAFE WAVE');
const manual=[lib.find(x=>x.machine==='FM Tone'&&x.name==='BASS'),lib.find(x=>x.machine==='FM Drum'&&x.name==='RUMBLE')];
const override=design(29,75,4,lib,{7:B.recordKey(manual[0]),8:B.recordKey(manual[1])});
assert.deepEqual(cutoff(encode(override,1)),[]);
manual.forEach((p,i)=>assert.deepEqual(override.tracks[7+i].presetBytes,p.bytes));
assert(!override.rumbleDesign&&override.sections[5].notes[8].length);
assert(R.make(override).includes('Manual override · BASS · FM Tone'));
const librarySong=design(29,75,4,lib,{},false);
for(const t of librarySong.tracks)assert(lib.some(p=>JSON.stringify(p.bytes)===JSON.stringify(t.presetBytes)));
const retained=plan(29,75);
const kit={version:3,trackLayout:F.layoutId,presets:librarySong.tracks.map(t=>t.presetBytes.slice()),levels:lib.slice(0,16).map((_,i)=>70+i),
 fx:Object.fromEntries(Object.keys({...N.FX,...N.RUMBLE_FX}).map(k=>[k,[20,128]]))};
kit.presets[12][331]=2;
B.useCaptured(retained,kit,3);
assert(R.make(retained).includes('Captured · '));
for(let k=0;k<6;k++){
 const p=encode(retained,k);
 assert.equal(p[K+N.FX.feedback],20);assert.equal(p[K+N.FX.feedback+1],128);
 assert.deepEqual(cutoff(p),[]);
 kit.presets.forEach((b,i)=>assert.deepEqual([...p.slice(P+i*359,P+(i+1)*359)],b));
}
const assign=s=>{S.plan(s);B.assign(s,lib,3,{},false,true);};
const keep=Array.from({length:15},(_,i)=>i+1);
const rerolled=Swap.swap(base,assign,{keep,soundSeed:917});
assert.deepEqual(rerolled.sections.map(q=>q.notes),base.sections.map(q=>q.notes));
assert.deepEqual(Swap.differences(base,rerolled),[0]);
assert.deepEqual(rerolled.rumbleDesign,base.rumbleDesign);
for(const i of keep)assert.equal(rerolled.mixLevels[i],base.mixLevels[i]);
assert(R.make(rerolled).includes('Kept · ACID 303 · Wavetone'));
const preserved=Swap.swap(override,assign,{keep:[7,8],soundSeed:42});
assert(!preserved.rumbleDesign);assert.deepEqual(cutoff(encode(preserved,1)),[]);
assert.equal(encode(preserved,5)[K+N.FX.feedback],preserved.kitFX.feedback);
assert.throws(()=>Swap.swap(base,s=>{S.plan(s);B.assign(s,missing,3,{},false,true);}),/compatible T09/);
const manualTail=lib.find(p=>p.machine==='FM Drum'&&p.name==='BD SINE 2');
const selected=Swap.replaceAcidTrack(base,s=>{S.plan(s);B.assign(s,lib,3,{8:B.recordKey(manualTail)},false,true);},8).song;
assert.deepEqual(Swap.differences(base,selected),[8]);
assert.deepEqual(selected.mixLevels,base.mixLevels);
assert.deepEqual(selected.sections,base.sections);
assert(!selected.rumbleDesign&&!selected.tracks[8].presetSelection.rumbleSubstitute);
assert.deepEqual(selected.tracks[8].presetBytes,manualTail.bytes);
const edited=structuredClone(base);
edited.sections[5].notes[8]=[];
const emptied=R.make(edited);
assert(emptied.includes('T09 participation</td><td>Muted or unused'));
assert(!emptied.includes('Stable / applied'));
assert(emptied.includes('TTW 09 RUMBLE</td><td>0</td><td>Muted / inactive'));
assert.equal(encode(edited,5)[K+N.FX.feedback],edited.kitFX.feedback);
assert(edited.sections[5].tracks.includes(8)); // rendering does not edit the song
const retainedBass=structuredClone(override);
const source=retainedBass.tracks[7].presetBytes;
source[28+88*2]=45;source[28+74*2]=source[29+74*2]=255;
const guide=R.make(retainedBass);
assert(guide.includes('AHD · 0 / 45 / 0')&&guide.includes('T08 has no active cutoff locks'));
assert(!guide.includes('255.996')&&!guide.includes('fixed cutoff accents'));
assert(base.tracks[12].nativeArp);
const written=Swap.swap(base,s=>{S.plan(s);B.assign(s,lib,3,{},false,false);});
const writtenGuide=R.make(written);
assert(writtenGuide.includes('Written chord trigs — ARP off'));
assert(!writtenGuide.includes('Held chord trigs feed the native T13 arpeggiator'));
const stale=structuredClone(base);stale.tracks[7].acidVoice.wave='stale';stale.tracks[7].presetBytes[324]=0;
const changed=R.make(stale);
assert(!changed.includes('stale')&&!changed.includes('Legato only · glide'));
// Overheated or effectively silent seed levels must not survive the generated kick.
for(const input of [0,127]){
 const hot=structuredClone(lib);
 const src=hot.find(x=>x.name==='BD SINE 2'&&x.machine==='FM Drum');
 for(const id of [29,30,31,38,44,48,49,54,56,57,86,87,88,89,90,91,93,94,96,97,104])src.bytes[28+2*id]=input;
 const s=design(29,75,4,hot),t=s.tracks[0],w=id=>t.presetBytes[28+2*id];
 checkBacking(s,s.sections[1],1,encode(s,1));
 assert(w(38)<=14&&w(44)<=36&&w(48)<=26&&w(54)<=12);
 assert.equal(w(29),64);assert.equal(src.bytes[28+2*96],input);
 const over=design(29,75,4,hot,{0:B.recordKey(src)});
 assert.deepEqual(over.tracks[0].presetBytes,src.bytes);
 assert.equal(over.mixLevels[0],103);
 const manualReply=hot.find(p=>p.name==='LEAD'&&p.machine==='Wavetone');
 const kept=design(29,75,4,hot,{10:B.recordKey(manualReply)});
 assert.deepEqual(kept.tracks[10].presetBytes,manualReply.bytes);
 assert(!kept.sections.some(sec=>sec.notes[10].some(n=>n.cutoffLock!==undefined)));
}
const protectedKit=structuredClone(lib);
const hotKick=protectedKit.find(x=>x.name==='BD SINE 2'&&x.machine==='FM Drum');
hotKick.bytes[28+96*2]=hotKick.bytes[29+96*2]=255;
const limited=design(29,75,4,protectedKit);
assert.equal(limited.mixLevels[0],79);
assert.deepEqual(limited.tracks[0].presetBytes.slice(220,222),[255,255]);
assert(R.make(limited).includes('protected controls retain their source values'));
const toneOnly=lib.filter(x=>x.name!=='BD SINE 2'||x.machine==='FM Tone');
const fallback=design(29,75,4,toneOnly);
assert.equal(fallback.tracks[0].machine,'FM Tone');
assert.equal(fallback.tracks[0].presetBytes[28+96*2],100);
assert.deepEqual(fallback.tracks[0].presetBytes.slice(28+2*33,28+2*58),toneOnly[0].bytes.slice(28+2*33,28+2*58));
const C=require('./composition'),original=structuredClone(base),comparison=C.acidComparison(base);
assert.deepEqual(base,original);
assert.deepEqual(comparison.acidComparison.levels,[0,25,50,75,100,0]);
const compareLocks=new Set();
for(const [k,sec] of comparison.sections.entries()){
 const p=encode(comparison,k),events=records(p,7);
 assert.equal(N.nameOf(p),'TTW ACID '+sec.name);
 assert.equal(N.readCompressor(p).levels[8],0);
 assert.deepEqual(sec.notes[7].map(n=>[n.step,n.pitches,n.len]),base.sections[1].notes[7].map(n=>[n.step,n.pitches,n.len]));
 assert.deepEqual(events.map(n=>n[2]),sec.notes[7].map(n=>n.vel));
 compareLocks.add(cutoff(p).join());
 for(let i=0;i<16;i++){
  if(i!==7)assert.deepEqual(sec.notes[i],base.sections[1].notes[i]);
  assert.deepEqual([...p.slice(P+i*359,P+(i+1)*359)],base.tracks[i].presetBytes);
 }
}
assert.equal(compareLocks.size,5);
assert.deepEqual(comparison.sections[0].notes,comparison.sections[5].notes);
assert(R.make(comparison).includes('Groove comparison'));
assert.throws(()=>C.acidComparison(comparison));
assert.throws(()=>C.acidComparison(override));
const gridEdit=structuredClone(base);
gridEdit.sections[1].notes[7][0].vel--;
assert.throws(()=>C.acidComparison(gridEdit),/Groove bass/);
assert.equal(JSON.stringify(lib),snapshot);
console.log({songs,depths:levels,seeds:seeds.length,native,frames,linkedPairs:lines,formats:[3,4],boundarySongs:30});

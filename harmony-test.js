'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),F=require('./engine'),S=require('./synth'),B=require('./library'),N=require('./native'),H=require('./harmony'),Swap=require('./source-switch'),R=require('./song-report');
const names=['BD SINE 2','RUMBLE','BASS','ACID 303','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX'];
function raw(name,m,version){const b=new Uint8Array(359),v=new DataView(b.buffer);v.setUint32(0,0xbeefbace);v.setUint32(4,version);b.set(Buffer.from(name),12);b[244]=m;v.setUint16(28+2*33,32*256);v.setUint32(355,0xbacef00c);return [...b]}
function target(slot,version){const p=new Uint8Array(99840),v=new DataView(p.buffer);v.setUint32(0,version+1);v.setUint32(89088,0xbeefbace);v.setUint32(89092,version+1);p[88816]=slot;p.fill(255,18996,68148);for(let j=68148;j<88788;j+=258)p[j]=p[j+1]=255;return p}
let songs=0,encodes=0,arpSongs=0,uniSongs=0,chords=0,swaps=0,kept=0;const modes=new Set(),shapes=new Set(),arpModes=new Set();let example=null,unisonExample=null;
const music=s=>JSON.stringify([s.root,s.harmonyScale,s.sections.map(x=>x.notes.map(ns=>ns.map(({cutoffLock,...n})=>n)))]);
for(const v of [2,3]){const lib=names.flatMap(n=>[0,1,2,3].map(m=>B.preset(raw(n,m,v)))),before=JSON.stringify(lib),assign=mode=>s=>{S.plan(s);return B.assign(s,lib,v,{},true,mode)};
 for(const genre of Object.keys(F.genres)){
  assert(new Set(Array.from({length:24},(_,i)=>H.choose(genre,i).name)).size>=2,genre+' scale diversity');
  for(const seed of [7,29,75,324])for(const design of [true,false]){
   const s=F.generate({genre,bpm:F.genres[genre].bpm,bars:4,complexity:60,seed});assign(design)(s);modes.add(s.harmonyScale.name);Object.values(s.harmonyChords).forEach(x=>shapes.add(x.shape));
   for(const sec of s.sections)for(const i of [7,9,10,11,12,13])for(const n of sec.notes[i]){assert(n.pitches.every(x=>H.isIn(x,s)),genre+' out-of-scale');if(n.pitches.length>1)chords++;}
   const arps=s.tracks.flatMap((t,i)=>t.nativeArp?[i]:[]),unis=s.tracks.flatMap((t,i)=>t.voiceUnison?.enabled?[i]:[]);
   if(!design){assert.equal(arps.length,0);assert.equal(unis.length,0);for(const t of s.tracks)assert(lib.some(p=>JSON.stringify(p.bytes)===JSON.stringify(t.presetBytes)));}
   assert(arps.length<=1&&unis.length<=1);if(genre==='Acid Techno'){assert.equal(s.tracks[7].presetBytes[331],0);assert(!s.tracks[7].voiceUnison?.enabled);}
   if(arps.length){arpSongs++;const i=arps[0],t=s.tracks[i];assert.equal(s.arpInputTrack,i);assert.equal(t.presetBytes[324],0);assert([2,3,4].includes(t.presetBytes[331]));assert([9,13].includes(t.presetBytes[332]));assert.equal(t.presetBytes[333],0);assert(t.presetBytes.slice(338,354).every(x=>x===0));assert(s.sections.some(sec=>sec.notes[i].some(n=>n.pitches.length>1&&n.len>=2)));arpModes.add(t.nativeArp.mode);}
   if(unis.length){uniSongs++;const i=unis[0],t=s.tracks[i];assert.equal(t.voiceUnison.amount,2);assert([10,11,12,13].includes(i));assert(!arps.includes(i));assert(s.sections.every(sec=>sec.notes[i].every(n=>n.pitches.length===1)));}
   for(let k=0;k<6;k++){const f=target(k,v),p=N.build(f,B.makeKit(f,s),s,k,k);for(let i=0;i<16;i++){const o=89088+10265+i*5,u=s.tracks[i].voiceUnison;assert.equal(p[o+1],(u.enabled?0:128)|(Math.max(2,u.amount)-1));assert.equal(p[o+2],u.spread);assert.deepEqual([...p.slice(89148+i*359,89148+(i+1)*359)],s.tracks[i].presetBytes);}encodes++;}
   if(design&&(arps.length||unis.length)){const ids=[...arps,...unis],old=music(s),next=Swap.swap(s,assign(false),{keep:ids,soundSeed:seed+4321});assert.equal(music(next),old);for(const i of ids){assert.deepEqual(next.tracks[i].presetBytes,s.tracks[i].presetBytes);assert.deepEqual(next.tracks[i].voiceUnison,s.tracks[i].voiceUnison);assert.deepEqual(next.tracks[i].nativeArp,s.tracks[i].nativeArp);kept++;}swaps++;}
   if(design&&v===3&&arps.length&&(!example||genre==='Progressive Techno'))example=s;
   if(design&&v===3&&unis.length&&(!unisonExample||genre==='Ethereal Techno'))unisonExample=s;
   songs++;
  }
 }assert.equal(JSON.stringify(lib),before);
}
console.log({songs,encodes,arpSongs,uniSongs,modes:[...modes],shapes:[...shapes],arpModes:[...arpModes],example:example?.genre});assert(modes.size>=10&&modes.has('Minor pentatonic')&&modes.has('Diminished'));assert(shapes.size>=5);assert(arpModes.size>=2);assert(arpSongs>10&&uniSongs>10);assert(example&&unisonExample);const html=R.make(example);assert(html.includes('Harmony and performance')&&html.includes('Native ARP')&&html.includes('Native unison')&&html.includes(example.harmonyScale.name));
if(process.argv[2]){fs.writeFileSync(process.argv[2],html);fs.writeFileSync(process.argv[2].replace('Harmony-example','Unison-example'),R.make(unisonExample));}
console.log({songs,encodes,arpSongs,uniSongs,chords,swaps,kept,scales:[...modes],shapes:[...shapes],arpModes:[...arpModes],example:example.genre});

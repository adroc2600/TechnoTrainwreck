'use strict';
const assert=require('node:assert/strict'),F=require('./engine'),N=require('./native'),B=require('./library'),S=require('./synth'),Swap=require('./source-switch');
const names=['BD SINE 2','BD SINE 3','DEEP KICK','RUMBLE','BASS','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX'];
function raw(name,m){const b=new Uint8Array(359),v=new DataView(b.buffer);v.setUint32(0,0xbeefbace);v.setUint32(4,3);b.set(Buffer.from(name),12);b[244]=m;for(const id of [33,34,35,36,38,55,56,57,74,89,104])v.setUint16(28+2*id,(id===33?32:id===56?80:20)*256);v.setUint32(355,0xbacef00c);return B.preset(b)}
const synthetic=names.flatMap(n=>n.startsWith('BD')||n==='DEEP KICK'||n==='RUMBLE'?[raw(n,2)]:[0,1,3].map(m=>raw(n,m)));
// Identical synth bytes across differently named synthetic kicks: change an actual parameter.
synthetic.filter(p=>p.name.startsWith('BD')||p.name==='DEEP KICK').forEach((p,i)=>{p.bytes[28+56*2]=64+i*20;});
const fixture=process.env.TRAINWRECK_LIBRARY_JSON;const lib=fixture?JSON.parse(require('fs').readFileSync(fixture)).presets.map(b=>B.preset(b)):synthetic;
const words=(t,ids)=>ids.map(id=>t.presetBytes[28+id*2]*256+t.presetBytes[29+id*2]);
const kickWords=t=>words(t,[34,36,55,56,89,104]).join(',');
const notes=s=>JSON.stringify(s.sections.map(sec=>sec.notes.map(ns=>ns.map(({cutoffLock,...n})=>n))));
function make(genre,library,mode,overrides={}){const assign=s=>{S.plan(s);B.assign(s,library,3,overrides,true,mode)};const song=F.generate({genre,bpm:137,bars:2,complexity:50,seed:42});assign(song);return {song,assign};}
let rerolls=0,minKicks=100,minTimbres=100;for(const genre of Object.keys(F.genres))for(const mode of [false,true]){
 let {song,assign}=make(genre,lib,mode),before=notes(song),kicks=new Set([kickWords(song.tracks[0])]),variants=new Set();
 for(let i=0;i<8;i++){const prev=song;const result=Swap.reroll(song,assign,()=>2000+i*7919);song=result.song;assert.equal(notes(song),before);assert(result.changed);assert.notEqual(song.tracks[0].presetName,prev.tracks[0].presetName,genre+' repeated kick seed');if(mode){assert.notEqual(song.tracks[0].soundVariant,prev.tracks[0].soundVariant);assert.notEqual(kickWords(song.tracks[0]),kickWords(prev.tracks[0]));assert.notEqual(song.tracks[9].soundVariant,prev.tracks[9].soundVariant);variants.add(song.tracks[9].soundVariant);}kicks.add(kickWords(song.tracks[0]));rerolls++;}
 assert(kicks.size>=3);minKicks=Math.min(minKicks,kicks.size);if(mode)minTimbres=Math.min(minTimbres,variants.size);
}
const single=synthetic.filter(p=>!['BD SINE 3','DEEP KICK'].includes(p.name));
for(const mode of [false,true]){let {song,assign}=make('Dub Techno',single,mode);const old=song.tracks[0];song=Swap.reroll(song,assign,()=>91).song;assert.equal(song.tracks[0].presetName,old.presetName);if(mode)assert.notEqual(kickWords(song.tracks[0]),kickWords(old));else assert.deepEqual(song.tracks[0].presetBytes,old.presetBytes);}
const lock=synthetic.find(p=>p.name==='BD SINE 2');let {song,assign}=make('Detroit',synthetic,true,{0:B.recordKey(lock)});const next=Swap.reroll(song,assign,()=>91).song;assert.deepEqual(next.tracks[0].presetBytes,lock.bytes);assert.deepEqual(song.tracks[0].presetBytes,next.tracks[0].presetBytes);
console.log({rerolls,minDistinctKickControlSets:minKicks,minChordVariants:minTimbres,singleSeed:true,manualOverride:true,fixture:fixture?'local export':'synthetic'});

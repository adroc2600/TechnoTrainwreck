'use strict';
const assert=require('node:assert/strict'),F=require('./engine'),N=require('./native'),B=require('./library'),S=require('./synth'),Swap=require('./source-switch'),Report=require('./song-report');
const fx={...N.FX,...N.RUMBLE_FX};
// Synthetic tagged sounds: enough role coverage without distributing a private library.
const names=['BD SINE 2','RUMBLE','BASS','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX'];
function raw(name,i,version){const b=new Uint8Array(359),v=new DataView(b.buffer);v.setUint32(0,0xbeefbace);v.setUint32(4,version);b.set(Buffer.from(name),12);b[244]=i===0||i===1?2:i%4;v.setUint16(28+2*33,32*256);v.setUint32(355,0xbacef00c);return [...b]}
const fixture=process.env.TRAINWRECK_LIBRARY_JSON;
const library=fixture?JSON.parse(require('fs').readFileSync(fixture)).presets.map(b=>B.preset(b)) : names.flatMap(n=>[0,1,2,3].map(i=>B.preset(raw(n,i,3))));
function notes(song){const clone=structuredClone({seed:song.seed,root:song.root,bpm:song.bpm,bars:song.bars,swing:song.swing,sidechain:song.sidechain,sections:song.sections,notes:song.tracks.map(t=>t.notes)});delete clone.sections[0].transitionNote;for(const sec of clone.sections){delete sec.transitionNote;for(const ns of sec.notes||[])for(const n of ns)delete n.cutoffLock}for(const ns of clone.notes)for(const n of ns)delete n.cutoffLock;return clone;}
let count=0;for(const genre of Object.keys(F.genres))for(const seed of [11,27]){
 const song=F.generate({genre,bpm:137,bars:2,complexity:58,seed});S.plan(song);B.assign(song,library,3,{},true,true);song.sidechain={enabled:true,tracks:[7,8],makeup:24};
 // Deliberate note edit, not reproducible by seed alone.
 const n=song.sections[0].notes[0][0];n.vel=37;n.micro=.125; song.sections[0].loops=3;
 const before=notes(song),bytes=JSON.stringify(song.tracks.map(t=>t.presetBytes));
 const existing=Swap.swap(song,s=>{S.plan(s);B.assign(s,library,3,{},true,false)});assert.deepEqual(notes(existing),before);assert.equal(existing.designMethod,'preserved-techno');assert.notEqual(JSON.stringify(existing.tracks.map(t=>t.presetBytes)),bytes);assert(existing.tracks.every((t,i)=>!N.planLocks(t,existing,0,i).length));
 const kit={version:3,sourceSlot:'B07',trackLayout:F.layoutId,presets:names.map((_,i)=>raw('OWN '+i,i,3)),levels:names.map((_,i)=>70+i),fx:Object.fromEntries(Object.keys(fx).map(k=>[k,[50,0]]))};
 const captured=Swap.swap(existing,s=>{S.plan(s);B.useCaptured(s,kit,3)});assert.deepEqual(notes(captured),before);assert.deepEqual(captured.tracks.map(t=>t.presetBytes),kit.presets);assert.deepEqual(captured.capturedMix.levels,kit.levels);assert.equal(captured.designMethod,undefined);
 const designed=Swap.swap(captured,s=>{S.plan(s);B.assign(s,library,3,{},true,true)});assert.deepEqual(notes(designed),before);assert.equal(designed.designMethod,'native-seeded');assert.equal(designed.capturedMix,undefined);assert.equal(JSON.stringify(designed.tracks.map(t=>t.presetBytes)),bytes);
 assert(Report.make(designed).includes('Sound-source comparison'));assert.throws(()=>Swap.swap(song,()=>{throw Error('missing')}),/missing/);assert.deepEqual(notes(song),before);count+=3;
}
console.log('PASS: '+count+' source swaps, all configured genres; edited notes, seed, sidechain, arrangement and captured bytes retained; no stale captured state or locks.');

// Separate palette randomness from composition, and handle a fixed library honestly.
let rerolls=0;for(const genre of Object.keys(F.genres))for(const mode of [false,true]){
 const song=F.generate({genre,bpm:137,bars:2,complexity:58,seed:42});
 const assign=s=>{S.plan(s);B.assign(s,library,3,{},true,mode)};assign(song);
 song.sections[0].notes[0][0].vel=37;song.sidechain={enabled:true,tracks:[7,8],makeup:24};
 const before=notes(song);let current=song;const palettes=new Set();
 for(let i=0;i<4;i++){
  const prev=current;const result=Swap.reroll(current,assign,()=>1024+i*37);current=result.song;
  assert(result.changed,genre+' '+mode+' did not change palette');assert.deepEqual(notes(current),before);
  assert.notEqual(current.soundSeed,prev.soundSeed??prev.seed);
  assert.notDeepEqual(current.tracks.map(t=>t.presetBytes),prev.tracks.map(t=>t.presetBytes));
  palettes.add(JSON.stringify(current.tracks.map(t=>t.presetBytes)));rerolls++;
 }
 assert(palettes.size>=3,genre+' insufficient variation');
 assert(Report.make(current).includes('Independent sound palette seed: '+current.soundSeed));
}
const fixed=F.generate({genre:Object.keys(F.genres)[0],bpm:137,bars:2,complexity:58,seed:43});
S.plan(fixed);B.assign(fixed,library,3,{},true,false);
const fixedResult=Swap.reroll(fixed,s=>{s.tracks.forEach((t,i)=>t.presetBytes=fixed.tracks[i].presetBytes.slice())},()=>43);
assert.equal(fixedResult.changed,false);assert.deepEqual(notes(fixedResult.song),notes(fixed));
console.log('PASS: '+rerolls+' independent rerolls across all configured genres and both modes; fixed-palette limitation detected.');

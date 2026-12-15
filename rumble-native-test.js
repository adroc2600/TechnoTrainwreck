'use strict';
const assert=require('node:assert/strict'), F=require('./engine'), S=require('./synth'), B=require('./library'), N=require('./native'), R=require('./song-report'), D=require('./techno-design');
const lib=require('./test-fixtures').records().map(b=>B.preset(b));
const original=JSON.stringify(lib.map(x=>x.bytes));const K=89088, PRESET=89148, word=(b,id)=>b[28+2*id]*256+b[29+2*id];
const sc={enabled:true,tracks:[7,8,9,10,11,12,13,14,15],threshold:24,attack:0,release:40,ratio:5,mix:127};
function template(slot){const p=new Uint8Array(99840),v=new DataView(p.buffer);v.setUint32(0,4);v.setUint32(K,0xbeefbace);v.setUint32(K+4,4);p[88816]=slot;p.fill(255,18996,68148);for(let j=68148;j<88788;j+=258)p[j]=p[j+1]=255;v.setUint16(K+N.RUMBLE_FX.reverbHP,71*256);v.setUint16(K+N.RUMBLE_FX.reverbLP,115*256);p[K+N.SC.routingExtra]=0xa7;return p;}
function song(genre,bars,seed){let s=S.plan(F.generate({genre,bpm:F.genres[genre].bpm,bars,complexity:50,seed}));s.sidechain=structuredClone(sc);return s;}
function encode(s,k,muted=[]){const t=template(k);return N.build(t,B.makeKit(t,s),s,k,k,muted);}
let count=0,patterns=0,trigs=0;for(const genre of require('./test-fixtures').genres(F))for(const bars of [1,2,4,8])for(const seed of [2,122,917,4294967295]){
 const s=song(genre,bars,seed);B.assign(s,lib,3,{},true,true);const r=s.rumbleDesign,t=s.tracks[8],rp=D.rumbleProfiles[genre];
 if(genre!=='Acid Techno'&&!require('./composition').prefersTail(s)){
  assert(!r&&!t.nativeDesign&&!s.transitionDesign.sharedFX);
  for(const [k,sec] of s.sections.entries()){
   assert.equal(sec.tracks.includes(7),k!==2);
   assert(!sec.tracks.includes(8)&&!sec.notes[8].length);
   const p=encode(s,k),v=new DataView(p.buffer);
   assert.equal(N.readCompressor(p).levels[8],0);
   for(let q=18996;q<68148&&p[q]!==255;q+=6)assert.notEqual(p[q],8);
   assert.equal(v.getUint16(K+N.RUMBLE_FX.reverbHP),71*256);
   assert.equal(v.getUint16(K+N.RUMBLE_FX.reverbLP),115*256);
   assert.equal(p[K+N.SC.routingExtra]&7,0);
   assert(N.verify(p,N.parse(N.frame(80,k,p),k)));patterns++;
  }
  count++;continue;
 }
 assert.equal(r.kind,'native reverb-fed rumble');assert.equal(t.machine,'FM Drum');assert.equal(t.presetName,'TTW 09 RUMBLE');assert.equal(word(t.presetBytes,55),0);assert.equal(word(t.presetBytes,94),rp.wet*256);assert.equal(word(t.presetBytes,93),rp.delaySend*256);assert.equal(word(t.presetBytes,96),118*256);assert.equal(word(t.presetBytes,57),127*256);assert.equal(r.duckWetFX,false);assert.equal(word(t.presetBytes,56),rp.body*256);assert.equal(word(t.presetBytes,74),rp.cut*256);assert.equal(word(t.presetBytes,97),256);assert.equal(word(t.presetBytes,90),rp.sustain*256);assert.equal(word(t.presetBytes,104),rp.drive*256);assert.equal(word(s.tracks[0].presetBytes,94),0);if(genre==='Acid Techno'){
  assert(s.sections.slice(0,5).every(sec=>sec.tracks.includes(7)&&!sec.tracks.includes(8)));
  assert(s.sections[5].tracks.includes(8)&&!s.sections[5].tracks.includes(7));
 }else{
  assert(s.sections[1].tracks.includes(8));
  assert(s.sections.every(sec=>!sec.tracks.includes(7)&&!sec.notes[7].length));
 }
 assert.equal(s.mixLevels[8],rp.level);assert.deepEqual(s.sidechain,sc);
 for(let k=0;k<6;k++){const sec=s.sections[k],active=sec.tracks.includes(8);assert.equal(active,!!sec.notes[8].length);assert(sec.notes.every((ns,i)=>!!ns.length===sec.tracks.includes(i)));if(active){assert.equal(sec.notes[8].length,sec.notes[0].length);for(const n of sec.notes[8]){assert(sec.notes[0].some(x=>x.step+1===n.step));assert(n.len<=r.gate&&n.step+n.len<Math.ceil(n.step/4)*4);assert.deepEqual(n.pitches,[60]);assert(n.vel>=rp.velocity-4&&n.vel<=rp.velocity);trigs++;}}
 const p=encode(s,k),v=new DataView(p.buffer);assert.equal(p[K+N.SC.routingExtra]&7,0);for(const key of ['delayTime','feedback','delayHP','delayLP','delayVolume'])assert.equal(v.getUint16(K+N.RUMBLE_FX[key]),(r[key])*256);assert.equal(v.getUint16(K+N.RUMBLE_FX.reverbDecay), (r.reverbDecay)*256);assert.equal(v.getUint16(K+N.RUMBLE_FX.reverbVolume),(r.reverbVolume)*256);assert.equal(v.getUint16(K+N.RUMBLE_FX.reverbHP),(r.reverbHP)*256);assert.equal(v.getUint16(K+N.RUMBLE_FX.reverbLP),(r.reverbLP)*256);assert.equal(v.getUint16(PRESET+8*359+28+2*94),rp.wet*256);assert(N.verify(p,N.parse(N.frame(80,k,p),k)));patterns++;}
 // Shared wet FX remains bypassed even with direct T09 compression enabled.
 let muted=encode(s,1,[8]);assert.equal(muted[K+N.SC.routingExtra]&7,0);s.sidechain.tracks=s.sidechain.tracks.filter(x=>x!==8);let unselected=encode(s,1);assert.equal(unselected[K+N.SC.routingExtra]&7,0);s.sidechain.enabled=false;assert.equal(N.readSidechain(encode(s,1)).mix,0);count++;
}
const p=song('Hard Techno',4,100);B.assign(p,lib,3,{},true,false);assert(!p.rumbleDesign);assert.equal(p.tracks[8].nativeDesign,undefined);assert.equal(encode(p,1)[K+N.SC.routingExtra]&7,0);const manual=song('Hard Techno',4,100),source=B.compatibility(lib,3,true).pool.find(x=>x.name===p.tracks[8].presetName&&x.machine===p.tracks[8].machine);assert(source);B.assign(manual,lib,3,{8:B.recordKey(source)},true,true);assert(!manual.rumbleDesign);assert.deepEqual(manual.tracks[8].presetBytes,source.bytes);assert.equal(encode(manual,1)[K+N.SC.routingExtra]&7,0);assert.equal(JSON.stringify(lib.map(x=>x.bytes)),original);
const demo=song('Dub Techno',4,123);B.assign(demo,lib,3,{},true,true);const html=R.make(demo);assert(!demo.rumbleDesign&&!html.includes('TTW 09 RUMBLE')&&html.includes('T09 has no active trigs'));// The combined lab row is specific to an active rumble design. The
// per-pattern FX table always exposes both controls, including a dry mix.
assert(html.includes('Reverb input HP filter')&&html.includes('Reverb input LP filter'));
assert.equal(html.includes('Reverb input HP / LP'),!!demo.rumbleDesign);assert(html.includes('shared FX bus'));assert(!html.includes('Raw 16-bit word'));assert(!html.includes('Parameter record index'));console.log({songs:count,patterns,kickDelayedTrigs:trigs,mutedAndRoutingChecks:true,unchangedMode:true,manualOverride:true,libraryUnchanged:true});

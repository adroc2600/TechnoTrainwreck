'use strict';
// All data, including the destination pattern, is synthetic. No MIDI ports.
const assert=require('node:assert/strict');
const F=require('./engine'),N=require('./native'),B=require('./library'),A=require('./study-fixture');
const R=require('./Resources/rhythms'),C=require('./composition'),Scratch=require('./scratch');
const E=require('./source-engine'),State=require('./song-state');
const note=(step,pitch=60,len=1)=>({step,pitches:[pitch],len,micro:0,vel:90});
for(const [steps,code,label] of [
 [.125,0,'1/128'],[.25,2,'1/64'],[.5,6,'1/32'],[1,14,'1/16'],[2,30,'1/8'],[4,46,'1/4']
]){
 assert.equal(N.lengthCode(steps),code);
 assert.equal(N.gateLabel(steps),label);
}
assert.equal(N.gateLabel(1.5),'dotted 1/16');
assert.equal(N.gateLabel(.65),'0.625 × 1/16');
assert.equal(N.gateLabel(16),'1 bar');
for(let c=0;c<127;c++)assert.equal(N.gateSteps(State.gate(c)),State.gate(c));

// Track speed changes the attack positions. The encoded gate and the
// note-off interval stay in pattern time, including on a repeated cycle.
const base=A.design('Melodic Techno',29,75,{swing:0});
const blank=new Uint8Array(99840),view=new DataView(blank.buffer);
view.setUint32(0,4);view.setUint32(89088,0xbeefbace);view.setUint32(89092,4);
const start=4+1187*10;
for(const speed of [.5,1,2]){
 const s=structuredClone(base),sec=s.sections[1];
 sec.tracks=[10];sec.notes=s.tracks.map(()=>[]);
 sec.notes[10]=[note(2,60,2),note(10,67,.65)];
 sec.clocks=Array(16).fill(null);sec.clocks[10]={speed,steps:16};
 const events=F.events(s,1,[],false);
 assert.equal(events.length,4*s.steps*speed/16);
 const positions=events.slice(0,4).map(e=>e.t);
 assert.deepEqual(positions,[2/speed,2/speed+2,10/speed,10/speed+.625]);
 for(const def of [14,30]){
  blank[start+1154]=def;
  const raw=N.build(blank,B.makeKit(blank,s),s,1,0),stored=N.parse(N.frame(80,0,raw),0);
  assert(N.verify(raw,stored));assert.equal(stored[start+1154],def);
  assert.deepEqual([stored[18996+4],stored[19002+4]],[30,8]);
 }
}

// A held lead answers with a short overlap. Fixed AHD, a long release,
// repeated pitches and chords keep separated attacks.
const config={mode:'scratch'};
const draft=E.resolve(null,{config,newSong:A.plan('Melodic Techno',29,75,{swing:0})});
const lead=draft.tracks[10],params=lead.recipe.params;
assert.deepEqual([params[90],params[91],params[97]],[52,8,1]);
assert(Scratch.validateTrack(lead,10));
const legacy=structuredClone(lead);
delete legacy.recipe.phrased;
assert.throws(()=>Scratch.validateTrack(legacy,10),/recipe/);
Object.assign(legacy.recipe.params,{90:29,91:12});
assert(Scratch.validateTrack(legacy,10));
function join(changes={},pitch=64,chord=false){
 const s=structuredClone(draft);
 Object.assign(s.tracks[10].recipe.params,changes);
 const row=s.sections[1].notes[10]=[note(0),note(4,64),note(16),note(20,pitch),note(24,67)];
 if(chord)row[2].pitches.push(67);
 const original=structuredClone(s.tracks[10].recipe);
 R.fitGates(s,[10]);
 assert.deepEqual(s.tracks[10].recipe,original);
 assert(row[0].len<4);
 return row[2].len;
}
assert(join()>4);
assert(join({97:0,88:127,89:44})>4);
for(const settings of [{97:0,88:4},{97:0,88:127,89:127},{90:0},{91:60},{93:75}]){
 assert(join(settings)<4);
}
assert(join({},60)<4);assert(join({},64,true)<4);
// On this seed T11 answers at step 17 and moves to a new pitch at
// T13's chord entrance. Leave space for the existing native arp.
const arp=A.design('Melodic Techno',11,58,{bpm:137,bars:2});
assert(arp.tracks[12].nativeArp&&require('./harmony').arpWindow(arp).room);
for(const part of arp.sections.slice(3,5)){
 const start=part.notes[12][0].step;
 const prior=part.notes[10].filter(n=>n.step<start).at(-1);
 assert(prior.step+(prior.step%2?arp.swing/100:0)+prior.len<start);
}
const sound=E.resolve(draft,{config,soundTracks:[10],soundSeed:99});
assert.deepEqual(sound.sections,draft.sections);
const locked=E.resolve(draft,{config,sequenceTracks:[7,10],keepSequences:[10],soundTracks:[],sequenceSeed:77});
assert.deepEqual(locked.sections.map(s=>s.notes[10]),draft.sections.map(s=>s.notes[10]));

// Recreate a pre-1.3.4 Groove. Both saved and current Acid comparisons
// preserve the written gates with all six sets of modulation settings.
const acid=A.design('Acid Techno',29,75);
const {mask,cell}=acid.acidStudy;
const phrase=C.acidPatterns.find(p=>String(p.mask)===String(mask));
const spec={...acid,tracks:F.inverse.map(i=>acid.tracks[i])};
const old=C.acidLine(spec,phrase,cell,43+(F.roots.indexOf(acid.root)+5)%12,1,true,false);
const fresh=acid.sections[1].notes[7];
assert(fresh.some((n,j)=>n.len>old[j].len));
assert.deepEqual(fresh.filter(n=>n.len>1),old.filter(n=>n.len>1));
for(const line of [fresh,old]){
 const saved=structuredClone(acid);
 saved.sections[1].notes[7]=line;
 for(const sec of C.acidComparison(saved).sections)assert.deepEqual(sec.notes[7].map(n=>n.len),line.map(n=>n.len));
}
console.log('PASS native LEN and retained defaults, preview at three speeds, sustained lead, AHD, locks and old/new Acid comparisons');

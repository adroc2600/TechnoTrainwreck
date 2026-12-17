'use strict';
// All sound records and destinations are synthetic. Exercise the same native
// encode/decode path used by the upload without opening a MIDI interface.
const assert=require('node:assert/strict');
const F=require('./engine'),H=require('./harmony'),S=require('./synth');
const B=require('./library'),N=require('./native'),A=require('./study-fixture');
const E=require('./source-engine'),State=require('./song-state');
const scales={
 'Natural minor':'023578a','Harmonic minor':'023578b','Melodic minor':'023579b',Dorian:'023579a',
 Phrygian:'013578a','Phrygian dominant':'014578a',Locrian:'013568a','Minor pentatonic':'0357a',
 'Major pentatonic':'02479',Major:'024579b',Diminished:'0235689b','Whole tone':'02468a',
 Chromatic:'0123456789ab',Mixolydian:'024579a','Minor sixth pentatonic':'03579'
};
assert.deepEqual(Object.keys(H.modes).sort(),Object.keys(scales).sort());
const genres=Object.keys(F.genres),rates=new Set(),roles=new Set(),clocks=new Set(),panels=new Set();
const settings=(genre,seed,root,scale)=>({genre,seed,root,scale,bars:4,bpm:F.genres[genre].bpm,complexity:75});
function make(opts){
 const s=S.plan(F.generate(opts));
 B.assign(s,A.lib,3,{},false,true);
 return s;
}
let songs=0,notes=0,frames=0,arps=0;
for(const [j,genre] of genres.entries()){
 const auto=new Set();
 for(let seed=0;seed<64;seed++){
  const choice=H.choose(genre,seed);
  assert.deepEqual(choice,H.choose(genre,seed,'auto'));
  auto.add(choice.name);
 }
 assert(auto.size>=2);
 for(const [i,[scale,pattern]] of Object.entries(scales).entries()){
  const index=(i+j)%12,root=F.roots[index],opts=settings(genre,[29,42,303,2][i%4],root,scale);
  const s=make(opts);songs++;
  if(genre==='Acid Techno'){
   const reference=require('./composition').acidComparison(s);
   assert.deepEqual(reference.sections[3].notes[7],s.sections[1].notes[7]);
  }
  assert.equal(s.root,root);assert.equal(s.harmonyScale.name,scale);
  assert.equal(s.keySelection.scale,scale);
  assert.deepEqual(s.harmonyScale.notes,[...pattern].map(n=>parseInt(n,16)));
  if(s.harmonyScale.panel)panels.add(s.harmonyScale.panel);
  else assert.equal(scale,'Minor sixth pentatonic');
  for(const sec of s.sections)for(const tr of [7,9,10,11,12,13])for(const n of sec.notes[tr]){
   assert.equal(new Set(n.pitches).size,n.pitches.length);
   for(const p of n.pitches){
    assert(Number.isInteger(p)&&p>=0&&p<=127);
    assert(s.harmonyScale.notes.includes((p+12-index)%12),[genre,root,scale,tr,p].join(' / '));
    notes++;
   }
  }
  const state=State.project(s);
  assert(state.serialized);roles.add(State.role(s,12));
  if(s.tracks[12].nativeArp)arps++;
  for(const [k,p] of state.patterns.entries()){
   frames++;
   for(const t of p.tracks){
    const local=s.sections[k].clocks?.[t.i];
    assert.equal(t.clock.steps,local?.steps??s.steps);
    assert.equal(t.clock.speed,local?.speed??1);
    assert.equal(t.clock.master,s.steps);
    if(t.clock.perTrack)assert.equal(t.clock.change,1);
    assert.equal(t.keyboard.root,root);
    assert.equal(t.keyboard.scale,['Major','Dorian','Phrygian','Mixolydian','Natural minor','Chromatic'].includes(scale)?s.harmonyScale.panel:null);
    assert.equal(t.keyboard.rootPerTrack,null);assert.equal(t.keyboard.scalePerTrack,null);
    if(local)clocks.add(local.speed===1?'polymeter':local.speed);
    if(t.active){
     assert(t.notes.every(n=>n.step<t.clock.steps));
     assert.deepEqual(t.timeline.map(e=>e.position),F.timedNotes(s,t.i,k).map(n=>n.step));
    }
    if(!t.arp.active)continue;
    assert.equal(t.i,12);assert.equal(State.role(s,12),'Arpeggio');
    assert(t.arp.playable&&t.arp.cycle);rates.add(t.arp.speed);
    const step=t.arp.speed==='1/8'?2:1;
    assert.equal(t.clock.speed,1);
    assert(t.notes.every(n=>n.pitches.length>=2&&n.len>(n.pitches.length-1)*step));
    assert.equal(t.arp.cycle.order.length,t.arp.cycle.input.length);
   }
  }
 }
}
assert.equal(panels.size,14);assert(arps>0&&arps<songs);
assert.deepEqual([...rates].sort(),['1/16','1/8']);
assert(roles.has('Unused')&&roles.has('Melodic reply')&&roles.has('Arpeggio'));
assert.deepEqual(clocks,new Set(['polymeter',.5,2]));
assert.throws(()=>F.generate(settings('Detroit',22,'H','Dorian')),/root/);
assert.throws(()=>F.generate(settings('Detroit',22,'D','Other')),/scale/);
// Measure projected voice leading against the unrotated triads at the
// same attacks. The bass and the pitch-class set must remain intact.
for(const genre of ['Melodic Techno','Progressive Techno']){
 const s=A.design(genre,0,75,{bars:8}),ns=s.sections[2].notes[9];
 const tonic=48+F.roots.indexOf(s.root),scale=s.harmonyScale.notes;
 const classes=ps=>ps.map(p=>p%12).sort((a,b)=>a-b);
 let saved=0;
 for(const [j,n] of ns.entries()){
  const d=s.genreCore.progression[Math.floor(n.step/16)];
  const base=[0,2,4].map(i=>tonic+F.degree(scale,d+i));
  assert.deepEqual(classes(n.pitches),classes(base));
  if(!j)continue;
  const motion=ps=>ps.reduce((total,p,i)=>total+Math.abs(p-ns[j-1].pitches[i]),0);
  assert(motion(n.pitches)<=motion(base));saved+=motion(base)-motion(n.pitches);
 }
 assert(saved>0);
}
const old=make(settings('Ambient Techno',18,'D','Whole tone'));
const config={mode:'scratch'},newSong=settings('Ambient Techno',33,'F','Major');
const keep=E.resolve(old,{config,newSong,keepSequences:[11],keep:[11]});
assert.equal(keep.root,'D');assert.equal(keep.harmonyScale.name,'Whole tone');
for(const [k,sec] of old.sections.entries()){
 assert.deepEqual(keep.sections[k].notes[11],sec.notes[11]);
 assert.deepEqual(keep.sections[k].clocks?.[11],sec.clocks?.[11]);
}
assert.deepEqual(keep.tracks[11].presetBytes,old.tracks[11].presetBytes);
const fresh=E.resolve(old,{config,newSong});
const planned=State.project(fresh);
assert(!planned.serialized);
assert(planned.patterns.some(p=>p.tracks.some(t=>t.clock.speed===.5)));
assert.equal(fresh.root,'F');assert.equal(fresh.harmonyScale.name,'Major');
// Exercise all seven clock rates independently of Keyboard Setup. Preserve
// the destination header apart from the two measured pattern key fields.
for(const v of [2,3]){
 const s=A.design('Detroit',29,75,{library:A.pool(v)});
 const target=new Uint8Array(99840),d=new DataView(target.buffer);
 d.setUint32(0,v+1);d.setUint32(89088,0xbeefbace);d.setUint32(89092,v+1);
 target[88816]=0;target.fill(73,88817,88830);
 const template=B.makeKit(target,s),sec=s.sections[0];
 const speeds=[2,1.5,1,.75,.5,.25,.125];
 sec.clocks=s.tracks.map((_,i)=>({steps:s.steps,speed:speeds[i%7]}));
 const build=()=>N.build(target,template,s,0,0),wire=build();
 assert.deepEqual(N.parse(N.frame(80,0,wire),0),wire);
 assert.equal(wire[88813],1);
 const header=Array(13).fill(73);
 header[2]=F.roots.indexOf(s.root);
 const code={Dorian:1,'Natural minor':5,Mixolydian:4,Major:0}[s.harmonyScale.name];
 if(code!=null)header[0]=code;
 assert.deepEqual([...wire.slice(88817,88830)],header);
 for(let i=0;i<16;i++){
  assert.equal(wire[1171+i*1187],i%7);
  assert.equal(N.clock(wire,i).speed,speeds[i%7]);
 }
 sec.clocks[0].speed=8;assert.throws(build,/clock/);
 sec.clocks[0]={steps:2,speed:1};assert.throws(build,/trig/);
}
console.log({songs,frames,notes,arps,clocks:[...clocks],rates:[...rates],roles:[...roles]});

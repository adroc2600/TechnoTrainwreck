'use strict';
// Generated synthetic sounds only. No MIDI ports or personal presets.
const assert=require('node:assert/strict');
const {design}=require('./study-fixture'),F=require('./engine'),N=require('./native');
const State=require('./song-state'),Rules=require('./style-rules');
const R=require('./Resources/rhythms'),styles=require('./Resources/styles');

const genres=Object.keys(F.genres),depths=[0,25,50,75,100];
const seeds=Array.from({length:20},(_,i)=>29+11939*i);
assert.deepEqual(Object.keys(R.profiles).sort(),genres.slice().sort());
assert.equal(new Set(Object.values(R.profiles).map(p=>p.goal)).size,genres.length);
const gates=new Set(),stylesHeard=new Set();
let songs=0,frames=0,triplets=0,rapid=0,straight=0,ghosts=0;
for(const genre of genres){
 const hook=styles[genre].hook;
 for(const [j,seed] of seeds.entries())for(const depth of depths){
  const s=design(genre,seed,depth,{bars:[4,2,1,8][j%4]});
  const context=[genre,seed,depth].join(' ');
  const groove=s.sections[1].notes;
  if(!j&&!depth){
   stylesHeard.add(JSON.stringify([0,2,4,7,hook].map(i=>groove[i].map(n=>[n.step,n.len]))));
   assert.deepEqual(s.sections,design(genre,seed,depth).sections);
  }
  for(const [k,section] of s.sections.entries()){
   const rows=section.notes;
   for(const [i,row] of rows.entries()){
    for(const [a,n] of row.entries()){
     assert.ok(!a||n.step>row[a-1].step,context+' duplicate or unordered trig');
     assert.ok(Math.abs(n.micro)<=.5&&n.step+n.len<=s.steps,context);
     if([0,8,12].includes(i)||i===7&&genre==='Acid Techno')continue;
     assert.equal(n.len,State.gate(N.lengthCode(n.len)),context+' unrepresentable gate');
     gates.add(n.len);
    }
   }
   assert.ok(!rows[2].some(n=>rows[3].some(x=>n.step===x.step)),context);
   if(k===3||k===4)ghosts+=rows[1].filter(n=>n.vel===43||n.vel===36).length;
   if(genre==='Hypnotic Techno'&&k===4&&rows[4].length){
    const phase=rows[4][0].step%5;
    assert.ok(rows[4].every(n=>n.step%5===phase),context);
   }
   if(k===1&&['Ambient Techno','Ethereal Techno'].includes(genre))assert.ok(rows[11][0].len>=8);
   if(k===1&&genre==='Dub Techno'){
    assert.ok(rows[7].some(n=>n.len>=2),context);
    assert.ok(rows[9].every(n=>n.len<=1));
   }
  }
  // Check every genre and depth on the wire on a representative seed.
  if(!j){
   const state=State.project(s);
   assert.ok(state.serialized);
   for(const [k,pattern] of state.patterns.entries()){
    frames++;
    const hats=pattern.tracks[2].notes;
    const onset=n=>n.step*24+n.ticks+(n.step%2?Math.round(s.swing*24/100):0);
    for(const n of hats){
     if(Math.abs(n.ticks)<=3)continue;
     assert.equal(k,4);assert.ok(depth>=75);
     assert.ok(R.writtenOffset(s,hats,n));
     const b=n.step-n.step%4;
     const times=hats.filter(x=>x.step>=b&&x.step<b+4).map(x=>onset(x)-b*24);
     if(n.step===b+1){
      if(R.profiles[genre].turn==='three'){
       assert.deepEqual(times,[0,32,64]);triplets++;
      }else{
       assert.equal(times[1]-times[0],12);rapid++;
      }
     }
    }
    if(hats.some((n,a)=>n.step%4===0&&[0,1,2,3].every(d=>hats[a+d]?.step===n.step+d&&!hats[a+d].ticks)))straight++;
    for(const [i,t] of pattern.tracks.entries()){
     if(!t.active||[0,8,12].includes(i)||i===7&&genre==='Acid Techno')continue;
     const expected=s.sections[k].notes[i];
     assert.deepEqual(t.notes.map(n=>[n.step,n.len,n.ticks]),
      expected.map(n=>[n.step,n.len,Math.round(n.micro*24)||0]),context);
    }
   }
  }
  songs++;
 }
}
assert.equal(stylesHeard.size,genres.length);
for(const len of [.25,.5,.75,1,1.5,2,3,4,8,12,16])assert.ok(gates.has(len),'missing gate '+len);
assert.ok(triplets&&rapid&&straight&&ghosts);

// A timing warning still appears on a malformed imitation of a written triplet.
const sample=design('Hardgroove',29,100);
const triplet=sample.sections[4].notes[2].find(n=>n.micro>.125);
assert.ok(triplet);
triplet.micro+=1/24;
assert.ok(Rules.validate(sample).issues.some(i=>i.code==='timing'));
for(const swing of [0,15,30]){
 const s=design('Tribal Techno',29,100,{swing});
 assert.ok(!Rules.validate(s).issues.some(i=>i.code==='timing'));
 if(swing===30)assert.ok(s.sections[4].notes[2].every(n=>Math.abs(n.micro)<=.125));
}

// A new sequence can adapt to a retained sound. Only the selected gates
// may change, and replaying the calculation must produce identical bytes.
const bed=design('Melodic Techno',29,75);
const record=bed.tracks[10].presetBytes;
const write=(id,val)=>{record[28+2*id]=val;};
write(97,1);write(87,0);write(91,5);write(93,0);write(94,0);
R.fitGates(bed,[10]);
const long=bed.sections[1].notes[10][0].len;
write(91,62);
const unchanged=s=>JSON.stringify([s.tracks.map(t=>t.presetBytes),s.sections.map(({notes})=>
 notes.map((row,i)=>i!==10?row:row.map(({len,...n})=>n)))]);
const before=unchanged(bed);
R.fitGates(bed,[10]);
assert.equal(unchanged(bed),before);
assert.ok(bed.sections[1].notes[10][0].len<long);
const once=structuredClone(bed);
R.fitGates(bed,[10]);assert.deepEqual(bed,once);
write(97,0);write(88,1);R.fitGates(bed,[10]);
assert.equal(bed.sections[1].notes[10][0].len,long);
const acid=design('Acid Techno',29,100),protectedNotes=structuredClone(acid);
R.fitGates(acid,[0,7,8,12]);assert.deepEqual(acid,protectedNotes);
console.log({songs,genres:genres.length,depths,frames,triplets,rapid,straight,ghosts,gateValues:gates.size});

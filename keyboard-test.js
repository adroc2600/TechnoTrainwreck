'use strict';
// Synthetic destinations only. Test the unpacked DN2 pattern fields independently
// of the production table, then round-trip through native framing and projection.
const assert=require('node:assert/strict');
const F=require('./engine'),H=require('./harmony'),S=require('./synth'),N=require('./native');
const B=require('./library'),A=require('./study-fixture'),State=require('./song-state');
const roots=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const codes=new Map([
 ['Chromatic',[255,'Chromatic']],['Major',[0,'Ionian (Major)']],
 ['Dorian',[1,'Dorian']],['Phrygian',[2,'Phrygian']],
 ['Mixolydian',[4,'Mixolydian']],['Natural minor',[5,'Aeolian (Minor)']]
]);
const labels=new Map(codes.values());
const track=i=>4+1187*i;
const tracks=Array.from({length:16},(_,i)=>i);
function destination(layout,slot,mask){
 const p=new Uint8Array(99840),v=new DataView(p.buffer);
 v.setUint32(0,layout);v.setUint32(89088,0xbeefbace);v.setUint32(89092,layout);
 // The pattern starts at C / CHRO. Give each track a different keyboard
 // setup, including non-default MODE and OCTAVE, to expose wrong scopes.
 p.set([slot,255,2,0,81,mask,39],88816);
 p.fill(255,88823,89079);p.set([60,64,67],88823);
 for(const i of tracks)p.set([i%4,i%2?2:1,i%6,(i+1)%12,64+i,255,2],track(i)+1169);
 return p;
}
function checkKeyboard(k,p,i,mask){
 assert.equal(k.rootPerTrack,!!(mask&2));
 assert.equal(k.scalePerTrack,!!(mask&4));
 assert.equal(k.root,roots[p[mask&2?track(i)+1172:88819]]);
 assert.equal(k.scale,labels.get(p[mask&4?track(i)+1170:88817]));
}
function songFor(layout,scale){
 const song=S.plan(F.generate({genre:'Detroit',root:'F♯',scale,seed:29,bars:4,bpm:138,complexity:75}));
 B.assign(song,A.pool(layout-1),layout-1,{},false,true);
 return song;
}
let frames=0,snapshots=0;
for(const layout of [3,4]){
 const song=songFor(layout,'Natural minor');
 // An unknown stored code must not be read as one of the app's scales.
 const foreign=destination(layout,0,1);
 foreign[88817]=3;
 assert.equal(N.keyboard(foreign,0).scale,'Lydian');
 foreign[88817]=91;foreign[88819]=24;
 assert.equal(N.keyboard(foreign,0).root,null);
 assert.equal(N.keyboard(foreign,0).scale,null);
 for(const i of [-1,16,1.5])assert.throws(()=>N.keyboard(foreign,i),/track/);
 for(let mask=0;mask<8;mask++){
  const target=destination(layout,0,mask),original=target.slice(),kit=B.makeKit(target,song);
  for(const i of tracks)checkKeyboard(N.keyboard(target,i),target,i,mask);
  // Keep every sequenced event, preset and clock identical. Older saved
  // songs with no harmony data must preserve both keyboard banks verbatim.
  const legacy={...song};delete legacy.harmonyScale;
  const base=N.build(target,kit,legacy,0,0);
  assert.deepEqual(base.slice(88817,89088),target.slice(88817,89088));
  for(const i of tracks){
   const o=track(i);
   assert.deepEqual(base.slice(o+1169,o+1187),target.slice(o+1169,o+1187));
  }
  for(const invalid of [legacy,{...song,root:'X'},
   {...song,harmonyScale:{...song.harmonyScale,notes:[0,1,2]}},
   {...song,harmonyScale:{...song.harmonyScale,name:'Custom',panel:'Dorian'}}]){
   assert.deepEqual(N.keyboardPlan(invalid),{root:null,scale:null});
   assert.deepEqual(N.build(target,kit,invalid,0,0),base);
  }
  for(const scale of Object.keys(H.modes)){
   const [code,label]=codes.get(scale)??[null,null];
   const harmonyScale=H.choose(song.genre,song.seed,scale);
   for(const [pitch,root] of roots.entries()){
    // The resolved key wins even when the requested selection differs.
    const current={...song,root,harmonyScale};
    const plan=N.keyboardPlan(current);
    assert.equal(plan.root,root);assert.equal(plan.scale,label);
    const expected=base.slice();
    if(mask&2)for(const i of tracks)expected[track(i)+1172]=pitch;
    else expected[88819]=pitch;
    if(code!==null){
     if(mask&4)for(const i of tracks)expected[track(i)+1170]=code;
     else expected[88817]=code;
    }
    const actual=N.build(target,kit,current,0,0);
    const decoded=N.parse(N.frame(80,0,actual),0);
    assert.deepEqual(decoded,expected,[layout,mask,root,scale].join(' / '));
    for(const i of tracks)checkKeyboard(N.keyboard(decoded,i),expected,i,mask);
    frames++;
   }
  }
  assert.deepEqual(target,original);
 }
 // A matched upload snapshot must project each slot's actual CONFIG.
 // For a scale with no confirmed code, keep its previous SCALE on the DN2.
 for(const example of [song,songFor(layout,'Whole tone')]){
  const masks=[0,1,2,4,6,7],expectedBank=new Map(),verifiedSlots=[];
  for(const [slot,mask] of masks.entries()){
   const target=destination(layout,slot,mask);
   const wire=N.build(target,B.makeKit(target,example),example,slot,slot);
   expectedBank.set(slot,N.parse(N.frame(80,slot,wire),slot));
   verifiedSlots.push(N.bank(slot));
  }
  const state=State.project(example,{expectedBank,verifiedSlots});
  for(const [slot,p] of state.patterns.entries()){
   assert(p.verified&&p.matched);
   for(const t of p.tracks){
    checkKeyboard(t.keyboard,expectedBank.get(slot),t.i,masks[slot]);
    assert.equal(t.keyboard.root,'F♯');
    if(example===song)assert.equal(t.keyboard.scale,'Aeolian (Minor)');
   }
   snapshots++;
  }
  // Local projection and stale snapshots cannot tell us which stored
  // scopes apply, or which inherited SCALE the user will see.
  const stale=new Map(expectedBank);
  for(const [slot,p] of expectedBank){
   const changed=p.slice();changed[88819]=10;changed[track(0)+1172]=10;
   stale.set(slot,changed);
  }
  for(const context of [{},{expectedBank:stale,verifiedSlots}]){
   const projected=State.project(example,context);
   for(const p of projected.patterns){
    assert(!p.matched&&!p.verified);
    for(const {keyboard:k} of p.tracks){
     assert.equal(k.root,'F♯');
     assert.equal(k.scale,example===song?'Aeolian (Minor)':null);
     assert.equal(k.rootPerTrack,null);assert.equal(k.scalePerTrack,null);
    }
   }
  }
 }
}
console.log('Keyboard ROOT, SCALE and independent CONFIG scopes passed',{frames,snapshots});

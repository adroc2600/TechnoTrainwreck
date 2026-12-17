'use strict';
// Self-contained software fixtures. Nothing is read from or sent to a device.
const assert=require('node:assert/strict');
const F=require('./engine'), S=require('./synth'), State=require('./song-state'), V=require('./score-figures');
const song=(genre,seed,bars=1)=>S.plan(F.generate({genre,bpm:F.genres[genre].bpm,seed,bars,complexity:75,swing:12}));
const demo=song('Acid Techno',29);
const init=Buffer.alloc(359);
init.writeUInt32BE(0xbeefbace,0); init.writeUInt32BE(3,4); init.write('PRESET 1',12); init.writeUInt32BE(0xbacef00c,355);
S.materialize(demo,{bytes:init},3);
demo.preservePresetSounds=true;
demo.transitionDesign=true;
demo.tracks[7].melodicDesign=true;
demo.tracks[7].voiceUnison={enabled:true,amount:2,spread:12};
demo.mixLevels=Array(16).fill(64);
demo.mixLevels[7]=77;
demo.sidechain={enabled:true,tracks:[7,8],threshold:24,attack:0,release:40,ratio:5,mix:122,makeup:0};
demo.sections=demo.sections.slice(0,2);
const trig=(step,vel,micro)=>({step,vel,micro,pitches:[48,55],len:1.35,cutoffLock:43});
for(const section of demo.sections){
 section.tracks=[7];
 section.notes=demo.tracks.map(()=>[]);
 section.notes[7]=[trig(2,109,-.12),trig(6,73,.08),trig(9,94,0)];
}
demo.sections[1].notes[7][1].cutoffLock=56;
demo.sections[1].notes[7][2].step=10;
const s=State.project(demo,{bank:7}), saved=structuredClone(s);
assert(s.serialized);
const grid=V.pattern(s,0),motion=V.modulation(s),timing=V.timing(s),comparison=V.comparison(s,1);
assert(grid.includes('T08 · Step 3 · C3 + G3 · gate 1.375 × 1/16 · velocity 109 · timing -3/24 · Filter cutoff 43'));
// Gate lengths use the master pulse. Drawing them on a local grid
// changes their width, without changing the stated musical length.
const timed=structuredClone(s);
timed.patterns.length=1;
const bass=timed.patterns[0].tracks[7];
bass.notes=[{...bass.notes[0],len:4}];
for(const [speed,gridWidth,rollWidth] of [[.5,94.75,108.5],[2,379,434]]){
 bass.clock={...bass.clock,perTrack:true,speed};
 for(const graph of [V.pattern(timed,0),V.lowEnd(timed)]){
  assert(graph.includes('gate 1/4'));
  assert(graph.includes('width="'+gridWidth+'"'));
 }
 assert(V.roll(timed,7).includes('width="'+rollWidth+'"'));
}
// A held note across a page break has a continuation and one onset.
timed.patterns[0].steps=64;
bass.clock={...bass.clock,speed:.5,steps:64};
bass.notes[0].step=31;
const across=V.pattern(timed,0);
assert.equal((across.match(/width="23.69" height="4"/g)||[]).length,2);
assert.equal((across.match(/T08 · Step 32 ·/g)||[]).length,1);
assert(timing.includes('>109</text>')&&timing.includes('>-3</text>')&&timing.includes('>+2</text>'));
assert(timing.includes('+12% of step')&&timing.includes('H01'));
assert(motion.includes('T08 · step 7 · Filter cutoff 43'));
assert(!motion.includes('T08 · step 7 · Filter cutoff 56'));
assert(V.roll(s,7).includes('C3 + G3')&&!V.roll(s,7).includes('native arp'));
assert.equal(V.roll(s,12),'');
assert(!V.pattern(s,0).includes('T13'));
assert(V.voices(s).includes('>2×</text>'));
assert(V.mix(s).includes('>77</text>')&&V.mix(s).includes('T01 detector → compressor · mix 122')&&V.mix(s).includes('T08 T09'));
assert(comparison.includes('T08 Same 1, Added 1, Edited 1, Removed 1'));
assert.deepEqual(s,saved);
const silent=State.project(demo,{muted:[7]});
assert.equal(V.roll(silent,7)+V.lowEnd(silent)+V.timing(silent)+V.voices(silent)+V.mix(silent),'');
assert(V.pattern(silent,0).includes('no active trigs'));
assert(!V.modulation(silent).includes('parameter locks'));
demo.sidechain.enabled=false;
assert(V.mix(State.project(demo)).includes('Bypass'));
let charts=0,events=0;
for(const [j,g] of Object.keys(F.genres).entries()){
 const state=State.project(song(g,49+j,[1,2,4,8][j%4]),{muted:[13]});
 state.patterns[0].name='<script>"unsafe"&';
 const html=['rhythm','voices','mix','synthesis','envelopes','timing','modulation','harmony','lowEnd','arrangement'].map(k=>V[k](state)).join('')+
  V.roll(state,7)+state.patterns.map(p=>{
   const grid=V.pattern(state,p.k);
   for(const t of p.tracks)for(const n of t.notes){
    assert(grid.includes(`T${String(t.i+1).padStart(2,'0')} · Step ${n.step+1} · `));
    events++;
   }
   return grid+V.comparison(state,p.k);
  }).join('');
 assert(html.includes('&lt;script&gt;&quot;unsafe&quot;&amp;'));
 assert(!/<script|undefined|NaN|Infinity|width="-|height="-|0x[0-9a-fA-F]{4}/.test(html));
 assert.equal((html.match(/<svg /g)||[]).length,(html.match(/<desc>/g)||[]).length);
 charts+=(html.match(/<svg /g)||[]).length;
}
console.log(`Score figures passed for ${Object.keys(F.genres).length} styles, ${charts} charts, ${events} step positions plus native gate, timing, lock, voice, routing and mute fixtures.`);

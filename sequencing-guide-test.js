'use strict';
// Public synthetic records. Never open MIDI ports or load a user library.
const assert=require('node:assert/strict');
const {design,plan,preset}=require('./study-fixture');
const B=require('./library'), Scratch=require('./scratch');
const State=require('./song-state'), Report=require('./song-report'), Figure=require('./score-figures');
const song=design('Detroit',29,50,{bars:2});
const track=song.tracks[12], b=track.presetBytes;
const trig=(step,pitches,len,micro=0)=>({step,pitches,len,micro,vel:92});
song.root='C';
song.harmonyScale={name:'Dorian',notes:[0,2,3,5,7,9,10],panel:'DORIAN'};
song.keySelection={root:'C',scale:'Dorian',why:'Compare <modes> & roots.'};
song.arpDecision={why:'Separate the <voices>.'};
song.sections=song.sections.slice(0,2);
for(const [j,s] of song.sections.entries()){
 s.tracks=[0,7,9,12];
 s.notes=song.tracks.map(()=>[]);
 s.notes[0]=[trig(0,[36],.5),trig(4,[36],.5)];
 s.notes[7]=[trig(0,[36],1.5),trig(1,[37],.5,8/24),trig(3,[36],1,-8/24)];
 s.notes[9]=[trig(2,[48,51,55],3)];
 s.notes[12]=[trig(0,[67,60,63],4),trig(j?8:6,[65,69,72],3)];
}
Object.assign(track,{unused:false,nativeArp:{mode:'UP',speed:'1/8'}});
b.splice(331,23,3,13,0,14,15,255,255,...Array(16).fill(0));
let guides=0;
function inspect(s,context={}){
 const saved=JSON.stringify(s),state=State.project(s,context),html=Report.make(s,{...context,depth:'full'});
 assert(state.serialized);
 assert.equal(JSON.stringify(s),saved);
 assert.equal(State.role(s,12,context.muted),state.tracks[12].name);
 assert(html.includes('T13 · '+state.tracks[12].name+' — pattern-by-pattern'));
 assert(!/<script|undefined|NaN|Infinity|\b0x[0-9a-f]{4}|<voices>|<modes>/.test(html));
 guides++;
 return {state,html};
}
const {state,html}=inspect(song);
const r=state.patterns[0].tracks[12],a=r.arp;
assert.equal(state.tracks[12].name,'Arpeggio');
assert.equal(a.mode,'DOWN');
assert.equal(a.speed,'1/16');
assert.equal(a.noteLength,'1/32');
assert.equal(a.length,16);
assert.deepEqual(a.steps,Array.from({length:16},(_,j)=>j+1));
assert.deepEqual(a.offsets,Array(16).fill(0));
for(const text of ['Chord spacing','DORIAN','C · Dorian','&lt;modes&gt; &amp; roots','&lt;voices&gt;',
 'Written notes outside the selected scale · T08 C♯','dotted eighth','32nd × 2','eighth triplet × 2',
 'Attack spacing','Gate and space','Track clocks and phrasing','timing changes against',
 'DOWN · SPEED 1/16 · N.LEN 1/32 · RANGE 1 · LEN 16 · all steps on · OFS 0 throughout',
 'Native ARP — held chord input','Rebuild the native arpeggio','G4 (degree 5) + C4 (degree 1) + D♯4 (degree 3)'])assert(html.includes(text),text);
const clock={steps:32,speed:1,master:32,perTrack:false};
const decoded=State.arp(track,r.notes,false,clock);
assert.deepEqual(decoded.cycle.order,[67,63,60]);
assert.deepEqual(decoded.cycle.input,[67,60,63]);
assert.equal(State.arp(track,r.notes,false,{...clock,speed:2}).cycle,null);
const sample=structuredClone(state);
sample.patterns[0].tracks[12].arp=decoded;
assert(Figure.arpeggio(sample).includes('G4 → D♯4 → C4'));
assert(Figure.scale(sample).includes('Degree')&&Figure.chord(sample).includes('A01 · T10 · step 3'));
sample.patterns[0].tracks[12].clock={...clock,perTrack:true,steps:8,speed:.5};
sample.patterns[0].tracks[12].timeline=State.timeline(r.notes,sample.patterns[0].tracks[12].clock);
assert.deepEqual(sample.patterns[0].tracks[12].timeline.map(x=>x.position),[0,12,16,28]);
assert.throws(()=>State.timeline(r.notes,{...clock,perTrack:true,steps:4}),/outside track length/);
const cycles=Figure.cycles(sample);
assert(cycles.includes('T13 · 8 steps · 0.5×'));
assert.equal((cycles.match(/Step 1 · G4 \+ C4 \+ D♯4/g)||[]).length,2);
assert.equal(r.clock.speed,1);
assert.equal(r.clock.steps,32);
assert(html.includes('G4 → D♯4 → C4'));
assert(html.includes('Native upload sets ROOT C and SCALE Dorian.'));
assert(html.includes('<td>C</td><td>Destination</td><td>Dorian</td><td>Destination</td><td>Local encoding</td>'));
assert(!html.includes('Matched read-back'));
const N=require('./native');
const example=structuredClone(song);
example.root='F♯';example.harmonyScale=require('./harmony').choose('Detroit',29,'Natural minor');
example.keySelection={root:'F♯',scale:'Natural minor'};
function matchedGuide(s){
 const expectedBank=new Map();
 for(const slot of [0,1]){
  const target=new Uint8Array(99840),d=new DataView(target.buffer);
  d.setUint32(0,4);d.setUint32(89088,0xbeefbace);d.setUint32(89092,4);
  target.set([slot,255,0,0,0,slot?4:2],88816);
  for(let i=0;i<16;i++)target[1174+i*1187]=255;
  const wire=N.build(target,B.makeKit(target,s),s,slot,slot);
  expectedBank.set(slot,N.parse(N.frame(80,slot,wire),slot));
 }
 return inspect(s,{verifiedSlots:['A01','A02'],expectedBank}).html;
}
const matched=matchedGuide(example);
assert(matched.includes('<td>F♯</td><td>Per track</td><td>Aeolian (Minor)</td><td>Per pattern</td><td>Matched read-back</td>'));
assert(matched.includes('<td>F♯</td><td>Per pattern</td><td>Aeolian (Minor)</td><td>Per track</td><td>Matched read-back</td>'));
example.harmonyScale=require('./harmony').choose('Detroit',29,'Harmonic minor');
example.keySelection.scale='Harmonic minor';
const retained=matchedGuide(example);
assert(retained.includes('The destination SCALE is retained.'));
assert(retained.includes('<td>Chromatic</td><td>Per track</td><td>Matched read-back</td>'));
assert(inspect(example).html.includes('<td>Retained</td><td>Destination</td><td>Local encoding</td>'));
const timed=structuredClone(song);
timed.sections[0].clocks=Array(16).fill(null);
timed.sections[0].clocks[0]={steps:8,speed:.5};
const independent=inspect(timed),kick=independent.state.patterns[0].tracks[0];
assert.deepEqual(kick.clock,{steps:8,speed:.5,master:32,perTrack:true,change:1});
assert.deepEqual(kick.timeline.map(x=>x.position),[0,8,16,24]);
assert(independent.html.includes('<td>Per track</td><td>8</td><td>0.5×</td><td>16</td><td>32</td><td>OFF</td><td>2</td>'));
assert(independent.html.includes('A01 · repeating track cycles'));
// Two attacks four local steps apart. The same quarter-note gate leaves
// room at half speed and overlaps the second attack at double speed.
for(const speed of [.5,2]){
 const example=structuredClone(song);
 for(const section of example.sections){
  section.clocks=Array(16).fill(null);
  section.clocks[0]={steps:16,speed};
  section.notes[0][0].len=4;
 }
 for(const i of [0,7]){
  const bytes=example.tracks[i].presetBytes;
  bytes[28+97*2]=0;
  bytes[28+88*2]=i?127:4;
 }
 const guide=inspect(example).html;
 const worksheet=i=>guide.split('id="track'+i+'"')[1].split('</section>')[0];
 assert(worksheet(1).includes('Intervals with a written rest before swing · '+(speed===.5?'1':'0')+' of 1'));
 assert(worksheet(1).includes('AHD with fixed HOLD 4 ignores note-off'));
 assert(worksheet(8).includes('AHD with HOLD set to NOTE follows the gate'));
 assert(guide.includes('velocity 92, gate 1/4 and offset 0 ticks'));
 assert(guide.includes('<td>dotted 1/8</td>')&&guide.includes('<td>1/32</td>'));
 assert(guide.includes('TRIG + NOTE EDIT')&&guide.includes('preview ignores LEN'));
}
const hidden=inspect(song,{muted:[12]});
assert.equal(hidden.state.tracks[12].name,'Muted');
assert(!hidden.html.includes('Rebuild the native arpeggio'));
assert.equal(Figure.arpeggio(hidden.state),'');
for(const [field,value,key] of [[336,1,'steps'],[345,13,'offsets'],[332,123,'speed'],[334,123,'noteLength'],[333,123,'range']]){
 const alt=structuredClone(track);
 alt.presetBytes[field]=value;
 const arp=State.arp(alt,r.notes,false,clock);
 assert.equal(arp[key],null);
 assert.equal(arp.cycle,null);
}
b[331]=0;
const off=inspect(song);
assert.equal(off.state.tracks[12].name,'Chord answer');
assert(off.html.includes('Written chord trigs — ARP off'));
assert(!off.html.includes('Native ARP — held chord input'));
for(const s of song.sections)s.notes[12]=[trig(0,[60],.5),trig(2,[63],1)];
assert.equal(inspect(song).state.tracks[12].name,'Melodic reply');
for(const s of song.sections)s.notes[12]=[trig(0,[60],.5)];
assert.equal(inspect(song).state.tracks[12].name,'Pulse');
for(const s of song.sections)s.notes[12]=[];
const silent=inspect(song);
assert.equal(silent.state.tracks[12].name,'Unused');
assert(silent.html.includes('Inactive / silent'));

// Two independent copies of each synthetic sound provide the same evidence
// the automatic reader requires, without using a device or copied patches.
const payload=new Uint8Array(99840),v=new DataView(payload.buffer);
v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);
payload[88816]=126;payload.fill(255,18996,68148);
for(let q=68148;q<88788;q+=258)payload[q]=payload[q+1]=255;
for(let i=0;i<16;i++){
 const o=89148+359*i,m=i%4;
 payload.set(preset('PRESET '+(i+1),m,3).bytes,o);
 payload[o+28+2*33]=32+m;
 payload[o+28+2*89]=42;
 payload.set([0,129,0],99353+i*5);
}
const init=B.captureInitializers(payload,3,126,B.machines,true);
const scratch=Scratch.create(plan('Acid Techno',29,50),{version:3,initializers:init});
const automatic=inspect(scratch);
for(const t of automatic.state.tracks){
 if(t.origin.kind!=='scratch')continue;
 const section=automatic.html.split('id="track'+(t.i+1)+'"')[1].split('</section>')[0];
 assert(section.includes('Automatic baseline')&&section.includes('Factory provenance is unconfirmed.'));
 assert(section.includes('The second match was T'+String(init.records[t.machine].witnessTrack).padStart(2,'0')));
 assert(section.includes('<td>42</td><td>Amp decay</td>'));
}
console.log('Sequencing education passed',{guides});

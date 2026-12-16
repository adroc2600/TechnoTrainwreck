'use strict';
// Synthetic records only. Exercise the production resolver, kit encoder,
// projection and self-contained HTML without a device or private library.
const assert=require('node:assert/strict');
const F=require('./engine'),B=require('./library'),E=require('./source-engine');
const State=require('./song-state'),Report=require('./song-report');
const {plan,preset,lib}=require('./study-fixture');
function fixture(){
 const p=new Uint8Array(99840),v=new DataView(p.buffer);
 v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);
 p[88816]=126;p.fill(255,18996,68148);
 for(let q=68148;q<88788;q+=258)p[q]=p[q+1]=255;
 for(let i=0;i<16;i++){
  p.set(preset('PRESET '+(i+1),i%4,3).bytes,89148+359*i);
  v.setUint16(89148+359*i+28+2*89,38*256+128);
  p.set([0,129,0],99353+i*5);
  v.setUint16(89088+28+i*2,70+i,true);
 }
 const initializers=B.captureInitializers(p,3,126);
 const kit={...B.captureKit(p,3),sourceSlot:'H12'};
 kit.presets[10][28+2*74]=53;
 kit.presets[10].splice(12,16,...Buffer.from('<BENCH>&'.padEnd(16,'\0')));
 kit.presets[11].splice(12,16,...Buffer.from('Low pad\0old name'));
 return {library:lib,initializers,kits:{H12:kit}};
}
const config={mode:'hybrid',slot:'H12',rows:{
 1:{kind:'library'},2:{kind:'library',amount:'subtle'},3:{kind:'pattern',sourceTrack:11},
 4:{kind:'pattern',sourceTrack:11,amount:'redesign'},5:{kind:'pattern',sourceTrack:12},15:{kind:'unused'}}};
const opts=fixture();
const track=(html,i)=>html.split('id="track'+(i+1)+'"')[1].split('</section>')[0];
const trials=(html,i)=>html.split('id="trials-'+i+'"')[1]?.split('</article>')[0]||'';
let studies=0,lessons=0;
function study(song,depth='full'){
 const saved=JSON.stringify(song),s=State.project(song),html=Report.make(song,{depth});
 assert.equal(JSON.stringify(song),saved);
 assert(!/\bundefined\b|NaN|\[object Object\]|Mapped control \d|0x[a-fA-F0-9]{4}|Unmapped word|<script|<BENCH>|\/References\//.test(html));
 assert(html.includes('Sound palette'));
 for(const t of s.tracks){
  assert(html.includes(t.source));
  if(depth==='quick')continue;
  const part=track(html,t.i);
  assert(part.includes(t.source));
  if(t.origin.kind==='unused'){
   assert(!t.active);assert.equal(t.parameters.length,0);
   assert(s.patterns.every(p=>p.tracks[t.i].level===0&&!p.tracks[t.i].locks.length));continue;
  }
  if(!t.active)continue;
  const lab=trials(html,t.i);
  const tests=(lab.match(/<tr>/g)||[]).length-1;
  assert(tests>=(t.origin.root==='scratch'?5:1),song.genre+' · '+t.name+' has '+tests+' trials');
  assert(lab.includes('Try instead'));
  if(t.origin.kind==='scratch'){
   assert(part.includes('Begin with an initialized '+t.machine));
   assert(part.includes('Initialized value'));
   if(t.origin.materialized)assert(part.includes('<td>38.5</td><td>Amp decay</td>'));
  }
  if(t.origin.changed===false)assert(part.includes('No synthesis parameters were changed.'));
  lessons++;
 }
 studies++;
 return html;
}
const newSong=plan('Acid Techno',41,75);
const mixed=E.resolve(null,{...opts,newSong,config});
const h=study(mixed);
for(const label of ['Synthesized from scratch','Original library preset','Modified library preset','Original saved-pattern sound','Modified saved-pattern sound','Unused track'])assert(h.includes(label),label);
assert(track(h,3).includes('H12 T11 · &lt;BENCH&gt;&amp;'));
assert(track(h,3).includes('<td>53</td><td>Filter cutoff</td><td>53</td>'));
assert(track(h,4).includes('The sound record changed.'));
assert(track(h,5).includes('Original saved-pattern sound · H12 T12 · Low pad · LOW PAD'));
assert(track(h,5).includes('The name or its formatting changed.'));
assert(h.includes('Low voices · reference pitch overlap')&&h.includes('Oscillator waveforms · theory'));
assert(h.includes('FM Drum pitch sweep · conceptual'));
const stale=structuredClone(mixed);
stale.tracks[0].recipe.params[89]=126;
stale.tracks[0].presetBytes[28+2*89]=32;
stale.tracks[3].nativeDesign={why:'WRONG SOURCE',changes:[{id:74,before:0,after:53*256}]};
stale.sourceBalance.notes=['Level bounded <check>'];
const final=study(stale);
assert(!final.includes('WRONG SOURCE'));
assert(final.includes('Level bounded &lt;check&gt;'));
assert(track(final,0).includes('<td>38.5</td><td>Amp decay</td><td>32</td>'));
const kept=E.resolve(mixed,{...opts,config,soundTracks:[],sequenceTracks:[3],sequenceSeed:47});
assert(track(study(kept),3).includes('Preserved current sound · H12 T11'));
assert.equal(State.project(kept).tracks[3].sequence,'Generated sequence');
const draft=E.resolve(null,{...opts,initializers:null,newSong,config});
assert.equal(State.project(draft).serialized,false);
assert(study(draft).includes('Draft targets only.'));
assert(study(draft,'quick').includes('H12 T11'));
delete draft.tracks[3].presetBytes;
assert.throws(()=>State.project(draft),/incomplete native kit/);
for(const [genre,i,name,machine] of [['Acid Techno',8,'BD SINE 2','FM Drum'],['Detroit',9,'CHORD','FM Tone']]){
 const song=plan(genre,41,50),record=lib.find(p=>p.name===name&&p.machine===machine);
 B.assign(song,lib,3,{[i]:B.recordKey(record)},false,true);
 E.describeLegacy(song,lib);
 const guide=study(song);
 assert(guide.includes('Manual override · '+name+' · '+machine));
 assert(track(guide,i).includes('Original library preset'));
}
for(const [j,genre] of Object.keys(F.genres).entries()){
 const song=E.resolve(null,{newSong:plan(genre,101+j,(j%5)*25),config:{mode:'scratch'},initializers:opts.initializers});
 assert(State.project(song).serialized);
 study(song);
}
console.log('Sound source guides passed',{studies,lessons});

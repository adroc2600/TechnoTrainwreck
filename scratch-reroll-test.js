'use strict';
// Exercise the same resolver as Generate and the Sound / Both buttons.
// All initializers and pattern frames are synthetic, including FM Tone fallback.
const assert=require('node:assert/strict');
const F=require('./engine'),N=require('./native'),B=require('./library'),A=require('./study-fixture');
const S=require('./synth'),Scratch=require('./scratch'),E=require('./source-engine');
const Swap=require('./source-switch');
const all=Array.from({length:16},(_,i)=>i),json=x=>JSON.parse(JSON.stringify(x));
function fixture(version,toneOnly){
 const p=new Uint8Array(99840),v=new DataView(p.buffer);
 v.setUint32(0,version+1);v.setUint32(89088,0xbeefbace);v.setUint32(89092,version+1);
 p[88816]=127;p.fill(255,18996,68148);
 for(let q=68148;q<88788;q+=258)p[q]=p[q+1]=255;
 for(const i of all){
  const m=toneOnly?0:i%4,o=89148+i*359;
  p.set(A.preset('PRESET '+(i+1),m,version).bytes,o);
  p[o+28+2*33]=32+m; // Distinct SYN data for each machine in the same kit.
  p.set([0,129,0],99353+i*5);
 }
 return p;
}
// Compare decoded synthesis, filter and envelope controls. Names, mixer
// levels, pan, effects, setup bytes and unmapped words cannot earn a pass.
function contrast(before,after){
 const a=S.describePreset(before),b=S.describePreset(after);
 return Math.max(0,...b.filter(f=>f.known&&f.id>=33&&f.id<=91&&a[f.id].known)
  .map(f=>Math.abs(f.value-a[f.id].value)/256));
}
function sequence(song,i){
 return [song.tracks[i].notes,...song.sections.map(s=>[s.tracks.includes(i),s.notes[i],s.clocks?.[i]??null])];
}
let actions=0,changed=0,retained=0,frames=0,released=0;
function run({genre,seed,soundSeed,sequenceSeed,complexity,keep,keepSequences=[],version=3,toneOnly,replay=false}){
 const pattern=fixture(version,toneOnly),initializers=B.captureInitializers(pattern,version,127,[],true);
 pattern[88816]=0;
 const options={version,initializers,allowTone:true,config:{mode:'scratch'}};
 const plan={genre,seed,bpm:F.genres[genre].bpm,bars:4,complexity};
 const before=E.resolve(null,{...options,newSong:plan}),snapshot=structuredClone(before);
 for(const action of ['Both','Generate','Sound']){
  const label=[genre,seed,toneOnly?'FM Tone':'full',action].join(' ');
  const request={...options,keep,keepSequences,soundTracks:all,soundSeed,
   sequenceTracks:action==='Sound'?[]:all,
   sequenceSeed:action==='Generate'?soundSeed:action==='Sound'?seed:sequenceSeed,
   newSong:action==='Generate'?{...plan,seed:soundSeed}:null};
  const result=E.resolve(before,request);
  assert.deepEqual(result.keptSoundTracks,keep,label);
  if(action==='Sound')assert.deepEqual(result.sections,before.sections,label);
  else if(request.sequenceSeed!==seed)assert.notDeepEqual(result.sections,before.sections,label);
  const saved=json(result);
  for(const i of all){
   const old=before.tracks[i],t=result.tracks[i],id=label+' T'+(i+1);
   assert(Scratch.validateTrack(saved.tracks[i],i),id);
   if(action==='Sound'||keepSequences.includes(i))assert.deepEqual(sequence(result,i),sequence(before,i),id);
   else assert.equal(t.sequenceSeed,request.sequenceSeed,id);
   if(keep.includes(i)){
    assert.deepEqual(t.presetBytes,old.presetBytes,id);
    assert.deepEqual(t.recipe,old.recipe,id);
    assert.deepEqual(t.voiceUnison,old.voiceUnison,id);
    assert.equal(result.mixLevels[i],before.mixLevels[i],id);
    retained++;
   }else{
    assert.equal(t.machine,old.machine,id);
    const delta=contrast(old,t);
    assert(delta>=8,id+' largest mapped control change was '+delta);
    changed++;
   }
  }
  if(replay){
   assert.deepEqual(Swap.differences(before,result),all.filter(i=>!keep.includes(i)),label);
   assert.deepEqual(E.resolve(before,request),result,label);
   // A draft can be saved before discovery supplies the final machines.
   const draft=json(E.resolve(before,{...request,initializers:null}));
   const bound=E.bindDraft(draft,initializers,version,true);
   for(const i of all){
    assert(Scratch.validateTrack(bound.tracks[i],i));
    assert.deepEqual(bound.tracks[i].presetBytes,result.tracks[i].presetBytes,label+' delayed T'+(i+1));
   }
   const raw=N.build(pattern,B.makeKit(pattern,saved),saved,0,0);
   const parsed=N.parse(N.frame(80,0,raw),0);
   assert(N.verify(raw,parsed));
   assert.deepEqual(B.captureKit(parsed,version).presets,result.tracks.map(t=>t.presetBytes));
   frames++;
   if(action==='Sound'&&keep.includes(0)){
    // Releasing a retained kick after reloading must allow a one-row change.
    const next=E.resolve(saved,{...options,soundTracks:[0],soundSeed:seed,keep:keep.filter(i=>i!==0)});
    assert(contrast(saved.tracks[0],next.tracks[0])>=8,label+' released kick');
    assert.deepEqual(next.tracks.slice(1),saved.tracks.slice(1));
    assert.deepEqual(next.sections,saved.sections);
    released++;
   }
  }
  actions++;
 }
 assert.deepEqual(before,snapshot);
}
// Exact T15 and T12 repeats in 1.3.2 when the other 15 sounds were kept.
for(const [toneOnly,i,seed,soundSeed,sequenceSeed] of [
 [false,14,1233874616,1452860087,2959499434],
 [true,11,281946165,672734224,74694703]
])run({genre:'Acid Techno',seed,soundSeed,sequenceSeed,toneOnly,complexity:75,keep:all.filter(j=>j!==i),replay:true});
for(const toneOnly of [false,true]){
 for(const [i,genre] of Object.keys(F.genres).entries()){
  const seed=100+i;
  run({genre,seed,soundSeed:i%5?seed+22:seed,sequenceSeed:seed+44,toneOnly,
   version:i%2?2:3,complexity:(i%5)*25,keep:i%2?[0,2,9,13]:[1,7,12],keepSequences:[2,7],replay:i===0});
 }
}
// Chain rerolls against the immediately preceding song, including returns to
// the original recipe, clipped low FM indices and the same seed twice.
let successive=0;
for(const toneOnly of [false,true]){
 const initializers=B.captureInitializers(fixture(3,toneOnly),3,127,[],true);
 const opts={config:{mode:'scratch'},initializers,allowTone:true};
 for(const genre of ['Acid Techno','Detroit','Dub Techno']){
  let song=E.resolve(null,{...opts,newSong:A.plan(genre,7,75)});
  assert(song.tracks.every(t=>t.recipe.variation===undefined));
  for(let seed=1;seed<=20;seed++){
   const next=E.resolve(song,{...opts,soundSeed:seed===2?1:seed});
   for(const i of all){
    const a=song.tracks[i],b=next.tracks[i];
    assert(contrast(a,b)>=8,[genre,toneOnly,seed,i].join(' '));
    assert(Scratch.validateTrack(b,i));
    assert.equal(a.recipe.params[96],b.recipe.params[96]);
    successive++;
   }
   if(seed===1){
    const kick=json(next.tracks[0]);
    assert(kick.recipe.variation);
    kick.recipe.variation=100;
    assert.throws(()=>Scratch.validateTrack(kick,0),/invalid scratch variation/);
    delete kick.recipe.variation;
    assert.throws(()=>Scratch.validateTrack(kick,0),/invalid or modified scratch recipe/);
   }
   song=next;
  }
 }
}
console.log('From Scratch rerolls passed',{actions,changed,retained,frames,released,successive});

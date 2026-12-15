'use strict';
// Synthetic native records only. Run from the repository root, without a device.
const assert=require('node:assert/strict');
const F=require('./engine'), S=require('./synth'), B=require('./library');

const {design}=require('./study-fixture');
const seeds=Array.from({length:20},(_,i)=>29+11939*i),levels=[0,25,50,75,100];
const Rules=require('./style-rules'),profiles=require('./Resources/styles');
const sources=require('./Resources/sources'),techniques=require('./Resources/techniques');
assert.deepEqual(Object.keys(profiles).sort(),Object.keys(F.genres).sort());
let total=0,accents=0,shortened=0,omitted=0,pickups=0,trims=0,standard=0;
for(const [genre,p] of Object.entries(profiles)){
 for(const id of p.sources)assert(sources[id],id);
 for(const id of p.techniques)assert(techniques[id],id);
 for(const [j,seed] of seeds.entries()){
  for(const depth of levels){
   const song=design(genre,seed,depth);
   const report=Rules.validate(song);
   assert.deepEqual(report.issues,[],genre+' seed '+seed+' depth '+depth);
   standard++;
  }
  const bars=[1,2,4,8][j%4],bpm=p.range[j%2],s=design(genre,seed,levels[j%5],{bars,bpm});
  const snapshot=JSON.stringify(s),result=Rules.validate(s);
  assert.equal(JSON.stringify(s),snapshot);
  assert.equal(s.stylePhrasing.rule,p.rule);
  const {changes}=s.stylePhrasing;
  for(const x of changes){
   accents+=x.accents;shortened+=x.shortened;omitted+=x.omitted;pickups+=Number(!!x.pickup);
  }
  trims+=s.stylePhrasing.trims.length;
  assert(changes.some(x=>x.accents));
  assert.equal(result.metrics.transitions,5);
  assert(!result.issues.some(x=>['pulse','identity','empty','voices','layers','lock','timing','pitch'].includes(x.code)),
   genre+' '+seed+' '+JSON.stringify(result.issues));
  assert(Rules.validate(s,{muted:[p.hook]}).issues.some(x=>x.code==='hook'));
  assert.deepEqual(s.tracks[2].notes,s.sections[1].notes[2]);
  total++;
 }
}
for(const n of [accents,shortened,omitted,pickups,trims])assert(n>0);
const sample=design('Detroit',29,75),notes=sample.sections[1].notes;
sample.bpm=200;notes[0].pop();notes[7][0].pitches=[notes[9][0].pitches[0]+1];
notes[7][0].micro=.5;notes[7][0].cutoffLock=150;notes[8]=notes[7];
sample.sections[1].tracks.push(8);sample.mixLevels[7]=0;
sample.tracks[7].voiceUnison={enabled:true,amount:4};
sample.tracks[9].voiceUnison={enabled:true,amount:8};
sample.tracks[9].presetBytes[331]=2;sample.sections[2]=structuredClone(sample.sections[1]);
const issues=Rules.validate(sample).issues.map(x=>x.code);
for(const code of ['identity','tempo','pulse','timing','lock','silent','unison','arp','layers','doubling','voices','variation'])assert(issues.includes(code),code);
const base={body:60,open:32,closed:20,bass:{decay:35}};
assert.equal(Rules.contour({genre:'Hard Techno',bpm:170},base).body,55);
assert.equal(base.body,60);
console.log({standard,boundary:total,accents,shortened,omitted,pickups,trims});

'use strict';
// Local examples use only original procedural material and synthetic templates.
// No library, user data, device, MIDI or external downloads.
const fs=require('node:fs'),path=require('node:path');
const F=require('./engine'), B=require('./library'), S=require('./synth'), R=require('./song-report');
const {plan,preset,pool,design}=require('./study-fixture');
const style=require('./Resources/styles');
function example(genre,seed){
 const synth=plan(genre,seed,75);
 S.materialize(synth,preset('PRESET 1',0,3),3);
 // Seed the role fixtures from an original recipe for the same machine.
 const library=pool(3).map(x=>{
  const t=synth.tracks.find(t=>t.machine===x.machine&&t.name===x.name)||
   synth.tracks.find(t=>t.machine===x.machine);
  if(!t)return x;
  const bytes=t.presetBytes.slice();
  bytes.splice(12,16,...x.bytes.slice(12,28));
  return B.preset(bytes);
 });
 return design(genre,seed,75,{library});
}
const status='Synthetic study edition. No personal presets, device template or hardware audition. Use as a score and panel study only.';
if(require.main===module){
 const dir=path.join(__dirname,'StudySamples');
 fs.mkdirSync(dir,{recursive:true});
 const list=[];
 for(const [i,g] of Object.keys(F.genres).entries()){
  const song=example(g,g==='Acid Techno'?29:29+11939*i);
  const base=style[g].name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const html=R.make(song,{depth:'full',status});
  fs.writeFileSync(path.join(dir,base+'.html'),html);
  fs.writeFileSync(path.join(dir,base+'-song.json'),JSON.stringify(song));
  list.push('<li><a href="'+base+'.html">'+style[g].name+'</a> · '+song.bpm+' BPM · seed '+song.seed+
   ' · <a href="'+base+'-song.json" download>Song JSON</a></li>');
 }
 fs.writeFileSync(path.join(dir,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Techno Trainwreck · Study editions</title><style>body{margin:4vw auto;padding:0 1em;max-width:54em;font:1.06rem/1.75 system-ui;color:#183739;background:#fffef9}a{color:#00635a}</style><h1>Techno Trainwreck · 1.2.0</h1><p>'+status+'</p><ul>'+list.join('')+'</ul></html>');
 console.log(list.length+' local song and guide pairs in StudySamples');
}
module.exports={example,status};

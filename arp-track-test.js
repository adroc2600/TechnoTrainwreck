'use strict';
// Validate the T13 role against actual sequencer and preset bytes, not just metadata.
const assert=require('node:assert/strict'),F=require('./engine'),S=require('./synth'),B=require('./library'),N=require('./native'),R=require('./song-report');
const names=['BD SINE 2','RUMBLE','BASS','ACID 303','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX'];
function raw(name,m,v,arp=0){const b=new Uint8Array(359),d=new DataView(b.buffer);d.setUint32(0,0xbeefbace);d.setUint32(4,v);b.set(Buffer.from(name),12);b[244]=m;b[331]=arp;d.setUint32(355,0xbacef00c);return [...b];}
function target(slot,v){const p=new Uint8Array(99840),d=new DataView(p.buffer);d.setUint32(0,v+1);d.setUint32(89088,0xbeefbace);d.setUint32(89092,v+1);p[88816]=slot;p.fill(255,18996,68148);for(let i=68148;i<88788;i+=258)p[i]=p[i+1]=255;return p;}
let songs=0,patterns=0,native=0,seq=0,empty=0,withoutArp=0,htmlChecks=0;
let sample;
for(const v of [2,3]){const lib=names.flatMap(n=>[0,1,2,3].flatMap(m=>[B.preset(raw(n,m,v)),B.preset(raw(n+' A',m,v,2))]));const snapshot=JSON.stringify(lib);
for(const genre of Object.keys(F.genres))for(const design of [true,false])for(const [seed,bars] of [[7,1],[29,2],[75,4],[324,4]]){
 const song=S.plan(F.generate({genre,bpm:F.genres[genre].bpm,bars,complexity:60,seed}));B.assign(song,lib,v,{},true,design);
 const t=song.tracks[12];assert.equal(t.name,'Arpeggio');if(design)assert(song.tracks.every((t,i)=>i===12||t.presetBytes[331]===0),genre+' generated ARP outside T13');
 else assert(song.tracks.every((t,i)=>i===12||t.presetBytes[331]===0),genre+' automatic preset ARP-off preference failed');
 assert(song.tracks.every((t,i)=>i===12||!t.nativeArp));
 if(!song.sections.some(s=>s.notes[12].length))withoutArp++;
 for(let k=0;k<6;k++){const s=song.sections[k],ns=s.notes[12],pitches=new Set(ns.flatMap(n=>n.pitches));const f=target(k,v),p=N.build(f,B.makeKit(f,song),song,k,k);const wireMode=p[89148+12*359+331];assert.equal(wireMode,t.presetBytes[331]);
  const records=[];for(let o=18996;o<68148;o+=6){if(p[o]===255)break;if(p[o]===12)records.push([p[o+1],p[o+2]]);}const expected=ns.flatMap(n=>n.pitches.map(pitch=>[n.step,pitch]));const sort=(a,b)=>a[0]-b[0]||a[1]-b[1];assert.deepEqual(records.sort(sort),expected.sort(sort));
  if(ns.length){assert(pitches.size>=2,genre+' '+k+' only one pitch on T13');assert(s.tracks.includes(12));if(t.nativeArp){assert(wireMode>0);assert(ns.every(n=>n.pitches.length>=2&&n.len>=2));native++;}else if(!wireMode){assert(ns.every(n=>n.pitches.length===1));seq++;}}else{assert(!s.tracks.includes(12));assert.equal(new DataView(p.buffer).getUint16(89088+28+12*2,true),0);empty++;}patterns++;
 }
 if(seed===29&&v===3){const html=R.make(song);const role=t.nativeArp?'Arpeggio':song.sections.some(s=>s.notes[12].length)?'Melodic reply':'Unused';assert(html.includes('T13 · '+role+' — pattern-by-pattern'),genre+' · expected '+role);if(!song.sections.some(s=>s.notes[12].length))assert(html.includes('Inactive / silent'));if(t.nativeArp){assert(html.includes('Native ARP — held chord input'));sample=song;}else if(t.presetBytes[331]===0&&song.sections.some(s=>s.notes[12].length))assert(html.includes('Sequenced multi-pitch arpeggio — ARP off'));htmlChecks++;}
 songs++;
}assert.equal(JSON.stringify(lib),snapshot);}
assert(native&&seq&&empty&&withoutArp);assert(sample);const stale=structuredClone(sample);stale.tracks[12].presetBytes[331]=0;stale.tracks[12].voiceUnison={enabled:true,amount:2,spread:20,why:'test'};for(const s of stale.sections){for(const n of s.notes[12])n.pitches=[60];}const doc=R.make(stale);assert(doc.includes('Single-pitch sequence — not an arpeggio'));assert(!doc.includes('Native ARP — held chord input'));assert(doc.includes('2 voices · SPREAD 20'));const muted=R.make(sample,{muted:[12]});assert(muted.includes('Inactive / silent'));console.log({songs,patterns,native,seq,empty,withoutArp,htmlChecks,staleAndMutedReportChecks:'passed'});

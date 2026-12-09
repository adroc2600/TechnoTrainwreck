'use strict';
const assert=require('node:assert/strict'), F=require('./engine'), S=require('./synth'), N=require('./native'), D=require('./diagnostics'), R=require('./song-report');
let songs=0,trigs=0;
for(const genre of Object.keys(F.genres))for(const bars of [1,2,4,8])for(let seed=0;seed<18;seed++){
 const s=S.plan(F.generate({genre,bars,bpm:F.genres[genre].bpm,seed,complexity:[0,75,100][seed%3]})),k=s.tracks[0],r=s.tracks[1],v=r.recipe.params;
 assert.equal(r.machine,'FM Drum');assert.equal(r.recipe.engine,2);assert.equal(v[33],k.recipe.params[33]);assert.equal(v[55],0);assert(v[56]>k.recipe.params[56]);assert(v[74]<k.recipe.params[74]);assert(v[94]>0);assert.equal(r.mod,0);assert.equal(v[29],64);
 for(const sec of s.sections){if(!sec.tracks.includes(1))continue;assert(sec.notes[1].length);for(const n of sec.notes[1]){let orig=sec.notes[0].find(x=>x.step+s.rumbleDesign.onset===n.step);assert(orig);assert.deepEqual(n.pitches,[orig.pitches[0]]);assert(n.len<=s.rumbleDesign.gate);trigs++;}}
 songs++;
}
const p=new Uint8Array(99840),dv=new DataView(p.buffer);dv.setUint32(0,4);dv.setUint32(89088,0xbeefbace);dv.setUint32(89092,4);p[89148+244]=2;const a=D.soundAudit(0,p,{version:'1.12'},p);assert.equal(a.tracks.length,16);assert.equal(a.tracks[0].machine,2);assert.equal(a.tracks[0].rawWords.length,107);assert(a.comparison.identical);let q=p.slice();q[89148+244]=1;assert.equal(D.soundAudit(0,q,{},p).comparison.differingBytes,1);
console.log(`${songs} kick-tail recipes; ${trigs} kick-derived trigs; read-only sound audit fixture passed.`);

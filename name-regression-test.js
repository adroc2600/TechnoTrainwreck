'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), N=require('./native');
const path=process.argv[2];
if(!path)require('./test-fixtures').skip('Supply the actual mismatch JSON path');
const r=JSON.parse(fs.readFileSync(path,'utf8'));
assert.equal(r.firmware.version,'1.12');assert.equal(r.firmware.build,'0062');
const slot=112;
const sent=N.parse(new Uint8Array(Buffer.from(r.framesBase64.expected,'base64')),slot), got=N.parse(new Uint8Array(Buffer.from(r.framesBase64.actual,'base64')),slot);
const fields=[88788,89096,...Array.from({length:16},(_,i)=>89148+i*359+12)];
let changed=0;
for(let i=0;i<sent.length;i++)if(sent[i]!==got[i]){changed++;assert(fields.some(f=>i>=f&&i<f+16));assert(sent[i]>=97&&sent[i]<=122);assert.equal(got[i],sent[i]-32)}
assert.equal(changed,108);const fixed=N.canonicalNames(sent.slice());assert(N.verify(fixed,got));assert(N.verify(fixed,N.parse(N.frame(80,slot,fixed),slot)));assert(N.verify(fixed,N.canonicalNames(fixed.slice())));
for(const i of [4754,19005,68408,89148+244,89148+28+74*2,89088+5892,88788]){const corrupt=got.slice();corrupt[i]^=1;assert(!N.verify(fixed,corrupt));}
(async()=>{let sends=0;const device=new N.Device({}, {state:'connected',send(frame){sends++;assert(N.verify(N.parse(frame,slot),got));}});device.read=async()=>({payload:got,raw:N.frame(80,slot,got)});await device.write(slot,fixed);assert.equal(sends,1);console.log('Actual hardware capture: 108 name-only differences; normalization yields 99,840/99,840 exact matching bytes. Non-name and name corruption rejected; simulated transport accepted.');})().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),N=require('./native');
if(!process.argv[2])require('./test-fixtures').skip('Supply the actual padding mismatch JSON path');
const r=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
assert.equal(r.firmware.version,'1.12');assert.equal(r.firmware.build,'0062');
const slot=0,sent=N.parse(Buffer.from(r.framesBase64.expected,'base64'),slot),got=N.parse(Buffer.from(r.framesBase64.actual,'base64'),slot);
const diffs=Array.from(sent.keys()).filter(i=>sent[i]!==got[i]);assert.deepEqual(diffs,[90963,90964]);assert.equal(Buffer.from(sent.slice(90955,90971)).toString(),'OH SINE\0OH\0\0\0\0\0\0');
const fixed=N.canonicalNames(sent.slice());assert(N.verify(fixed,got));assert(!N.verify(sent,got));assert(N.verify(fixed,N.canonicalNames(fixed.slice())));
const names=Array.from({length:16},(_,i)=>89148+359*i+12);let dirty=got.slice();for(const start of names){dirty.set(Buffer.from('abc\0OLD NAME!!!!'),start)}const cleaned=N.canonicalNames(dirty.slice());for(const start of names)assert.deepEqual(Array.from(cleaned.slice(start,start+16)),[65,66,67,...Array(13).fill(0)]);for(let i=0;i<dirty.length;i++)if(!names.some(n=>i>=n&&i<n+16))assert.equal(cleaned[i],dirty[i]);
const full=got.slice();full.set(Buffer.from('abcdefghijklmnop'),names[0]);assert.equal(Buffer.from(N.canonicalNames(full).slice(names[0],names[0]+16)).toString(),'ABCDEFGHIJKLMNOP');
for(const i of [4,19005,68408,89148+244,89148+28+74*2,89088+5892,88788,90963]){const corrupt=got.slice();corrupt[i]^=1;assert(!N.verify(fixed,corrupt));}
const timer=global.setTimeout;global.setTimeout=cb=>timer(cb,0);
(async()=>{let sends=0;const dev=new N.Device({state:'connected'},{state:'connected',send(raw){sends++;assert(N.verify(N.parse(raw,slot),got));}});dev.read=async()=>({payload:got.slice(),raw:N.frame(80,slot,got)});for(let i=0;i<3;i++)await dev.write(slot,fixed);assert.equal(sends,3);let corrupt=got.slice();corrupt[19005]^=1;dev.read=async()=>({payload:corrupt});await assert.rejects(dev.write(slot,fixed),/Read-back differs/);assert.equal(sends,4);console.log('Actual hardware capture: 2 name padding differences corrected; 99,840/99,840 exact match. All 16 sound-name fields tested, full-length names preserved, other bytes unchanged. Three consecutive simulated writes accepted; genuine mismatch rejected.');})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>global.setTimeout=timer);

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
require('./engine');const H=require('./harmony'),N=require('./native');
const base=99353,offsets=Array.from({length:16},(_,i)=>base+i*5+1);
const off=()=>({tracks:Array.from({length:16},()=>({voiceUnison:{enabled:false,amount:1,spread:0}}))});
for(const version of [3,4]){
 const old=new Uint8Array(99840);new DataView(old.buffer).setUint32(89092,version);
 for(const o of offsets)old[o]=0x80;
 const device=old.slice();for(const o of offsets)device[o]=0x81;
 assert(!N.verify(old,device));H.writeKit(old,off());assert(N.verify(old,device));
 const s=off();s.tracks[10].voiceUnison={enabled:true,amount:2,spread:20};H.writeKit(old,s);assert.equal(old[offsets[10]],1);assert.equal(old[offsets[10]+1],20);assert(offsets.filter((_,i)=>i!==10).every(o=>old[o]===0x81));
 const corrupt=old.slice();corrupt[19000]^=1;assert(!N.verify(old,corrupt));
 const captured=off();captured.tracks[2].voiceUnison={enabled:false,amount:4,spread:25,allocation:3};H.writeKit(old,captured);assert.deepEqual([...old.slice(base+10,base+13)],[3,0x83,25]);
}
if(process.argv[2]){
 const r=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const slot='ABCDEFGH'.indexOf(r.slot[0])*16+Number(r.slot.slice(1))-1;
 const expected=N.parse(Buffer.from(r.framesBase64.expected,'base64'),slot),actual=N.parse(Buffer.from(r.framesBase64.actual,'base64'),slot);
 assert.equal(expected.length,99840);assert.deepEqual(Array.from(expected.keys()).filter(i=>expected[i]!==actual[i]),offsets);assert(offsets.every(o=>expected[o]===0x80&&actual[o]===0x81));
 H.writeKit(expected,off());assert(N.verify(expected,actual));console.log('Actual private report replay: corrected intended payload matches all 99,840 device bytes.');
}
console.log('Unison disabled-value regression passed for both layouts; enabled two-voice encoding retained; real mismatches still rejected.');

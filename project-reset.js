/* Pattern/kit initialization using an explicitly confirmed, untouched H16.
 * Never sends a project-delete, storage, global or firmware command. */
(function(root){'use strict';
const N=root.ForgeNative||require('./native'),B=root.ForgeLibrary||require('./library');
const must=(x,m)=>{if(!x)throw Error(m)};
const SOURCE=127, COUNT=128, FRAME=114118, token='INITIALIZE PATTERNS';
function checkSlot(p,slot,identity){N.firmwareLayout(p,identity);must(p[88816]===slot,'Shared or unexpected kit at '+N.bank(slot)+'; initialization refused.');}
function validateBlank(p,identity){checkSlot(p,SOURCE,identity);must(!N.hasNotes(p)&&!N.nameOf(p),'H16 must be an untouched, unnamed initialized pattern without trigs or locks.');const v=new DataView(p.buffer,p.byteOffset,p.byteLength);must(v.getUint16(99348)===0,'H16 must have 16 initialized audio tracks.');for(let i=0;i<16;i++){let r=B.preset(p.slice(89148+i*359,89148+(i+1)*359),v.getUint32(0)-1);must(r.name==='PRESET '+(i+1)&&r.machine==='FM Tone'&&r.bytes[245]===0,'H16 track '+(i+1)+' is not an initialized FM Tone sound.');}return p;}
function blankFor(reference,slot){must(Number.isInteger(slot)&&slot>=0&&slot<COUNT,'Invalid slot');let p=reference.slice();p[88816]=slot;return N.canonicalNames(p);}
function plan(reads,identity,generated){must(reads.length===COUNT,'All 128 patterns must be read before any reset.');must(generated.length===6&&new Set(generated.map(x=>x.slot)).size===6&&generated.every(x=>x.slot>=0&&x.slot<SOURCE),'Invalid generated destination plan');const map=new Map();for(const d of reads){must(Number.isInteger(d.slot)&&d.slot>=0&&d.slot<COUNT&&!map.has(d.slot),'Duplicate or invalid backup slot');checkSlot(d.original.payload,d.slot,identity);must(N.verify(N.parse(d.original.raw,d.slot),d.original.payload),'Backup frame differs from read payload');map.set(d.slot,d.original);}
 const reference=validateBlank(map.get(SOURCE).payload,identity);let resets=[];const target=new Set(generated.map(d=>d.slot));for(let slot=0;slot<COUNT;slot++){if(slot===SOURCE||target.has(slot))continue;let original=map.get(slot),encoded=blankFor(reference,slot);if(!N.verify(original.payload,encoded))resets.push({slot,original,encoded,reset:true});}
 for(const d of generated){must(N.verify(d.original.payload,map.get(d.slot).payload),'Generated destination differs from captured backup');checkSlot(d.encoded,d.slot,identity);}
 return {resets,generated,unchanged:COUNT-6-resets.length,reference:map.get(SOURCE).payload};}
function backup(reads){must(reads.length===COUNT,'Incomplete project-pattern backup');const out=new Uint8Array(FRAME*COUNT);for(let i=0;i<COUNT;i++){must(reads[i].slot===i,'Backup slots out of order');const raw=reads[i].original.raw;must(raw.length===FRAME,'Invalid backup frame length');out.set(raw,i*FRAME);}return out;}
function authorized(input){return input===token;}
root.ForgeReset={SOURCE,COUNT,FRAME,token,checkSlot,validateBlank,blankFor,plan,backup,authorized};if(typeof module!=='undefined')module.exports=root.ForgeReset;
})(typeof window!=='undefined'?window:globalThis);

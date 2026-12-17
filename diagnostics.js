/* Read-only pattern mismatch analysis. Never masks a difference or writes MIDI. */
(function(root){'use strict';const N=root.ForgeNative||(typeof require==='function'?require('./native'):null);
function region(i){if(i<4)return 'pattern version';if(i<18996)return 'sequencer track '+(1+Math.floor((i-4)/1187));if(i<68148)return 'note records';if(i<88788)return 'parameter locks';if(i<89088)return 'pattern settings';if(i<89148)return 'kit header';if(i<94892)return 'sound track '+(1+Math.floor((i-89148)/359));return 'kit global settings';}
function compare(a,b){if(a.length!==b.length)throw Error('Pattern lengths differ');let count=0,regions={},examples=[],ranges=[],start=-1;for(let i=0;i<=a.length;i++){if(i<a.length&&a[i]!==b[i]){count++;const r=region(i);regions[r]=(regions[r]||0)+1;if(examples.length<160)examples.push({offset:i,region:r,expected:a[i],actual:b[i]});if(start<0)start=i;}else if(start>=0){if(ranges.length<160)ranges.push({start,end:i-1,length:i-start});start=-1;}}return {identical:count===0,differingBytes:count,regions,examples,ranges};}
function base64(bytes){if(typeof Buffer!=='undefined')return Buffer.from(bytes).toString('base64');let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)}
function keyboardSummary(p){
 const rows=Array.from({length:16},(_,i)=>N.keyboard(p,i));
 const value=field=>{
  const names=new Set(rows.map(k=>k[field]??'unmapped'));
  return names.size===1?rows[0][field]??'unmapped':'varies by track';
 };
 return 'ROOT '+value('root')+' · SCALE '+value('scale');
}
function describe(p){N.validate(p);const v=new DataView(p.buffer,p.byteOffset,p.byteLength);return {name:N.nameOf(p),keyboard:keyboardSummary(p),patternVersion:v.getUint32(0),kitVersion:v.getUint32(89092),bpm:v.getUint32(88804)/120,steps:v.getUint16(88808),kitIndex:p[88816],machines:Array.from({length:16},(_,i)=>p[89148+i*359+244]),trigCounts:Array.from({length:16},(_,i)=>Array.from({length:128},(_,j)=>p[4+i*1187+j*2+1]&1).reduce((a,b)=>a+b,0)),sidechain:N.readSidechain(p)}}
function report(slot,original,actual,expected=null,extra={}){let r={format:'ForgeNativeMismatch1',slot:N.bank(slot),...extra,original:describe(original),actual:describe(actual),originalVsActual:compare(original,actual),framesBase64:{original:base64(N.frame(80,slot,original)),actual:base64(N.frame(80,slot,actual))}};if(expected){r.expected=describe(expected);r.expectedVsActual=compare(expected,actual);r.originalVsExpected=compare(original,expected);r.framesBase64.expected=base64(N.frame(80,slot,expected));}return r}
function soundAudit(slot,p,firmware,expected=null){N.validate(p);const v=new DataView(p.buffer,p.byteOffset,p.byteLength);return {format:'ForgeSoundAudit1',slot:N.bank(slot),firmware,created:new Date().toISOString(),summary:describe(p),compressor:N.readCompressor(p),tracks:Array.from({length:16},(_,i)=>{const a=89148+i*359,b=p.slice(a,a+359);return {track:i+1,name:new TextDecoder().decode(b.slice(12,28)).split('\0')[0],machine:b[244],rawWords:Array.from({length:107},(_,j)=>v.getUint16(a+28+j*2)),bytes:Array.from(b)}}),kitFX:Object.fromEntries(Object.entries(N.FX).map(([k,o])=>[k,v.getUint16(89088+o)])),comparison:expected?compare(expected,p):null,framesBase64:{actual:base64(N.frame(80,slot,p)),...(expected?{expected:base64(N.frame(80,slot,expected))}:{})}}}
root.ForgeDiagnostics={keyboardSummary,region,compare,describe,report,soundAudit};if(typeof module!=='undefined')module.exports=root.ForgeDiagnostics;
})(typeof window!=='undefined'?window:globalThis);

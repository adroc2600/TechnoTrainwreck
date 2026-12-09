// Run with your diagnostic JSON path; no hardware access or writes.
const assert=require('node:assert/strict'), fs=require('node:fs'), B=require('./library');
if(!process.argv[2])require('./test-fixtures').skip('Supply the actual scan report JSON path');
const report=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const expected=[['HIDDEN TEARS',0,'FM Tone'],['MONOLOW',0,'FM Tone'],['SYNTHVÅG',1,'Swarmer'],['WET SAND',0,'FM Tone']];
const records=report.rawExamples.map((r,i)=>{let raw=Uint8Array.from(r.bytes),p=B.unwrap(raw);assert.deepEqual([p.name,p.version,p.machine],expected[i]);assert.deepEqual(p.bytes,Array.from(raw.slice(36,-12)));assert.throws(()=>B.unwrap(raw,3));let corrupt=raw.slice();corrupt[36+(p.version===0?315:355)]=0;assert.throws(()=>B.unwrap(corrupt));console.log(r.where,p.name,'v'+p.version,p.machine,'catalog only');return p});
assert.throws(()=>B.assign({seed:1,tracks:[]},records,3));assert.throws(()=>B.assign({seed:1,tracks:[]},records,0));
// Ensure native-kit probe reports actual versions, not a presumed version.
let native=new Uint8Array(99840),v=new DataView(native.buffer);v.setUint32(0,4);v.setUint32(89088,0xbeefbace);v.setUint32(89092,4);for(let i=0;i<16;i++)native.set(records[i%4].bytes,89148+i*359);
let k=B.inspectPattern(native);assert.equal(k.patternVersion,4);assert.equal(k.kitVersion,4);assert.deepEqual(k.versions,{'0':12,'1':4});assert.equal(k.errors.length,0);assert.equal(k.records.length,16);
console.log('Actual report: all four samples decoded; all four blocked from v3 upload. Synthetic native kit probe passed.');

'use strict';
// Synthetic native layouts. No MIDI, private captures or library required.
const assert=require('node:assert/strict'), B=require('./library'), N=require('./native'), F=require('./engine');
const KIT=89088, SOUND=89148, VOICE=99353, NOTES=18996, LOCKS=68148;
const view=p=>new DataView(p.buffer,p.byteOffset,p.byteLength);
const sourceTracks=[4,6,11,15];
function fixture(version,slot,init=false){
 const p=new Uint8Array(99840),v=view(p);
 v.setUint32(0,version+1);v.setUint32(KIT,0xbeefbace);v.setUint32(KIT+4,version+1);
 p[88816]=slot;p.fill(255,NOTES,LOCKS);
 for(let q=LOCKS;q<88788;q+=258)p[q]=p[q+1]=255;
 for(let i=0;i<16;i++){
  const o=SOUND+359*i,n=i+1,m=sourceTracks.indexOf(n);
  v.setUint32(o,0xbeefbace);v.setUint32(o+4,version);v.setUint32(o+355,0xbacef00c);
  p.set(Buffer.from((init&&m>=0?'PRESET ':'CUSTOM ')+n),o+12);
  p[o+244]=m<0?0:m;
  // Distinct payloads expose accidental changes in either direction.
  if(!init){p[o+64]=i+slot;p[o+257]=127-i;p[o+302]=slot;}
  v.setUint16(KIT+28+i*2,70+i,true);
  p.set([0,129,0,slot,i],VOICE+i*5);
 }
 return p;
}
function initializers(version){
 const p=fixture(version,126,true),before=p.slice(),raw=N.frame(80,126,p);
 const set=B.captureInitializers(N.parse(raw,126),version,126);
 assert.deepEqual(p,before);
 assert.deepEqual(set,B.captureInitializers(p,version,'H15'));
 assert.deepEqual(B.validateInitializers(JSON.parse(JSON.stringify(set)),version),set);
 assert.equal(set.sourceSlot,'H15');
 for(const [i,m] of B.machines.entries()){
  const r=set.records[m];assert.equal(r.sourceTrack,sourceTracks[i]);
  assert.equal(B.preset(r.bytes,version).machine,m);
 }
 const bad=structuredClone(set);bad.records.Wavetone.bytes[64]^=1;
 assert.throws(()=>B.validateInitializers(bad,version),/checksum/);
 bad.records.Wavetone=bad.records.Swarmer;
 assert.throws(()=>B.validateInitializers(bad,version),/initialized/);
 assert.throws(()=>B.validateInitializers(set,5-version),/firmware/);
 for(const slot of [125,128,'H17',undefined])assert.throws(()=>B.captureInitializers(p,version,slot),/slot/);
 const o=SOUND+359*5;
 const partial=p.slice();partial[o+244]=0;
 const subset=B.captureInitializers(partial,version,126,[]);
 assert(!Object.hasOwn(subset.records,'Wavetone'));
 assert.strictEqual(B.validateInitializers(subset,version,['FM Drum']),subset);
 assert.throws(()=>B.validateInitializers(subset,version,['Wavetone']),/Wavetone/);
 assert.throws(()=>B.captureInitializers(fixture(version,126),version,126,[]),/initialized/);
 subset.records.Swarmer.bytes[64]^=1;
 assert.throws(()=>B.validateInitializers(subset,version,['FM Drum']),/checksum/);
 for(const [offset,value] of [[5,1],[NOTES,5],[LOCKS,74],[o,0],[o+8,1],[o+12,65],[o+244,0],
   [o+244,4],[o+245,1],[o+331,2],[o+355,0],[99348,1]]){
  const edited=p.slice();edited[offset]=value;
  assert.throws(()=>B.captureInitializers(edited,version,126));
 }
 raw[8888]^=1;assert.throws(()=>N.parse(raw,126),/checksum/);
 assert.throws(()=>N.parse(N.frame(80,128,p),128),/index/);
}
function transfer(version){
 const p=fixture(version,126),v=view(p),i=5,j=7;
 v.setUint32(88804,178*120);v.setUint16(88808,128);
 p[KIT+N.SC.mix]=117;p[KIT+N.FX.delayVolume]=94;
 p[5+i*1187]=1;p[4+i*1187+256]=13;
 p.set([i,0,70,100,14,0],NOTES);p.set([74,i,63,0],LOCKS);
 p.set([4,2,31],VOICE+5*i);
 const before=p.slice(),kit=B.captureKit(p,version,126);
 assert.equal(kit.sourceSlot,'H15');
 assert.throws(()=>B.captureKit(p,version,'A01'),/shared/);
 const original=structuredClone(kit),src=B.captureSound(kit,version,i+1);
 assert.equal(src.sourceTrack,6);assert.equal(src.sourceSlot,'H15');
 assert.equal(src.machine,'Wavetone');assert.equal(src.level,75);
 assert.deepEqual(src.bytes,kit.presets[i]);
 assert.deepEqual(N.readVoice(p,i),{enabled:true,amount:3,spread:31,allocation:4});
 assert.deepEqual(src.voiceUnison,kit.voices[i]);
 assert(!('fx' in src||'notes' in src||'bpm' in src));
 const legacy=structuredClone(kit);delete legacy.voices;
 assert.equal(B.captureSound(legacy,version,6).voiceUnison,null);
 delete legacy.trackLayout;
 const migrated=F.generate({genre:'Detroit',bpm:138,bars:1,complexity:50,seed:32});
 B.useCaptured(migrated,legacy,version);
 for(const [n,track] of migrated.tracks.entries()){
  const from=migrated.capturedSource.sourceTracks[n];
  assert.equal(from,F.order[n]+1);assert.deepEqual(track.presetBytes,legacy.presets[from-1]);
 }
 for(const n of [0,-1,17,0.5,'6'])assert.throws(()=>B.captureSound(kit,version,n),/track/);
 assert.throws(()=>B.captureSound(kit,5-version,6),/firmware/);
 for(const mutate of [k=>k.levels[i]=128,k=>k.voices[i].amount=9,k=>k.voices[i]=null,k=>k.presets[i][355]=1]){
  const invalid=structuredClone(kit);mutate(invalid);
  assert.throws(()=>B.captureSound(invalid,version,6),/T06/);
 }
 const dest=Buffer.from(fixture(version,2)),snapshot=Buffer.from(dest);
 const target=B.captureKit(dest,version);
 const tracks=target.presets.map((bytes,t)=>({
  machine:B.preset(bytes).machine,presetName:B.preset(bytes).name,presetBytes:bytes,voiceUnison:target.voices[t]
 }));
 Object.assign(tracks[j],{machine:src.machine,presetName:src.name,presetBytes:src.bytes,voiceUnison:src.voiceUnison});
 tracks[i].unused=true;tracks[i].voiceUnison=src.voiceUnison;
 const notes=tracks.map((_,t)=>[i,j].includes(t)?[{step:4,pitches:[42],vel:88,len:1,micro:0}]:[]);
 const song={genre:'Detroit',steps:16,bpm:138,swing:50,tracks,sections:[{name:'Groove',tracks:[i,j],notes}],
  soundSource:'hybrid',mixLevels:[...target.levels],preservePresetSounds:true};
 song.mixLevels[j]=src.level;
 const encode=()=>N.build(dest,B.makeKit(dest,song),song,0,2);
 const out=encode();
 assert(N.verify(out,N.parse(N.frame(80,2,out),2)));
 assert.deepEqual(dest,snapshot);
 assert.deepEqual([...out.slice(SOUND+j*359,SOUND+(j+1)*359)],src.bytes);
 assert.deepEqual(N.readVoice(out,j),N.readVoice(p,i));
 assert.deepEqual(N.readVoice(out,i),{enabled:false,amount:2,spread:0,allocation:0});
 assert.equal(out[VOICE+5*j+3],2);
 assert.equal(view(out).getUint32(88804),138*120);assert.equal(view(out).getUint16(88808),16);
 assert.equal(out[KIT+N.SC.mix],0);assert.equal(out[KIT+N.FX.delayVolume],0);
 assert.deepEqual(N.readCompressor(out).levels,tracks.map((_,t)=>t===j?75:0));
 assert.deepEqual([...out.slice(NOTES,NOTES+7)],[j,4,42,88,14,0,255]);
 assert.equal(out[LOCKS],255);assert.equal(out[4+i*1187+256],255);
 assert.deepEqual([...N.activeTracks(song,0)],[j]);
 // A partially replaced captured arrangement retains its own mix only
 // when requested. Other source kits cannot leak global FX into it.
 song.retainCapturedMix=true;song.capturedMix={levels:[...target.levels],fx:structuredClone(target.fx)};
 song.capturedMix.fx.delayVolume=[23,17];
 const retained=encode();
 assert.equal(N.readCompressor(retained).levels[j],target.levels[j]);
 assert.deepEqual([...retained.slice(KIT+N.FX.delayVolume,KIT+N.FX.delayVolume+2)],[23,17]);
 tracks[1].voiceUnison.allocation=13;assert.throws(encode,/reservations/);
 tracks[1].voiceUnison.allocation=-1;assert.throws(encode,/T02/);
 src.bytes[64]^=1;src.voiceUnison.spread=5;
 assert.deepEqual(kit,original);assert.deepEqual(p,before);assert.deepEqual(dest,snapshot);
}
function oneRole(version){
 const presets=B.fromPattern(fixture(version,0)).slice(0,4).map((p,i)=>{
  p.bytes.fill(0,12,28);p.bytes.splice(12,6,...Buffer.from('BASS '+i));return B.preset(p.bytes);
 });
 const before=structuredClone(presets),compat=B.compatibility(presets,version);
 const picks=new Set();
 for(const genre of Object.keys(F.genres))for(let seed=0;seed<20;seed++){
  const song={genre,seed};
  const a=B.selectSound(presets,song,7,version,undefined,seed,{compat});
  assert.deepEqual(a,B.selectSound(presets,song,7,version));picks.add(a.name);
  assert.equal(a.selection.role,'bass');a.bytes[40]^=1;
 }
 assert(picks.size>1);
 const song={genre:'Acid Techno',seed:33},key=B.recordKey(presets[2]);
 assert.throws(()=>B.selectSound(presets,song,0,version),/T01/);
 assert.throws(()=>B.selectSound(presets,song,7,version,'missing'),/override/);
 assert.throws(()=>B.selectSound(presets,song,7,version,undefined,33,{designed:true}),/T08/);
 const manual=B.selectSound(presets,song,9,version,key);
 assert.deepEqual(manual.bytes,presets[2].bytes);assert.equal(manual.selection.reason,'Manual role override');
 assert.deepEqual(presets,before);
}
function scratchDraft(){
 const t={soundOrigin:{kind:'scratch'},recipe:{},melodicDesign:{},notes:[{step:7,cutoffLock:54}]};
 const song={sections:[{}],preservePresetSounds:true,transitionDesign:{sharedFX:false}};
 const expected=[{id:74,cc:16,name:'Filter cutoff',values:[{step:7,value:54}]}];
 assert.deepEqual(N.planLocks(t,song,0,7),expected);
 t.soundOrigin={kind:'current',previous:t.soundOrigin};
 assert.deepEqual(N.planLocks(t,song,0,7),expected);
 t.presetBytes=B.fromPattern(fixture(3,0))[0].bytes;
 assert.deepEqual(N.planLocks(t,song,0,7),expected);
 t.unused=true;
 assert.deepEqual(N.planLocks(t,song,0,7),[]);
}
scratchDraft();
for(const version of [2,3]){initializers(version);transfer(version);oneRole(version);}
console.log('PASS: initialized records, guarded saved sound and voice transfer, isolated mixes, unused tracks and single-role selection for both layouts, all genres and 20 seeds. Synthetic data only.');

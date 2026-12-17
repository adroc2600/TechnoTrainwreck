/* Read-only acquisition of complete native machine records. Never switch a
 * preset's machine ID, manufacture reserved bytes, or send a reset command.
 * OS 1.12 §9.2 allows loading a kit onto empty patterns. The stricter
 * automatic checks in library.js establish structural agreement only. */
(function(root){
'use strict';
const B=root.ForgeLibrary||require('./library'),N=root.ForgeNative||require('./native');
const legacyKey='trainwreck-initialized-machines-v1',key='trainwreck-initialized-machines-v2';
const layout=identity=>N.knownFirmware(identity)?identity.version==='1.12'?3:2:null;
function missing(set,required=B.machines){
 if(!Array.isArray(required)||required.some(m=>!B.machines.includes(m)))throw Error('Unsupported scratch machine');
 return [...new Set(required)].filter(m=>!set?.records[m]);
}
function create(storage){
 const sets=new Map(),visited=new Map();
 let persisted=false,latest,loading=null,warning='';
 if(storage===undefined)try{storage=root.localStorage}catch(e){storage=null}
 function save(){
  persisted=false;
  if(!storage)return;
  try{
   storage.setItem(key,JSON.stringify({latest,sets:Object.fromEntries(sets)}));
   storage.removeItem(legacyKey);
   persisted=true;warning='';
  }catch(e){warning='Initialized sounds are available only for this session.'}
 }
 function remember(set){
  const merged=B.mergeInitializers(sets.get(set?.version),set);
  latest=merged.version;sets.set(latest,merged);save();
  return structuredClone(merged);
 }
 function get(version=latest){
  const set=sets.get(version);
  return set?structuredClone(set):null;
 }
 function forget(){
  sets.clear();visited.clear();latest=undefined;persisted=false;warning='';
  if(storage)try{storage.removeItem(key);storage.removeItem(legacyKey)}
  catch(e){warning='Clear site data to remove stored machine records.'}
 }
 if(storage)try{
  const raw=storage.getItem(key);
  if(raw){
   const data=JSON.parse(raw);
   for(const v of [2,3])if(data.sets?.[v]){
    try{sets.set(v,B.validateInitializers(data.sets[v],v,[]))}
    catch(e){warning='Ignored invalid cached machine records for layout v'+v+'.'}
   }
   latest=sets.has(data.latest)?data.latest:[...sets.keys()].pop();
   persisted=sets.size>0;
  }else{
   const legacy=JSON.parse(storage.getItem(legacyKey)||'null');
   if(legacy)remember(legacy);
  }
 }catch(e){warning='Could not load initialized machine records. '+e.message}
 function seen(version){
  if(!visited.has(version))visited.set(version,new Set());
  return visited.get(version);
 }
 // Existing project scans may pass a Device.read result here, avoiding
 // duplicate MIDI requests. No ordinary library/kit patches are eligible.
 function observe({identity,version=layout(identity),slot,payload,raw}){
  if(!version||layout(identity)!==version)throw Error('Unsupported Digitone II firmware for machine initialization.');
  if(!Number.isInteger(slot)||slot<0||slot>127)throw Error('Invalid initialization slot.');
  if(raw){
   const parsed=N.parse(raw,slot);
   if(payload&&!N.verify(parsed,payload))throw Error('Pattern frame and payload differ at '+N.bank(slot)+'.');
   payload=parsed;
  }
  if(!payload)throw Error('No initialization pattern returned by '+N.bank(slot)+'.');
  N.firmwareLayout(payload,identity);
  seen(version).add(slot);
  if(N.nameOf(payload)||N.hasNotes(payload)||payload[88816]!==slot)return false;
  let candidate;
  try{candidate=B.captureInitializers(payload,version,slot,[],true)}
  catch(e){return false}
  const needed=missing(sets.get(version),Object.keys(candidate.records));
  if(!needed.length)return false;
  return missing(remember(candidate),needed).length<needed.length;
 }
 async function discover({identity,version=layout(identity),required=B.machines,read,exclude=[],onProgress,force=false,allowTone=false}){
  const requested=missing(null,required);
  let reads=0;
  // Scratch can redesign unavailable voices on a real FM Tone record.
  // Keep reporting missing preferred machines to strict callers.
  const toneReady=()=>allowTone&&!!sets.get(version)?.records['FM Tone'];
  const result=reason=>{
   const set=get(version),needed=missing(set,requested);
   const detail=reason||'No matching initialized records appeared on distinct tracks in the checked empty patterns.';
   return {set,missing:needed,reads,reason:needed.length&&!toneReady()?'Missing layout v'+version+' defaults for '+needed.join(', ')+'. '+detail:''};
  };
  if(!requested.length)return result();
  if(![2,3].includes(version)||identity&&layout(identity)!==version)
   throw Error('Unsupported Digitone II firmware or incompatible scratch layout.');
  if(toneReady()||!missing(sets.get(version),requested).length)return result();
  if(!identity||typeof read!=='function')return result('Connect a supported Digitone II for automatic read-only discovery.');
  if(loading)throw Error('Machine initialization is already running.');
  const omit=new Set(exclude),checked=seen(version);
  if(force)checked.clear();
  loading=true;
  try{
   // Start at H16, the existing blank reference convention. Avoid pending
   // upload slots. Stop as soon as the requested machines are accounted for.
   for(let slot=127;slot>=0;slot--){
    if(omit.has(slot)||omit.has(N.bank(slot))||checked.has(slot))continue;
    const outstanding=missing(sets.get(version),requested);
    if(toneReady()||!outstanding.length)break;
    if(onProgress?.(slot,outstanding)===false)return result('Discovery stopped.');
    reads++;
    const r=await read(slot);
    observe({version,identity,slot,payload:r?.payload,raw:r?.raw});
   }
   return result();
  }finally{loading=false}
 }
 return {get,remember,forget,discover,observe,reconnect:()=>visited.clear(),
  get persisted(){return persisted},get warning(){return warning}};
}
root.Initializer={create,missing};
if(typeof module!=='undefined')module.exports=root.Initializer;
})(typeof window!=='undefined'?window:globalThis);

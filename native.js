/* Techno Trainwreck native DNII experimental encoder. Original implementation based on
 * format facts documented by digi-roll (zooloo303) and SYXGRID (XRCST, CC BY 4.0).
 * References and scope: README.md. No firmware commands or +Drive writes. */
(function(root){'use strict';
const N=99840, K=89088, T=18996, L=68148, bank=i=>'ABCDEFGH'[Math.floor(i/16)]+String(i%16+1).padStart(2,'0');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};const dv=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function pack(a){let b=new Uint8Array(a.length+Math.ceil(a.length/7)),j=0;for(let i=0;i<a.length;){let h=j++,v=0;for(let k=0;k<7&&i<a.length;k++,i++){v|=(a[i]>>7)<<(6-k);b[j++]=a[i]&127}b[h]=v}return b}
function unpack(b){let a=[];for(let i=0;i<b.length;){let h=b[i++];for(let k=0;k<7&&i<b.length;k++)a.push(b[i++]|(((h>>(6-k))&1)<<7))}return Uint8Array.from(a)}
const sum=b=>b.reduce((a,v)=>(a+v)&16383,0), pair=n=>[(n>>7)&127,n&127];
function frame(type,slot,payload=new Uint8Array()){const b=pack(payload), out=new Uint8Array(b.length+15);out.set([240,0,32,60,21,0,type,1,1,slot]);out.set(b,10);out.set([...pair(sum(b)),...pair(b.length+5),247],10+b.length);return out}
function parse(raw,slot){check(raw.length===114118&&[240,0,32,60,21,0,80,1,1].every((x,i)=>raw[i]===x)&&raw.at(-1)===247,'Not a supported DNII pattern dump');check(Number.isInteger(slot)&&slot>=0&&slot<128&&raw[9]===slot,'Unexpected pattern index; no write');let body=raw.slice(10,-5);check(raw.slice(-5,-1).every(x=>x<128)&&body.every(x=>x<128)&&sum(body)===(raw.at(-5)*128+raw.at(-4))&&((body.length+5)&16383)===(raw.at(-3)*128+raw.at(-2)),'Invalid dump checksum/count');let p=unpack(body);validate(p);return p}
function validate(p){const v=dv(p);check(p.length===N&&[3,4].includes(v.getUint32(0))&&v.getUint32(K)===0xbeefbace&&v.getUint32(K+4)===v.getUint32(0),'Unsupported pattern/kit layout')}
function firmwareLayout(p,identity){validate(p);const expected=identity?.version==='1.12'&&identity?.build==='0062'?4:identity?.version==='1.10D'&&identity?.build==='0049'?3:null;check(expected!==null&&dv(p).getUint32(0)===expected,'Pattern record version does not match known firmware');}
function knownFirmware(identity){return (identity?.version==='1.12'&&identity?.build==='0062')||(identity?.version==='1.10D'&&identity?.build==='0049')}
const machine={'FM Tone':0,Wavetone:1,'FM Drum':2,Swarmer:3};
function templateCheck(p,song){validate(p);check(dv(p).getUint16(99348)===0,'Template must contain 16 audio tracks');for(let i=0;i<16;i++){let a=89148+359*i;check(dv(p).getUint32(a)===0xbeefbace&&dv(p).getUint32(a+4)===dv(p).getUint32(0)-1,'Invalid sound in T'+(i+1));check(p[a+244]===machine[song.tracks[i].machine],`Template T${i+1} must be ${song.tracks[i].machine}`)}}
// OS 1.12 build 0062: hardware uppercases names and clears residual sound-name
// bytes after the first NUL (confirmed by A01 capture, OH SINE). Canonicalize
// outgoing names only. Never mask differences in verification or alter presets in storage.
function canonicalNames(p){validate(p);const fields=[88788,89096,...Array.from({length:16},(_,i)=>89148+i*359+12)];for(const start of fields){const end=start+16;let j=start;for(;j<end&&p[j]!==0;j++)if(p[j]>=97&&p[j]<=122)p[j]-=32;if(start>=89148&&j<end)p.fill(0,j,end);}return p}
function putName(p,offset,s){p.fill(0,offset,offset+16);p.set(new TextEncoder().encode(s.replace(/[^ -~]/g,'').slice(0,16)),offset)}
// Durations are in pattern sixteenths. A faster track moves the starts
// closer together, while each note still carries an explicit LEN code.
const LEN=Array.from({length:127},(_,i)=>i<=14?(i+2)/16:(1+(i-14)%16/16)*2**Math.floor((i-14)/16));
function lengthCode(steps){let best=0;for(let i=1;i<127;i++)if(Math.abs(LEN[i]-steps)<Math.abs(LEN[best]-steps))best=i;return best}
const gateSteps=steps=>LEN[lengthCode(steps)];
function gateLabel(steps){
 const length=gateSteps(steps);
 if(length>=16&&length%16===0)return length===16?'1 bar':length/16+' bars';
 for(let base=.125;base<=16;base*=2){
  const division='1/'+(16/base);
  if(length===base)return division;
  if(length===base*1.5)return 'dotted '+division;
 }
 return length+' × 1/16';
}
function nameOf(p){return new TextDecoder().decode(p.slice(88788,88804)).split('\0')[0]}
function appGeneratedName(name){return /^(?:TTW|TF) /i.test(name)}
function patternName(song,section){const codes={'Detroit':'DETR','Hard Techno':'HARD','Dub Techno':'DUB','Classic Techno':'CLAS','Hypnotic Techno':'HYPN','Industrial Techno':'INDU','Minimal Techno':'MINI','Melodic Techno':'MELO','Acid Techno':'ACID','Ambient Techno':'AMBI','Bleep Techno':'BLEE','Breakbeat Techno':'BRKB','Deep Techno':'DEEP','Electro-Techno':'ELEC','Hardgroove':'HGRV','Schranz':'SCHR','Tribal Techno':'TRIB','Dark Techno':'DARK','Peak Time Techno':'PEAK','Progressive Techno':'PROG','Ethereal Techno':'ETHR'};const scene=song.sections[section].name.toUpperCase().replace('BREAKDOWN','BREAK');return ('TTW '+(codes[song.genre]||'TECH')+' '+scene).slice(0,16)}
function hasNotes(p){for(let i=0;i<16;i++)for(let s=0;s<128;s++)if(p[4+i*1187+s*2+1]&1)return true;for(let j=T;j<L;j+=6)if(p[j]!==255)return true;for(let j=L;j<88788;j+=258)if(p[j]!==255||p[j+1]!==255)return true;return false}
function planLocks(tr,song,section,i,notes=song.sections[section]?.notes?.[i]||tr.notes){
 if(tr.unused===true)return [];
 // Preserve the same written automation before and after an initialized
 // machine record becomes available for a scratch draft.
 const draft=tr.recipe&&[tr.soundOrigin?.kind,tr.soundOrigin?.previous?.kind].includes('scratch');
 if(song.preservePresetSounds&&(tr.presetBytes||draft)){const values=tr.melodicDesign&&(song.transitionDesign||tr.keptSound)?notes.filter(n=>Number.isInteger(n.cutoffLock)).map(n=>({step:n.step,value:n.cutoffLock})):[];return values.length?[{id:74,cc:16,name:"Filter cutoff",values}]:[];}const names={74:'Filter cutoff',75:'Resonance',104:'Overdrive',93:'Delay send',94:'Reverb send'};const value=v=>clamp(Math.round(v),0,127);if(song.soundDesignVersion===6&&tr.recipe){if(!tr.mod||!notes.length)return [];const values=notes.filter((n,j)=>j%4===2||j===notes.length-1).map(n=>({step:n.step,value:value(tr.cc[16]+Math.sin(n.step/song.steps*Math.PI*2+tr.phase+section*.43)*tr.mod)})).filter(n=>n.value!==tr.cc[16]);return values.length?[{id:74,cc:16,name:names[74],values}]:[];}const defs=tr.recipe?[[74,16],[75,17],[104,81],[93,30],[94,31]]:tr.presetBytes?[[104,81],[93,30],[94,31]]:[[74,16],[75,17],[104,81],[93,30],[94,31]];return defs.map(([id,cc])=>({id,cc,name:names[id],values:notes.map(n=>({step:n.step,value:value((tr.cc[cc]??0)+((id===74||((tr.presetBytes||tr.recipe)&&id===94&&(song.trackLayout==='drums-first-v46'?![0,7,8].includes(i):i>2)))?Math.sin(n.step/song.steps*Math.PI*2+tr.phase+section*.43)*tr.mod:0))}))}));}
function activeTracks(song,section,muted=[]){const s=song.sections[section];return new Set(s.tracks.filter(i=>song.tracks[i].unused!==true&&!muted.includes(i)&&(s.notes?.[i]||song.tracks[i].notes).length>0));}
// Acid uses stable returns only while a designed tail participates somewhere.
function sharedRumble(song,muted=[]){
 if(!song.transitionDesign?.sharedFX||!song.rumbleDesign)return false;
 return (song.genre!=='Acid Techno'&&!song.genreCore?.phrase)||song.sections.some((_,k)=>activeTracks(song,k,muted).has(8));
}
// Voice Setup is pattern data outside the 359-byte sound. Only allocation,
// unison amount/state and spread have existing mappings. Leave the other
// bytes with the destination. See OS 1.12 §10.7 and engine.js writeKit.
function validVoice(u){
 return !!u&&typeof u.enabled==='boolean'&&Number.isInteger(u.amount)&&u.amount>=1&&u.amount<=8&&
  Number.isInteger(u.spread)&&u.spread>=0&&u.spread<=127&&
  Number.isInteger(u.allocation)&&u.allocation>=0&&u.allocation<=16;
}
function readVoice(p,i){
 validate(p);check(Number.isInteger(i)&&i>=0&&i<16,'Invalid voice setup track');
 const o=K+10265+5*i;
 const u={enabled:!(p[o+1]&128),amount:(p[o+1]&127)+1,allocation:p[o],spread:p[o+2]};
 return validVoice(u)?u:null;
}
function writeVoices(p,song){
 const tracks=song.tracks.map(t=>t.unused===true?
  {voiceUnison:{enabled:false,amount:2,spread:0,allocation:0}}:t);
 // Legacy captures without voice data keep their destination allocation.
 // A cross-track transfer can duplicate a reservation from a single source.
 let reserved=0;
 for(let i=0;i<16;i++){
  const u=tracks[i].voiceUnison,allocation=u?u.allocation===undefined?0:u.allocation:p[K+10265+5*i];
  if(u)check(validVoice({...u,allocation}),'Invalid voice setup for T'+String(i+1).padStart(2,'0'));
  reserved+=allocation;
 }
 check(reserved<=16,'Voice reservations exceed the Digitone II limit of 16. Check the selected sounds and destination allocations.');
 (root.ForgeHarmony||(typeof require==='function'?require('./harmony'):null)).writeKit(p,{tracks});
}
// OS 1.12 §10.11.2. Unpacked fields checked against the Digitone SysEx
// Toolkit's Per_Track_{Field_Mapping,Speed,Change,Reset} captures (layout 3).
// Layout 4 retains this block. Physical readback of non-default speeds pending.
const speeds=Object.freeze([2,1.5,1,.75,.5,.25,.125]);
function clock(p,i){
 validate(p);
 check(Number.isInteger(i)&&i>=0&&i<16,'Unknown clock track');
 const v=dv(p),o=4+1187*i,perTrack=p[88813]===1,master=v.getUint16(88808);
 const steps=perTrack?v.getUint16(o+1164):master,speed=speeds[p[perTrack?o+1167:88814]];
 check(p[88813]<=1&&speed&&steps>=1&&steps<=128,'Unknown track length or speed');
 return {steps,speed,master,perTrack,change:perTrack?v.getUint16(88810):null};
}
// Keyboard Setup, separate from sequencer clocks. DNX §3.6 and the
// SYXGRID MAP1, H37, H43 and H45 measurements (see GENRE-RESEARCH.md).
// Only device-observed SCALE codes. Appendix E order alone is insufficient.
const keyboardScales=new Map([
 ['Chromatic',255],['Major',0],['Dorian',1],['Phrygian',2],['Mixolydian',4],['Natural minor',5]
]);
const keyboardNames=new Map([[255,'Chromatic'],[0,'Ionian (Major)'],[1,'Dorian'],[2,'Phrygian'],
 [3,'Lydian'],[4,'Mixolydian'],[5,'Aeolian (Minor)']]);
const roots=()=> (root.Forge||require('./engine')).roots;
function keyboardCodes(song){
 const h=song.harmonyScale,tonic=roots().indexOf(song.root);
 const notes=h&&(root.ForgeHarmony||require('./harmony')).modes[h.name]?.notes;
 // Old and imported songs may lack a resolved key. Never take byte codes,
 // panel labels or pending controls from a song file as native settings.
 if(tonic<0||!notes||!Array.isArray(h.notes)||h.notes.length!==notes.length||
    !notes.every((n,i)=>n===h.notes[i]))return {};
 return {tonic,code:keyboardScales.get(h.name)};
}
function keyboardLabels(tonic,code){
 return {root:roots()[tonic]??null,scale:keyboardNames.get(code)??null};
}
function keyboardPlan(song){
 const {tonic,code}=keyboardCodes(song);
 return keyboardLabels(tonic,code);
}
function keyboardFields(p,i){
 const track=4+1187*i,rootPerTrack=!!(p[88821]&2),scalePerTrack=!!(p[88821]&4);
 return {rootPerTrack,scalePerTrack,rootOffset:rootPerTrack?track+1172:88819,
  scaleOffset:scalePerTrack?track+1170:88817};
}
function keyboard(p,i){
 validate(p);
 check(Number.isInteger(i)&&i>=0&&i<16,'Unknown keyboard track');
 const {rootPerTrack,scalePerTrack,rootOffset,scaleOffset}=keyboardFields(p,i);
 return {...keyboardLabels(p[rootOffset],p[scaleOffset]),rootPerTrack,scalePerTrack};
}
function setKeyboard(p,song){
 const {tonic,code}=keyboardCodes(song);
 if(tonic===undefined)return;
 // A destination can scope ROOT and SCALE independently. Edit only its
 // effective values. Keep CONFIG, hidden copies, MODE and octave intact.
 for(let i=0;i<16;i++){
  const {rootOffset,scaleOffset,rootPerTrack,scalePerTrack}=keyboardFields(p,i);
  if(i===0||rootPerTrack)p[rootOffset]=tonic;
  if(code!==undefined&&(i===0||scalePerTrack))p[scaleOffset]=code;
 }
}
function setClocks(p,song,s){
 const v=dv(p),perTrack=!!s.clocks?.some(Boolean);
 v.setUint16(88808,song.steps);
 p[88813]=perTrack?1:0;p[88814]=2;
 if(perTrack)v.setUint16(88810,1); // CHANGE OFF, RESET at the section boundary
 for(let i=0;i<16;i++){
  const o=4+1187*i,{steps,speed}=s.clocks?.[i]||{steps:song.steps,speed:1};
  check(Number.isInteger(steps)&&steps>=2&&steps<=song.steps&&speeds.includes(speed),'Invalid local track clock');
  v.setUint16(o+1164,steps);
  if(perTrack)p[o+1167]=speeds.indexOf(speed);
 }
}
function build(target,template,song,section,slot,muted=[]){validate(target);templateCheck(template,song);check(dv(target).getUint32(0)===dv(template).getUint32(0),'Template and destination versions differ');check(target[88816]===slot,'Target kit index differs from its slot; refusing shared kit');const p=Uint8Array.from(target),v=dv(p);p.set(template.slice(K),K);const s=song.sections[section],active=activeTracks(song,section,muted);putName(p,88788,patternName(song,section));putName(p,K+8,patternName(song,section));v.setUint32(88804,song.bpm*120);p[88812]=song.swing;setClocks(p,song,s);setKeyboard(p,song);
p.fill(255,T,L);for(let j=L;j<88788;j+=258){p.fill(0,j,j+258);p[j]=p[j+1]=255}
let main=[],extra=[],lane=0;for(let i=0;i<16;i++){let o=4+i*1187,tr=song.tracks[i],notes=s.notes?.[i]||tr.notes;for(let j=0;j<128;j++)v.setUint16(o+j*2,j%2?16:0);p.fill(255,o+256,o+1152);p[o+1168]=100; // keep unmeasured defaults
if(!active.has(i))continue;let seen=new Set();for(const n of notes){check(Number.isInteger(n.step)&&n.step>=0&&n.step<v.getUint16(o+1164)&&!seen.has(n.step),'Invalid or duplicate trig');seen.add(n.step);check(n.pitches.length>=1&&n.pitches.length<=4&&new Set(n.pitches).size===n.pitches.length,'Invalid chord');v.setUint16(o+n.step*2,n.step%2?0x0391:0x0381);n.pitches.forEach((pitch,j)=>{check(Number.isInteger(pitch)&&pitch>=0&&pitch<=127,'Invalid pitch');(j?extra:main).push([i,n.step,pitch,clamp(Math.round(n.vel),1,127),lengthCode(n.len),clamp(Math.round(n.micro*24),-23,23)&255])})}
// Five measured, native parameter-lock lanes. Values from the generator’s semantic sound controls.
for(const lock of planLocks(tr,song,section,i,notes)){if(!lock.values.length)continue;let q=L+lane++*258;check(lane<=80,'P-lock capacity exceeded');p[q]=lock.id;p[q+1]=i;p.fill(255,q+2,q+258);for(const n of lock.values)v.setUint16(q+2+n.step*2,n.value*256)}}
if(song.soundSource!=='captured'&&song.retainCapturedMix!==true&&song.mixLevels){check(song.mixLevels.length===16&&song.mixLevels.every(x=>Number.isInteger(x)&&x>=0&&x<=127),'Invalid generated mix');song.mixLevels.forEach((n,i)=>v.setUint16(K+28+i*2,n,true));} // All unused or explicitly muted tracks are silent in this pattern.
// Their NEW song patches remain loaded, so subsequent sections can restore their levels.
for(let i=0;i<16;i++)if(!active.has(i))v.setUint16(K+28+i*2,0,true);
writeVoices(p,song);applyGenreFX(p,song.kitFX);const rumble=song.rumbleDesign?.kind==='native reverb-fed rumble'&&active.has(8)&&s.notes[8].length?song.rumbleDesign:null;if(rumble||sharedRumble(song,muted))applyRumbleFX(p,song.rumbleDesign);applySidechain(p,song.sidechain,!!rumble?.duckWetFX&&!!song.sidechain?.tracks?.includes(8));let records=[...main,...extra];check(records.length<=8192,'Note capacity exceeded');records.forEach((a,j)=>p.set(a,T+j*6));return canonicalNames(p)}
// Shared FX offsets from SYXGRID kit map. Values are coarse native units;
// delay time 15=1/8, 23=dotted 1/8, 31=1/4 (derived display mapping).
const FX={chorusDepth:5810,chorusVolume:5822,delayTime:5824,feedback:5830,delayHP:5832,delayLP:5834,delayVolume:5838,reverbDecay:5844,reverbVolume:5854,masterDrive:5880,patternVolume:5898};
function applyGenreFX(p,fx){if(!fx)return;validate(p);const v=dv(p);for(const [key,off] of Object.entries(FX)){const value=key==='chorusVolume'?(fx[key]??100):fx[key];check(Number.isInteger(value)&&value>=0&&value<=127,'Invalid genre FX '+key);v.setUint16(K+off,value*256)}// center width, controlled wet routing; use inherited other defaults
}
// Kit-relative compressor fields from SYXGRID v24.38 (see README).
const SC={threshold:5882,attack:5884,release:5886,makeup:5888,ratio:5890,source:5892,filter:5894,mix:5896,routingExtra:5957,routing:5958};
// Additional reverb parameters: SYXGRID v24.38 kit FX page map (community, not vendor API).
// https://github.com/xrcstrecords/syxgrid-digitone-ii (XRCST; independently authored implementation).
const RUMBLE_FX={delayTime:FX.delayTime,feedback:FX.feedback,delayHP:FX.delayHP,delayLP:FX.delayLP,delayVolume:FX.delayVolume,reverbPre:5842,reverbDecay:5844,reverbHP:5850,reverbLP:5852,reverbVolume:5854};
function applyRumbleFX(p,r){validate(p);const v=dv(p);for(const [key,off] of Object.entries(RUMBLE_FX)){check(Number.isInteger(r[key])&&r[key]>=0&&r[key]<=127,'Invalid rumble FX '+key);v.setUint16(K+off,r[key]*256)}}
function normalizeSidechain(s){if(s==null)return null;check(typeof s.enabled==='boolean'&&Array.isArray(s.tracks)&&s.tracks.every(i=>Number.isInteger(i)&&i>=1&&i<=15),'Invalid sidechain tracks (kick cannot be ducked)');const out={enabled:s.enabled,tracks:[...new Set(s.tracks)].sort((a,b)=>a-b)};for(const [k,max] of Object.entries({threshold:127,attack:127,release:127,ratio:7,mix:127,makeup:127})){if(k==='makeup'&&s[k]===undefined){out[k]=0;continue;}check(Number.isInteger(s[k])&&s[k]>=0&&s[k]<=max,'Invalid sidechain '+k);out[k]=s[k]}return out}
function applySidechain(p,settings,duckFX=false){const sc=normalizeSidechain(settings);if(!sc)return;validate(p);const v=dv(p);if(!sc.enabled){v.setUint16(K+SC.mix,0);return}const mask=sc.tracks.reduce((m,i)=>m|(1<<i),0);v.setUint16(K+SC.routing,mask);p[K+SC.routingExtra]=(p[K+SC.routingExtra]&~7)|(duckFX?4:0); // FX bit 2; inputs bypass; all shared wet returns duck together when selected
for(const k of ['threshold','attack','release','ratio','mix','makeup'])v.setUint16(K+SC[k],sc[k]*256);v.setUint16(K+SC.source,2*256); // detector = Track 1; not in compressed signal mask
v.setUint16(K+SC.filter,64*256); // neutral detector filter
}
function readSidechain(p){validate(p);const v=dv(p),mask=v.getUint16(K+SC.routing);return {mask,source:v.getUint16(K+SC.source)>>8,mix:v.getUint16(K+SC.mix)>>8,tracks:Array.from({length:16},(_,i)=>i).filter(i=>mask&(1<<i))}}
function readCompressor(p){validate(p);const v=dv(p);return {...readSidechain(p),...Object.fromEntries(['threshold','attack','release','makeup','ratio','filter'].map(k=>[k,v.getUint16(K+SC[k])>>8])),routingExtra:p[K+SC.routingExtra],levels:Array.from({length:16},(_,i)=>v.getUint16(K+28+2*i,true))}}
function verify(a,b){if(a.length!==b.length)return false;return a.every((x,i)=>x===b[i])}
function api(id,opcode){let body=pack(Uint8Array.of(id>>8,id&255,0,0,opcode));return Uint8Array.of(240,0,32,60,16,0,...body,247)}
function destinationSlots(bank){check(Number.isInteger(bank)&&bank>=0&&bank<8,"Invalid destination bank");return Array.from({length:6},(_,i)=>bank*16+i)}
function programChange(channel,slot){check(Number.isInteger(channel)&&channel>=1&&channel<=16&&Number.isInteger(slot)&&slot>=0&&slot<128,'Invalid program change channel or slot');return Uint8Array.of(0xc0+channel-1,slot)}
class Device{constructor(input,output){this.input=input;this.output=output;this.id=20000} request(message,match){return new Promise((resolve,reject)=>{let timer;const done=()=>{clearTimeout(timer);this.input.removeEventListener('midimessage',listen)};const listen=e=>{try{let r=match(Uint8Array.from(e.data));if(r!==undefined){done();resolve(r)}}catch(err){done();reject(err)}};this.input.addEventListener('midimessage',listen);timer=setTimeout(()=>{done();reject(Error('No matching SysEx reply. Check USB MIDI, close Transfer/Overbridge, and stop playback.'))},12000);try{check(this.input.state==='connected'&&this.output.state==='connected','Device disconnected');this.output.send(message)}catch(e){done();reject(e)}})}
 async identity(){const call=async(op)=>{let id=this.id++;return this.request(api(id,op),r=>{if(r.length<8||![240,0,32,60,16,0].every((x,i)=>r[i]===x)||r.at(-1)!==247)return;let b=unpack(r.slice(6,-1));if(b[2]*256+b[3]===id&&b[4]===op+128)return b.slice(5)})};let d=await call(1);check(d[0]===43,'Connected device is not a Digitone II');let ver=await call(2),[build,version]=new TextDecoder().decode(ver).split('\0');return {build,version}}
 async read(slot){return this.request(frame(0x60,slot),r=>{if(r[0]===240&&r[4]===21&&r[6]===80&&r[9]===slot)return {raw:r,payload:parse(r,slot)}})}
 async write(slot,payload,{fast=false}={}){check(this.output.state==='connected','Device disconnected');this.output.send(frame(0x50,slot,payload));let back=null,lastError=null;for(const delay of (fast?[600,1800,2000]:[1800,1200,2000])){await new Promise(r=>setTimeout(r,delay));try{back=await this.read(slot);if(verify(payload,back.payload))return back;lastError=Error('Read-back differs at '+bank(slot)+' after repeated read-only checks; stopped')}catch(e){lastError=e}if(this.input.state!=='connected'||this.output.state!=='connected')break}const e=Error(lastError?.message||'Unable to verify '+bank(slot));if(back)e.readback=back;throw e}}
root.ForgeNative={clock,keyboard,keyboardPlan,speeds,appGeneratedName,patternName,activeTracks,sharedRumble,validVoice,readVoice,planLocks,FX,RUMBLE_FX,applyRumbleFX,applyGenreFX,destinationSlots,programChange,canonicalNames,pack,unpack,frame,parse,validate,build,verify,bank,hasNotes,nameOf,templateCheck,lengthCode,gateSteps,gateLabel,Device,SC,normalizeSidechain,applySidechain,readSidechain,readCompressor,knownFirmware,firmwareLayout};if(typeof module!=='undefined')module.exports=root.ForgeNative;
})(typeof window!=='undefined'?window:globalThis);

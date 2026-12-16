/* Automatic sound selection; reads only. Format references in README. */
(function(root){'use strict';
const N=root.ForgeNative||(typeof require==='function'?require('./native'):null), machines=['FM Tone','Wavetone','FM Drum','Swarmer'];
const check=(v,m)=>{if(!v)throw Error(m)}, dv=b=>new DataView(b.buffer,b.byteOffset,b.byteLength), u32=(...xs)=>xs.flatMap(x=>[x>>>24,(x>>>16)&255,(x>>>8)&255,x&255]), text=s=>[...new TextEncoder().encode(s),0];
const roles=[['kick',[0],[2,0]],['rumble',[10,13,19],[0,1,2,3]],['bass',[10],[1,0,3]],['clap',[3,1],[2,0]],['closed hat',[6,7],[2,0]],['open hat',[6,7],[2,0]],['percussion',[5,2,4,8],[2,0,1]],['chord',[14,12,9],[3,0,1]],['lead',[11,9],[1,0,3]],['atmosphere',[19,12,13],[3,1,0]],['arp',[9,11,14],[0,1,3]],['drone',[12,19,13],[1,3,0]],['metallic',[17,5,13],[0,2,1]],['texture',[13,21,29],[1,0,3,2]],['fx',[15,19,21],[3,1,0,2]],['extra perc',[5,2,4,8,1],[2,0,1]]];
const has=(p,t)=>!!((p.tags>>>t)&1);
// Version 0/1 found in actual +Drive captures from OS 1.12 build 0062.
// Legacy records are parsed, retained verbatim, and resolved only via the guarded compatibility pool below.
function preset(bytes,version){
 check((Array.isArray(bytes)||bytes instanceof Uint8Array)&&bytes.length===359&&Array.from(bytes).every(x=>Number.isInteger(x)&&x>=0&&x<=255),'Invalid preset bytes');
 let b=Uint8Array.from(bytes),v=dv(b);check(v.getUint32(0)===0xbeefbace,'Unsupported preset magic');let actual=v.getUint32(4);
 check([0,1,2,3].includes(actual),'Unknown preset record version: '+actual);
 let footer=actual===0?315:355;check(v.getUint32(footer)===0xbacef00c,'Unsupported preset v'+actual+' footer at '+footer);
 if(actual===0)check(b.slice(319).every(x=>x===0),'Unexpected data after v0 footer');
 check(version==null||actual===version,'Preset v'+actual+' cannot be used in destination v'+version);
 check(b[244]<4,'Not an audio machine');
 return {bytes:Array.from(b),version:actual,name:new TextDecoder('windows-1252').decode(b.slice(12,28)).split('\0')[0].trim()||'Unnamed',machine:machines[b[244]],tags:v.getUint32(8)}
}
// Decode one bounded, standard LZ4 block chain (native sound only).
function decodeBody(body){let out=new Uint8Array(364),o=0,i=0,v=dv(body);while(i+4<=body.length){let n=v.getUint32(i);i+=4;if(!n){check(i===body.length&&o===364,'Invalid LZ4 sound length');return out}let end=i+n;check(end<=body.length,'Truncated LZ4 block');function ext(n){if(n===15){let x;do{check(i<end,'Truncated LZ4 length');x=body[i++];n+=x}while(x===255)}return n}while(i<end){let token=body[i++],l=ext(token>>4);check(i+l<=end&&o+l<=364,'Invalid LZ4 literals');out.set(body.slice(i,i+l),o);i+=l;o+=l;if(i===end)break;check(i+2<=end,'Invalid LZ4 match');let off=body[i]|body[i+1]<<8;i+=2;let m=ext(token&15)+4;check(off>0&&off<=o&&o+m<=364,'Invalid LZ4 match range');for(let j=0;j<m;j++){out[o]=out[o-off];o++}}}throw Error('Missing LZ4 terminator')}
// Storage reads may return the naked object, prefixed image, or full container.
// A compressed body may declare either encoded length or decoded image length.
function unwrap(b,version){
 b=Uint8Array.from(b);let v=dv(b);
 if(b.length===359&&v.getUint32(0)===0xbeefbace)return preset(b,version);
 if(b.length===364&&v.getUint32(5)===0xbeefbace)return preset(b.slice(5),version);
 check(b.length>=43,'Preset container too short: '+b.length);
 check(v.getUint32(0)===0xac11d303,'Unsupported preset header: '+v.getUint32(0).toString(16));
 check(b[8]===15,'Unsupported device kind: '+b[8]);
 check(v.getUint32(b.length-4)===0xaaa1daaa,'Unsupported preset container footer');
 let body=b.slice(31,-12),declared=v.getUint32(b.length-8);
 check(declared===body.length||declared===364,'Preset container length mismatch: '+declared+' vs '+body.length);
 let decoded=body.length===364&&dv(body).getUint32(5)===0xbeefbace?body:decodeBody(body);
 return preset(decoded.slice(5),version);
}
function describeRaw(raw){let b=Uint8Array.from(raw),v=dv(b),hex=x=>Array.from(x,n=>n.toString(16).padStart(2,'0')).join(' '),o={length:b.length,header:hex(b.slice(0,40)),trailer:hex(b.slice(-12))};if(b.length>=43&&v.getUint32(0)===0xac11d303){o.kind=b[8];o.declaredLength=v.getUint32(b.length-8);o.bodyLength=b.length-43}return o}
function parseSoundFrame(b){check(b.length===426&&[240,0,32,60,21,0,83,1,1].every((x,i)=>b[i]===x)&&b.at(-1)===247,'Not a DNII sound dump');let body=b.slice(10,-5),sum=body.reduce((a,x)=>(a+x)&16383,0);check(body.every(x=>x<128)&&sum===b.at(-5)*128+b.at(-4)&&body.length+5===b.at(-3)*128+b.at(-2),'Invalid sound dump checksum/count');return preset(N.unpack(body))}
function fromSysex(b){let result=[],errors=[],i=0;while(i<b.length){check(b[i]===240,'Expected SysEx frame at '+i);let end=b.indexOf(247,i+1);check(end>=0,'Truncated SysEx file');let f=b.slice(i,end+1);try{if(f[6]===83)result.push(parseSoundFrame(f));else if(f[6]===80)result.push(...fromPattern(N.parse(f,f[9])))}catch(e){errors.push(e.message)}i=end+1}return {result,errors}}
async function fromFile(b){if(b[0]===240)return fromSysex(b);if(b.length===359||b.length===364)return {result:[unwrap(b)],errors:[]};if(b.length>=43&&dv(b).getUint32(0)===0xac11d303)return {result:[unwrap(b)],errors:[]};check(b.length>=22&&dv(b).getUint32(0,true)===0x04034b50,'Unknown preset file type');let v=dv(b),e=b.length-22;while(e>=Math.max(0,b.length-65557)&&v.getUint32(e,true)!==0x06054b50)e--;check(e>=Math.max(0,b.length-65557),'ZIP directory not found');let count=v.getUint16(e+10,true),i=v.getUint32(e+16,true),files=new Map();check(count<=64,'Too many ZIP entries');for(let j=0;j<count;j++){check(i+46<=b.length&&v.getUint32(i,true)===0x02014b50,'Invalid ZIP directory');let flags=v.getUint16(i+8,true),method=v.getUint16(i+10,true),size=v.getUint32(i+20,true),plain=v.getUint32(i+24,true),nl=v.getUint16(i+28,true),xl=v.getUint16(i+30,true),cl=v.getUint16(i+32,true),loc=v.getUint32(i+42,true),name=new TextDecoder().decode(b.slice(i+46,i+46+nl));i+=46+nl+xl+cl;if(name.endsWith('/'))continue;check(!(flags&1)&&plain<=65536&&size<=65536&&loc+30<=b.length&&v.getUint32(loc,true)===0x04034b50,'Unsupported ZIP entry');let start=loc+30+v.getUint16(loc+26,true)+v.getUint16(loc+28,true);check(start+size<=b.length,'Truncated ZIP entry');let data=b.slice(start,start+size);if(method===8){let stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));let rd=stream.getReader(),chunks=[],n=0;while(true){let r=await rd.read();if(r.done)break;n+=r.value.length;if(n>65536){await rd.cancel();throw Error('ZIP entry too large')}chunks.push(r.value)}data=new Uint8Array(n);let at=0;for(let c of chunks){data.set(c,at);at+=c.length}}else check(method===0,'Unsupported ZIP compression');check(data.length===plain,'ZIP entry length mismatch');files.set(name,data)}let manifest=files.get('manifest.json');check(manifest,'Missing preset manifest');let m=JSON.parse(new TextDecoder().decode(manifest)),payload=files.get(m.Payload);check(payload,'Missing manifest payload');return {result:[unwrap(payload)],errors:[]}}
function inspectPattern(p){N.validate(p);let records=[],errors=[],versions={};for(let i=0;i<16;i++){let raw=p.slice(89148+i*359,89148+(i+1)*359),v=dv(raw);let key=''+v.getUint32(4);versions[key]=(versions[key]||0)+1;try{records.push(preset(raw))}catch(e){errors.push({track:i+1,error:e.message})}}return {patternVersion:dv(p).getUint32(0),kitVersion:dv(p).getUint32(89092),versions,records,errors}}
function fromPattern(p){return inspectPattern(p).records}
// Current-format records only. Names supplement tags, never override a known incompatible machine.
const patterns=[/\b(kick|bd|bass drum)\b/i,/\b(rumble|kick tail|kicktail)\b/i,/\b(bass|sub|303)\b/i,/\b(clap|snare|sd|cp)\b/i,/\b(closed hat|closed hh|chh|hh|hat|hihat)\b/i,/\b(open hat|open hh|ohh|oh|hat|hihat)\b/i,/\b(perc|percussion|rim|tom|clave|conga)\b/i,/\b(chord|stab|keys|piano|organ)\b/i,/\b(lead|solo|rave)\b/i,/\b(atmos|atmosphere|pad|string|strings|ambient)\b/i,/\b(arp|arpeggio|pluck|mallet|bell)\b/i,/\b(drone|pad|atmosphere)\b/i,/\b(metal|metallic|bell|clang|perc)\b/i,/\b(texture|pulse|rhythm|pluck)\b/i,/\b(fx|sweep|swell|riser|noise|effect)\b/i,/\b(perc|percussion|rim|tom|clave|conga|shaker)\b/i];
const usable=p=>!/^(?:TTW|TF) |^PRESET \d+$|^NEW PRESET$|^INIT(?:IALIZED)?$|^UNNAMED$/i.test(p.name);
// Genre preference lists are names observed in the user's actual library. They are
// candidate names, not claims about auditioned audio. Use role tags/names if absent.
const palettes={
'Detroit':{0:['CLASSIC BD 2','KICKOR','ACO BD'],2:['MONOLOW','SIMPLEFETT','STEADYBAS','ELBAS'],7:['BOUNCE EPIANO','E-PIANO 1','WOOD ORGAN','CHORDS OF CANADA'],8:['LD FIJI','LD PLOCK','CLARITY'],9:['BIG STRINGS','RADIO PAD','AIRY PAD'],10:['ARPER','LILLE ARP','FILTARPER'],11:['KEEP DRONING','7THPAD'],12:['MTLBELL','CALM-CHIME'],13:['EVO RHYTHM PAD','PULSE HZ'],14:['FX FILTER PAN','FX ROTOR']},
'Hard Techno':{0:['BD BUSTED','BD B&B','DEEP KICK','BD PLEXUS'],1:['DRUMGROWL','KICKBACK','LOW GUST'],2:['RAZOR BASS','SY FAT BASS','PUNKBASS','PUNCHBASS'],7:['SY CHRD FAT','HARD 5TH','CH STUB'],8:['OMFHOOVER','SY DISASTER','LD PLOCK'],9:['DEADSPACE','CORRUPT PAD','DÄMONEN'],10:['WT ARPFUZZ','FILTARPER'],11:['DEADSPACE','KEEP DRONING'],12:['MTLBELL','BELLSEBUB','PC GAMELAN MOD'],13:['GLITCH-STON','PULSE HZ'],14:['FX WASP HORROR','FX GLITCHSTON','SPACE IMPACT']},
'Dub Techno':{0:['BD SINE 3','BD DJUP','DEEP KICK'],1:['LOW GUST','DRUMGROWL','KICKBACK'],2:['SUB BOOF','SUB BASS','MONOLOW','SIMPLEFETT'],7:['CHORDS OF CANADA','CH STUB','DUBZIRON','7THPAD'],8:['REWINDER','LD FIJI','LD PLOCK'],9:['AIRY PAD','AMBIENTOUS','RADIO PAD'],10:['FILTARPER','LILLE ARP','ARPER'],11:['KEEP DRONING','FX DRONER','7THPAD'],12:['CALM-CHIME','MTLBELL'],13:['GENTLE HISS','EVO RHYTHM PAD'],14:['FX GENTLE HISS','FX DRONER','FX FILTER PAN']},
'Classic Techno':{0:['CLASSIC BD 2','KICKOR','KICK 2'],2:['STEADYBAS','MONOLOW','SIMPLE FAT'],7:['CH STUB','WOOD ORGAN','SY CHRD FAT'],8:['LD FIJI','80BRASS','LD PLOCK'],9:['BIG STRINGS','AIRY PAD'],10:['ARPER','LILLE ARP'],11:['7THPAD','KEEP DRONING'],12:['MTLBELL','CALM-CHIME'],13:['PULSE HZ','FILTARPER'],14:['FX ROTOR','FX FILTER PAN']},
'Hypnotic Techno':{0:['BD DJUP','BD PLEXUS','KICKOR'],1:['LOW GUST','DRUMGROWL','KICKBACK'],2:['MONOLOW','RIFTBASS','STEADYBAS'],7:['CH STUB','CHORDS OF CANADA'],8:['LD PLOCK','REWINDER','LD FIJI'],9:['CORRUPT PAD','RADIO PAD','DEADSPACE'],10:['FILTARPER','ARPEGGIATE','WT ARPFUZZ'],11:['KEEP DRONING','FX DRONER'],12:['MTLBELL','BELLSEBUB'],13:['EVO RHYTHM PAD','PULSE HZ'],14:['FX FILTER PAN','FX DRONER']},
'Industrial Techno':{0:['BD BUSTED','BD GYMBOLL','BD PLEXUS'],1:['DRUMGROWL','KICKBACK','LOW GUST'],2:['RAZOR BASS','RIFTBASS','PUNKBASS'],7:['HARD 5TH','SY CHRD FAT','CH STUB'],8:['SY DISASTER','OMFHOOVER','LD PLOCK'],9:['CORRUPT PAD','DEADSPACE','DÄMONEN'],10:['WT ARPFUZZ','FILTARPER'],11:['KEEP DRONING','FX DRONER'],12:['BELLSEBUB','MTLBELL','PC GAMELAN MOD'],13:['GLITCH-STON','GLITCH-ORGA'],14:['FX WASP HORROR','FX GLITCHSTON']},
'Minimal Techno':{0:['BD SINE 3','BD DJUP','KICKOR'],2:['SUB BOOF','SIMPLEFETT','MONOLOW'],7:['CH STUB','WOOD ORGAN'],8:['LD PLOCK','LD FIJI'],9:['AIRY PAD','RADIO PAD'],10:['LILLE ARP','ARPER'],11:['KEEP DRONING','7THPAD'],12:['CALM-CHIME','MTLBELL'],13:['PULSE HZ','PLUCKY'],14:['FX GENTLE HISS','FX FILTER PAN']},
'Melodic Techno':{0:['DEEP KICK','BD DJUP','KICKOR'],2:['SUB BOOF','SIMPLE FAT','BASS THICK'],7:['SY CHRD FAT','CHORDS OF CANADA','7THPAD'],8:['LD FIJI','CLARITY','LD PLOCK'],9:['BIG STRINGS','SLOW STRINGS','AIRY PAD'],10:['LILLE ARP','ARPEGGIATE','ARPER'],11:['7THPAD','KEEP DRONING'],12:['CALM-CHIME','MTLBELL'],13:['EVO RHYTHM PAD','FILTARPER'],14:['FX FILTER PAN','FX DRONER']}};
const commonNames={1:['DRUMGROWL','KICKBACK','LOW GUST'],3:['CLAP~','SNARE 7','SD NETTE','CLASSIC SD'],4:['ACO CH','CLASSIC CH','CH SINE','CH 1','CH MUFFLED'],5:['ACO OH','OH SINE','HH LONG','HH SLÖ 1'],6:['RIMSHOT','ACO RS','CLASSIC RS','ELECTRIC TOMS'],15:['LIVING SHAKE','SHKR','PC MUFFLED','DISCOTOMS']};
const namesFor=(genre,i)=>palettes[genre]?.[i]||commonNames[i]||[];
const recordKey=p=>p.bytes.join(',');
// Native copies only, matching every byte except version and keyboard index at 332.
// Never replace a sound with a merely same-named record. Ambiguous counterparts stay unresolved.
const coreKey=p=>p.bytes.slice(0,7).concat(p.bytes.slice(8,332),p.bytes.slice(333)).join(',');
const defaultV1Suffix='0009000e0fffff0000000000000000000000000000000000';
const hex=a=>a.map(x=>x.toString(16).padStart(2,'0')).join('');
function compatibility(library,version,experimental=false){
 const native=library.filter(p=>p.version===version&&usable(p));let pool=[...native],keys=new Set(native.map(recordKey)),index=new Map();
 for(const p of native){let k=coreKey(p);if(!index.has(k))index.set(k,[]);index.get(k).push(p)}
 let matched=0,converted=0,unresolved=0,ambiguous=0;let aliases=new Map();
 // Learn only a narrow keyboard-index rule from pairs in the user's own library.
 // Require three distinct matching names, two machines, one target index, exact
 // agreement on every other byte. A conflicting or ambiguous pair blocks inference.
 const rules=new Map();
 const legacyRecords=library.filter(p=>[1,2].includes(p.version)&&p.version!==version&&usable(p));
 for(const p of legacyRecords){const hits=index.get(coreKey(p))||[],k=p.version+'|'+hex(p.bytes.slice(331,355));if(!hits.length)continue;let r=rules.get(k)||{names:new Set(),machines:new Set(),indices:new Set(),ambiguous:false};if(hits.length!==1)r.ambiguous=true;for(let q of hits)r.indices.add(q.bytes[332]);r.names.add(p.name);r.machines.add(p.machine);rules.set(k,r)}
 for(const p of legacyRecords){
   const hits=index.get(coreKey(p))||[];
   if(hits.length===1){matched++;aliases.set(recordKey(p),recordKey(hits[0]));continue}
   if(hits.length>1){ambiguous++;unresolved++;continue}
   // v1 standard default case has 28 observed exact pairs in the supplied library.
   // v2 can use an independently learned rule; there were no v2 samples in the export.
   // No downgrade is synthesized and no blind header relabel is performed.
   const rule=rules.get(p.version+'|'+hex(p.bytes.slice(331,355)));
   const learned=rule&&!rule.ambiguous&&rule.names.size>=3&&rule.machines.size>=2&&rule.indices.size===1;
   const standard=p.version===1&&hex(p.bytes.slice(331,355))===defaultV1Suffix&&(!rule||!rule.ambiguous&&rule.indices.size===1&&rule.indices.has(13));
   if(experimental&&version===3&&(standard||learned)){
      let b=p.bytes.slice();b[7]=3;b[332]=learned?[...rule.indices][0]:13;let q=preset(b,3);q.sourceVersion=p.version;q.migration=learned?'experimental-paired-keyboard-rule':'experimental-v1-default-keyboard';const k=recordKey(q);aliases.set(recordKey(p),k);if(!keys.has(k)){keys.add(k);pool.push(q);converted++}continue;
   }
   unresolved++;
 }
 return {pool,native:native.length,matched,converted,unresolved,ambiguous,aliases};
}
function candidates(library,i,genre){let [,tags,ms]=roles[i];let named=namesFor(genre,i),rumble=patterns[1];return library.filter(p=>usable(p)&&(ms.includes(machines.indexOf(p.machine))||named.includes(p.name)||(i===2&&p.machine==='FM Drum'&&/BASS/.test(p.name)))&&(i===1?rumble.test(p.name)||commonNames[1].includes(p.name):named.includes(p.name)||patterns[i].test(p.name)||tags.some(t=>has(p,t))))}
function rolePool(pool,i,overrides={},genre){const key=overrides[i];return key?pool.filter(p=>usable(p)&&recordKey(p)===key):candidates(pool,i,genre)}
function roleChoices(pool,i,overrides,genre,designed){
 if(genre!=='Acid Techno'||!designed||overrides[i]||i!==1&&i!==2)return rolePool(pool,i,overrides,genre);
 const design=root.ForgeTechnoDesign||(typeof require==='function'?require('./techno-design'):null);
 if(i===2)return pool.filter(p=>usable(p)&&p.machine==='Wavetone'&&design.acidCompatible(p.bytes));
 const tails=rolePool(pool,i,overrides,genre);
 // A safe low kick can seed both tracks without a separate named tail preset.
 return tails.length?tails:rolePool(pool,0,overrides,genre).filter(p=>design.rumbleCompatible(p.bytes));
}
function coverage(library,overrides={},genre,designed=false){
 return roles.map(([name],i)=>({name,count:roleChoices(library,i,overrides,genre,designed).length}));
}
function resolveOverrides(overrides,aliases){return Object.fromEntries(Object.entries(overrides).map(([i,k])=>[i,aliases.get(k)||k]))}
function applyPresets(song,chosen,mode='library'){check(chosen.length===16,'Need 16 ordered sound records');song.soundSource=mode;delete song.designMethod;delete song.designVersion;delete song.transitionDesign;song.preservePresetSounds=true;delete song.rumbleDesign;delete song.soundDesignProfile;delete song.presetSelection; song.tracks.forEach((t,i)=>{let p=chosen[i];delete t.recipe;delete t.nativeDesign;delete t.melodicDesign;delete t.acidVoice;delete t.soundDesign;delete t.patchIntent;delete t.presetMigration;delete t.presetSelection;delete t.capturedVoice;delete t.nativeArp;delete t.voiceUnison; t.machine=p.machine;t.presetName=p.name;t.presetBytes=[...p.bytes];t.presetVersion=p.version;t.mod=0;if(p.migration)t.presetMigration={sourceVersion:p.sourceVersion,method:p.migration};});return song}
function selectionRandom(seed){
 let a=(seed^0xa4c3b729)>>>0;
 return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296};
}
// Shared by whole-kit and per-track selection. Only whole-kit selection
// requires a compatible candidate for every role.
function chooseRole(pool,song,i,overrides,design,r,used){
 const bias=/Hard|Industrial/.test(song.genre)?[22,24,17]:/Dub|Minimal/.test(song.genre)?[23,24,26]:[16,26,25];
 let [,tags,ms]=roles[i],names=namesFor(song.genre,i);let choices=roleChoices(pool,i,overrides,song.genre,design===true);if(design===false&&i!==10&&!overrides[i]){const noArp=choices.filter(p=>p.bytes[331]===0);if(noArp.length)choices=noArp;}
 check(choices.length,'No compatible '+roles[i][0]+' preset for T'+String(Layout.inverse[i]+1).padStart(2,'0')+(overrides[i]?' with this override.':' in this library.'));
 let cs=choices.map(p=>{let named=names.includes(p.name),exact=patterns[i].test(p.name);let score=(named?45-names.indexOf(p.name)*2:0)+(exact?18:0)+(tags.some(t=>has(p,t))?12/(1+tags.findIndex(t=>has(p,t))):0)+3/(1+Math.max(0,ms.indexOf(machines.indexOf(p.machine))))+bias.filter(t=>has(p,t)).length*2+(used.has(p.name+'|'+p.machine)?-100:0)+r()*10+(design!==null&&!p.migration?12:0);
 // Closed and open hats have the same tag in many factory sounds. Prioritize explicit names.
 if(i===4&&/^(OH |ACO OH)|OPEN HAT|HH LONG/i.test(p.name))score-=60;if(i===5&&/^(CH |ACO CH|CLASSIC CH)|CLOSED HAT/i.test(p.name))score-=60;
 if(song.genre==='Acid Techno'&&i===2){if(/ACID|303/i.test(p.name))score+=80;if(p.machine==='Wavetone'&&design===true)score+=60;}
 if(i===7&&/^(BD |KICK|SD |HH |OH )/.test(p.name))score-=80;
 if(i===1){if(exact)score+=100;else if(named)score+=15-7*names.indexOf(p.name);}
 return {p,score,named,exact}}).sort((a,b)=>b.score-a.score);// Randomly choose from credible, closely ranked matches, not the same winner every time.
 // Kick candidates must be actual kick names or tags; prefer explicitly identified
 // kicks over ambiguous tags. Named genre favorites are preferences, not locks.
 const top=cs[0].score,band=i===1?18:i===4||i===5?25:48;
 let shortlist=cs.filter(x=>x.score>=top-band&&!used.has(x.p.name+'|'+x.p.machine)).slice(0,32);
 if(i===0&&!overrides[i]){const explicit=cs.filter(x=>(x.named||x.exact||has(x.p,0))&&!used.has(x.p.name+'|'+x.p.machine));const drums=explicit.filter(x=>x.p.machine==='FM Drum');if(design===true&&drums.length)shortlist=drums.slice(0,32);else if(explicit.length)shortlist=explicit.slice(0,32);}
 // Deduplicate names/machines to avoid weighting duplicate project captures.
 const seen=new Set();shortlist=shortlist.filter(x=>{let k=x.p.name+'|'+x.p.machine;if(seen.has(k))return false;seen.add(k);return true;});
 const prev=song.soundRerollPrevious?.[Layout.inverse[i]];
 if(prev&&!overrides[i]){const core=x=>x.p.bytes.slice(28,245).join(',');const different=shortlist.filter(x=>(x.p.name!==prev.seed||x.p.machine!==prev.machine)&&core(x)!==prev.timbre);const byName=shortlist.filter(x=>x.p.name!==prev.seed||x.p.machine!==prev.machine);const byCore=shortlist.filter(x=>core(x)!==prev.timbre);if(different.length)shortlist=different;else if(byCore.length)shortlist=byCore;else if(byName.length)shortlist=byName;}
 if(design===false&&prev){const cores=new Set();shortlist=shortlist.filter(x=>{const k=x.p.bytes.slice(28,355).join(',');if(cores.has(k))return false;cores.add(k);return true;});}
 let {p,named,exact}=(!overrides[i]&&design!==null&&shortlist.length?shortlist[Math.floor(r()*shortlist.length)]:cs[0]);
 return {p,selection:{role:roles[i][0],reason:overrides[i]?'Manual role override':i===1&&!exact?'Named kick-tail / low-end candidate; NOT an auditioned rumble':named?'Genre-specific named candidate from the library':exact?'Role name match':'Role tag match',rumbleSubstitute:i===1&&!exact&&!(song.genre==='Acid Techno'&&overrides[i])}};
}
function selectSound(library,song,index,version,override,soundSeed,{experimental=false,designed=false,compat=null,used=new Set()}={}){
 check([2,3].includes(version),'Unsupported destination preset version');
 check(Number.isInteger(index)&&index>=0&&index<16,'Invalid destination track');
 check(!override||typeof override==='string','Invalid preset override');
 const i=Layout.order[index], {pool,aliases}=compat||compatibility(library,version,experimental);
 const overrides=override?{[i]:aliases.get(override)||override}:{};
 const r=selectionRandom((soundSeed??song.soundSeed??song.seed)^Math.imul(index,0x9e3779b9));
 const {p,selection}=chooseRole(pool,song,i,overrides,designed,r,used);
 const result=preset(p.bytes,version);
 check(result.machine===p.machine&&result.name===p.name&&result.tags===p.tags,'Library preset metadata mismatch');
 if(p.migration){result.sourceVersion=p.sourceVersion;result.migration=p.migration;}
 used.add(result.name+'|'+result.machine);
 return {...result,selection};
}
function assign(song,library,version,overrides={},experimental=false,design=null){check([2,3].includes(version),'Unsupported destination preset version');let compat=compatibility(library,version,experimental),pool=compat.pool;overrides=resolveOverrides(overrides,compat.aliases);check(pool.length,'No upload-compatible usable presets (need v'+version+'). Scan factory/demo project kits; older unmatched records require hardware conversion.');let missing=coverage(pool,overrides,song.genre,design===true).filter(x=>!x.count);if(design===true&&song.genre==='Acid Techno'&&!overrides[2]&&missing.some(x=>x.name==='bass'))
 throw Error('No safely editable T08 Wavetone template. Import a compatible sound or select a manual T08 override.');
check(!missing.length,'No safe role match for: '+missing.map(x=>x.name).join(', ')+'. Import more presets or select a role override.');
 const r=selectionRandom(song.soundSeed??song.seed),used=new Set(),chosen=[],why=[];
 for(let i=0;i<16;i++){
  const {p,selection}=chooseRole(pool,song,i,overrides,design,r,used);
  used.add(p.name+'|'+p.machine);chosen.push(p);why.push(selection);
 }
 applyPresets(song,chosen);song.presetSelection={genre:song.genre,experimental,tracks:why};song.tracks.forEach((t,i)=>{t.presetSelection=why[i]});(root.ForgeComposition||(typeof require==='function'?require('./composition'):null)).adaptPresets(song);return design===null?song:(root.ForgeTechnoDesign||(typeof require==='function'?require('./techno-design'):null)).apply(song,{designed:design,overrides,pool})}
const capturedFX={...N.FX,...N.RUMBLE_FX};
const validFX=b=>Array.isArray(b)&&b.length===2&&b.every(n=>Number.isInteger(n)&&n>=0&&n<=255);
function captureKit(payload,version){N.validate(payload);check(dv(payload).getUint32(0)-1===version,'Kit firmware version differs');check(dv(payload).getUint16(99348)===0,'Kit must contain 16 audio tracks');let ps=Array.from({length:16},(_,i)=>{try{return preset(payload.slice(89148+i*359,89148+(i+1)*359),version)}catch(e){throw Error('T'+String(i+1).padStart(2,'0')+': '+e.message)}});let levels=Array.from({length:16},(_,i)=>dv(payload).getUint16(89088+28+2*i,true));check(levels.every(n=>n<=127),'Unrecognized kit level format');let fx={};for(let [k,off] of Object.entries(capturedFX)){fx[k]=Array.from(payload.slice(89088+off,89088+off+2))}return {version,presets:ps.map(p=>p.bytes),levels,fx};}
function useCaptured(song,kit,version){check(kit&&kit.version===version&&kit.presets?.length===16,'No captured 16-track kit for this genre and firmware');let ps=kit.presets.map(b=>preset(b,version));check(kit.levels?.length===16&&kit.levels.every(n=>Number.isInteger(n)&&n>=0&&n<=127),'Invalid captured levels');check(Object.keys(N.FX).every(k=>k==='chorusVolume'&&kit.fx?.[k]===undefined||validFX(kit.fx?.[k]))&&Object.keys(capturedFX).every(k=>kit.fx?.[k]===undefined||validFX(kit.fx[k])),'Invalid captured FX');applyPresets(song,ps,'captured');song.capturedMix={levels:[...kit.levels],fx:Object.fromEntries(Object.entries(kit.fx).map(([k,b])=>[k,[...b]]))};song.capturedSource={slot:kit.sourceSlot||null,capturedAt:kit.capturedAt||null,version};delete song.kitFX;const C=root.ForgeComposition||(typeof require==='function'?require('./composition'):null);if(song.genre!=='Acid Techno')C.genreArrangement(song,{captured:true});return C.adaptPresets(song)}
function makeKit(target,song){N.validate(target);let v=dv(target),version=v.getUint32(0)-1,out=Uint8Array.from(target);check(song.tracks.length===16,'Need 16 tracks');for(let i=0;i<16;i++){let t=song.tracks[i],p=preset(t.presetBytes||[],version);check(p.machine===t.machine&&p.name===t.presetName,'Preset metadata mismatch on track '+(i+1));out.set(p.bytes,89148+i*359)}if(song.soundSource==='captured'||song.retainCapturedMix===true){let m=song.capturedMix;check(m?.levels?.length===16&&m.levels.every(n=>Number.isInteger(n)&&n>=0&&n<=127),'Invalid captured mix');m.levels.forEach((n,i)=>dv(out).setUint16(89088+28+i*2,n,true));for(const [k,off] of Object.entries(capturedFX)){let b=m.fx?.[k];if(b===undefined&&(!(k in N.FX)||k==='chorusVolume'))continue;check(validFX(b),'Invalid captured FX '+k);out.set(b,89088+off)}}dv(out).setUint16(99348,0);N.templateCheck(out,song);return out}
async function call(dev,op,args){check([0x53,0x54,0x55,0x56].includes(op),'Read-only API');let id=dev.id++&65535,body=N.pack(Uint8Array.of(id>>8,id&255,0,0,op,...args));return dev.request(Uint8Array.of(240,0,32,60,16,0,...body,247),r=>{if(r.length<8||![240,0,32,60,16,0].every((x,i)=>r[i]===x)||r.at(-1)!==247)return;let b=N.unpack(r.slice(6,-1));if(b[2]*256+b[3]===id&&b[4]===op+128){let p=b.slice(5);check(p[0]===1,'Storage read refused: '+new TextDecoder().decode(p.slice(1)));return p}})}
function parseList(p){check(p.length>=13&&p[0]===1,'Invalid bank listing');let v=dv(p),count=v.getUint32(9),start=v.getUint32(1),next=v.getUint32(5),i=13,entries=[];check(count<=256,'Bank listing too large');for(let j=0;j<count;j++){let end=p.indexOf(0,i);check(end>=i&&end-i<=256&&end+15<=p.length,'Bad listing entry');let name=new TextDecoder().decode(p.slice(i,end));i=end+1;check(p[i]===0&&p[i+1]===2,'Unexpected listing entry type');let index=v.getUint32(i+2),size=v.getUint32(i+6);check(index>=1&&index<=256,'Unexpected slot');if(p[i+12]===1&&p[i+13]===1&&size===364)entries.push({index,name});i+=14}check(i===p.length,'Trailing bank data');return {start,next,count,entries}}
async function list(dev,bank){check(/^[A-H]$/.test(bank),'Invalid bank');let p=parseList(await call(dev,0x53,text('/soundbanks/'+bank)));check(p.count===256,'Incomplete bank listing (expected 256 slots); close other MIDI apps');return p.entries}
function crc32(b){let c=0;for(let x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (~c)>>>0}
async function read(dev,bank,index){check(/^[A-H]$/.test(bank)&&Number.isInteger(index)&&index>=1&&index<=256,'Invalid sound path');let o=await call(dev,0x54,[...text('/soundbanks/'+bank+'/'+index),...u32(2048)]);check(o.length===10,'Invalid open reply');let h=dv(o).getUint32(1),raw;try{check(dv(o).getUint32(5)===2048,'Unexpected chunk size');let b=await call(dev,0x55,u32(h,1)),v=dv(b);check(b.length>=22&&v.getUint32(1)===h&&v.getUint32(5)===1&&b[13]===1&&v.getUint32(18)===b.length-22&&b.length<=2070,'Invalid sound chunk');raw=b.slice(22);check(crc32(raw)===v.getUint32(14),'Sound chunk checksum mismatch')}finally{let c=await call(dev,0x56,u32(h));check(c.length===9&&dv(c).getUint32(1)===h&&(!raw||dv(c).getUint32(5)===raw.length),'Invalid close reply')}return raw}
const Layout=root.Forge||(typeof require==='function'?require('./engine'):null);
const canonicalOverrides=o=>Object.fromEntries(Object.entries(o||{}).map(([i,k])=>[Layout.order[i],k]));
const coveragePhysical=(library,overrides={},genre,designed=false)=>{const c=coverage(library,canonicalOverrides(overrides),genre,designed);return Layout.order.map(i=>c[i]);};
function capturePhysical(payload,version,slot){
 const kit=captureKit(payload,version);
 if(slot!==undefined)kit.sourceSlot=checkedSlot(payload,slot);
 kit.voices=kit.presets.map((_,i)=>{
  const u=N.readVoice(payload,i);
  return u?{...u,why:'Mapped voice and unison setup retained from the captured source pattern.'}:null;
 });
 return {...kit,trackLayout:Layout.layoutId};
}
const trackLabel=n=>'T'+String(n).padStart(2,'0');
const validTrack=n=>Number.isInteger(n)&&n>=1&&n<=16;
function checkKit(kit,version){
 check([2,3].includes(version)&&kit?.version===version&&Array.isArray(kit.presets)&&kit.presets.length===16&&
  Array.isArray(kit.levels)&&kit.levels.length===16,'No valid captured 16-track kit for this genre and firmware');
 check(!kit.trackLayout||kit.trackLayout===Layout.layoutId,'Unknown captured track layout');
 check(kit.voices===undefined||Array.isArray(kit.voices)&&kit.voices.length===16,'Invalid captured voice setup');
}
// Physical source track numbers are one-based. A base sound lives in the
// kit even if its trigs use locks. Do not transfer trig, tempo or FX data.
function captureSound(kit,version,sourceTrack){
 checkKit(kit,version);check(validTrack(sourceTrack),'Invalid saved source track');
 const i=sourceTrack-1,level=kit.levels[i],u=kit.voices?.[i];
 const label=trackLabel(sourceTrack);
 check(Number.isInteger(level)&&level>=0&&level<=127,label+' has an invalid captured level');
 check(kit.voices===undefined||N.validVoice(u),label+' has an unsupported voice setup. Capture the source again.');
 let p;
 try{p=preset(kit.presets[i],version)}catch(e){throw Error(label+': '+e.message)}
 return {...p,sourceTrack,sourceSlot:kit.sourceSlot??null,level,voiceUnison:u?{...u}:null};
}
function useCapturedPhysical(song,kit,version){
 checkKit(kit,version);
 if(kit.voices)for(const [i,u] of kit.voices.entries()){
  check(u===null||N.validVoice(u),trackLabel(i+1)+' has an invalid captured voice setup');
 }
 const physical=kit.trackLayout===Layout.layoutId;
 const canonicalKit=physical?{...kit,presets:Layout.inverse.map(i=>kit.presets[i]),levels:Layout.inverse.map(i=>kit.levels[i])}:kit;
 const result=Layout.canonical(song,()=>useCaptured(song,canonicalKit,version));
 // Earlier kits were ordered by role. Keep the actual source track in the
 // provenance after moving those sounds to the current drums-first layout.
 if(!physical)song.capturedSource.sourceTracks=Layout.order.map(i=>i+1);
 if(kit.voices)song.tracks.forEach((t,i)=>{
  const u=kit.voices[physical?i:Layout.order[i]];
  if(u)t.capturedVoice={...u};
 });
 if(!song.soundSourceSwapDraft){
  const H=root.ForgeHarmony||(typeof require==='function'?require('./harmony'):null);
  H.compose(song);H.performance(song);
  (root.StyleRules||(typeof require==='function'?require('./style-rules'):null))?.shape(song);
 }
 return result;
}
// N.parse verifies the incoming frame. An owner-confirmed source and a
// conservative search of unnamed patterns have different admission rules.
const slotLabel=slot=>Number.isInteger(slot)&&slot>=0&&slot<128?N.bank(slot):slot;
const validSlot=s=>typeof s==='string'&&/^[A-H](0[1-9]|1[0-6])$/.test(s);
function checkedSlot(payload,slot){
 const label=slotLabel(slot);
 check(validSlot(label)&&payload[88816]<128&&N.bank(payload[88816])===label,'Invalid source slot or shared source kit');
 return label;
}
function initialized(p,n){
 return (p.name==='PRESET '+n||p.name==='INIT'||p.name==='INITIALIZED')&&
  p.tags===0&&p.bytes[245]===0&&p.bytes[331]===0;
}
// Machine changes affect SYN data (SYXGRID PRESET_SYN_PARAMS). Compare
// existing synth.js word ranges, without assigning any default values.
// A machine-ID swap alone is insufficient, as are matching copies of an
// edited patch with filter, AMP, LFO or send settings unlike the rest.
function checkAutomaticKit(presets){
 const words=(b,first,last)=>b.slice(28+first*2,28+(last+1)*2).join(',');
 const shared=b=>words(b,1,32)+'|'+words(b,73,106);
 const common=shared(presets[0]),owners=new Map();
 for(const bytes of presets){
  check(shared(bytes)===common,'Inconsistent shared sound controls in initialization kit');
  const syn=words(bytes,33,72),machine=bytes[244];
  check(!owners.has(syn)||owners.get(syn)===machine,'Machine ID differs without different SYN data');
  owners.set(syn,machine);
 }
}
// Local corruption check on the selected records and their provenance.
// This checksum is independent of the incoming Elektron frame checksum.
function initializerChecksum({version,sourceSlot,records}){
 return crc32([version,...text(sourceSlot),...machines.flatMap((m,i)=>{
  const r=records[m];
  if(!r)return [];
  // Keep v1 owner-confirmed caches readable. Include every added provenance
  // field in the integrity check when several patterns contribute records.
  const origin=r.sourceSlot?[...text(r.sourceSlot),r.automatic?1:0,r.witnessTrack??0]:[];
  return [i,r.sourceTrack,...origin,...r.bytes];
 })]);
}
// An import can contain a subset for a hybrid song. Validate every stored
// record even when the caller only needs one of the machines.
function requireMachines(records,required){
 const names=Object.keys(records);
 check(names.length&&names.every(m=>machines.includes(m)),'No supported initialized records. Check default names, tags, filter and ARP.');
 check(Array.isArray(required)&&required.every(m=>machines.includes(m)),'Unknown required machine');
 const missing=required.filter(m=>!Object.hasOwn(records,m));
 check(!missing.length,'No initialized default record for '+missing.join(', ')+'. Check default names, tags, filter and ARP.');
 return names;
}
function validateInitializers(set,version,requiredMachines=machines){
 check([2,3].includes(version)&&set?.version===version,'Initialized sounds have a different firmware layout');
 check(validSlot(set.sourceSlot)&&set.records,'Invalid initialized source');
 const tracks=new Set();
 for(const machine of requireMachines(set.records,requiredMachines)){
  const r=set.records[machine],slot=r?.sourceSlot??set.sourceSlot;
  const id=slot+'|'+r?.sourceTrack;
  check(r&&validSlot(slot)&&validTrack(r.sourceTrack)&&!tracks.has(id),'Missing or invalid initialized '+machine+' source track');
  tracks.add(id);
  const p=preset(r.bytes,version);
  check(p.machine===machine&&initialized(p,r.sourceTrack),trackLabel(r.sourceTrack)+' is not an initialized '+machine+' record');
  if(r.automatic||r.witnessTrack!==undefined){
   check(r.automatic===true&&validSlot(r.sourceSlot)&&validTrack(r.witnessTrack)&&r.witnessTrack!==r.sourceTrack&&
    p.name==='PRESET '+r.sourceTrack,'Missing automatic initialization evidence for '+machine);
  }
 }
 check(set.checksum===initializerChecksum(set),'Initialized sound checksum mismatch. Import the pattern again.');
 return set;
}
function captureInitializers(payload,version,slot,requiredMachines=machines,automatic=false){
 N.validate(payload);
 const sourceSlot=checkedSlot(payload,slot);
 check(!N.hasNotes(payload),'Initialized source must be an empty pattern without notes, trigs or locks');
 check(!N.appGeneratedName(N.nameOf(payload)),'A generated song cannot supply initialized machines');
 if(automatic){
  check(!N.nameOf(payload),'Automatic initialization requires an unnamed pattern');
  const kitName=new TextDecoder().decode(payload.slice(89096,89112)).split('\0')[0];
  check(!N.appGeneratedName(kitName),'A generated kit cannot supply initialized machines');
 }
 const {presets}=captureKit(payload,version),records={},conflicts=new Set();
 if(automatic)checkAutomaticKit(presets);
 for(const [i,bytes] of presets.entries()){
  const p=preset(bytes,version),sourceTrack=i+1;
  if(automatic){
   // An empty pattern can hold a saved kit. A default-looking name alone
   // is insufficient. Inspect the whole kit and require a second, distinct
   // track of the same machine, byte-identical outside its preset name.
   check(p.name==='PRESET '+sourceTrack&&initialized(p,sourceTrack),'Non-default sound in '+sourceSlot);
   const prior=records[p.machine];
   if(!prior)records[p.machine]={bytes,sourceTrack,sourceSlot,automatic:true};
   else if(prior.bytes.every((value,j)=>j>=12&&j<28||value===bytes[j]))prior.witnessTrack??=sourceTrack;
   else conflicts.add(p.machine);
  }else if(!records[p.machine]&&initialized(p,sourceTrack))records[p.machine]={bytes,sourceTrack};
 }
 if(automatic)for(const [machine,r] of Object.entries(records)){
  if(!r.witnessTrack||conflicts.has(machine))delete records[machine];
 }
 const set={version,sourceSlot,records};
 set.checksum=initializerChecksum(set);
 return validateInitializers(set,version,requiredMachines);
}
function mergeInitializers(old,incoming){
 const {version}=validateInitializers(incoming,incoming?.version,[]);
 if(!old)return structuredClone(incoming);
 validateInitializers(old,version,[]);
 const records={},taken=new Set();
 // The same slot can be read again in a different project. Do not attribute
 // conflicting machines to one source track. Prefer confirmed records,
 // newest confirmation first, and let automatic scans fill gaps only.
 for(const automatic of [false,true]){
  for(const from of automatic?[old,incoming]:[incoming,old]){
   for(const [m,r] of Object.entries(from.records)){
    if(!!r.automatic!==automatic||records[m])continue;
    const sourceSlot=r.sourceSlot??from.sourceSlot,id=sourceSlot+'|'+r.sourceTrack;
    if(taken.has(id))continue;
    records[m]={...structuredClone(r),sourceSlot};
    taken.add(id);
   }
  }
 }
 const set={version,sourceSlot:incoming.sourceSlot,records};
 set.checksum=initializerChecksum(set);
 return validateInitializers(set,version,[]);
}
// Legacy local bundle import: parse only a literal JSON array, never execute JavaScript.
function parseLegacyBundle(text){check(typeof text==='string'&&text.length<=30e6,'Invalid legacy library size');const match=text.match(/^\s*(?:\/\*[^]*?\*\/\s*)?window\.ForgePersonalLibrary\s*=\s*(\[[^]*\])\s*;?\s*$/);check(match,'Expected a legacy window.ForgePersonalLibrary array (no executable code)');const presets=JSON.parse(match[1]);check(Array.isArray(presets)&&presets.length<=2048,'Invalid legacy library array');return {format:'ForgeSoundLibrary1',presets};}
root.ForgeLibrary={parseLegacyBundle,machines,preset,selectSound,unwrap,describeRaw,fromPattern,inspectPattern,fromSysex,fromFile,parseSoundFrame,coverage:coveragePhysical,recordKey,usable,compatibility,resolveOverrides,assign:(song,library,version,overrides={},experimental=false,design=null)=>{const result=Layout.canonical(song,()=>assign(song,library,version,canonicalOverrides(overrides),experimental,design));if(design!==null&&!song.soundSourceSwapDraft){const H=root.ForgeHarmony||(typeof require==='function'?require('./harmony'):null);H.compose(song,{designed:design,overrides});H.performance(song,{designed:design,overrides});(root.StyleRules||(typeof require==='function'?require('./style-rules'):null))?.shape(song);}return result;},captureKit:capturePhysical,captureSound,captureInitializers,validateInitializers,mergeInitializers,useCaptured:useCapturedPhysical,makeKit,parseList,list,read,crc32};if(typeof module!=='undefined')module.exports=root.ForgeLibrary;
})(typeof window!=='undefined'?window:globalThis);

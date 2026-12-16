/* V4.8: seed-based native sound design, not an emulator. Source and fractional
 * oscillator/algorithm words, modulation routes and undocumented bytes survive.
 * Known common controls are bounded coarse codes; no assertion of Hz/ms/dB. */
(function(root){'use strict';
const profiles={
 Detroit:{bass:[0,10,10],chord:[-7,34,18],lead:[0,18,10],space:[19,26],rumble:38,why:'Dry machine funk; elastic bass and soulful stabs, not a wall of effects.'},
 'Hard Techno':{bass:[-4,0,0],chord:[-5,12,9],lead:[0,12,8],space:[9,15],rumble:64,why:'One kick and a softened tail; short rave punctuation and controlled tops.'},
 'Dub Techno':{bass:[-7,0,0],chord:[-12,78,45],lead:[-5,28,19],space:[30,38],rumble:39,why:'Dark filtered chords into rhythmically placed echoes; leave space for the repeats.'},
 'Classic Techno':{bass:[0,0,0],chord:[-3,24,14],lead:[0,18,10],space:[14,20],rumble:42,why:'Direct drum-machine pulse and short, repeating tonal hooks.'},
 'Hypnotic Techno':{bass:[-4,0,0],chord:[-6,34,22],lead:[-4,23,14],space:[22,28],rumble:50,why:'Stable tone and repeating accent cycles; narrow spectral movement.'},
 'Industrial Techno':{bass:[-3,0,0],chord:[-4,15,12],lead:[0,14,12],space:[13,22],rumble:62,why:'Mechanical accents and selected abrasion, not indiscriminate distortion.'},
 'Minimal Techno':{bass:[-3,0,0],chord:[-4,8,5],lead:[-3,6,4],space:[5,8],rumble:33,why:'Dry short events with deliberate silence and a restrained low end.'},
 'Melodic Techno':{bass:[-2,0,0],chord:[-4,38,25],lead:[0,32,20],space:[25,33],rumble:38,why:'Clear harmonic foreground, stable bass and spacious but quiet supporting layers.'}
};
const labels={34:'Pitch sweep time',35:'Pitch sweep depth',36:'Wavefold',38:'FM feedback',44:'Operator A modulation',48:'Operator B modulation',49:'Body hold',54:'Noise level',55:'Transient level',56:'Body decay',57:'Body level',74:'Filter cutoff',75:'Resonance',76:'Filter envelope amount',77:'Multimode filter type',82:'Filter key tracking',83:'Base filter',84:'Width filter',87:'Amp attack',88:'Amp hold',89:'Amp decay',90:'Amp sustain',91:'Amp release',92:'Chorus send',93:'Delay send',94:'Reverb send',95:'Pan',96:'Amp volume',97:'Amp envelope mode',98:'Amp reset',104:'Overdrive'};
const get=(b,id)=>b[28+2*id]*256+b[29+2*id], clamp=(n,a=0,z=127)=>Math.max(a,Math.min(z,Math.round(n)));
// Rumble: bounded native coarse codes, not calibrated Hz or ms. Shared reverb is not an isolated wet bus.
const rumbleProfiles={
 'Detroit':{cut:52,fold:18,drive:19,noise:7,body:120,attack:9,sustain:94,wet:95,decay:84,return:76,level:78,delaySend:45,delayTime:15,feedback:29,delayHP:8,delayLP:67,delayVolume:65,velocity:105,gate:2.5},
 'Hard Techno':{cut:64,fold:35,drive:38,noise:15,body:127,attack:6,sustain:110,wet:116,decay:99,return:90,level:100,delaySend:62,delayTime:15,feedback:37,delayHP:5,delayLP:74,delayVolume:82,velocity:116,gate:2.65},
 'Dub Techno':{cut:53,fold:17,drive:18,noise:8,body:125,attack:10,sustain:100,wet:108,decay:96,return:86,level:85,delaySend:64,delayTime:23,feedback:48,delayHP:7,delayLP:66,delayVolume:79,velocity:108,gate:2.6},
 'Classic Techno':{cut:56,fold:23,drive:23,noise:9,body:123,attack:8,sustain:98,wet:102,decay:87,return:80,level:84,delaySend:49,delayTime:15,feedback:32,delayHP:7,delayLP:69,delayVolume:70,velocity:108,gate:2.55},
 'Hypnotic Techno':{cut:57,fold:29,drive:28,noise:11,body:127,attack:8,sustain:108,wet:112,decay:96,return:88,level:94,delaySend:59,delayTime:15,feedback:39,delayHP:6,delayLP:70,delayVolume:80,velocity:113,gate:2.65},
 'Industrial Techno':{cut:65,fold:42,drive:43,noise:17,body:127,attack:6,sustain:110,wet:117,decay:99,return:92,level:100,delaySend:58,delayTime:15,feedback:35,delayHP:5,delayLP:75,delayVolume:82,velocity:116,gate:2.65},
 'Minimal Techno':{cut:49,fold:13,drive:13,noise:6,body:117,attack:10,sustain:92,wet:87,decay:74,return:70,level:72,delaySend:36,delayTime:15,feedback:24,delayHP:9,delayLP:64,delayVolume:59,velocity:101,gate:2.35},
 'Melodic Techno':{cut:52,fold:19,drive:18,noise:7,body:122,attack:10,sustain:98,wet:96,decay:87,return:77,level:78,delaySend:43,delayTime:23,feedback:34,delayHP:8,delayLP:65,delayVolume:66,velocity:105,gate:2.5}
};
// V5.2: native source families chosen for their machine topology, then redesigned
// as playable voices. All panel numbers below are bounded native codes, not Hz/ms.
const family={
 Detroit:{2:['STEADYBAS','NIGHTBASS'],7:['E-PIANO 1','ORGAN'],8:['WARMING BRASS','PINCH'],9:['PADILICIOUS','BIG STRINGS'],10:['E-PIANO 1','WOODY MOOD']},
 'Hard Techno':{2:['SIMPLE FAT','BASS THICK'],7:['LOG BRASS','MORNING CHORDS'],8:['HIVE BRASS','LOG BRASS'],9:['SW MELLOW','PADILICIOUS'],10:['WOODY MOOD','E-PIANO 1']},
 'Dub Techno':{2:['SUB BOOF','SIMPLEFETT'],7:['CH STUB','STUB'],8:['E-PIANO 1','WOODY MOOD'],9:['PADILICIOUS','SW MELLOW'],10:['E-PIANO 1','WOODY MOOD']},
 'Classic Techno':{2:['SIMPLE FAT','STEADYBAS'],7:['ORGAN','E-PIANO 1'],8:['PINCH','WARMING BRASS'],9:['PADILICIOUS','BIG STRINGS'],10:['WOODY MOOD','E-PIANO 1']},
 'Hypnotic Techno':{2:['NIGHTBASS','STEADYBAS'],7:['E-PIANO 1','ORGAN'],8:['WOODY MOOD','E-PIANO 1'],9:['PADILICIOUS','SW MELLOW'],10:['WOODY MOOD','E-PIANO 1']},
 'Industrial Techno':{2:['BASS THICK','SIMPLE FAT'],7:['LOG BRASS','MORNING CHORDS'],8:['WOODY MOOD','E-PIANO 1'],9:['SW MELLOW','PADILICIOUS'],10:['WOODY MOOD','E-PIANO 1']},
 'Minimal Techno':{2:['SUB BOOF','NIGHTBASS'],7:['E-PIANO 1','CH STUB'],8:['PINCH','E-PIANO 1'],9:['PADILICIOUS','SW MELLOW'],10:['WOODY MOOD','E-PIANO 1']},
 'Melodic Techno':{2:['SIMPLE FAT','SUB BOOF'],7:['MORNING CHORDS','LOG BRASS'],8:['WARMING BRASS','PINCH'],9:['PADILICIOUS','BIG STRINGS'],10:['E-PIANO 1','WOODY MOOD']}
};
const sharedFamily={11:['WARMING BRASS','CHORDS OF CANADA'],13:['PINCH','STUB'],14:['GENTLE HISS','FX GENTLE HISS']};
const pitched=[2,7,8,9,10,11,13,14];
const melodicLabels={99:'Portamento enable',100:'Portamento time',85:'Filter envelope reset',86:'Amp delay',105:'Base/width routing',106:'Overdrive routing',29:'LFO 1 depth (64 neutral)',30:'LFO 2 depth (64 neutral)',31:'LFO 3 depth (64 neutral)',78:'Filter attack',79:'Filter decay',80:'Filter sustain',81:'Filter release',101:'Bit reduction',102:'Sample-rate reduction'};
const machineLabels={
 'FM Tone':{34:'Carrier ratio C index',35:'Operator A ratio index',37:'Harmonics',38:'Operator detune',39:'FM feedback',43:'Operator A attack',44:'Operator A decay',45:'Operator A end',46:'Operator A modulation level',47:'Operator B attack',48:'Operator B decay',49:'Operator B end',50:'Operator B modulation level',70:'Operator A key tracking',71:'Operator B1 key tracking',72:'Operator B2 key tracking'},
 Wavetone:{33:'Oscillator 1 tuning',34:'Oscillator 1 waveform',35:'Oscillator 1 wavetable',36:'Oscillator 1 linear offset',56:'Master tune',57:'Master fine',37:'Oscillator 1 phase distortion',38:'Oscillator 1 level',39:'Oscillator 2 tuning',43:'Oscillator 2 phase distortion',44:'Oscillator 2 level',45:'Oscillator interaction mode',46:'Oscillator drift',51:'Noise level'},
 Swarmer:{33:'Main tuning',34:'Swarm detune',37:'Swarm mix',39:'Swarm animation',40:'Noise modulation'},
 'FM Drum':{34:'Pitch sweep time',35:'Pitch sweep depth',36:'Wavefold',38:'Feedback',44:'Operator A modulation',48:'Operator B modulation',54:'Noise level',55:'Transient level',56:'Body decay',57:'Body level'}
};
const melodicStyle={Detroit:[65,10,27,25], 'Hard Techno':[62,25,37,12], 'Dub Techno':[48,6,21,68], 'Classic Techno':[62,13,29,24], 'Hypnotic Techno':[54,11,26,35], 'Industrial Techno':[60,30,42,20], 'Minimal Techno':[54,4,18,12], 'Melodic Techno':[65,8,28,43]};
Object.assign(profiles,{"Acid Techno":{"bass":[-6,0,0],"chord":[-14,16,8],"lead":[-14,8,5],"space":[8,16],"rumble":42,"why":"A resonant low-pass filter is played as a musical instrument: repeated notes become new phrases as brightness, accent and articulation change."},"Ambient Techno":{"bass":[-9,0,0],"chord":[-17,65,32],"lead":[-17,32,21],"space":[32,40],"rumble":24,"why":"A rhythmic framework supports slowly changing timbre and depth rather than demanding a constant peak."},"Bleep Techno":{"bass":[6,0,0],"chord":[-2,10,5],"lead":[-2,5,3],"space":[5,13],"rumble":25,"why":"Extreme contrast between simple high electronic signals and very deep bass, with gaps making both obvious."},"Breakbeat Techno":{"bass":[10,0,0],"chord":[2,20,10],"lead":[2,10,6],"space":[10,18],"rumble":28,"why":"The kick does not simply mark every quarter; displaced bass and snare make the rhythm lurch and recover."},"Deep Techno":{"bass":[-10,0,0],"chord":[-18,52,26],"lead":[-18,26,17],"space":[26,34],"rumble":38,"why":"Depth comes from contrast between near dry events and distant layers rather than simply reducing tempo."},"Electro-Techno":{"bass":[13,0,0],"chord":[5,13,6],"lead":[5,6,4],"space":[6,14],"rumble":25,"why":"Syncopated backbeat and machine bass, with a more angular pulse than straight techno."},"Hardgroove":{"bass":[16,0,0],"chord":[8,12,6],"lead":[8,6,4],"space":[6,14],"rumble":34,"why":"The syncopated percussion and rolling pocket, rather than distortion or a large drop, are the foreground."},"Schranz":{"bass":[15,0,0],"chord":[7,10,5],"lead":[7,5,3],"space":[5,13],"rumble":77,"why":"Repeated percussive intensity and textured distortion are more important than long melodic drops."},"Tribal Techno":{"bass":[8,0,0],"chord":[0,18,9],"lead":[0,9,6],"space":[9,17],"rumble":32,"why":"Layered rhythmic conversation, syncopation and repeating percussion motifs dominate over melodic development."},"Dark Techno":{"bass":[-9,0,0],"chord":[-17,32,16],"lead":[-17,16,10],"space":[16,24],"rumble":58,"why":"Low-register tension, shadowed space and restrained dissonance rather than constant maximal noise."},"Peak Time Techno":{"bass":[16,0,0],"chord":[8,22,11],"lead":[8,11,7],"space":[11,19],"rumble":63,"why":"A clear energy trajectory and an immediately recognizable hook make the peak effective."},"Progressive Techno":{"bass":[10,0,0],"chord":[2,38,19],"lead":[2,19,12],"space":[19,27],"rumble":32,"why":"Small changes compound over longer phrases, with delayed resolution rather than constant drops."},"Ethereal Techno":{"bass":[2,0,0],"chord":[-6,60,30],"lead":[-6,30,20],"space":[30,38],"rumble":26,"why":"Lightness, floating layers and softened attacks over a restrained rhythmic center."}});Object.assign(melodicStyle,{"Acid Techno":[46,24,42,16],"Ambient Techno":[43,3,15,65],"Bleep Techno":[58,4,18,10],"Breakbeat Techno":[62,12,27,20],"Deep Techno":[42,7,20,52],"Electro-Techno":[65,11,33,13],"Hardgroove":[68,16,31,12],"Schranz":[67,43,45,10],"Tribal Techno":[60,13,29,18],"Dark Techno":[43,25,32,32],"Peak Time Techno":[68,25,38,22],"Progressive Techno":[62,9,30,38],"Ethereal Techno":[54,4,21,60]});for(const [name,parent] of Object.entries({"Acid Techno":"Classic Techno","Ambient Techno":"Dub Techno","Bleep Techno":"Minimal Techno","Breakbeat Techno":"Detroit","Deep Techno":"Hypnotic Techno","Electro-Techno":"Detroit","Hardgroove":"Detroit","Schranz":"Hard Techno","Tribal Techno":"Detroit","Dark Techno":"Hypnotic Techno","Peak Time Techno":"Hard Techno","Progressive Techno":"Melodic Techno","Ethereal Techno":"Melodic Techno"})){family[name]={...family[parent]};rumbleProfiles[name]={...rumbleProfiles[parent]};}
function chooseMelodic(song,pool,overrides,rng){const F=root.Forge||(typeof require==='function'?require('./engine'):null);const used=new Set();for(const i of pitched){if(overrides[i]||(song.genre==='Acid Techno'&&i===2)||rng()<.65)continue;const names=family[song.genre][i]||sharedFamily[i]||[];const candidates=names.flatMap(name=>pool.filter(p=>p.name===name&&[0,1].includes(p.bytes[245])&&p.machine!=='FM Drum')).sort((a,b)=>Number(!!a.migration)-Number(!!b.migration));const available=candidates.filter(x=>!used.has(x.name+'|'+x.machine));const choices=(available.length?available:candidates);const native=choices.filter(x=>!x.migration);let safe=native.length?native:choices;const previous=song.soundRerollPrevious?.[F.inverse[i]];if(previous){safe=safe.filter(x=>x.name!==previous.seed||x.machine!==previous.machine);if(!safe.length)continue;}const p=safe.length?safe[Math.floor(rng()*safe.length)]:null;if(!p)continue;used.add(p.name+'|'+p.machine);const t=song.tracks[i];t.machine=p.machine;t.presetName=p.name;t.presetBytes=p.bytes.slice();t.presetVersion=p.version;delete t.presetMigration;if(p.migration)t.presetMigration={sourceVersion:p.sourceVersion,method:p.migration};t.presetSelection={role:t.name.toLowerCase(),reason:'0.92 varied curated '+p.machine+' source for '+t.name+'; native operator routing/wave tables are retained where applicable.',rumbleSubstitute:false};song.presetSelection.tracks[i]=t.presetSelection;}}
// Keep the FM Drum body and the AMP contour separate when a pitched
// bass supplies the low end. The profiles have independent kick targets.
const acidKicks=[
 {name:'Rounded pulse',body:79,transient:27,fold:5,drive:9,decay:66,sweep:23},
 {name:'Short knock',body:61,transient:44,fold:8,drive:12,decay:52,sweep:30},
 {name:'Tight punch',body:68,transient:39,fold:13,drive:16,decay:57,sweep:27},
 {name:'Dry thud',body:73,transient:34,fold:9,drive:11,decay:61,sweep:21}
];
const detroitKicks=[
 {name:'Round pulse',body:74,transient:29,fold:3,drive:6,decay:63,sweep:21},
 {name:'Short snap',body:58,transient:42,fold:6,drive:9,decay:50,sweep:27},
 {name:'Soft knock',body:69,transient:32,fold:5,drive:8,decay:58,sweep:24},
 {name:'Firm downbeat',body:64,transient:37,fold:9,drive:12,decay:54,sweep:26}
];
function compactKick(song,edit,rng,options){
 const t=song.tracks[0],k=pickVariant(song,0,options,rng),drum=t.machine==='FM Drum';
 t.soundVariant=k.name;
 edit(0,(set,b)=>{
  const controls={29:64,30:64,31:64,86:0,87:0,88:4,89:k.decay,90:0,91:6,
   92:0,93:0,94:0,95:64,96:100,97:0,98:1,101:0,102:0,104:k.drive};
  if(drum){
   Object.assign(controls,{34:k.sweep,36:k.fold,49:3,55:k.transient,56:k.body,57:105});
   // Retain quieter seeds and the original pitch, sweep depth and algorithm.
   for(const [id,max] of [[38,14],[44,36],[48,26],[54,12]])controls[id]=Math.min(get(b,id)>>8,max);
  }
  for(const [id,value] of Object.entries(controls))set(+id,value);
  t.kickProtected=Object.keys(controls).some(id=>get(b,+id)>0x7fff);
 },k.name+'. Aim for a short dry attack with limited drive. '+(drum?'Trim FM Drum body hold and decay separately from the amp. ':'Retain the source synthesis. ')+'Compare the next T08 accent with hats playing.');
 if(t.kickProtected)t.nativeDesign.why+=' Some protected controls retain their source values. Check the level before auditioning.';
}
// Canonical drum roles. Let the sample-like source attack through, then
// give the closed and open hats distinct noise, body and amp tails.
const detroitDrums={
 3: {name:'Clap',dec:32,noise:80,noiseDec:30,body:20,bodyDec:19,hit:20,drive:12,room:10},
 4: {name:'Closed hat',dec:17,noise:85,noiseDec:16,body:10,bodyDec:9,hit:17,drive:4,room:3},
 5: {name:'Open hat',dec:38,noise:83,noiseDec:36,body:12,bodyDec:17,hit:13,drive:4,room:6},
 6: {name:'Rim',dec:22,noise:14,noiseDec:11,body:77,bodyDec:19,hit:36,drive:9,room:9},
 12:{name:'Metal accent',dec:25,noise:31,noiseDec:18,body:60,bodyDec:22,hit:27,drive:7,room:7},
 15:{name:'Ghost hit',dec:18,noise:41,noiseDec:14,body:41,bodyDec:14,hit:18,drive:5,room:5}
};
function detroitDrum(t,i,edit){
 const p=detroitDrums[i],drum=t.machine==='FM Drum';
 edit(i,set=>{
  const controls={29:64,30:64,31:64,86:0,87:0,88:1,89:p.dec,90:0,91:5,92:i===5?7:0,
   93:0,94:p.room,95:64,96:i===3?98:91,97:0,98:1,101:0,102:0,104:p.drive};
  if(drum)Object.assign(controls,{49:0,53:p.noiseDec,54:p.noise,55:p.hit,56:p.bodyDec,57:p.body,61:0});
  for(const [id,value] of Object.entries(controls))set(+id,value);
 },p.name+' target. '+(drum?'Separate FM Drum noise and body tails. ':'Keep the source machine and shape its amp. ')+
   (i===5?'A little chorus widens the offbeat.':'Short AHD with a low reverb send. Check the space before the next hit.'));
}
// Canonical roles throughout. These are coarse design targets, not timing or
// loudness units. Keep kick body, the three upper drum tails, bass and hook
// envelopes independent. Long releases belong primarily to the upper bed.
function contour([body,hit,drive],[clap,closed,open],[cut,decay,release],[a,d,s,r,filterDecay,delay,reverb]){
 return {body,hit,drive,clap,closed,open,bass:{cut,decay,release},hook:{a,d,s,r,filterDecay,delay,reverb}};
}
const contours={
 //                  kick            clap & hats   bass          hook ADSR, FLT decay, DEL, REV
 'Hard Techno':       contour([69,48,16],[27,14,31],[50,31,4], [0,24, 8, 5,17,12, 7]),
 'Dub Techno':        contour([65,28, 6],[26,16,34],[76,40,6], [0,29,12,11,19,76,23]),
 'Classic Techno':    contour([66,43,10],[29,15,39],[55,37,5], [0,35,49, 8,25,11, 6]),
 'Hypnotic Techno':   contour([65,36, 8],[24,15,32],[64,34,4], [0,27,14, 7,24,16,11]),
 'Industrial Techno': contour([65,50,16],[20,12,27],[48,35,5], [0,20, 0, 5,14, 5, 7]),
 'Minimal Techno':    contour([58,34, 5],[18,11,26],[74,30,4], [0,15, 0, 3,10, 4, 1]),
 'Melodic Techno':    contour([67,40, 8],[30,16,38],[54,41,6], [1,40,28,13,29,26,19]),
 'Ambient Techno':    contour([62,22, 4],[31,19,37],[53,55,12],[43,85,82,42,76,19,51]),
 'Bleep Techno':      contour([56,31, 5],[21,10,22],[83,49,8], [0,14, 0, 3,12, 6, 0]),
 'Breakbeat Techno':  contour([60,52,11],[32,13,29],[56,29,3], [0,23,11, 5,17,10, 5]),
 'Deep Techno':       contour([68,29, 6],[25,14,33],[53,40,6], [1,34,19, 9,31,10, 9]),
 'Electro-Techno':    contour([58,46, 9],[18,12,25],[63,25,3], [0,22,12, 4,14, 8, 3]),
 Hardgroove:          contour([61,42,10],[24,14,35],[53,28,4], [0,32, 0, 5,21, 0, 6]),
 Schranz:             contour([58,52,17],[20,10,22],[47,26,3], [0,17, 0, 4,12, 0, 3]),
 'Tribal Techno':     contour([64,35, 8],[24,17,32],[65,30,4], [0,37, 0, 6,26, 0, 8]),
 'Dark Techno':       contour([68,38,11],[22,13,28],[53,38,5], [1,29,23, 8,21,12, 8]),
 'Peak Time Techno':  contour([66,49,14],[28,15,36],[57,31,4], [0,28,12, 7,19,17,11]),
 'Progressive Techno':contour([67,39, 8],[26,17,39],[56,37,5], [0,38,17, 9,18,22,13]),
 'Ethereal Techno':   contour([64,26, 5],[30,19,36],[56,41,6], [28,72,78,32,61,27,42])
};
// The kick and return share headroom with the upper percussion. Preserve
// the Acid recipe which already inherited its own copy of the Classic row.
for(const [genre,values] of Object.entries({
 'Hard Techno':{level:78,velocity:102,drive:23,fold:20,wet:92,delaySend:35,decay:78,body:109,gate:2.25},
 'Industrial Techno':{level:74,velocity:98,drive:24,fold:23,wet:88,delaySend:30,decay:74,body:105,gate:2},
 Schranz:{level:70,velocity:96,drive:18,fold:16,wet:80,delaySend:23,decay:65,body:97,gate:1.75},
 'Dark Techno':{level:73,velocity:98,drive:14,fold:13,wet:87,delaySend:29,decay:81,body:107,gate:2.25},
 'Peak Time Techno':{level:75,velocity:100,drive:19,fold:17,wet:89,delaySend:32,decay:77,body:106,gate:2.125}
}))Object.assign(rumbleProfiles[genre],values);
function kickOptions({body,hit,drive}){
 return [['Pulse',0,0,0,21],['Round',7,-6,-2,24],['Knock',-6,5,2,17],['Tight',-3,2,3,19]].map(
  ([name,offset,punch,edge,sweep])=>({name,body:body+offset,transient:hit+punch,drive:Math.max(3,drive+edge),
   decay:body+offset-8,sweep,fold:Math.round((drive+edge)*.6)}));
}
// Only select compatible, role-labelled drum templates. If none exist,
// retain the already matched seed and shape its common controls.
const drumNames={
 3:/CLAP|SNARE|\b(?:SD|CP)\b/i,4:/CLOSED|\b(?:CH|CHH)\b/i,5:/OPEN|\b(?:OH|OHH)\b|HH LONG/i,
 6:/CONGA|BONGO|TOM|PERC|RIM|CLAVE/i,12:/METAL|CLANG|BELL|GONG/i,15:/SHAK|PERC|CONGA|TOM|CLAVE|RIM/i
};
function setTemplate(song,i,p){
 const t=song.tracks[i];
 t.machine=p.machine;t.presetName=p.name;t.presetBytes=p.bytes.slice();t.presetVersion=p.version;
 delete t.presetMigration;
 if(p.migration)t.presetMigration={sourceVersion:p.sourceVersion,method:p.migration};
 t.presetSelection={role:t.name.toLowerCase(),reason:'Genre voice: compatible '+p.machine+' template chosen for '+t.name+'.',rumbleSubstitute:false};
 song.presetSelection.tracks[i]=t.presetSelection;
}
const editable=(bytes,ids)=>ids.every(id=>get(bytes,id)<=0x7fff);
const filterWords=[73,74,75,76,77,78,79,80,81,82,83,84,85];
function drumShape(song,i,shape,pool,rng,edit,hook){
 const t=song.tracks[i],genre=song.genre;
 const isHook=i===hook;
 const eligible=p=>p.machine==='FM Drum'&&drumNames[i].test(p.name)&&(!isHook||editable(p.bytes,filterWords));
 if(!eligible({machine:t.machine,name:t.presetName,bytes:t.presetBytes})){
  const matches=pool.filter(eligible),native=matches.filter(p=>!p.migration),options=native.length?native:matches;
  if(options.length)setTemplate(song,i,options[Math.floor(rng()*options.length)]);
 }
 const drum=t.machine==='FM Drum',metal=genre==='Industrial Techno',fast=genre==='Schranz';
 const tribal=genre==='Tribal Techno',rolling=genre==='Hardgroove',soft=['Ambient Techno','Deep Techno','Ethereal Techno'].includes(genre);
 const electro=genre==='Electro-Techno',broken=genre==='Breakbeat Techno',zap=i===12&&(metal||electro);
 const decay={3:shape.clap,4:shape.closed,5:shape.open,6:soft?25:19,12:zap?19:23,15:tribal?23:fast?12:16};
 const p={...detroitDrums[i]};
 p.dec=isHook?shape.hook.d:decay[i];
 p.noiseDec=Math.max(4,p.dec-(i===6||i===15?11:2));
 if(i===3&&electro)Object.assign(p,{name:'Electronic snap',noise:76,body:51,bodyDec:12,hit:39,room:3});
 if(i===3&&broken)Object.assign(p,{name:'Noise backbeat',noise:91,body:39,bodyDec:23,hit:32,room:11});
 if(i===4&&(rolling||tribal))Object.assign(p,{name:'Shaker',hit:9,noise:78,noiseDec:p.dec});
 if(i===6&&(tribal||rolling||soft))Object.assign(p,{name:'Rounded body',hit:23,body:87,bodyDec:tribal?36:rolling?29:24,noise:9,room:6});
 if(i===15&&(tribal||rolling))Object.assign(p,{name:'Short reply',hit:44,body:63,bodyDec:tribal?17:12,noise:tribal?27:41,room:5});
 if(fast&&i===6)Object.assign(p,{name:'Mid strike',noise:29,hit:43,bodyDec:15,drive:19,room:3});
 if(fast&&i===15)Object.assign(p,{name:'Top scrape',noise:68,hit:30,body:25,bodyDec:8,drive:13,room:2});
 if(zap)Object.assign(p,{name:metal?'Metal strike':'Short zap',noise:metal?33:13,bodyDec:16,hit:37,drive:metal?22:8,room:4});
 // A drum foreground uses the existing LP4 and frequency lane. If a
 // required word is protected, keep the filter and use velocity alone.
 const filter=isHook&&editable(t.presetBytes,filterWords),before=t.presetBytes;
 const bright=rng()<.5;
 const purpose=p.name+' articulation. '+(drum?'Shape noise, body and transient separately. ':'Keep the assigned machine and shorten the amp contour. ')+
  (filter?'Velocity and filter cutoff can accent the same strike.':isHook?'Retain the source filter and use velocity accents.':'Listen for a gap before the next strike.');
 edit(i,(set,b)=>{
  const controls={29:64,30:64,31:64,86:0,87:soft&&i===4?2:0,88:1,89:p.dec,90:0,91:5,
   92:0,93:isHook?shape.hook.delay:0,94:isHook?shape.hook.reverb:p.room,95:i===15&&(tribal||rolling)?70:64,
   96:isHook?97:soft?85:93,97:0,98:1,101:0,102:0,104:soft?3:p.drive};
  if(drum){
   Object.assign(controls,{49:0,53:p.noiseDec,54:p.noise,55:p.hit,56:p.bodyDec,57:p.body,61:0});
   if(i===6||i===15)Object.assign(controls,{34:tribal&&i===6?17:6,35:i===6?16:9});
   if(zap)Object.assign(controls,{34:metal?5:9,35:metal?9:21,36:metal?14:3,38:metal?9:3,41:bright?11:18,42:0,44:metal?35:19,45:10,46:0,48:metal?25:11});
  }
  if(filter){
   const [,,,cut,res,env]=clubTones[genre];
   Object.assign(controls,{73:0,74:cut+(bright?5:-4),75:Math.min(18,res),76:env,77:0,78:0,79:shape.hook.filterDecay,80:0,81:5,82:0,83:metal||fast?34:16,84:127,85:1});
   b[245]=1;b[246]=2;
  }
  for(const [id,val] of Object.entries(controls))set(+id,val);
  b[324]=2;b[331]=0;b[251]=0;
 },purpose);
 trackSetupChanges(t,before);
 if(isHook)t.melodicDesign={role:t.name,machine:t.machine,why:t.nativeDesign.why,filterLock:filter};
}
function trackSetupChanges(t,before){
 t.nativeDesign.byteChanges=[];
 for(let offset=244;offset<355;offset++)if(before[offset]!==t.presetBytes[offset])
  t.nativeDesign.byteChanges.push({offset,before:before[offset],after:t.presetBytes[offset]});
}
function pickVariant(song,i,options,rng){const F=root.Forge||(typeof require==='function'?require('./engine'):null),prev=song.soundRerollPrevious?.[F.inverse[i]]?.variant;let choices=options.filter(v=>v.name!==prev&&!prev?.startsWith(v.name+' / '));if(!choices.length)choices=options;return choices[Math.floor(rng()*choices.length)];}
// Dedicated acid voice, based on the documented Wavetone/LP4 panel and
// SYXGRID's measured preset setup offsets (see GENRE-RESEARCH.md).
// This is an independently authored recipe, not an imported factory patch.
function acidSettings(v,env,decay){
 return {29:64,30:64,31:64,33:64,34:v.wave,35:0,36:50,37:v.pd,38:120,39:64,40:0,41:0,42:50,43:50,44:0,45:0,46:0,47:0,51:0,56:64,57:64,73:0,74:v.cut,75:v.res,76:env,77:0,78:0,79:decay,80:0,81:14,82:0,83:12,84:127,85:1,86:0,87:0,88:127,89:49,90:76,91:7,92:0,93:9,94:0,95:64,96:112,97:1,98:1,99:64,100:v.glide,101:0,102:0,103:0,104:v.drive,105:0,106:1};
}
// Match the existing guarded editor. Never choose a protected value as a
// writable template, even if its name ranks above a compatible source.
const acidControls=Object.keys(acidSettings({})).map(Number);
function rumbleCompatible(b){return b[244]===2&&(b[245]===0||b[245]===1)&&get(b,33)>=20*256&&get(b,33)<=42*256&&[34,35,36,38,44,48,49,54,55,56,57,74,75,76,77,82,83,84,87,88,89,90,91,92,93,94,95,96,97,98,104].every(id=>get(b,id)<=0x7fff);}
function acidCompatible(bytes){return acidControls.every(id=>get(bytes,id)<=0x7fff);}
const acidVariants=[{name:'Classic saw squelch',wave:80,pd:50,cut:40,res:91,env:104,dec:35,drive:18,glide:28},{name:'Hollow square acid',wave:120,pd:50,cut:43,res:100,env:109,dec:40,drive:24,glide:32},{name:'Driven saw acid',wave:80,pd:50,cut:36,res:99,env:112,dec:43,drive:39,glide:35}];
function acidContour(variantName,complexity){
 const v=acidVariants.find(x=>x.name===variantName);
 if(!v||!Number.isFinite(complexity)||complexity<0||complexity>100)throw Error('Unknown Acid voice or modulation depth.');
 const depth=complexity/100;
 return {env:v.env-Math.round(6*(1-depth)),decay:v.dec+Math.round(10-18*depth)};
}
function acidVoice(song,i,edit,rng){
 const t=song.tracks[i];if(t.machine!=='Wavetone')throw Error('Generated Acid Techno needs a compatible Wavetone template; import or scan more sounds.');
 const v=pickVariant(song,i,acidVariants,rng),before=t.presetBytes.slice();t.soundVariant=v.name;
 // Keep pitch, resonance and drive stable across the sweep. At greater
 // depth a shorter, stronger filter transient leaves room for bright accents.
 const {env,decay}=acidContour(v.name,song.complexity);
 const why=v.name+' target. One primary oscillator, LP4 with a positive filter envelope, short release and bounded drive. Mono legato and legato-only glide are intended to connect overlapping gates. Check the waveform and pitch transitions by ear.';
 edit(i,(set,b)=>{
  const params=acidSettings(v,env,decay);
  for(const [id,value] of Object.entries(params)){
   set(+id,value);
   if(get(b,+id)!==value*256)throw Error('T08 Acid recipe cannot safely set control '+id+'. Choose a compatible Wavetone source or a manual T08 override.');
  }
  // Explicitly select filter machine and play/portamento setup. These are
  // separate one-byte fields, NOT parameter words.
  for(const [off,value] of Object.entries({245:1,246:2,251:0,324:3,325:0,326:100,327:2,328:0,329:1,330:0,331:0}))b[+off]=value;
  // Remove inherited performance mod assignments, which could alter pitch,
  // level or timbre independently of the sequencer. Preserve all other bytes.
  b.fill(0,252,324);
 },why);
 t.nativeDesign.byteChanges=[];for(let off=244;off<355;off++)if(before[off]!==t.presetBytes[off])t.nativeDesign.byteChanges.push({offset:off,before:before[off],after:t.presetBytes[off]});
 t.acidVoice={wave:v.wave===80?'Saw target':'Square target',filter:'Lowpass 4',playMode:'MONO LEGATO',portamento:'ON / LEGATO ONLY / GLIDE / CONSTANT TIME',glideRaw:v.glide,velocity:'LIN',arp:'OFF',why};
 t.melodicDesign={role:t.name,machine:t.machine,why,filterLock:true,noise:false};
}
// 1.0.2 native seeded voices: explicitly set common playable voice setup,
// then select a role-specific oscillator target rather than inheriting unrelated shapes.
// Values are coarse native codes, not measured frequencies or times.
const clubTones={
// bass wave, chord wave, lead wave, cutoff, resonance, filter envelope, drive, wet, preferred foreground machine
 Detroit:[80,80,120,70,12,83,9,24,'FM Tone'],
 'Hard Techno':[120,80,80,68,19,91,30,12,'Swarmer'],
 'Dub Techno':[0,80,0,43,22,88,4,75,'Wavetone'],
 'Classic Techno':[80,80,120,72,14,88,12,19,'FM Tone'],
 'Hypnotic Techno':[0,80,0,51,15,82,8,31,'FM Tone'],
 'Industrial Techno':[120,120,80,59,25,90,32,18,'FM Drum'],
 'Minimal Techno':[0,0,0,61,8,77,3,7,'FM Tone'],
 'Melodic Techno':[80,80,80,68,13,80,5,43,'Swarmer'],
 'Ambient Techno':[0,0,0,54,5,66,0,70,'Swarmer'],
 'Bleep Techno':[0,0,0,85,3,66,1,9,'Wavetone'],
 'Breakbeat Techno':[80,80,120,67,17,87,12,19,'Wavetone'],
 'Deep Techno':[0,80,0,44,12,78,4,48,'FM Tone'],
 'Electro-Techno':[120,80,120,76,14,88,10,12,'Wavetone'],
 Hardgroove:[80,80,120,63,12,82,10,12,'FM Drum'],
 Schranz:[120,80,80,66,19,85,38,8,'FM Drum'],
 'Tribal Techno':[0,80,0,62,9,80,7,17,'FM Drum'],
 'Dark Techno':[0,120,120,44,23,87,17,28,'FM Tone'],
 'Peak Time Techno':[80,80,80,73,18,91,22,24,'Swarmer'],
 'Progressive Techno':[80,80,80,65,13,81,6,40,'Wavetone'],
 'Ethereal Techno':[0,80,0,57,7,68,2,66,'Swarmer']
};
function chooseClubMachines(song,pool,overrides,rng){const C=root.ForgeComposition||(typeof require==='function'?require('./composition'):null),p=C.clubProfiles[song.genre];if(!p)return;const F=root.Forge||(typeof require==='function'?require('./engine'):null),tone=clubTones[song.genre],hook=p[0];
 const preferences={2:'Wavetone',7:'Wavetone',8:'Wavetone',9:'Swarmer',10:'FM Tone',11:'Wavetone',13:'FM Tone',14:'Wavetone'};preferences[hook]=tone[8];
 // For generated mode only, prefer a known machine and compatible native record.
 // FM Tone/Swarmer retain their source topology/waveform, so do not take an arbitrary drum/noise seed.
 const rolePattern={2:/BASS|SUB|ACID/i,7:/CHORD|STAB|KEY|ORGAN|PIANO|BRASS|PAD/i,8:/LEAD|LD |SYNTH|BRASS|PLUCK|KEY/i,9:/PAD|ATMOS|STRING|WASH|DRONE/i,10:/ARP|PLUCK|KEY|PIANO|BELL|ORGAN|LEAD/i,11:/DRONE|PAD|ATMOS|STRING/i,13:/PLUCK|KEY|ARP|TEXTURE|SYNTH/i,14:/FX|HISS|NOISE|ATMOS|PAD/i};
 for(const i of pitched){
  if(overrides[i])continue;
  const preferred=preferences[i];
  let candidates=pool.filter(x=>x.machine===preferred&&rolePattern[i].test(x.name));
  if(song.genre==='Detroit'){
   if(!candidates.length&&preferred==='Wavetone')candidates=pool.filter(x=>x.machine===preferred);
  }else{
   // Prefer fully editable sources. A complete Wavetone patch can be
   // specified by the existing oscillator and filter controls. For other
   // machines a role match matters because the source topology survives.
   const safe=p=>p.machine==='Wavetone'?acidCompatible(p.bytes):editable(p.bytes,[...filterWords,87,89,90,91,92,93,94,95,96,97,98,104]);
   candidates=candidates.filter(safe);
   if(!candidates.length&&preferred==='Wavetone')candidates=pool.filter(x=>x.machine===preferred&&safe(x));
   if(!candidates.length&&i===2)candidates=pool.filter(x=>x.machine==='FM Tone'&&rolePattern[i].test(x.name)&&safe(x));
  }
  if(!candidates.length)continue;
  const native=candidates.filter(x=>!x.migration);if(native.length)candidates=native;
  const prev=song.soundRerollPrevious?.[F.inverse[i]];
  const different=candidates.filter(x=>x.name!==prev?.seed||x.machine!==prev?.machine);
  if(different.length)candidates=different;
  setTemplate(song,i,candidates[Math.floor(rng()*candidates.length)]);
 }
}
// In Detroit, separate the duration of the bright strike from the
// quieter ringing note. Filter, AMP and operator DEC use native codes.
function detroitVoice(i,m,v){
 const d=clamp(v.dec/2,-6,6),color=Math.round(v.cut/2);
 // cutoff, resonance, ENV, filter DEC, amp A/D/S/R, base, volume, drive, chorus, delay, reverb
 const voices={
  2:[52, 8,80,24, 0,39,60, 5, 0,107,7,0,0,0],
  7:[68,10,78,24, 0,46,34,12,25,100,5,9,11,14],
  8:[61,11,79,23, 2,36,31,10,29,95,6,0,14,8],
  9:[54, 6,70,52,28,68,76,27,33,88,2,12,4,22],
 10:[62, 9,81,17, 0,22,18, 6,30,94,5,0,6,5],
 11:[48, 5,67,47,20,56,64,21,32,85,2,4,0,13],
 13:[63,12,80,15, 0,21,16, 6,36,91,7,0,5,6],
 14:[70,14,78,33,18,45,40,16,42,87,4,0,7,14]
 };
 const [cut,res,env,filterDecay,attack,ampDecay,sustain,release,base,vol,drive,chorus,delay,rev]=voices[i];
 const words={74:cut+color,75:res,76:env,78:attack,79:filterDecay+d,80:i===9||i===11?46:0,81:release,83:base,
  87:attack,89:ampDecay+d,90:sustain,91:release,92:chorus,93:delay,94:rev,95:i===8?69:i===13?59:64,96:vol,104:drive};
 const bass=i===2,keys=i===7,bed=i===9||i===11;
 if(m==='FM Tone'){
  const index=(bass?12:keys?36:bed?15:22)+Math.round(v.bright*(bass ? .2 : .5));
  Object.assign(words,{43:attack,44:keys?17+Math.round(d/2):bed?48:18,45:bed?20:0,46:index,
   47:attack,48:keys?12:bed?55:15,49:bed?17:0,50:bass?4:Math.round(index*.4)});
 }
 if(m==='Wavetone'&&i!==14)Object.assign(words,{38:bass?114:106,44:bed?44:keys?20:0,46:bed?3:0});
 if(m==='Swarmer')Object.assign(words,{34:bed?15:7,37:bass?0:bed?55:32});
 const purpose=bass?'A short centered bass, dry through all three sends. Listen for space before the next kick.':
  keys?(m==='FM Tone'?'The FM Tone operator envelopes decay ahead of the amp. The source algorithm and output mix affect the key attack.':'Use the assigned machine as a filtered chord substitute. Check the attack against the bass.'):
  bed?'Slow attack, reduced lows and a quiet return behind the keys.':'A short upper reply with restrained effects. Leave the keys audible.';
 return {words,purpose};
}
// Only existing named common and machine controls are used here. A patch
// remains fixed across modulation depths. The sequencer supplies motion.
function profileVoice(song,i,m,v,hook,tone){
 const genre=song.genre,shape=(root.StyleRules||(typeof require==='function'?require('./style-rules'):null))?.contour(song,contours[genre])??contours[genre],bass=i===2,main=i===hook,bed=i===9||i===11,noise=i===14;
 const [bw,cw,lw,cut,res,env,drive,wet]=tone;
 const simple=bass&&bw===0,bleep=main&&genre==='Bleep Techno',organ=main&&genre==='Classic Techno';
 const short=i===10||i===13,chord=i===7,background=bed&&!main;
 const color=Math.round(v.cut/3),length=Math.round(v.dec/4);
 let {a,d,s,r,filterDecay,delay,reverb}=shape.hook;
 if(bass){
  a=0;d=shape.bass.decay;s=simple?77:54;r=shape.bass.release;filterDecay=simple?26:Math.min(22,d-7);delay=reverb=0;
 }else if(background){
  a=27;d=58;s=66;r=23;filterDecay=53;delay=8;reverb=genre==='Deep Techno'?37:24;
 }else if(!main){
  a=noise?16:0;d=noise?42:short?19:28;s=noise?19:short?8:15;r=noise?12:short?5:8;
  filterDecay=noise?34:short?14:20;delay=Math.round(wet*.34);reverb=Math.round(wet*.21);
 }
 const words={
  74:(bass?shape.bass.cut:bleep?94:background?49:cut)+color,75:bass?6:bleep?3:background?7:res,
  76:simple||bleep?64:bass?82:background?70:env+Math.round(v.env/4),78:a,79:filterDecay+length,80:bed?48:0,81:r,
  83:bass?0:bed?34:bleep?28:chord?24:21,87:a,89:d+length,90:s,91:r,92:bed?10:0,93:delay,94:reverb,95:64,
  96:bass?107:bed?88:main?99:93,104:simple||bleep?0:bass?6:bed?2:main?Math.min(24,Math.round(drive*.72+v.drive*.4)):5
 };
 if(m==='FM Tone'){
  let index=bass?12:bed?16:organ?29:23,decay=bed?46:17;
  if(main){
   if(genre==='Deep Techno'){index=13;decay=23;}
   if(genre==='Hypnotic Techno'){index=17;decay=19;}
   if(genre==='Minimal Techno'){index=11;decay=8;}
   if(genre==='Dark Techno'){index=26;decay=12;}
  }
  const level=simple||bleep?3:index+Math.round(v.bright*.3);
  // Filter the FM color independently of note length. An organ-like
  // pulse keeps some A modulation as the initial edge falls away.
  Object.assign(words,{35:organ?7:3,39:organ?4:0,43:a,44:decay+length,45:organ?15:bed?14:0,46:level,
   47:a,48:bed?51:11,49:bed?9:0,50:Math.round(level*.35)});
 }else if(m==='Wavetone'){
  // Keep one dry oscillator for the bass and for unlayered stabs. In
  // particular, a Dub chord already spends several voices on its notes.
  Object.assign(words,{34:bass?bw:chord?cw:lw,38:noise?0:bass?114:105,44:bed?37:0,46:bed?3:0});
 }else if(m==='Swarmer'){
  const detune=bed?(main?14:10):chord?17:12;
  Object.assign(words,{34:bass?2:detune+Math.round(v.bright*.2),37:bass?0:bed?51:chord?42:39,39:bed?16:5});
 }
 const purpose=bass?'Short centered bass with dry sends. Compare the release with the next kick.':
  bed?'A slow upper layer with reduced lows. Check sustain when the chords change.':
  noise&&m==='Wavetone'?'Shaped noise, with the two pitched oscillators down.':
  organ&&m==='FM Tone'?'The A envelope keeps a low end level after the bright onset.':
  bleep?'A clean, short attack. Check the register and waveform against the sub.':
  main&&genre==='Dub Techno'?'A short filtered attack excites the shared delay. Leave room for repeats.':
  main?'The filter contour and amp decay shape the repeated attacks. Compare accents with the sends lowered.':
  'A quiet reply with limited release and shared sends.';
 return {words,purpose};
}
function clubVoice(song,i,edit,rng){
 const t=song.tracks[i],m=t.machine,C=root.ForgeComposition||(typeof require==='function'?require('./composition'):null);
 const p=C.clubProfiles[song.genre],tone=clubTones[song.genre],hook=p[0];
 const bass=i===2,chord=i===7,pad=i===9||i===11,fx=i===14,poly=chord||i===9;
 const variants=[
  {name:'Focused',cut:0,dec:0,bright:0,wave:0,env:0,drive:0},
  {name:'Warm',cut:-18,dec:13,bright:-16,wave:-22,env:-10,drive:-4},
  {name:'Sharper',cut:20,dec:-12,bright:20,wave:20,env:9,drive:8},
  {name:'Animated',cut:6,dec:5,bright:12,wave:12,env:14,drive:3}
 ];
 const v=pickVariant(song,i,variants,rng);
 t.soundVariant=v.name+' / '+(hook===i?p[10]:t.name.toLowerCase());
 const detroit=song.genre==='Detroit',metal=song.genre==='Industrial Techno',keys=detroit&&chord;
 const voice=detroit?detroitVoice(i,m,v):profileVoice(song,i,m,v,hook,tone);
 const waveform=bass?tone[0]:chord?tone[1]:tone[2];
 const why=t.soundVariant+'. '+m+'. '+voice.purpose;
 const before=t.presetBytes.slice(),filter=detroit||editable(before,filterWords);
 edit(i,(s,b)=>{
  const machineValues=vals=>{
   for(const [id,value] of Object.entries(vals))if(!(id in voice.words))s(+id,value);
  };
  const common={29:64,30:64,31:64,73:0,77:0,82:0,84:127,85:1,86:0,88:127,97:1,98:1,99:0,100:0,
   101:0,102:0,103:0,105:0,106:1,...voice.words};
  for(const [id,val] of Object.entries(common)){
   if(filter||!filterWords.includes(+id)||get(b,+id)>0x7fff)s(+id,val);
  }
  if(filter){b[245]=1;b[246]=2;}
  // Same measured byte map as the dedicated Acid recipe. Start with no
  // inherited modulation or arp assignments.
  for(const [off,value] of Object.entries({251:0,324:poly?0:2,325:0,326:100,327:0,328:0,329:0,330:0,331:0}))b[+off]=value;
  b.fill(0,252,324);
  if(m==='Wavetone'){
   const w=waveform===0?0:clamp(waveform+v.wave,0,120);
   machineValues({33:64,34:w,35:0,36:50,37:50,38:120,39:64,40:waveform,41:0,42:50,43:50,44:0,45:0,46:0,47:0,51:0,56:64,57:64});
   if(fx){s(38,0);s(44,0);s(51,100);s(48,28);s(49,0);s(50,72);s(52,20);s(53,90);}
  }else if(m==='FM Tone'){
   // Retain algorithm, B ratio and the entire X/Y blend including fractional bits.
   machineValues({34:3,35:keys?7:3,37:63,38:pad?9:0,39:keys?4:0,41:1,51:0,52:1,53:1,54:0,55:1,56:1,
    58:64,59:64,60:64,61:64,62:64,63:64,64:64,65:64,66:64,67:64,68:64,69:64,70:18,71:18,72:18});
  }else if(m==='Swarmer'){
   machineValues({33:64,35:waveform===0?0:80,36:pad?40:80,38:2,39:pad?18:4,40:0});
  }else if(m==='FM Drum'){
   machineValues({34:0,35:0,36:metal?15:2,38:metal?12:0,44:metal?35:15,48:metal?22:8,54:0,55:0,56:pad?108:68,57:118});
  }
 },why);
 trackSetupChanges(t,before);
 t.melodicDesign={role:t.name,machine:m,why:t.nativeDesign.why,filterLock:!bass&&!fx&&filter&&get(t.presetBytes,74)<=0x7fff,noise:fx&&m==='Wavetone'};
}

// Canonical roles. A short upper-register answer, a pitched metallic pulse
// and a filtered swell take turns around the resonant bass.
const acidParts={
 7: {name:'Iron stab',cut:55,res:18,env:85,dec:24,rel:8,base:32,drive:24,send:17,wet:8},
 8: {name:'Grinding reply',cut:49,res:28,env:89,dec:32,rel:9,base:34,drive:26,send:12,wet:5},
 9: {name:'Filtered air',cut:74,res:13,env:70,dec:48,rel:18,base:49,drive:13,send:0,wet:22},
 10:{name:'Gated pulse',cut:59,res:16,env:80,dec:18,rel:5,base:35,drive:18,send:0,wet:4},
 11:{name:'Fifth drone',cut:51,res:10,env:67,dec:57,rel:16,base:30,drive:17,send:0,wet:12},
 13:{name:'Metal strike',cut:66,res:16,env:82,dec:17,rel:6,base:39,drive:27,send:4,wet:7},
 14:{name:'Pressure rise',cut:69,res:24,env:87,dec:46,rel:11,base:47,drive:22,send:5,wet:14}
};
const acidColors=[
 {name:'Hollow',wave:120,cut:-5,drive:-2,mod:22},
 {name:'Coarse',wave:80,cut:1,drive:3,mod:39},
 {name:'Damped',wave:80,cut:-10,drive:1,mod:26},
 {name:'Cutting',wave:120,cut:6,drive:0,mod:34}
];
function acidSupportVoice(song,i,edit,rng,pool){
 const t=song.tracks[i],p=acidParts[i],v=pickVariant(song,i,acidColors,rng);
 const air=i===9||i===14,metal=i===13,held=air||i===11;
 // Prefer real noise sources for the sweeps and FM for percussion.
 // Keep the assigned machine if the library lacks a suitable template.
 const preferred=air?'Wavetone':metal?'FM Tone':null;
 if(preferred&&t.machine!==preferred){
  const pattern=air?/HISS|NOISE|ATMOS|PAD|FX/:/METAL|PERC|TEXTURE|PLUCK|BELL/;
  const candidates=pool.filter(x=>x.machine===preferred&&pattern.test(x.name)&&!x.migration);
  if(candidates.length){
   const src=candidates[Math.floor(rng()*candidates.length)];
   t.presetBytes=src.bytes.slice();t.machine=src.machine;t.presetName=src.name;t.presetVersion=src.version;
   delete t.presetMigration;
   t.presetSelection={role:t.name,reason:'Acid '+p.name+' template',rumbleSubstitute:false};
   song.presetSelection.tracks[i]=t.presetSelection;
  }
 }
 const before=t.presetBytes.slice(),m=t.machine,noise=air&&m==='Wavetone';
 const attack=i===14?19:i===9?14:i===11?10:0;
 t.soundVariant=v.name+' / '+p.name;
 const why=t.soundVariant+'. '+(noise?'Filtered noise with a shaped attack.':metal?'A brief upper-register strike with a fast spectral decay.':held?'A restrained upper layer with a slow attack.':'A short upper answer with a quick release.')+' Check the low end with T08 soloed and then together.';
 edit(i,(set,b)=>{
  const c={29:64,30:64,31:64,73:0,74:p.cut+v.cut,75:p.res,76:p.env,77:0,78:attack,79:p.dec,80:held?42:0,81:p.rel,
   82:0,83:p.base,84:127,85:1,86:0,87:attack,88:0,89:p.dec,90:held?75:12,91:p.rel,92:0,93:p.send,94:p.wet,
   95:metal?58:i===8?69:64,96:held?86:i===7?91:97,97:1,98:1,99:0,100:0,101:0,102:0,103:0,104:p.drive+v.drive,105:0,106:1};
  // Reuse the same mapped controls and setup fields as clubVoice.
  if(m==='Wavetone'){
   Object.assign(c,{33:64,34:v.wave,35:0,36:50,37:metal?67:54,38:noise?0:111,39:64,42:50,43:50,44:0,45:0,46:0,47:0,51:noise?98:0,56:64,57:64});
   if(noise)Object.assign(c,{48:attack,49:0,50:69,52:32,53:85});
  }else if(m==='FM Tone'){
   Object.assign(c,{34:3,35:metal?10:7,37:63,38:metal?8:0,39:metal?12:5,41:1,43:attack,44:metal?12:23,45:0,
    46:metal?v.mod+16:v.mod,47:attack,48:16,49:0,50:metal?24:9,51:0,52:1,53:1,54:0,55:1,56:1,70:18,71:18,72:18});
   for(let id=58;id<=69;id++)c[id]=64;
  }else if(m==='Swarmer'){
   Object.assign(c,{33:64,34:held?15:6,35:80,36:80,37:held?46:24,38:2,39:held?12:3,40:0});
  }else if(m==='FM Drum'){
   Object.assign(c,{34:0,35:0,36:metal?18:6,38:metal?11:3,44:v.mod,48:14,49:0,54:0,55:0,56:held?92:46,57:100});
  }
  for(const [id,value] of Object.entries(c))set(+id,value);
  for(const [off,value] of Object.entries({245:1,246:2,251:0,324:i===7?0:2,325:0,326:100,327:0,328:0,329:0,330:0,331:0}))b[+off]=value;
  b.fill(0,252,324);
 },why);
 t.nativeDesign.byteChanges=[];
 for(let off=244;off<355;off++)if(before[off]!==t.presetBytes[off])t.nativeDesign.byteChanges.push({offset:off,before:before[off],after:t.presetBytes[off]});
 t.melodicDesign={role:t.name,machine:m,why,filterLock:get(t.presetBytes,74)<=0x7fff,noise};
}
// One common musical phrase per role. Adjacent patterns retain a hook and pulse;
// entry/exit accents are inside the pattern, so they recur when that pattern loops.
function linkedArrangement(song,overrides,designed){const old=song.sections.map(s=>JSON.parse(JSON.stringify(s.notes))),t=song.tracks,hard=/Hard|Industrial/.test(song.genre),dub=song.genre==='Dub Techno',hyp=song.genre==='Hypnotic Techno',minimal=song.genre==='Minimal Techno',mel=song.genre==='Melodic Techno',det=song.genre==='Detroit';const v=song.composition.variation||{},hook=v.hookRole??(hard||hyp||minimal?10:7),answer=hook===7?8:7,low=song.rumbleDesign||overrides[1]||(!designed&&(hard||hyp||dub))?1:2,peakLow=hard||dub||hyp||song.genre==='Classic Techno'?low:2;
 const layouts=[[0,4,6,hook,13,low],[0,4,5,6,3,hook,15,low],[0,4,hook,answer,8,9,11],[0,4,6,hook,answer,8,10,2],[0,3,4,5,6,hook,answer,12,15,peakLow],[0,4,5,6,hook,13,peakLow]];
 // Retain a recognizable hook/pulse while rotating supporting layers and section density.
 if(v.style==='Deep pocket'){layouts[0]=[0,4,hook,low];layouts[1]=[0,4,5,hook,low,13];layouts[4]=[0,3,4,5,hook,answer,6,peakLow];}
 else if(v.style==='Rolling motion'){layouts[0].push(5);layouts[1].push(12);layouts[3].push(15);layouts[4].push(10);}
 else if(v.style==='Evolving machine funk'){layouts[0].push(9);layouts[1].push(answer);layouts[3].push(13);layouts[5]=[0,4,hook,9,13,peakLow];}
 if(v.entry===1)layouts[0].push(13);else if(v.entry===2)layouts[0]=layouts[0].filter(i=>i!==6).concat(9);
 if(v.peak===1)layouts[4]=layouts[4].filter(i=>i!==15).concat(10);else if(v.peak===2)layouts[4]=layouts[4].filter(i=>i!==12).concat(13);
 if(v.exit===1)layouts[5]=layouts[5].filter(i=>i!==5).concat(11);else if(v.exit===2)layouts[5]=layouts[5].filter(i=>i!==6).concat(9);
 if(!song.rumbleDesign&&!overrides[1]&&low===2)layouts[5]=layouts[5].filter(i=>i!==2).concat(1); // reserve a low-end substitute audition scene
 const templates=Array.from({length:16},(_,i)=>{const candidates=old.map(a=>a[i]).filter(a=>a.length).sort((a,b)=>b.length-a.length);return candidates[0]||[];});
 // Role patterns can originate in different sections but their notes are now reused.
 const scale=song.harmonyScale?.notes||(root.Forge||(typeof require==='function'?require('./engine'):null)).genres[song.genre].scale,rootPC=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),degree=(d,oct)=>oct*12+rootPC+(root.Forge||require('./engine')).degree(scale,d);
 // After new Wavetone tuning, discard the prior octave-down compensation. Build a
 // playable root/fifth bass register. The note/chord pitches remain in the song scale.
 if(designed&&!overrides[2]&&t[2].melodicDesign){templates[2]=templates[2].map(n=>{let p=n.pitches[0];while(p>47)p-=12;while(p<36)p+=12;return {...n,pitches:[p]};});}
 if(designed&&!overrides[7]&&t[7].melodicDesign){const C=root.ForgeComposition||(typeof require==='function'?require('./composition'):null);templates[7]=templates[7].map(n=>{const b=Math.floor(n.step/16),d=song.composition.progress[song.bars===2?b*2:b%4]??0;let notes=C.chordNotes(degree,d,song.composition.voicing,song.composition.inversion);return {...n,pitches:notes,vel:Math.min(88,n.vel),len:Math.min(n.len,dub?1.2:mel?2.8:1.1)};});}
 const copy=ns=>ns.map(n=>({...n,pitches:n.pitches.slice()}));const lastStart=song.steps-8; // last half-bar, works even for 1-bar mode
 for(let k=0;k<6;k++){let sec=song.sections[k],active=new Set(layouts[k]);sec.notes=Array.from({length:16},()=>[]);for(const i of active){let ns=copy(templates[i]);if(i===1&&song.rumbleDesign){const rp=rumbleProfiles[song.genre];ns=templates[0].map((n,j)=>({step:n.step+1,pitches:[60],vel:rp.velocity-(j%2)*4,len:Math.min(rp.gate,song.steps-n.step-1-.15),micro:0}));}
  if(k===2&&i===0)ns=ns.filter(n=>n.step<4||n.step>=song.steps-4); // deliberate short kick break, return on last beat
  if(i===4&&(k===0||k===2||k===5))ns=ns.filter((n,j)=>j%2===0||n.step>=lastStart&&k!==5);
  if(k===0&&[13,6].includes(i))ns=ns.filter(n=>n.step>=Math.max(0,Math.floor(song.bars/2)*16));
  if(k===2&&i===answer||hook===10&&i===8)ns=ns.filter((n,j)=>j%2===0);
  if(k===5&&i===5)ns=ns.filter(n=>n.step<lastStart);
  if(k===4&&[12,15].includes(i))ns=ns.filter(n=>n.step<lastStart||n.step%16===7);
  if(i===hook&&k===0)ns=ns.filter((n,j)=>j%2===0||n.step>=lastStart); // recognizable motif from the start, full by boundary
  if(i===hook&&k===5)ns=ns.filter((n,j)=>n.step<lastStart||j%2===0);
  sec.notes[i]=ns;
 }
 // Preview new percussion/tonal elements on the last half bar before the next scene.
 const previews=k===0?[3,5]:k===1?[answer,9]:k===2?[6,2]:k===3?[5,12]:k===4?[13]:[];
 for(const i of previews){if(i===2&&active.has(1))continue;if(sec.notes[i].length)continue;let source=templates[i].filter(n=>n.step>=lastStart);if(!source.length&&templates[i].length){const n=templates[i].at(-1);source=[{...n,step:Math.min(song.steps-1,lastStart+(n.step%4))}];}if(!source.length)continue;const n=copy(source.slice(-1))[0];n.len=Math.max(.15,Math.min(n.len,song.steps-n.step-.15));n.vel=Math.max(1,Math.round(n.vel*.78));sec.notes[i]=[n];}
 if(k<5&&templates[14].length){const src=templates[14].at(-1),step=Math.max(0,song.steps-4);sec.notes[14]=[{...src,step,pitches:src.pitches.slice(),vel:Math.min(src.vel,54),len:Math.min(3.4,song.steps-step-.15)}];}
 // Do not stack lead and arp/chord attacks; leave an answer in the available gaps.
 const primary=new Set(sec.notes[hook].map(n=>n.step));for(const i of [7,8,10])if(i!==hook){const before=sec.notes[i];sec.notes[i]=before.filter(n=>!primary.has(n.step));if(sec.notes[i].length>song.bars*3)sec.notes[i]=sec.notes[i].filter((n,j)=>j%2===0);if(!sec.notes[i].length&&before.length){const n=before[0],step=Array.from({length:song.steps},(_,x)=>(n.step+x)%song.steps).find(x=>!primary.has(x));if(step!==undefined)sec.notes[i]=[{...n,step,len:Math.min(n.len,song.steps-step-.15)}];}for(const n of sec.notes[i])primary.add(n.step);}
 const oh=new Set(sec.notes[5].map(n=>n.step));sec.notes[4]=sec.notes[4].filter(n=>!oh.has(n.step));
 // A preview is not permitted to run both bass and rumble in a scene.
 if(sec.notes[1].length)sec.notes[2]=[];
 for(let i=0;i<16;i++){const ns=sec.notes[i];for(const n of ns){n.len=Math.max(.15,Math.min(n.len,song.steps-n.step-.15));if(designed&&!overrides[i]&&t[i].melodicDesign?.filterLock&&song.complexity>0&&[7,8,9,10,13].includes(i)){const base=get(t[i].presetBytes,74)/256,delta=Math.round((song.complexity/100)*((k===0?-5:k===2?-4:k===3?5:k===4?4:-2)+(n.step>=lastStart?(k===5?-5:4):0)));if(delta)n.cutoffLock=clamp(base+delta);}}ns.sort((a,b)=>a.step-b.step);}
 sec.tracks=sec.notes.flatMap((ns,i)=>ns.length?[i]:[]);sec.transitionNote=['Introduce the signature hook and a pickup into Groove.','Maintain the shared pulse and hook; preview an answer before the breakdown.','Keep the signature hook during the kick pause; tease the returning groove.','Return to the pulse and bass; preview peak percussion.','Retain the same hook, reduce accent density near the exit.','Keep the main pulse and reduce foreground layers.'][k]+(designed?' Native filter motion may shape the transition.':' Existing preset bytes are left unchanged.');
 }
 // In very short/sparse songs an accent may disappear after overlap removal. Give
 // each missing non-low-end role one intentional event in its natural scene.
 const preferred={3:1,4:0,5:1,6:1,7:3,8:2,9:2,10:3,11:2,12:4,13:5,14:3,15:4};
 for(const [key,k] of Object.entries(preferred)){const i=+key;if(song.sections.some(sec=>sec.notes[i].length)||!templates[i].length)continue;const sec=song.sections[k],n=copy(templates[i].slice(0,1))[0],blocked=new Set((i===4?sec.notes[5]:i===5?sec.notes[4]:[7,8,10].includes(i)?[7,8,10].flatMap(j=>sec.notes[j]):[]).map(x=>x.step));const step=Array.from({length:song.steps},(_,x)=>(n.step+x)%song.steps).find(x=>!blocked.has(x));if(step!==undefined){n.step=step;n.len=Math.min(n.len,song.steps-step-.15);sec.notes[i]=[n];sec.tracks.push(i);sec.tracks.sort((a,b)=>a-b);}}
 song.transitionDesign={version:1,sharedFX:!!song.rumbleDesign,hookRole:t[hook].name,why:'One reusable phrase per role, shared pulse and hook, sparse pickup notes and deliberate dropouts. Pickups recur on every repeated pattern, not only the last repeat. Stable shared FX avoid programmed return changes between slots; device tail behavior is not verified.'};
 song.productionStudy.goal+=' Linked scenes use the same musical cells with pickup notes, selective dropouts and gradual melodic cutoff locks.';if(song.rumbleDesign)song.productionStudy.mix+=' Stable shared FX across all six generated patterns.';
}
function apply(song,{designed=true,overrides={},pool=[]}={}){const p=profiles[song.genre],hard=/Hard|Industrial/.test(song.genre),dub=song.genre==='Dub Techno',minimal=song.genre==='Minimal Techno';let r=((song.soundSeed??song.seed)^0x3ab71c2d)>>>0;const rng=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296);
 const C=root.ForgeComposition||(typeof require==='function'?require('./composition'):null);
 const shape=(root.StyleRules||(typeof require==='function'?require('./style-rules'):null))?.contour(song,contours[song.genre])??contours[song.genre];
 const t=song.tracks, seeds=t.map(x=>({...x,presetBytes:x.presetBytes.slice()})); // called in canonical space
 song.designMethod=designed?'native-seeded':'preserved-techno';song.designVersion=4;delete song.transitionDesign;song.productionStudy.goal=p.why+' '+song.productionStudy.goal;
 // Preserve exact seed in memory only as metadata; never modify library source.
 function edit(i,ops,why,base=t[i]){const target=t[i],b=Array.from(base.presetBytes),changes=[],protectedIds=[];const set=(id,value,relative=false)=>{const old=get(b,id);if(old>0x7fff){if(song.genre!=='Acid Techno')protectedIds.push(id);return;}const word=relative?clamp(old+value*256,0,0x7fff):clamp(value)*256;if(old===word)return;b[28+id*2]=word>>8;b[29+id*2]=word&255;const existing=changes.find(c=>c.id===id);if(existing)existing.after=word;else changes.push({id,name:(pitched.includes(i)?machineLabels[target.machine]?.[id]||melodicLabels[id]:song.genre==='Detroit'?melodicLabels[id]:null)||labels[id]||'Mapped control '+id,before:old,after:word});};ops(set,b);target.presetBytes=b;target.machine=base.machine;target.presetVersion=base.presetVersion;target.presetName=base.presetName;target.nativeDesign={seed:base.presetName,changes:changes.filter(c=>c.before!==c.after),why};
  {
   // The same parameter number can mean something different on each machine.
   const S=root.ForgeSynth||(typeof require==='function'?require('./synth'):null);
   const fields=S.describePreset(target);
   for(const c of target.nativeDesign.changes)if((c.id>=33&&c.id<=72&&song.genre!=='Acid Techno')||/^Mapped control /.test(c.name)){
    const field=fields[c.id];
    c.name=machineLabels[target.machine]?.[c.id]||(field.known?field.name:'Check source machine');
   }
  }
  if(protectedIds.length){
   target.nativeDesign.protectedIds=[...new Set(protectedIds)];
   if(i!==0)target.nativeDesign.why+=' Protected controls retain their source settings. Check the panel before auditioning.';
  }
  if(base!==target){target.presetMigration=base.presetMigration?{...base.presetMigration}:undefined;target.presetSelection={role:'rumble',reason:why,rumbleSubstitute:false};song.presetSelection.tracks[i]=target.presetSelection;const name='TTW 09 RUMBLE';target.nativeDesign.originalNameBytes=b.slice(12,28);b.fill(0,12,28);b.splice(12,name.length,...new TextEncoder().encode(name));target.presetName=name;}}
 if(designed){
  // Manual overrides remain untouched in either mode. Native/converted seeds use the same byte guard.
  if(!overrides[0]&&song.genre==='Acid Techno')compactKick(song,edit,rng,acidKicks);
  else if(!overrides[0]){
   // Adjacent seeds share high bits on the first LCG draw. Sample its
   // middle bits without consuming a draw reserved for another part.
   compactKick(song,edit,()=>(rng()*4096)%1,shape?kickOptions(shape):detroitKicks);
  }
  for(const i of [3,4,5,6,12,15])if(!overrides[i]){
   if(shape)drumShape(song,i,shape,pool,rng,edit,C.clubProfiles[song.genre][0]);
   else if(song.genre==='Detroit')detroitDrum(t[i],i,edit);
   else edit(i,(s,b)=>{s(92,0);s(93,0);s(94,i===3?8:3);if(i===4)s(91,Math.min(get(b,91)>>8,10));},'Preserve native percussion source; limit shared effects and long tails.');
  }
  if(song.genre==='Acid Techno'){
   // Keep the original sequence of random draws up to and including T08.
   chooseMelodic(song,pool,overrides,rng);
   if(!overrides[2])acidVoice(song,2,edit,rng);
   for(const i of pitched)if(i!==2&&!overrides[i])acidSupportVoice(song,i,edit,rng,pool);
  }else{chooseClubMachines(song,pool,overrides,rng);for(const i of pitched)if(!overrides[i])clubVoice(song,i,edit,rng);}
  if(!overrides[1]&&(song.genre==='Acid Techno'||shape&&C.prefersTail(song))){
   const rp=rumbleProfiles[song.genre];
   // Prefer the actual kick only if its native filter and tuning are suitable.
   // Otherwise choose a low-frequency FM Drum source, never a random bass/pad.
   const usable=b=>rumbleCompatible(b)&&(!shape||editable(b,[29,30,31,53,61,86,101,102]));
   let base=usable(seeds[0].presetBytes)?seeds[0]:null;
   if(!base){const candidates=pool.filter(x=>usable(x.bytes)&&/^(BD |KICK|CLASSIC BD)/i.test(x.name));const fallback=['BD SINE 2','BD SINE 3','CLASSIC BD 2','BD SINE 1','DEEP KICK'].map(n=>candidates.find(x=>x.name===n)).find(Boolean)||candidates[0];if(fallback)base={machine:fallback.machine,presetName:fallback.name,presetVersion:fallback.version,presetBytes:fallback.bytes,presetMigration:fallback.migration?{sourceVersion:fallback.sourceVersion,method:fallback.migration}:undefined};}
   if(base){
    edit(1,(s,b)=>{
     // Retain the source pitch and topology; soften the attack but retain enough
     // harmonic/noise energy to excite a dark reverb. Filter the source BEFORE the send.
     if(shape){
      for(const [id,value] of [[29,64],[30,64],[31,64],[53,16],[61,0],[86,0],[101,0],[102,0]])s(id,value);
     }
     s(34,Math.min(get(b,34)>>8,22));s(35,Math.min(get(b,35)>>8,20));s(36,rp.fold);s(38,Math.min(get(b,38)>>8,12));s(44,Math.min(get(b,44)>>8,22));s(48,Math.min(get(b,48)>>8,18));s(49,Math.max(32,Math.min(get(b,49)>>8,75)));s(54,rp.noise);s(55,0);s(56,rp.body);s(57,127);
     s(74,rp.cut);s(75,hard?9:5);s(76,64);if(b[245]===0)s(77,0);s(82,0);s(83,0);s(84,127);
     s(87,rp.attack);s(88,0);s(89,112);s(90,rp.sustain);s(91,12);s(97,1);s(98,1);s(96,118);s(104,rp.drive);s(92,0);s(93,rp.delaySend);s(94,rp.wet);s(95,64);
    },song.genre==='Acid Techno'?'Low FM Drum source with softened transient, ADSR and sends into shared delay and reverb. Check the active events and compressor selection in the routing tables.':'A softer FM Drum body excites the shared delay and reverb. Check the dry T01 against the delayed T09 attack. When selected, compression acts on the direct signal and leaves shared returns alone.',base);
    song.rumbleDesign={kind:'native reverb-fed rumble',why:t[1].nativeDesign.why,onset:1,gate:rp.gate,wetSend:rp.wet,delaySend:rp.delaySend,delayTime:rp.delayTime,feedback:rp.feedback,delayHP:rp.delayHP,delayLP:rp.delayLP,delayVolume:100,sharedReturn:true,duckWetFX:false,ampVolume:118,trackLevel:rp.level,sourcePitch:60,sourceName:base.presetName,bodyDecay:rp.body,cutoff:rp.cut,fold:rp.fold,drive:rp.drive,attack:rp.attack,sustain:rp.sustain,reverbDecay:rp.decay,reverbVolume:100,reverbHP:3,reverbLP:hard?70:62,reverbPre:3};
    song.rumbleDesign.velocity=rp.velocity;
    // This is a provisional Groove template. The final Acid arrangement
    // restores T08 here and derives its T09 tail from the Outro kicks.
    const groove=song.sections[1];groove.tracks=groove.tracks.filter(i=>i!==2);groove.notes[2]=[];if(!groove.tracks.includes(1))groove.tracks.push(1);groove.tracks.sort((a,b)=>a-b);
    for(const sec of song.sections){if(!sec.tracks.includes(1))continue;sec.notes[1]=sec.notes[0].filter(n=>n.step+1<song.steps).map((n,i)=>({step:n.step+1,pitches:[60],vel:rp.velocity-(i%2)*4,len:Math.min(rp.gate,song.steps-n.step-1-.15),micro:0}));}
    if(song.genre!=='Acid Techno'&&!['Breakbeat Techno','Electro-Techno'].includes(song.genre))song.productionStudy.goal+=' Groove showcases the delay-and-reverb-fed rumble instead of the pitched bass; other bass scenes are retained.';
    // native.js resolves shared returns against the final arrangement and mutes.
   }else{ // Do not advertise a random low-end preset as a rumble.
    t[1].presetSelection={role:'rumble',reason:'No safe compatible FM Drum rumble source; unverified substitute retained. Import a compatible low kick or choose a manual override.',rumbleSubstitute:true};song.presetSelection.tracks[1]=t[1].presetSelection;
   }
  }
 }
 // All drum presets, including metallic percussion, use their reference trigger.
 // Explicitly avoid native arpeggiator double density: do not send a long chord to an arp.
 for(const sec of song.sections){for(const i of [0,3,4,5,6,12,15])for(const n of sec.notes[i])n.pitches=[60];
  if(!song.rumbleDesign)for(const n of sec.notes[1]){n.pitches=[60];n.len=3.65;}
  // No simultaneous open/closed hat attack; prioritize open hat offbeats.
  const oh=new Set(sec.notes[5].map(n=>n.step));const ch=sec.notes[4].filter(n=>!oh.has(n.step));if(ch.length)sec.notes[4]=ch;
  // Avoid subsonic notes on low-octave factory presets. Use reference register
  // for known octave-down Wavetone seeds, never reinterpret fractional tuning.
  if(!overrides[2]&&!t[2].melodicDesign&&t[2].machine==='Wavetone') {const b=t[2].presetBytes,main=get(b,38)>=get(b,44)?33:39,raw=get(b,main);const oct=(raw===0x2800?24:raw===0x3400?12:0);if(oct)for(const n of sec.notes[2])n.pitches=n.pitches.map(x=>x+oct);}
  // Preserve one low-end anchor per section. Gentle accent levels are not a measured mix.
  for(const i of [9,11,14])for(const n of sec.notes[i])n.vel=Math.min(n.vel,58);
 }
 const levels=song.mixLevels;levels[0]=hard?105:100;levels[1]=song.rumbleDesign?rumbleProfiles[song.genre].level:p.rumble;levels[2]=hard?72:76;for(const i of [4,5,6,12,15])levels[i]=Math.min(levels[i],i===12&&hard?49:43);for(const i of [9,11,13,14])levels[i]=Math.min(levels[i],30);
 // Avoid stacking wet tail on low end and keep master drive neutral. Delay time
 // untouched: native time-to-note calibration is not established here.
 song.kitFX.masterDrive=0;song.kitFX.patternVolume=82;if(dub){song.kitFX.feedback=54;song.kitFX.delayVolume=100;}else if(minimal){song.kitFX.feedback=20;song.kitFX.delayVolume=100;}
 linkedArrangement(song,overrides,designed);(root.ForgeComposition||(typeof require==='function'?require('./composition'):null)).special(song,{designed,overrides});if(['Breakbeat Techno','Electro-Techno'].includes(song.genre)){delete song.rumbleDesign;}if(song.genre==='Acid Techno'){if(song.rumbleDesign)song.rumbleDesign.why+=' Acid reserves the tail for the Outro.';levels[2]=100;levels[7]=35;levels[8]=34;levels[10]=30;song.productionStudy.goal='T08 carries the Acid phrase through Peak. Check articulation against the selected sound.';}if(designed){const melodicLevels={7:dub?67:58,8:52,9:38,10:56,11:32,13:34,14:36};for(const [i,level] of Object.entries(melodicLevels))levels[i]=song.genre==='Acid Techno'?Math.min(level,38):level;}
 const expanded=["Acid Techno", "Ambient Techno", "Bleep Techno", "Breakbeat Techno", "Deep Techno", "Electro-Techno", "Hardgroove", "Schranz", "Tribal Techno", "Dark Techno", "Peak Time Techno", "Progressive Techno", "Ethereal Techno"].includes(song.genre);if(expanded){const C=root.ForgeComposition||(typeof require==='function'?require('./composition'):null),target=C.profiles[song.genre].levels;for(let i=0;i<16;i++){if(i===1&&song.rumbleDesign)continue;levels[i]=target[i];}}
 if(designed&&song.genre==='Acid Techno'){
  if(!overrides[0])levels[0]=t[0].kickProtected?79:91;
  // The higher-drive answers share a lower mixer budget than the T08 hook.
  for(const [i,level] of [[7,34],[8,31],[9,20],[10,26],[11,20],[13,33],[14,23]])if(!overrides[i])levels[i]=level;
 }
 if(song.genre!=='Acid Techno'){C.genreArrangement(song,{designed,overrides});if(!designed)C.adaptPresets(song);}
 if(designed&&song.genre==='Detroit'){
  // Canonical indices until the final kit relayout. Retain manual levels.
  const mix={0:t[0].kickProtected?78:90,2:85,3:58,4:44,5:43,6:46,7:69,8:38,9:26,10:31,11:20,12:32,13:30,14:24,15:32};
  for(const [i,level] of Object.entries(mix))if(!overrides[i])levels[i]=level;
 }
 for(let i=0;i<16;i++){let sec=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);t[i].notes=sec?JSON.parse(JSON.stringify(sec.notes[i])):[];}
 return song;
}
root.ForgeTechnoDesign={apply,acidContour,acidCompatible,rumbleCompatible,profiles,labels,rumbleProfiles,melodicStyle};if(typeof module!=='undefined')module.exports=root.ForgeTechnoDesign;
})(typeof window!=='undefined'?window:globalThis);

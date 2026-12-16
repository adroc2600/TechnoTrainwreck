/* Techno Trainwreck procedural synthesis beta. Original recipes; binary field facts
 * from XRCST SYXGRID parameter map and DNX (README). No preset library needed.
 * Requires a current-format initialized sound from an empty hardware pattern.
 * No legacy conversion, no +Drive writes. */
(function(root){'use strict';
const B=root.ForgeLibrary||(typeof require==='function'?require('./library'):null),N=root.ForgeNative||(typeof require==='function'?require('./native'):null);
const Study=root.ForgeStudy||(typeof require==='function'?require('./genre-study'):null);
const Voice=root.ForgeVoicing||(typeof require==='function'?require('./voicing'):null);
const Mix=root.ForgeMixDesign||(typeof require==='function'?require('./mix-design'):null);
const Composition=root.ForgeComposition||(typeof require==='function'?require('./composition'):null);
const Patch=root.ForgePatchLab||(typeof require==='function'?require('./patch-lab'):null);
const lfo={1:'LFO1 speed (64 = zero)',5:'LFO1 multiplier index',9:'LFO1 fade (64 = zero)',13:'LFO1 destination index',17:'LFO1 waveform index',21:'LFO1 start phase',25:'LFO1 mode index',29:'LFO1 depth (64 = zero)',30:'LFO2 depth (64 = zero)',31:'LFO3 depth (64 = zero)'};
const lfoKeys=[1,5,9,13,17,21,25];
const machines=['FM Tone','Wavetone','FM Drum','Swarmer'];
const check=(x,m)=>{if(!x)throw Error(m)}, view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const roles=['Kick','Rumble','Bass','Clap','Closed hat','Open hat','Percussion','Chord stab','Lead','Atmosphere','Arpeggio','Drone','Metallic','Rhythmic texture','Transition FX','Extra percussion'];
const options=[[2],[0,1,2],[1,0],[2],[2],[2],[2,0],[3,0,1],[1,0,3],[3,1],[0,1],[1,3,0],[0,2],[1,0,3],[3,1,2],[2,0]];
const common={74:'Filter cutoff',75:'Resonance',76:'Filter envelope (64 = zero)',78:'Filter attack',79:'Filter decay',80:'Filter sustain',81:'Filter release',82:'Filter key tracking',83:'Base',84:'Width',87:'Amp attack',88:'Amp hold',89:'Amp decay',90:'Amp sustain',91:'Amp release',92:'Chorus send',93:'Delay send',94:'Reverb send',95:'Pan (64 = center)',96:'Amp volume',97:'Amp mode (0 AHD / 1 ADSR)',98:'Amp reset',99:'Portamento enable raw',100:'Portamento time raw',101:'Bit reduction',102:'Sample-rate reduction',104:'Overdrive'};
const syn=[{33:'Algorithm index',34:'Carrier ratio index',35:'A ratio index',36:'B ratio raw index',37:'Harmonics (63 = neutral)',38:'Detune',39:'Feedback',40:'Mix (64 = center)',41:'Phase reset',43:'A attack',44:'A decay',45:'A end',46:'A level',47:'B attack',48:'B decay',49:'B end',50:'B level',51:'A delay',52:'A trigger',53:'A reset',54:'B delay',55:'B trigger',56:'B reset',58:'Pitch macro',59:'Pitch A/B2 macro',60:'Ratio macro',61:'AB level macro',62:'AB attack macro',63:'AB decay macro',64:'AB end macro',65:'AB delay macro',66:'C offset',67:'A offset',68:'B1 offset',69:'B2 offset',70:'A key track',71:'B1 key track',72:'B2 key track'},{33:'Osc1 tune (64 = center)',34:'Osc1 waveform',35:'Osc1 table',36:'Osc1 offset',37:'Osc1 phase distortion',38:'Osc1 level',39:'Osc2 tune (64 = center)',40:'Osc2 waveform',41:'Osc2 table',42:'Osc2 offset',43:'Osc2 phase distortion',44:'Osc2 level',45:'Osc modulation',46:'Drift',47:'Phase reset',48:'Noise attack',49:'Noise hold',50:'Noise decay',51:'Noise level',52:'Noise base',53:'Noise width',54:'Noise type',55:'Noise character',56:'Master tune',57:'Master fine'},{33:'Tune (64 = center)',34:'Sweep time',35:'Sweep depth',36:'Fold',37:'Algorithm index',38:'Feedback',39:'Operator C wave',40:'Operator AB wave',41:'A decay',42:'A end',43:'A ratio raw',44:'A modulation',45:'B decay',46:'B end',47:'B ratio raw',48:'B modulation',49:'Body hold',50:'Transient',51:'Noise base',52:'Noise width',53:'Noise decay',54:'Noise level',55:'Transient level',56:'Body decay',57:'Body level',58:'C phase',59:'Noise reset',60:'Noise ring mod',61:'Noise hold',62:'Noise grain'},{33:'Tune (64 = center)',34:'Swarm detune',35:'Main waveform',36:'Swarm waveform',37:'Swarm mix',38:'Main octave raw',39:'Animation',40:'Noise modulation'}];
const keys=[...Object.keys(common).map(Number),73,77,85,86,103,105,106,29,30,31];
function random(seed){let x=seed>>>0;return()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
// A second, independent seeded pass: the previous drum recipes/RNG stream are
// untouched. All values are raw mapped preset units, not measured Hz/ms.
const styles={
 Detroit:{label:'Machine funk',bass:'Elastic analog bass',chord:'Warm FM seventh stab',lead:'Soulful analog hook',pad:'Warm string haze',arp:'Syncopated FM pluck',cut:65,drive:9,wet:24,bright:36,swarm:9,spread:16,gate:.8},
 'Hard Techno':{label:'Dark warehouse',bass:'Driven pulse bass',chord:'Dark clipped rave stab',lead:'Rave saw hook',pad:'Dark distant pressure',arp:'Short acid pulse',cut:56,drive:37,wet:12,bright:56,swarm:17,spread:8,gate:.55},
 'Dub Techno':{label:'Deep echo',bass:'Round restrained sub bass',chord:'Filtered echo chord',lead:'Muted answering pluck',pad:'Tape-like wash',arp:'Sparse echo pluck',cut:42,drive:5,wet:69,bright:18,swarm:7,spread:22,gate:1.2},
 'Classic Techno':{label:'Analog machine groove',bass:'Rubbery pulse bass',chord:'Classic synth stab',lead:'Simple analog hook',pad:'Analog string layer',arp:'Clocked synth pluck',cut:62,drive:16,wet:24,bright:40,swarm:10,spread:12,gate:.75},
 'Hypnotic Techno':{label:'Subtle cyclic motion',bass:'Rolling focused bass',chord:'Muted repeating chord',lead:'Narrow FM pulse',pad:'Slow evolving haze',arp:'Circular FM ostinato',cut:51,drive:13,wet:40,bright:26,swarm:7,spread:16,gate:.7},
 'Industrial Techno':{label:'Metal and pressure',bass:'Distorted low pulse',chord:'Abrasive minor stab',lead:'Metallic FM siren',pad:'Dissonant pressure wash',arp:'Mechanical pulse',cut:58,drive:42,wet:28,bright:58,swarm:15,spread:10,gate:.55},
 'Minimal Techno':{label:'Sparse dry groove',bass:'Clean round bass',chord:'Soft compact stab',lead:'Dry answering blip',pad:'Quiet narrow ambience',arp:'Tiny FM tick',cut:52,drive:3,wet:16,bright:18,swarm:5,spread:8,gate:.65},
 'Melodic Techno':{label:'Harmonic movement',bass:'Deep rolling bass',chord:'Soft analog chord',lead:'Rounded detuned hook',pad:'Wide sustained strings',arp:'Tonal pluck sequence',cut:64,drive:8,wet:48,bright:30,swarm:12,spread:20,gate:1.05}
};
for(const [name,parent] of Object.entries({"Acid Techno":"Classic Techno","Ambient Techno":"Dub Techno","Bleep Techno":"Minimal Techno","Breakbeat Techno":"Detroit","Deep Techno":"Hypnotic Techno","Electro-Techno":"Detroit","Hardgroove":"Detroit","Schranz":"Hard Techno","Tribal Techno":"Detroit","Dark Techno":"Hypnotic Techno","Peak Time Techno":"Hard Techno","Progressive Techno":"Melodic Techno","Ethereal Techno":"Melodic Techno"})){const [cut,drive,bright,wet]={"Acid Techno":[46,24,42,16],"Ambient Techno":[43,3,15,65],"Bleep Techno":[58,4,18,10],"Breakbeat Techno":[62,12,27,20],"Deep Techno":[42,7,20,52],"Electro-Techno":[65,11,33,13],"Hardgroove":[68,16,31,12],"Schranz":[67,43,45,10],"Tribal Techno":[60,13,29,18],"Dark Techno":[43,25,32,32],"Peak Time Techno":[68,25,38,22],"Progressive Techno":[62,9,30,38],"Ethereal Techno":[54,4,21,60]}[name];styles[name]={...styles[parent],cut,drive,bright,wet};}
const melodicRoles=[1,2,7,8,9,10,11,12,13,14];
function refine(song){const p=styles[song.genre],g=Study.profiles[song.genre],r=random(((song.soundSeed??song.seed)^0x86c17a21)>>>0),n=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[n(0,a.length-1)],cl=x=>Math.round(Math.max(0,Math.min(127,x))),j=(x,d=3)=>cl(x+n(-d,d)),complex=song.complexity/100,hard=/Hard|Industrial/.test(song.genre),dub=song.genre==='Dub Techno',minimal=song.genre==='Minimal Techno',hyp=song.genre==='Hypnotic Techno',mel=song.genre==='Melodic Techno',det=song.genre==='Detroit',industrial=song.genre==='Industrial Techno';
 const assigned={1:0,2:1,7:det||hyp||industrial?0:dub||minimal?1:3,8:hard&&!industrial||mel?3:industrial||hyp||minimal?0:1,9:3,10:0,11:1,12:0,13:1,14:3};
 const labels={1:'Centered sub rumble',2:p.bass,7:p.chord,8:p.lead,9:p.pad,10:p.arp,11:'Low-motion filtered drone',12:industrial?'Abrasive metallic strike':'Tuned metallic accent',13:'Filtered rhythmic pulse',14:'Filtered transition swell'};
 // cutoff, resonance, envelope amount, filter decay, amp attack, decay,
 // sustain, release, chorus, delay, reverb, base, amp level, drive, lock depth.
 const sets={
 1:[34,3,64,32,3,55,48,15,0,0,8,0,53,hard?16:4,1],
 2:[p.cut-7,hard?16:8,hard?91:79,33,0,32,53,8,0,0,0,0,83,p.drive,5],
 7:[p.cut,12,dub?85:78,dub?44:27,0,dub?40:29,dub?32:22,dub?36:15,dub?11:8,dub?82:p.wet+12,dub?60:p.wet,18,67,p.drive*.5,8],
 8:[p.cut+9,hard?14:7,76,31,2,38,53,mel?27:13,mel?16:5,p.wet+5,p.wet-5,23,58,p.drive*.55,5],
 9:[p.cut-5,4,65,62,47,73,77,57,20,p.wet*.55,p.wet+13,29,33,p.drive*.15,4],
 10:[p.cut+6,9,83,23,0,23,12,10,0,p.wet+3,p.wet*.6,22,49,p.drive*.4,6],
 11:[p.cut-13,3,64,55,36,68,73,42,8,p.wet*.35,p.wet+4,16,28,p.drive*.2,2],
 12:[p.cut+17,8,72,17,0,22,9,11,0,p.wet*.5,p.wet*.7,34,43,p.drive*.7,7],
 13:[p.cut+2,12,82,24,0,27,21,11,0,p.wet*.7,p.wet*.55,28,40,p.drive*.55,8],
 14:[p.cut+3,6,70,62,32,53,50,47,10,p.wet+7,p.wet+16,30,30,p.drive*.4,6]};
 for(const i of melodicRoles){const t=song.tracks[i],m=assigned[i],v=Object.fromEntries(keys.map(k=>[k,t.recipe.params[k]])),a=sets[i],low=i<=2;
  const ids=[74,75,76,79,87,89,90,91,92,93,94,83,96,104];ids.forEach((id,k)=>v[id]=j(a[k],a[k]===0?0:k===12?2:3));v[78]=i===9||i===11?26:0;v[80]=0;v[81]=v[91];v[82]=0;v[84]=127;v[95]=low?64:j([64,64,64,64,64,64,64,64,70,58,59,64,73,54,69][i],p.spread/2|0);v[97]=1;v[98]=1;v[88]=127;v[101]=industrial&&i===12?6:0;v[102]=0;v[96]=Math.min(v[96], [100,42,74,62,47,48,53,54,48,28,38,23,35,31,24][i]);v[104]=Math.min(v[104],industrial?30:hard?24:12);v[91]=Math.min(v[91],i===9||i===11?37:i===14?32:dub&&i===7?20:12);v[80]=i===9||i===11?45:0;v[83]=low?0:Math.max(v[83],18);
  if(m===0){let strength=i===1?0:i===7?18:i===12?p.bright*.75:p.bright*.45;Object.assign(v,{33:i===12?3:0,34:3,35:i===1?3:i===12?11:pick([3,7,11]),36:0,37:63,38:0,39:i===1?0:j(i===12?20:hard?12:3,2),40:0,41:1,43:0,44:j(i===12?18:32),45:0,46:j(strength,strength?3:0),47:0,48:j(28),49:0,50:0,51:0,52:1,53:1,54:0,55:1,56:1,58:64,59:64,60:64,61:64,62:64,63:64,64:64,65:64,66:64,67:64,68:64,69:64,70:0,71:0,72:0});}
  if(m===1){const wave=i===2?(dub||minimal?0:hard?82:62):i===7?42:i===11?12:54;Object.assign(v,{33:64,34:wave===0?0:j(wave,3),35:0,36:50,37:i===2&&hard?j(8):0,38:100,39:64,40:i===2?0:j(wave,3),41:0,42:50,43:0,44:i===2?0:j(22,3),45:0,46:low?0:3,47:1,48:0,49:0,50:20,51:i===13&&industrial?7:0,52:0,53:127,54:0,55:0,56:64,57:64});}
  if(m===3){Object.assign(v,{33:64,34:j(p.swarm+(i===9?5:0),3),35:j(i===14?65:72,5),36:j(i===9?53:70,5),37:j(i===9?55:42,4),38:2,39:j(i===9?12:5,2),40:i===14&&industrial?6:0});}
  t.machine=machines[m];t.recipe={engine:m,params:v};t.soundDesign=labels[i];t.presetName=('TTW '+String(i+1).padStart(2,'0')+' '+roles[i]).toUpperCase().slice(0,16).trimEnd();for(const [cc,id] of [[16,74],[17,75],[81,104],[30,93],[31,94]])t.cc[cc]=v[id];t.mod=Math.round(a[14]*complex);
 }
 // Composed motifs: choose a rhythm family once, then develop it per section.
 const root=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),scale=song.harmonyScale?.notes||Fscale(song.genre),pc=(d,base)=>base+root+Layout.degree(scale,d),bassRoot=30+(root+6)%12;
 const mk=(step,pitches,vel,len,micro=0)=>({step,pitches:Array.isArray(pitches)?pitches:[pitches],vel,len:Math.min(len,song.steps-step-.15),micro});
 const motif=pick([[0,0,2,4],[0,2,0,4],[0,4,2,0],[0,0,4,2],[0,2,4,2],[0,4,0,2]]),rhythms={bass:pick(g.bass),stab:pick(g.stab),lead:pick(g.lead),arp:pick(g.arp)};
 const progress=mel?pick([[0,0,5,3],[0,3,5,4],[0,5,3,4]]):det?pick([[0,0,0,3],[0,0,3,0],[0,0,0,0]]):[0,0,0,0];
 const voicing=dub||det?pick([[0,2,4,6],[0,2,6],[0,4,6]]):hard||industrial?pick([[0,4],[0,2,4]]):pick([[0,2,4],[0,4,9]]);
 const drumIndices=[0,3,4,5,6,15],drums=drumIndices.map(i=>song.tracks[i].notes.map(x=>({...x,pitches:[...x.pitches]})));
 const arrangements={Detroit:[[0,4,6,9,13],[0,2,3,4,5,6,7,15],[7,8,9,11,14],[0,2,4,6,7,10,14],[0,2,3,4,5,7,8,12,15],[0,1,4,5,13]],'Hard Techno':[[0,4,6,13],[0,1,3,4,5,6,12],[7,8,9,11,14],[0,2,4,6,10,14,15],[0,1,3,4,5,7,12,15],[0,2,4,5,13]],'Dub Techno':[[0,4,7,9],[0,2,4,5,6,7],[7,8,9,11,14],[0,2,4,7,10,13],[0,2,3,4,5,7,12],[0,1,4,5,7,15]],'Classic Techno':[[0,4,6,13],[0,2,3,4,5,6,7],[7,8,9,11,14],[0,2,4,6,10,14,15],[0,2,3,4,5,7,8,12],[0,1,4,5,15]],'Hypnotic Techno':[[0,4,6,13],[0,2,4,5,6,10,15],[7,8,9,11,14],[0,1,4,6,10,13],[0,2,3,4,5,10,12,15],[0,1,4,5,13]],'Industrial Techno':[[0,4,6,12],[0,1,3,4,5,6,12],[7,8,9,11,14],[0,2,4,6,10,13,14],[0,1,3,4,5,7,12,15],[0,2,4,5,13]],'Minimal Techno':[[0,4,6],[0,2,4,5,7],[7,8,9,11,14],[0,2,4,10,13],[0,2,3,4,5,12,15],[0,1,4,6]],'Melodic Techno':[[0,4,6,9],[0,2,3,4,5,7,10],[7,8,9,11,14],[0,2,4,6,7,10,13],[0,2,3,4,5,7,8,15],[0,1,4,5,12]]};
 const repeat={Detroit:[4,8,4,4,8,4],'Hard Techno':[4,8,2,4,8,4],'Dub Techno':[8,12,8,4,12,8],'Classic Techno':[4,8,4,4,8,4],'Hypnotic Techno':[4,12,4,8,12,4],'Industrial Techno':[4,8,4,4,8,4],'Minimal Techno':[8,12,4,4,8,8],'Melodic Techno':[4,8,8,4,8,4]};
 song.sections.forEach((sec,k)=>{sec.tracks=(arrangements[song.genre]||arrangements['Classic Techno'])[k];sec.loops=(repeat[song.genre]||repeat['Classic Techno'])[k];sec.notes=Array.from({length:16},()=>[]);
  // Retain the drum timbre recipes, keep kick fixed, vary the other drum patterns.
  for(let di=0;di<drumIndices.length;di++){const i=drumIndices[di];if(!sec.tracks.includes(i))continue;let used=new Set();for(const a of drums[di]){let st=a.step,beat=st%16;if(i!==0){if((k===0||k===5)&&(i===4||i===6)&&r()<.25)continue;if(i===6||i===15){if(k===3||k===4)st=Math.floor(st/16)*16+((beat+(k===4?1:3))%16);if(minimal&&r()<.35)continue;}if(i===4&&k===4&&r()<.18)st=Math.floor(st/16)*16+((beat+2)%16);}
    if(used.has(st))continue;used.add(st);sec.notes[i].push(mk(st,a.pitches,a.vel,a.len,a.micro));}if(!sec.notes[i].length)sec.notes[i].push(mk(i===4?2:7,drums[di][0].pitches,65,.4));}
  for(let b=0;b<song.bars;b++){const off=b*16,phrase=b%4,degree=progress[phrase],last=b===song.bars-1;
   // Avoid over-low sub and out-of-register chord roots; chord tones share the same degree.
   let chordNotes=voicing.map(d=>pc(d+degree,48));while(chordNotes.some(x=>x>76))chordNotes=chordNotes.map(x=>x>76?x-12:x);chordNotes=[...new Set(chordNotes)].sort((a,b)=>a-b);
   const add=(i,s,pitch,vel,len)=>{if(!sec.tracks.includes(i))return;let step=off+s;if(s<0||s>15||sec.notes[i].some(x=>x.step===step))return;sec.notes[i].push(mk(step,pitch,vel,len,i<=2?0:n(-2,2)/100));};
   const shifted=(arr,delta=0)=>arr.map(x=>(x+delta+16)%16).sort((a,b)=>a-b);
   const bassSteps=k===3?shifted(rhythms.bass,1):k===4&&last?shifted(rhythms.bass,2):rhythms.bass;
   for(let s of [2,6,10,14])add(1,s,bassRoot,j(66,3),hard?1.25:dub?1.4:1.1);
   bassSteps.forEach((s,jj)=>{let d=hard||dub||hyp||minimal||industrial?(last&&jj===bassSteps.length-1&&k===4?4:0):motif[jj%4];let pitch=bassRoot+Layout.degree(scale,(d+degree)%7);while(pitch>45)pitch-=12;add(2,s,pitch,j(jj===0?99:85,4),p.gate)});
   let stabs=k===2?rhythms.stab.slice(0,1):k===4&&last?shifted(rhythms.stab,2):rhythms.stab;
   stabs.forEach((s,jj)=>{if(dub&&jj>0&&(phrase===1||k===5))return;add(7,s,chordNotes,j(jj===0?83:72,4),dub?1.1:hard?.45:mel?1.5:.7)});
   let leads=k===2?rhythms.lead.slice(0,Math.max(1,rhythms.lead.length-1)):k===4?shifted(rhythms.lead,1):rhythms.lead;
   leads.forEach((s,jj)=>{if(sec.notes[7].some(x=>Math.abs(x.step-(off+s))<1))return;add(8,s,pc(degree+motif[(jj+(last?1:0))%4],60),j(77,4),mel?1.45:hard?.6:.75)});
   if(b%2===0){add(9,0,pc(degree+4,60),58,Math.min(7.5,song.steps-off-.15));add(11,0,pc(degree,48),54,Math.min(7.5,song.steps-off-.15));}
   let arps=k===3?shifted(rhythms.arp,2):k===4&&last?shifted(rhythms.arp,1):rhythms.arp;arps.forEach((s,jj)=>{if(sec.notes[7].some(x=>x.step===off+s))return;add(10,s,pc(degree+motif[jj%4],60),j(jj%2?63:73,4),dub?.55:.35)});
   for(let s of industrial?[3,11,15]:minimal?[11]:k===4?[6,14]:[7,15])add(12,s,pc(4,60),j(63,4),.35);
   for(let s of minimal||dub?[9]:k===3?[3,11]:[5,13])add(13,s,pc(degree,48),j(62,4),.45);
   if(last)add(14,12,pc(degree+4,60),57,2.5);
  }
  // Guarantee intentional nonempty active roles, not phantom tracks in the guide.
  for(const i of sec.tracks){if(!sec.notes[i].length)addFallback(sec,i,mk,pc);sec.notes[i].sort((a,b)=>a.step-b.step)}
 });
 // All-track view is explicitly a composite; actual playback uses independent section notes.
 for(let i=0;i<16;i++){let source=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=source?structuredClone(source.notes[i]):[];}
 song.composition={rhythms,motif,progress,voicing};song.kitFX={delayTime:g.fx[0],feedback:g.fx[1],delayHP:g.fx[2],delayLP:g.fx[3],reverbDecay:g.fx[4],reverbVolume:100,delayVolume:100,chorusVolume:100,chorusDepth:mel||det?22:12,masterDrive:0,patternVolume:90};
 song.soundDesignProfile=g.focus;song.soundDesignVersion=4;return Composition.apply(Patch.apply(Mix.apply(Voice.voice(song,r))));
}
function Fscale(genre){return (root.Forge||(typeof require==='function'?require('./engine'):null)).genres[genre].scale}
function addFallback(sec,i,mk,pc){sec.notes[i].push(mk(i===8?9:3,pc(0,i<=2?36:60),60,.45))}

function plan(song){if([2,3,4,5,6].includes(song.soundDesignVersion)&&ready(song))return song;const r=random(((song.soundSeed??song.seed)^0x9e3779b9)>>>0),n=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[n(0,a.length-1)],hard=/Hard|Industrial/.test(song.genre),dub=/Dub/.test(song.genre),complex=Math.max(0,Math.min(100,song.complexity))/100;
 song.soundSource='procedural';song.tracks.forEach((t,i)=>{let m=pick(options[i]); // ensure four machines occur even in a particular seed
 if(i===0)m=2;if(i===1)m=0;if(i===2)m=1;if(i===7)m=3;
 const low=i<=2,hat=i===4||i===5,drum=m===2,pad=[9,11,14].includes(i),chord=i===7,metal=i===12;
 let v={73:0,74:low?n(35,83):hat?n(92,124):n(dub?35:57,102),75:n(0,low?12:25),76:64,77:0,78:0,79:28,80:0,81:12,82:0,83:0,84:127,85:1,86:0,87:pad?n(20,45):0,88:127,89:i===0?n(35,49):i===4?n(9,20):i===5?n(32,50):pad?n(48,68):n(18,45),90:drum?0:pad?n(65,90):low?n(35,60):n(20,45),91:pad?n(25,45):low?n(4,12):n(8,25),92:pad||chord?n(8,26):0,93:low||hat?0:Math.min(85,Math.max(0,t.cc[30]||0)),94:i===0?0:i===1?n(3,12):Math.min(80,t.cc[31]||0),95:low?64:n(50,78),96:[100,62,78,62,47,48,53,57,56,39,48,36,48,42,38,48][i],97:drum?0:1,98:1,99:0,100:0,101:0,102:0,103:0,104:Math.min(65,Math.max(0,t.cc[81]||0)),105:0,106:0,29:64,30:64,31:64};
 if(i===0){v[74]=115;v[89]=n(44,57);v[104]=hard?n(25,45):n(3,16);v[93]=v[94]=0}
 if(i===1){v[74]=n(27,44);v[76]=64;v[89]=n(47,66);v[91]=n(14,23);v[94]=n(6,16)}
 if(i===2){v[74]=n(39,66);v[76]=n(75,88);v[79]=n(24,42);v[94]=0}
 if(m===0){Object.assign(v,{33:pick([0,1,3]),34:3,35:low?pick([3,4]):pick([3,4,5,6,8,11]),36:0,37:low?63:n(56,70),38:low?0:n(0,8),39:low?n(0,9):n(5,hard?42:22),40:low?0:64,41:1,43:0,44:n(18,52),45:0,46:low?n(12,25):n(25,65),47:0,48:n(15,48),49:0,50:low?n(0,15):n(18,55),51:0,52:1,53:1,54:0,55:1,56:1,58:64,59:64,60:64,61:64,62:64,63:64,64:64,65:64,66:64,67:64,68:64,69:64,70:127,71:127,72:127});}
 if(m===1){Object.assign(v,{33:64,34:low?n(10,32):n(18,90),35:0,36:64,37:n(0,low?10:30),38:105,39:64,40:n(10,80),41:0,42:64,43:n(0,18),44:low?n(10,38):n(30,64),45:0,46:low?0:n(0,14),47:1,48:0,49:0,50:20,51:low?0:n(0,12),52:0,53:127,54:0,55:0,56:64,57:64});}
 if(m===2){const kick=i===0,clap=i===3;Object.assign(v,{33:64,34:kick?n(15,31):n(0,7),35:kick?n(38,65):n(0,10),36:kick?n(0,8):n(0,22),37:pick([0,1,2]),38:kick?0:n(0,30),39:0,40:0,41:n(8,38),42:0,43:kick?64:n(72,95),44:kick?n(0,12):hat?n(28,68):n(15,50),45:n(8,32),46:0,47:kick?64:n(68,96),48:kick?0:n(15,55),49:0,50:kick?n(12,25):n(18,45),51:hat?n(65,95):clap?n(35,60):n(15,45),52:n(75,110),53:kick?0:hat?(i===4?n(10,22):n(31,50)):n(23,42),54:kick?0:hat?n(78,108):clap?n(65,95):n(18,50),55:kick?n(12,24):n(10,30),56:kick?n(36,53):hat?n(5,20):n(12,38),57:kick?n(105,120):hat?n(0,14):clap?n(5,22):n(30,70),58:0,59:1,60:0,61:0,62:0});}
 if(m===3){Object.assign(v,{33:64,34:n(9,32),35:n(25,87),36:n(25,87),37:n(40,85),38:2,39:n(5,Math.max(6,Math.round(36*complex))),40:n(0,8)});}
 // Modulation complexity controls per-step filter variation (native p-locks).
 t.machine=machines[m];t.presetName=('TTW '+String(i+1).padStart(2,'0')+' '+roles[i]).toUpperCase().slice(0,16).trimEnd();t.recipe={engine:m,params:v};delete t.presetBytes;delete t.presetVersion;
 t.cc[16]=v[74];t.cc[17]=v[75];t.cc[81]=v[104];t.cc[30]=v[93];t.cc[31]=v[94];t.mod=i===0?0:Math.round((low?6:metal?15:12)*complex);
 });return refine(song)}
function validateRecipe(t,i){check(t.recipe&&Number.isInteger(t.recipe.engine)&&options[i].includes(t.recipe.engine)&&machines[t.recipe.engine]===t.machine,'Invalid original sound machine T'+(i+1));check(typeof t.presetName==='string'&&/^(?:TTW [ -~]{1,12}|TF [ -~]{1,13})$/.test(t.presetName),'Invalid generated name');const v=t.recipe.params,expected=[...keys,...Object.keys(syn[t.recipe.engine]).map(Number),...(v&&Object.hasOwn(v,13)?lfoKeys:[])];check(v&&Object.keys(v).length===expected.length&&expected.every(id=>Object.hasOwn(v,id)&&Number.isInteger(v[id])&&v[id]>=0&&v[id]<=127),'Invalid generated parameter map T'+(i+1));check(v[73]===0&&v[30]===64&&v[31]===64&&(Object.hasOwn(v,13)?([7,9,11,13,14].includes(i)&&v[13]===67&&v[17]===0&&v[25]===0&&v[29]>=64&&v[29]<=68):v[29]===64),'Unsupported filter or modulation route');return true}
function ready(song){try{return song.soundSource==='procedural'&&song.tracks.length===16&&song.tracks.every(validateRecipe)}catch(e){return false}}
// No handmade header/version conversion: find an ordinary initialized FM Tone
// sound in an empty pattern read from the actual device. Unmapped bytes retained.
function findBase(payload,version){N.validate(payload);if(N.hasNotes(payload))return null;for(let i=0;i<16;i++){try{let p=B.preset(payload.slice(89148+i*359,89148+(i+1)*359),version);if(p.name==='PRESET '+(i+1)&&p.machine==='FM Tone'&&p.bytes[245]===0)return p}catch(e){}}return null}
function materialize(song,base,version){check(ready(song),'Invalid original sound plan');check([2,3].includes(version),'Unsupported preset layout');let init=B.preset(base.bytes,version);check(/^PRESET (?:[1-9]|1[0-6])$/.test(init.name)&&init.machine==='FM Tone'&&init.bytes[245]===0,'Need a current-format initialized FM Tone sound');for(let i=0;i<16;i++){let t=song.tracks[i],b=Uint8Array.from(init.bytes),v=view(b);t.presetName=t.presetName.toUpperCase().trimEnd();b.fill(0,12,28);b.set(new TextEncoder().encode(t.presetName),12);v.setUint32(8,0);b.fill(0,28+2*33,28+2*73);b[244]=t.recipe.engine;for(let [id,value] of Object.entries(t.recipe.params))v.setUint16(28+2*Number(id),value*256);let p=B.preset(b,version);check(p.machine===t.machine&&p.name===t.presetName,'Generated metadata mismatch');t.presetBytes=p.bytes;t.presetVersion=version}return song}
function describe(t){return Object.entries(t.recipe.params).filter(([id])=>common[id]||syn[t.recipe.engine][id]||lfo[id]).map(([id,value])=>({id:Number(id),name:common[id]||syn[t.recipe.engine][id]||lfo[id],value}));}
function describePreset(t){if(!t.presetBytes)return [];const b=Uint8Array.from(t.presetBytes),v=view(b),m=b[244];return Array.from({length:107},(_,id)=>({id,name:common[id]||syn[m]?.[id]||lfo[id]||`Unmapped word ${id}`,value:v.getUint16(28+id*2),known:!!(common[id]||syn[m]?.[id]||lfo[id])}));}
const Layout=root.Forge||(typeof require==='function'?require('./engine'):null);
const planPhysical=song=>Layout.canonical(song,()=>plan(song));
const readyPhysical=song=>{if(song.trackLayout!==Layout.layoutId)return ready(song);try{return song.soundSource==='procedural'&&song.tracks.length===16&&song.tracks.every((t,i)=>validateRecipe(t,Layout.order[i]))}catch(e){return false}};
// Materialize in canonical space so internal recipe validation is unchanged. The
// final relayout also updates generated name bytes to the actual track number.
root.ForgeSynth={plan:planPhysical,ready:readyPhysical,validateRecipe:(t,i)=>validateRecipe(t,Layout.order[i]),findBase,materialize:(song,base,version)=>Layout.canonical(song,()=>materialize(song,base,version)),describe,describePreset};if(typeof module!=='undefined')module.exports=root.ForgeSynth;
})(typeof window!=='undefined'?window:globalThis);

/* Original machine recipes. The plan is playable only after binding it to
 * matching, checked initialization records. Never convert a sound record
 * between machines or populate unknown words from a generic patch. */
(function(root){
'use strict';
const F=root.Forge||require('./engine'),B=root.ForgeLibrary||require('./library');
const S=root.ForgeSynth||require('./synth'),C=root.ForgeComposition||require('./composition');
const H=root.ForgeHarmony||require('./harmony'),D=root.ForgeTechnoDesign||require('./techno-design');
const Styles=root.StyleRules||require('./style-rules');
const Rhythm=root.Rhythms||require('./Resources/rhythms');
const FM=root.FMAlternatives||require('./Resources/fm-alternatives');
const {profiles}=root.SynthesisRules||require('./Resources/synthesis');
const check=(v,msg)=>{if(!v)throw Error(msg);};
const tag=i=>'T'+String(i+1).padStart(2,'0');
const clamp=(x,a=0,b=127)=>Math.round(Math.min(b,Math.max(a,x)));
// One independent stream per role. Choices for the other fifteen parts and
// the composer's phrase seed survive an isolated sound reroll.
function stream(seed,i){
 let x=Math.imul(seed^(i+1)*0x9e3779b1,0x85ebca6b);
 x=Math.imul(x^(x>>>16),0xc2b2ae35);
 return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
}
const drumRoles=['kick','clap','snare','closed','open','conga','rim','wood','tom','plate','ride','shaker','tail'];
function target(p,i){
 return ['kick',p.backbeat,'closed','open',p.percussion,p.metal,p.extra,p.bass,'tail',
  p.chord,p.lead,p.bed,'pluck','drone',p.answer,'sweep'][i];
}
function topology(name,i){
 if(name==='wood'&&i>=9)return 0;
 if(drumRoles.includes(name)||i<7&&name==='iron')return 2;
 if(['stack','halo','strings','brass'].includes(name))return 3;
 if(['acid','sub','rolling','saw','pulse','bleep','air','sweep','drone','mist'].includes(name))return 1;
 return 0;
}
// FM Drum. Independent body, noise and pitch envelopes let a short click
// precede a lower ringing core. Fixed AHD hold keeps the gaps predictable.
function drum(v,kind,p,feel,trim,accent){
 const {body,hit,drive,closed,open}=p;
 const edge=clamp(drive*.6);
 // tune, sweep time/depth, FM A/B, fold, noise base/level, body level,
 // transient, tail. The two hat voices share a spectrum and differ in time.
 const shapes={
  kick:[33,20,51,13,3,edge,24,0,105,hit,body],
  tail:[33,13,14,10,3,edge,24,6,119,0,100],
  clap:[65,2,4,23,14,4,44,95,16,19,open-4],
  snare:[54,9,22,37,18,8,38,83,54,31,open],
  closed:[78,0,0,48,36,4,83,87,9,15,closed],
  open:[78,0,0,48,36,4,83,85,12,12,open],
  conga:[55,10,19,32,11,2,47,13,90,21,34],
  tom:[47,13,23,24,7,2,34,9,89,22,39],
  rim:[69,3,11,42,13,6,48,20,72,38,19],
  wood:[63,6,14,25,10,3,44,8,77,28,24],
  plate:[75,3,5,64,45,20,70,39,56,18,26],
  iron:[60,5,12,51,38,24,58,28,81,28,21],
  ride:[76,0,0,59,48,7,80,65,37,25,open+8],
  shaker:[77,0,0,17,24,0,74,87,4,6,closed+4]
 };
 const [tune,time,depth,a,b,fold,base,noise,level,transient,decay]=shapes[kind];
 const low=kind==='kick'||kind==='tail',metal=['ride','plate','iron','closed','open'].includes(kind);
 const tail=clamp(decay-trim+feel,8,112);
 Object.assign(v,{
  33:tune,34:time?time+feel:0,35:depth?depth+accent:0,36:fold,37:metal?2:0,38:metal?edge:0,
  39:0,40:0,41:low?11:clamp(tail*.55),42:0,43:metal?91:64,44:a+accent,45:10,46:0,
  47:metal?77:64,48:b,49:low?3:0,50:low?16:24,51:base,52:metal?84:104,
  53:low?12:tail-2,54:noise,55:transient?transient+accent:0,
  56:low?tail:clamp(tail*(noise>level ? .54 : .9)),57:level,58:0,59:1,60:0,61:0,62:0,
  74:low?105:metal?113:96,75:4,76:64,79:17,83:low?0:metal?45:22,
  87:0,88:low?4:1,89:low?tail-8:tail,90:0,91:5,96:low?98:91,97:0,
  104:low?drive:kind==='iron'||kind==='plate'?drive+7:edge
 });
 if(low)return 'A brief falling pitch supplies the attack. Keep the body shorter at faster tempos and compare the next bass entrance with the kick soloed.';
 if(kind==='clap'||kind==='snare')return 'A brief tuned impact leads a wider burst of filtered noise. Compare the tonal center against the backbeat hiss.';
 if(kind==='open'||kind==='closed')return 'Use matching bright noise bands. The open hat outlasts the closed tick while leaving room before the next accent.';
 if(metal)return 'Unequal operator ratios create an irregular metallic spectrum. A short modulation attack leads the quieter noise tail.';
 return noise>level?'Use filtered noise with very little pitched body to articulate the smaller subdivisions.':
  'A falling pitched core answers the backbeat. Short modulation and noise tails keep adjacent strikes distinct.';
}
// FM Tone. Ratio codes from patch-lab.js. Let modulation die before the amp
// so the sustained note resolves to a simpler pitch after the initial edge.
function fm(v,kind,p,feel,accent){
 const key=kind==='keys',iron=kind==='iron',low=kind==='elastic',organ=kind==='organ';
 const index=low?14:key?36:iron?p.timbre+8:organ?22:p.timbre;
 Object.assign(v,{33:iron?3:0,34:3,35:iron?11:low?3:7,36:0,37:63,38:0,
  39:iron?17:key?4:0,40:0,41:1,43:0,44:(low?15:key?18:iron?10:24)+feel,
  45:organ?18:0,46:index+accent,47:0,48:13,49:0,50:iron?17:0,
  51:0,52:1,53:1,54:0,55:1,56:1,58:64,59:64,60:64,61:64,62:64,63:64,64:64,65:64,
  66:64,67:64,68:64,69:64,70:18,71:18,72:18});
 return iron?'A brighter operator ratio and feedback sharpen a short metallic strike above the bass.':
  organ?'Hold some modulation through the gate to keep the organ color present between attacks.':
  'Let the modulator decay before the amplifier. Listen for a clear pitch behind the brief brighter attack.';
}
function wave(v,kind,feel,accent,depth,up){
 const noise=kind==='air'||kind==='sweep',soft=['sub','bleep','drone'].includes(kind);
 const doubled=kind==='echo'||kind==='mist',w=soft?0:kind==='pulse'?120:kind==='rolling'?34:80;
 Object.assign(v,{33:64,34:w,35:0,36:50,37:50,38:noise?0:112,39:64,40:doubled?40:0,
  41:0,42:50,43:50,44:doubled?26:0,45:0,46:doubled?3:0,47:1,48:noise&&up?19:0,49:0,
  50:noise?71+feel:18,51:noise?94+accent:0,52:noise?28:0,53:noise?90:127,54:0,55:0,56:64,57:64});
 if(noise){
  Object.assign(v,{76:up?91+depth*3:100,78:up?39+feel:0,79:up?33:47+feel,80:0,
   87:up?18:0,89:up?61:48,90:up?48:0,91:16});
  return up?'Mute both oscillators. Let the noise and filter swell together into the transition.':
   'Mute both oscillators. The cutoff falls through a fading noise burst for a descending transition.';
 }
 if(kind==='echo')return 'Close the low-pass after a brief chord attack. Let a strong delay send carry the harmony between written stabs.';
 return soft?'One stable oscillator keeps the pitch center distinct. Use the gate and amplifier to shape its duration.':
  doubled?'Blend a quieter second oscillator with a little drift behind the foreground.':
  'Start with a harmonically rich primary oscillator. Shorten the filter decay to make separate attacks clearer.';
}
function swarm(v,kind,p,feel,depth){
 const bed=kind==='halo'||kind==='strings';
 Object.assign(v,{33:64,34:p.spread+feel,35:80,36:bed?40:80,37:bed?53:34,38:2,
  39:(bed?9:3)+depth*(bed?4:2),40:0});
 return 'Keep the central oscillator audible inside the detuned ensemble. Gentle animation adds motion without stacking kit voices.';
}
function acid(v,r,song){
 // Same three bounded targets, articulation and mapped controls as
 // techno-design.js. Keep drive and resonance stable as complexity changes.
 const [variant,wave,cut,res,drive,glide]=[
  ['Classic saw squelch',80,40,91,18,28],['Hollow square acid',120,43,100,24,32],
  ['Driven saw acid',80,36,99,39,35]
 ][Math.floor(r()*3)];
 const {env,decay}=D.acidContour(variant,song.complexity);
 Object.assign(v,{34:wave,38:120,47:0,74:cut,75:res,76:env,79:decay,80:0,81:14,83:12,
  87:0,88:127,89:49,90:76,91:7,93:9,95:64,96:112,99:64,100:glide,104:drive});
 const why='One Wavetone oscillator feeds a resonant low-pass. Short positive envelope motion and brighter accented trigs separate the hits. Overlap gates for legato glide.';
 return {variant,why,acidVoice:{wave:wave===80?'Saw target':'Square target',filter:'Lowpass 4',playMode:'MONO LEGATO',
  portamento:'ON / LEGATO ONLY / GLIDE / CONSTANT TIME',glideRaw:glide,velocity:'LIN',arp:'OFF',why}};
}
function machinesFor(genre,indices){
 const p=profiles[genre];
 return [...new Set(indices.map(i=>B.machines[topology(target(p,i),i)]))];
}
// Compare a control that actually shapes this voice. Cutoff alone can be
// overridden by the sequence. Never get contrast by boosting the output.
function variationField(i,{engine,params:v,acidVoice}){
 if(engine===0)return 46; // FM Tone modulator A level
 if(engine===1)return acidVoice?79:v[38]===0?50:37; // filter decay, noise decay or phase distortion
 if(engine===2)return i===0?35:i===8?36:v[54]>v[57]?51:44; // sweep, fold, noise base or FM
 return 37; // Swarmer mix
}
function variedValue(id,value,offset){
 return id===79?clamp(value+offset,14,60):clamp(value+offset,2,126);
}
function vary(i,recipe,offset){
 if(offset===undefined)return recipe;
 check(Number.isInteger(offset)&&Math.abs(offset)>=10&&Math.abs(offset)<=16,
  tag(i)+' has an invalid scratch variation.');
 const id=variationField(i,recipe),v=recipe.params;
 v[id]=variedValue(id,v[id],offset);
 // Pair the spectral change with a smaller motion in the same machine.
 if(recipe.engine===0)v[44]=clamp(v[44]+offset/4,4,100);
 if(recipe.engine===3)v[34]=clamp(v[34]+offset/4,1,40);
 if(recipe.engine===2&&i===0)v[34]=clamp(v[34]+offset/6,14,24);
 recipe.variation=offset;
 return recipe;
}
function designFor(song,i,machine,soundSeed=song.soundSeed??song.seed,alternative=false,variation,phrased=machine==null){
 const p=profiles[song.genre];
 check(p&&Number.isInteger(i)&&i>=0&&i<16,'Unknown synthesis style or role.');
 check(Number.isInteger(soundSeed)&&Number.isFinite(song.complexity)&&song.complexity>=0&&song.complexity<=100,
  'Invalid sound seed or modulation depth.');
 const kind=target(p,i),preferred=topology(kind,i);
 const engine=machine==null?preferred:B.machines.indexOf(machine);
 check(engine>=0,tag(i)+' has no supported native audio machine.');
 const r=stream(soundSeed,i),depth=Math.round(song.complexity/25);
 // Mildly bias both the decay and the spectral edge toward the central setting.
 const feel=Math.round(2*(r()+r()-1)),accent=Math.round(3*(r()+r()-1));
 const trim=clamp(((song.bpm??F.genres[song.genre].bpm)-F.genres[song.genre].bpm)/3,0,5);
 const low=i===0||i===7||i===8,bed=i===11||i===13,stab=i===9,short=i===12||i===14;
 const cut=p.cutoff+(low?-11:bed?-7:short?6:0)+accent;
 const release=bed?clamp(16+p.room/2):short?5:low?5:stab?11:12;
 const decay=bed?69:short?22:low?35:stab?36:39;
 const v={29:64,30:64,31:64,
  74:cut,75:low?8:bed?5:13,76:bed?69:short?83:79,78:bed?23:0,
  79:decay+feel-trim-7,80:bed?44:0,81:release,82:0,83:low?0:bed?33:24,84:127,
  87:bed?24+feel:0,88:127,89:decay+feel-trim,90:bed?74:short?9:low?57:29,91:release,
  92:bed?11:stab?6:0,93:low||i<7?0:clamp(p.echo*(stab?1:bed ? .36 : .62)),
  94:low?0:clamp(p.room*(i<7 ? .35 : bed?1.2:1)),
  95:low?64:[64,64,59,69,57,74,53,64,64,64,68,60,61,66,55,70][i],
  96:low?105:bed?86:93,97:1,98:1,99:0,100:0,101:0,102:0,104:p.drive};
 // A foreign drum/pitched machine can be used for an imported role. Keep
 // the original topology. Avoid claiming an acid or kick reconstruction
 // on a machine that cannot follow its intended algorithm.
 const up=kind==='air'||r()<.65;
 let variant=kind==='sweep'?(up?'noise rise':'noise fall'):kind,acidVoice;
 let why;
 if(engine===2){
  const shape=drumRoles.includes(kind)||kind==='iron'?kind:low?'tom':'rim';
  why=drum(v,shape,p,feel,trim,accent);
  if(i===8){
   const rp=D.rumbleProfiles[song.genre];
   Object.assign(v,{36:rp.fold,49:34,54:rp.noise,56:rp.body,57:119,74:rp.cut,75:6,
    87:rp.attack,88:0,89:112,90:rp.sustain,91:12,93:rp.delaySend,94:rp.wet,96:111,97:1,104:rp.drive});
   why='Remove the second click and slow the amplifier attack. Feed this darker body into shared returns after the kick.';
  }
 }else{
  if(engine===0)why=fm(v,kind,p,feel,accent);
  if(engine===1)why=wave(v,kind,feel,accent,depth,up);
  if(engine===3)why=swarm(v,kind,p,feel,depth);
  if(kind==='elastic')Object.assign(v,{74:52+accent,76:80,79:24+feel,89:39+feel,90:60});
  if(kind==='rolling')Object.assign(v,{76:84,79:24+feel,89:30+feel,90:34,91:4});
  if(kind==='sub')Object.assign(v,{74:72+feel,75:3,76:64,90:73,104:2});
  if(kind==='keys')Object.assign(v,{79:24+feel,89:46+feel,90:34,91:12,96:100,104:5});
  if(kind==='echo')Object.assign(v,{75:22,76:87,79:19+feel,89:29+feel,90:12,91:11,104:4});
  if(kind==='bleep')Object.assign(v,{75:3,76:66,79:12,89:14+feel,90:0,91:3,104:1});
  if(kind==='iron')Object.assign(v,{75:19,76:85,79:15+feel,89:22+feel,90:9,91:6,104:clamp(p.drive+14,16,30)});
  if(kind==='halo')Object.assign(v,{78:40,79:76,87:41+feel,89:85,90:82,91:42});
  if(kind==='acid'&&engine===1)({variant,why,acidVoice}=acid(v,r,song));
 }
 if(engine!==preferred)variant='Adapted '+B.machines[engine];
 if(alternative){
  check(engine===0&&preferred!==0,tag(i)+' has an invalid FM Tone alternative.');
  ({variant,why,acidVoice}=FM.apply(v,{kind,i,p,feel,accent,depth,trim,song}));
 }
 // Same LP4 machine and mono/poly play-mode byte mappings as the existing
 // native voice editor. Leave unknown setup and performance data intact.
 const setup={245:1,246:2,324:low?2:0,331:0};
 if(acidVoice)Object.assign(setup,{251:0,324:3,325:0,326:100,327:2,328:0,329:1,330:0});
 const recipe={engine,params:v,variant,setup,why,soundSeed,
  context:{genre:song.genre,bpm:song.bpm,complexity:song.complexity}};
 // Keep pre-1.3.4 JSON recipes reproducible. Imported machines do not opt
 // into this contour, even when used as targets for a library edit.
 const envelope=phrased&&v[97]===1&&Rhythm.phraseEnvelope(song.genre,i);
 if(envelope){
  v[90]=envelope.sustain;v[91]=envelope.release;
  recipe.phrased=true;
  recipe.why+=' Let the sustained pitch carry the longer answers. Compare its release with the next attack.';
 }
 if(acidVoice)recipe.acidVoice=acidVoice;
 if(alternative)recipe.preferredMachine=B.machines[preferred];
 vary(i,recipe,variation);
 const described=S.describe({recipe});
 check(described.length===Object.keys(v).length&&described.every(f=>Number.isInteger(f.value)&&f.value>=0&&f.value<=127),
  tag(i)+' has an unsupported synthesis control or value.');
 return recipe;
}
const sameControls=(a,b)=>!!a&&Object.keys(a).length===Object.keys(b).length&&
 Object.keys(b).every(k=>Object.hasOwn(a,k)&&a[k]===b[k]);
function soundName(i,recipe){
 const mark=recipe.variation>0?'+':recipe.variation<0?'-':'';
 return ('TTW '+tag(i).slice(1)+mark+' '+recipe.variant.toUpperCase()).slice(0,16).trimEnd();
}
function pickVoice(song,i,previous){
 const base=designFor(song,i);
 if(!previous||previous.unused)return base;
 const bytes=previous.presetBytes,engine=bytes?.[244]??previous.recipe?.engine;
 // Plan against the actual previous machine even when this is a draft.
 // Keep the decision in the recipe so late binding uses the same variation.
 const target=engine===0&&base.engine!==0?designFor(song,i,'FM Tone',song.soundSeed,true):base;
 if(engine!==target.engine)return base;
 const id=variationField(i,target),pos=28+2*id,value=target.params[id];
 const old=bytes?bytes[pos]+bytes[pos+1]/256:previous.recipe.params[id];
 if(old===undefined)return base;
 const r=stream(song.soundSeed^0x7b14a193,i);
 // Allow a return to the original contour, without forcing every second
 // reroll back to it. The contrast floor is in coarse steps, not dB.
 if(Math.abs(value-old)>=8&&(!previous.recipe?.variation||r()<.35))return base;
 const delta=(r()<.5?-1:1)*(10+Math.floor(r()*7));
 for(const offset of [delta,-delta,16,-16]){
  if(Math.abs(variedValue(id,value,offset)-old)>=8)return vary(i,base,offset);
 }
 throw Error(tag(i)+' could not find a distinct sound within its design limits.');
}
function bind(t,i,initializers,version,origin){
 const source=initializers.records[t.machine];
 check(source,tag(i)+' requires an initialized '+t.machine+' track. Capture this machine before uploading.');
 const init=B.preset(source.bytes,version);
 check(init.machine===t.machine&&init.bytes[245]===0&&init.bytes[331]===0,
  tag(i)+' needs a matching initialized '+t.machine+' with the default multimode filter and arpeggiator off.');
 const b=Uint8Array.from(init.bytes),d=new DataView(b.buffer);
 b.fill(0,12,28);
 b.set(new TextEncoder().encode(t.presetName),12);
 for(const {id,value,name} of S.describe(t)){
  const off=28+2*id;
  check(d.getUint16(off)<=0x7fff,tag(i)+' cannot safely set '+name+' in this initializer.');
  d.setUint16(off,value*256);
 }
 for(const [offset,value] of Object.entries(t.recipe.setup))b[+offset]=value;
 const parsed=B.preset(b,version);
 check(parsed.name===t.presetName&&parsed.machine===t.machine,tag(i)+' failed scratch sound validation.');
 t.presetBytes=parsed.bytes;t.presetVersion=version;
 Object.assign(origin,{initialized:true,originalBytes:init.bytes,originalName:init.name,
  slot:source.sourceSlot??initializers.sourceSlot,sourceTrack:source.sourceTrack,automatic:!!source.automatic,witnessTrack:source.witnessTrack});
}
function validateTrack(t,i){
  // Draft JSON is editable. Recreate its original design decisions and
  // reject unknown controls, addresses, machines and changed values.
  const draft=t.recipe;
  check(draft?.context&&Object.hasOwn(profiles,draft.context.genre)&&Number.isInteger(draft.soundSeed),
   tag(i)+' is missing its original scratch design.');
  const alternative=draft.preferredMachine!=null;
  const expected=designFor(draft.context,i,alternative?'FM Tone':null,draft.soundSeed,alternative,draft.variation,draft.phrased===true);
  check(t.machine===B.machines[expected.engine]&&draft.engine===expected.engine&&draft.preferredMachine===expected.preferredMachine&&
   draft.phrased===expected.phrased&&
   sameControls(draft.params,expected.params)&&sameControls(draft.setup,expected.setup)&&
   t.presetName===soundName(i,expected),tag(i)+' has an invalid or modified scratch recipe. Regenerate this sound.');
  const origin=t.soundOrigin?.kind==='current'?t.soundOrigin.previous:t.soundOrigin;
  check(origin?.kind==='scratch',tag(i)+' is missing its scratch source.');
  if(t.presetBytes){
   const p=B.preset(t.presetBytes,t.presetVersion);
   check(origin.initialized&&p.machine===t.machine&&p.name===t.presetName&&
    B.preset(origin.originalBytes,p.version).machine===p.machine,tag(i)+' does not match its initialized machine.');
   for(const [id,value] of Object.entries(expected.params)){
    check(p.bytes[28+2*id]===value&&p.bytes[29+2*id]===0,tag(i)+' has changed sound parameters.');
   }
   for(const [offset,value] of Object.entries(expected.setup)){
    if(i===12&&+offset===331&&draft.arpSeed!=null&&p.bytes[331]<=4)continue;
    check(p.bytes[offset]===value,tag(i)+' has changed machine settings.');
   }
  }
  return true;
}
function setVoice(t,i,recipe){
  t.machine=B.machines[recipe.engine];t.recipe=recipe;
  t.soundVariant=recipe.variant;t.patchIntent=recipe.why;
  t.presetName=soundName(i,recipe);
  t.soundOrigin={kind:'scratch',amount:'redesign',initialized:false,originalBytes:null,originalName:null,
   originalMachine:t.machine,slot:null,sourceTrack:null,reason:recipe.preferredMachine?
    'FM Tone alternative for '+recipe.preferredMachine+'. '+recipe.why:recipe.why+' '+profiles[recipe.context.genre].goal};
  if(recipe.acidVoice)t.acidVoice=recipe.acidVoice;
  if(i!==0&&i!==8)t.melodicDesign={role:t.name,machine:t.machine,why:recipe.why,filterLock:true,
   noise:recipe.engine===1&&recipe.params[51]>0&&recipe.params[38]===0};
  for(const [cc,id] of [[16,74],[17,75],[81,104],[30,93],[31,94]])t.cc[cc]=recipe.params[id];
}
function bindDraft(song,initializers,version,required,allowTone=false){
 B.validateInitializers(initializers,version,[]);
 for(const [i,t] of song.tracks.entries()){
  const current=t.soundOrigin?.kind==='current',origin=current?t.soundOrigin.previous:t.soundOrigin;
  if(t.unused||t.presetBytes||origin?.kind!=='scratch'||!required.includes(i))continue;
  validateTrack(t,i);
  // Only fresh scratch sounds may change design. Keep imported and
  // retained sounds, note rows and voice allocations independent.
  if(allowTone&&!current&&!t.keptSound&&!initializers.records[t.machine]&&initializers.records['FM Tone']){
   setVoice(t,i,designFor(t.recipe.context,i,'FM Tone',t.recipe.soundSeed,true,t.recipe.variation,t.recipe.phrased===true));
   if(i===8&&song.rumbleDesign)song.rumbleDesign={...tail(song),trackLevel:song.rumbleDesign.trackLevel};
  }
  const draft=t.recipe;
  bind(t,i,initializers,version,current?origin:t.soundOrigin);
  if(i===12&&draft.arpSeed!=null&&song.arpInputTrack===12){
   check(Number.isInteger(draft.arpSeed),tag(i)+' has an invalid arp seed.');
   // Reuse the existing T13 encoder and its held-input check. Other voices,
   // retained records and the existing allocation decisions remain untouched.
   const voice=t.voiceUnison;
   H.performance({...song,soundSeed:draft.arpSeed},{designed:true,keep:song.tracks.flatMap((_,j)=>j===i?[]:[j])});
   t.voiceUnison=voice;
  }
  if(current)t.soundOrigin.originalBytes=t.presetBytes.slice();
 }
 return song;
}
function materialize(song,initializers,version=initializers?.version,required=song.tracks.map((_,i)=>i),allowTone=false){
 check(song?.trackLayout===F.layoutId&&song.tracks.length===16,'Invalid scratch song layout.');
 check(Array.isArray(required)&&required.every(i=>Number.isInteger(i)&&i>=0&&i<16),'Unknown scratch track.');
 return bindDraft(structuredClone(song),initializers,version,required,allowTone);
}
function tail(song){
 const rp=D.rumbleProfiles[song.genre],track=song.tracks[8],v=track.recipe.params;
 return {kind:'native reverb-fed rumble',why:track.soundOrigin.reason,onset:1,gate:rp.gate,
  wetSend:v[94],delaySend:v[93],delayTime:rp.delayTime,feedback:rp.feedback,delayHP:rp.delayHP,
  delayLP:rp.delayLP,delayVolume:100,sharedReturn:true,duckWetFX:false,ampVolume:v[96],
  trackLevel:rp.level,sourcePitch:60,sourceName:track.presetName,cutoff:v[74],
  ...(track.machine==='FM Tone'?{ampDecay:v[89]}:{bodyDecay:v[56],fold:v[36]}),drive:v[104],attack:v[87],sustain:v[90],reverbDecay:rp.decay,reverbVolume:100,
  reverbHP:3,reverbLP:64,reverbPre:3,velocity:rp.velocity};
}
function compose(song,allowArp){
 const acid=song.genre==='Acid Techno';
 if(acid||C.prefersTail(song))song.rumbleDesign=tail(song);
 else delete song.rumbleDesign;
 if(acid){
  song.transitionDesign={version:3};
  Object.assign(song.mixLevels,{0:90,7:100,8:song.rumbleDesign.trackLevel,9:34,10:31,11:20,12:26,13:20,14:33,15:23});
  // A held input is only a possible answer. Keep the T08 phrase intact.
  for(const sec of song.sections){
   for(let i=0;i<7;i++)for(const n of sec.notes[i])n.pitches=[60];
   const open=new Set(sec.notes[3].map(n=>n.step));
   sec.notes[2]=sec.notes[2].filter(n=>!open.has(n.step));
  }
 }else if(song.genre==='Detroit'){
  Object.assign(song.mixLevels,{0:90,1:58,2:44,3:43,4:46,5:32,6:32,7:85,9:69,10:38,11:26,12:31,13:20,14:30,15:24});
 }
 song.kitFX.patternVolume=82;song.kitFX.masterDrive=0;
 const options={designed:true};
 F.canonical(song,()=>acid?C.special(song,options):C.genreArrangement(song,options));
 H.compose(song,options);
 H.performance(song,allowArp?options:{...options,overrides:{12:true}});
 if(allowArp&&song.arpInputTrack===12)song.tracks[12].recipe.arpSeed=song.soundSeed;
 Styles.shape(song);
}
function create(source,opts={}){
 check(source?.trackLayout===F.layoutId&&source.tracks?.length===16&&profiles[source.genre],
  'Scratch synthesis requires a supported drums-first song.');
 const {initializers,version=initializers?.version??3,soundSeed=source.soundSeed??source.seed,
  required=source.tracks.map((_,i)=>i)}=opts;
 check([2,3].includes(version),'Unsupported scratch record version.');
 check(Array.isArray(required)&&required.every(i=>Number.isInteger(i)&&i>=0&&i<16),'Unknown scratch track.');
 // Start with the existing phrase planner. Synthesis does not consume any
 // of its random draws. Do not reuse prepared library or captured patches.
 const song=S.plan(structuredClone(source));
 song.soundSeed=soundSeed;song.soundSource='scratch';song.designMethod='scratch';
 song.preservePresetSounds=true;
 delete song.voicingStudy;delete song.patchStudy;delete song.presetSelection;delete song.capturedMix;
 delete song.capturedSource;delete song.soundDesignProfile;
 song.tracks.forEach((t,i)=>{
  for(const k of ['presetBytes','presetVersion','presetMigration','presetSelection','nativeDesign','acidVoice',
   'nativeArp','capturedVoice','voiceUnison','melodicDesign','soundDesign','keptSound'])delete t[k];
  const recipe=pickVoice(song,i,required.includes(i)?opts.previous?.[i]:null);
  setVoice(t,i,recipe);
  t.mod=0;
 });
 compose(song,opts.allowArp!==false);
 return initializers==null?song:bindDraft(song,initializers,version,required,opts.allowTone);
}
root.Scratch={create,designFor,materialize,validateTrack,machinesFor,tail};
if(typeof module!=='undefined')module.exports=root.Scratch;
})(typeof window!=='undefined'?window:globalThis);

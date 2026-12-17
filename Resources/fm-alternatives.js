/* Alternative FM Tone designs for a verified FM Tone record. The caller
 * supplies scratch.fm's operator defaults and the shared amp/filter fields.
 * No machine conversion, record construction or sequencing here.
 * DN II manual A.2.1 and B.3–5. Ratio values are synth.js control indices. */
(function(root){
'use strict';
const D=root.ForgeTechnoDesign||require('../techno-design');

function percussion(v,{kind,p,feel,accent,trim,song}){
 // The lowest carrier index keeps the existing drum trig register intact.
 // Let the sidebands recede before the body. FM Tone has no FM Drum sweep.
 if(kind==='kick'){
  Object.assign(v,{34:0,35:3,44:10+feel,45:0,46:Math.round(p.hit*.65)+accent,70:0,
   74:93,75:4,76:64,83:0,87:0,88:4,89:p.body-8+feel-trim,90:0,91:5,
   92:0,93:0,94:0,96:96,97:0});
  return 'The low FM carrier holds the body while a short burst of modulation supplies the click. Check the decay against the bass entrance.';
 }
 if(kind==='tail'){
  const rp=D.rumbleProfiles[song.genre];
  Object.assign(v,{34:0,35:3,44:34+feel,45:5,46:12+accent,70:0,
   74:rp.cut,75:6,76:64,83:0,87:rp.attack,88:0,89:112,90:rp.sustain,91:12,
   93:rp.delaySend,94:rp.wet,96:111,97:1,104:rp.drive});
  return 'A slow attack softens the low FM carrier. Listen to its dry sustain first, then bring back the shared delay and reverb.';
 }
 // A ratio index, modulation, feedback, high-pass base and amp decay.
 // Both hats share one spectrum, with separate durations from the style.
 const hat=[19,61,22,63,p.closed];
 const shapes={
  closed:hat,open:[...hat.slice(0,4),p.open],shaker:[19,50,15,68,p.closed+4],
  clap:[11,56,23,42,p.open-4],snare:[7,49,18,24,p.open],
  rim:[11,43,10,32,19],wood:[7,26,3,29,24],conga:[7,31,4,20,34],tom:[3,24,2,14,39],
  plate:[11,58,19,44,26],iron:[11,52,17,32,21],ride:[19,54,17,51,p.open+8]
 };
 const [ratio,level,feedback,base,duration]=shapes[kind];
 const bright=['closed','open','shaker','plate','iron','ride','clap','snare'].includes(kind);
 const decay=Math.max(8,duration+feel-trim);
 Object.assign(v,{33:bright?3:0,35:ratio,38:bright?7:0,39:feedback,
  44:Math.round(decay*(bright ? .85 : .45)),45:0,46:level+accent,48:Math.round(decay*.6),
  50:bright?17:0,70:0,71:0,72:0,74:bright?113:96,75:4,76:64,83:base,
  87:0,88:1,89:decay,90:0,91:5,96:bright?84:91,97:0,104:Math.round(p.drive*.6)});
 return bright?'Feedback and two short modulation envelopes give the FM strike its edge. Raise the filter base to thin the pitched body.':
  'The FM attack fades faster than the body. Shorten the amp decay until the next strike has room.';
}

function acid(v,{feel,accent,song}){
 // Reuse the existing filter and performance contour independently of
 // waveform selection. Only the FM Tone operators supply the harmonics.
 const {env,decay}=D.acidContour('Classic saw squelch',song.complexity);
 Object.assign(v,{35:3,39:6,44:22+feel,45:26,46:42+accent,
  74:40,75:91,76:env,79:decay,80:0,81:14,83:12,
  87:0,88:127,89:49,90:76,91:7,93:9,95:64,96:112,99:64,100:28,104:18});
 const why='FM harmonics feed a resonant low-pass. Listen for the short filter accent and compare overlapping gates with detached notes for legato glide.';
 return {variant:'FM acid',why,acidVoice:{wave:'FM Tone harmonics',filter:'Lowpass 4',playMode:'MONO LEGATO',
  portamento:'ON / LEGATO ONLY / GLIDE / CONSTANT TIME',glideRaw:v[100],velocity:'LIN',arp:'OFF',why}};
}

function apply(v,options){
 const {kind,i,p,feel,accent,depth}=options;
 const variant='FM '+kind;
 if(i<7||kind==='tail')return {variant,why:percussion(v,options)};
 if(kind==='acid')return acid(v,options);
 if(kind==='air'||kind==='sweep'){
  const rise=kind==='air'||feel>=0;
  Object.assign(v,{33:3,35:11,38:8,39:21,43:rise?18:0,44:49,45:21,46:55+accent,48:42,50:19,
   76:rise?91+depth*3:100,78:rise?39+feel:0,79:rise?33:47+feel,80:0,83:46,
   87:rise?18:0,89:rise?61:48,90:rise?48:0,91:16});
  return {variant:rise?'FM rise':'FM fall',why:rise?
   'The filter opens over a swelling FM texture. Check its pitched overtones against the next entrance.':
   'A bright FM strike fades as the filter closes. Shorten the decay to clear the downbeat.'};
 }
 if(['halo','strings','mist','stack','brass'].includes(kind)){
  const bed=i===11;
  Object.assign(v,{35:kind==='brass'?3:7,38:p.spread+depth,39:bed?2:8,
   43:bed?18+feel:0,44:bed?52:24+feel,45:bed?19:14,46:p.timbre+accent+(bed?2:9),
   92:p.spread+(bed?9:2)});
  return {variant,why:'Slight operator detuning and a chorus send widen the FM voice. Check the sustained color in mono before raising the send.'};
 }
 if(['sub','bleep','drone'].includes(kind)){
  Object.assign(v,{35:3,44:(kind==='drone'?38:11)+feel,46:(kind==='sub'?7:13)+accent});
  return {variant,why:'Light FM at the onset leaves a clear carrier pitch. Compare the attack and the sustained tone.'};
 }
 if(['saw','pulse','rolling'].includes(kind)){
  const bass=i===7;
  Object.assign(v,{35:kind==='pulse'?7:3,39:bass?3:6,44:(bass?17:25)+feel,45:bass?9:19,
   46:p.timbre+accent+(bass?0:7)});
  return {variant,why:'The modulator ratio shapes the FM spectrum. Leave some modulation through the gate so the filter has harmonics to shape.'};
 }
 throw Error('Unsupported FM Tone alternative for '+kind+'.');
}

root.FMAlternatives={apply};
if(typeof module!=='undefined')module.exports=root.FMAlternatives;
})(typeof window!=='undefined'?window:globalThis);

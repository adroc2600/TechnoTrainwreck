/* V3.5 original, restrained hardware recipes. Production references in README.
 * Native coarse codes are experimental: not calibrated panel units or audio. */
(function(root){'use strict';
const clamp=(x,a=0,b=127)=>Math.max(a,Math.min(b,Math.round(x)));
// Rumble: filter, fold, drive, decay, attack, level, wet, onset step, gate.
// Bass: primary waveform, filter, resonance, envelope, decay, sustain, release, drive.
// Chord: primary waveform, filter, resonance, envelope, decay, sustain, release, delay, reverb.
const palettes={
 Detroit:{rumble:[34,12,12,65,14,45,22,1,2.5],bass:[39,77,9,83,36,56,9,6],chord:[68,76,10,83,31,12,15,26,17],lead:[44,80,7,76,38,37,12,20,16],arp:[20,83,6,78,24,5,8,18,8],space:[15,20],why:'Elastic bass and an electric-key attack alternate with a syncopated upper response. Rumble is a quiet kick-derived tail in the outro, not the signature bassline.'},
 'Hard Techno':{rumble:[41,35,38,78,12,66,66,1,2.65],bass:[78,72,13,86,28,43,7,22],chord:[92,79,14,87,22,5,10,13,12],lead:[90,84,12,79,29,32,9,14,11],arp:[70,77,10,85,19,0,7,9,6],space:[9,14],why:'The peak is kick plus long, filtered, driven tail; reserve the sharper rave stab for short punctuation. Avoid long lead and pad tails at fast tempo.'},
 'Dub Techno':{rumble:[27,8,6,70,18,43,32,1,2.6],bass:[0,94,0,64,42,77,11,0],chord:[78,52,22,87,28,0,25,82,52],lead:[20,64,5,77,24,7,14,39,23],arp:[12,67,6,78,22,0,11,30,18],space:[28,38],why:'A pure or nearly pure sub gives hollow, filtered chord attacks room. The chord echo is the rhythmic counterpoint, not a second lead. Use the kick tail in the outro only.'},
 'Classic Techno':{rumble:[35,16,15,65,13,48,26,1,2.5],bass:[60,80,13,86,30,42,9,10],chord:[77,78,11,85,25,5,13,21,15],lead:[55,83,9,78,33,37,11,17,13],arp:[35,82,7,80,21,0,8,13,9],space:[11,17],why:'A compact bass riff and a short synth hook over the drum-machine rhythm. The low-end tail supports a transition rather than flattening the bass groove.'},
 'Hypnotic Techno':{rumble:[35,21,20,74,15,57,44,1,2.7],bass:[27,74,11,81,34,49,10,7],chord:[41,66,8,76,30,7,13,34,22],lead:[22,73,7,75,30,28,11,27,19],arp:[32,74,8,78,25,9,9,29,18],space:[20,27],why:'The kick tail and repetitive tonal cells rotate rather than stacking; small filter changes retain the same pitch and phrase.'},
 'Industrial Techno':{rumble:[43,45,43,75,13,64,51,1,2.65],bass:[76,72,13,85,27,43,7,25],chord:[82,73,11,84,23,4,11,17,16],lead:[68,78,12,81,28,28,10,17,17],arp:[48,75,9,80,21,0,8,15,11],space:[13,23],why:'Use grit in the kick-derived tail and selected metal accents. Leave the bass pitched; limit distortion and release of the other parts to preserve impact.'},
 'Minimal Techno':{rumble:[28,5,0,60,18,35,12,1,2.25],bass:[8,88,1,70,33,62,8,0],chord:[34,80,4,75,20,0,8,9,6],lead:[18,78,3,73,19,0,7,7,5],arp:[5,82,1,70,18,0,7,6,4],space:[5,9],why:'Clear dry bass and tiny plucks leave audible gaps. The rumble is deliberately low in the mix and only used in the outro.'},
 'Melodic Techno':{rumble:[31,10,7,68,16,42,27,1,2.5],bass:[28,83,6,78,38,68,10,3],chord:[72,75,6,77,38,39,18,41,29],lead:[81,88,8,78,43,60,18,39,26],arp:[38,81,5,81,24,8,10,28,18],space:[25,35],why:'Stable low notes support a progression, with soft saw-like leads and upper chord voices. The low tail is a transition color rather than a competing melodic bass.'}
};
for(const [name,parent] of Object.entries({"Acid Techno":"Classic Techno","Ambient Techno":"Dub Techno","Bleep Techno":"Minimal Techno","Breakbeat Techno":"Detroit","Deep Techno":"Hypnotic Techno","Electro-Techno":"Detroit","Hardgroove":"Detroit","Schranz":"Hard Techno","Tribal Techno":"Detroit","Dark Techno":"Hypnotic Techno","Peak Time Techno":"Hard Techno","Progressive Techno":"Melodic Techno","Ethereal Techno":"Melodic Techno"}))palettes[name]={...palettes[parent]};
const defs={1:'Kick-derived filtered tail',2:'Stable dry bass',7:'Chord punctuation',8:'Primary tonal hook',9:'Quiet supporting wash',10:'Short repeating pluck',11:'Narrow background drone',12:'Sparse metallic accent',13:'Filtered rhythmic counterpoint',14:'Phrase-end swell'};
function apply(song){const p=palettes[song.genre],hard=song.genre==='Hard Techno',industrial=song.genre==='Industrial Techno',dub=song.genre==='Dub Techno',hyp=song.genre==='Hypnotic Techno',mel=song.genre==='Melodic Techno',det=song.genre==='Detroit',minimal=song.genre==='Minimal Techno';
 const variant=song.voicingStudy?.variant==='bright'?3:song.voicingStudy?.variant==='round'?-3:0;
 const kick=song.tracks[0],rumble=song.tracks[1];
 // Use the already-generated kick as an original source, not a +Drive preset or a bass note.
 const [cut,fold,drive,dec,atk,level,wet,onset,gate]=p.rumble;
 let v={...kick.recipe.params};Object.assign(v,{34:Math.min(16,v[34]),35:Math.max(5,Math.round(v[35]*.27)),36:fold,38:Math.min(10,v[38]),44:Math.min(8,v[44]),48:0,49:0,50:0,51:0,52:40,53:22,54:hard||industrial?8:0,55:0,56:dec,57:110,58:0,59:1,60:0,61:0,62:0,74:cut,75:hard||industrial?11:5,76:64,78:0,79:32,80:0,81:20,82:0,83:0,84:127,87:atk,88:127,89:dec,90:0,91:18,92:0,93:0,94:wet,95:64,96:level,97:1,98:1,101:0,102:0,104:drive,29:64,30:64,31:64});
 rumble.machine='FM Drum';rumble.recipe={engine:2,params:v};rumble.presetName='TTW 02 KICK TAIL';rumble.mod=0;rumble.soundDesign=defs[1]+' / '+(hard||industrial?'driven':hyp?'rolling':'restrained');
 // The sound has its own dry path; the reverb is a shared send, not a resampled isolated return.
 song.rumbleDesign={kind:'kick-derived FM Drum',onset,gate,why:p.why,wetSend:wet,bodyDecay:dec,fold,drive,cutoff:cut,sourcePitch:kick.notes[0].pitches[0],sharedReturn:true};
 // Use a kick-synchronous trigger one sixteenth after each kick. Derive actual notes from each section.
 for(const sec of song.sections){if(!sec.tracks.includes(1))continue;sec.notes[1]=sec.notes[0].filter(n=>n.step+onset<song.steps).map(n=>({step:n.step+onset,pitches:[n.pitches[0]],vel:clamp(n.vel*(hard||industrial?.73:hyp?.67:.58),1,127),len:Math.min(gate,song.steps-(n.step+onset)-.15),micro:0}));}
 const set=(i,a)=>{const t=song.tracks[i],v=t.recipe.params,[wave,cut,res,env,dec,sus,rel,x,y]=a;Object.assign(v,{74:clamp(cut+variant),75:res,76:env,78:0,79:Math.max(17,dec-5),80:0,81:rel,87:i===2?1:0,89:dec,90:sus,91:rel,97:1,98:1});
  if(t.recipe.engine===1){Object.assign(v,{33:64,34:wave,35:0,36:50,37:0,38:110,39:64,40:wave,41:0,42:50,43:0,44:i===7&&dub?34:0,45:0,46:0,47:1,51:0,56:64,57:64});}
  if(t.recipe.engine===0){Object.assign(v,{33:0,34:3,35:i===7?7:i===10?7:3,37:63,38:0,39:i===7?3:1,40:0,41:1,43:0,44:Math.max(18,dec),45:0,46:i===7?38:i===10?24:18,47:0,48:24,49:0,50:0,51:0,52:1,53:1,54:0,55:1,56:1,70:0,71:0,72:0});}
  if(t.recipe.engine===3){Object.assign(v,{33:64,34:hard?9:mel?8:5,35:wave,36:wave,37:hard?39:mel?43:24,38:2,39:3,40:0});}
  if(i===2){Object.assign(v,{92:0,93:0,94:0,95:64,96:74,104:x,83:0,84:127});}
  else {Object.assign(v,{92:0,93:x,94:y,96:i===7?(dub?61:55):i===8?48:38,104:hard?8:industrial?10:2,83:i===7?22:25,84:127});}
  t.soundDesign=defs[i]+' / '+song.voicingStudy?.family;
 };
 set(2,p.bass);set(7,p.chord);set(8,p.lead);set(10,p.arp);
 // Supporting roles: independent from foreground, no extra voice fighting low end.
 for(const i of [9,11,12,13,14]){const t=song.tracks[i],v=t.recipe.params;v[96]=[0,0,0,0,0,0,0,0,0,22,0,20,28,24,22][i];v[75]=i===12?10:4;v[104]=i===12&&industrial?16:0;v[92]=0;v[93]=i===12?8:p.space[0];v[94]=i===12?8:p.space[1];v[83]=i===11?27:34;v[91]=i===9?29:i===11?26:i===14?25:9;v[76]=i===12||i===13?77:64;if([9,11,14].includes(i)){v[87]=i===14?36:27;v[89]=57;v[90]=55;}if(t.recipe.engine===1){Object.assign(v,{33:64,36:50,39:64,42:50,37:0,43:0,44:0,45:0,46:0,51:0,56:64,57:64});}if(t.recipe.engine===3){v[34]=5;v[37]=25;v[39]=4;v[40]=0;}t.soundDesign=defs[i]+' / '+song.voicingStudy?.family;}
 // Disable experimental LFO depth for this release; use the already mapped sequencer cutoff motion.
 // Avoid constant locked distortion/FX values on low end changing the patch itself.
 for(const i of [1,2,7,8,9,10,11,12,13,14]){let t=song.tracks[i],v=t.recipe.params;v[29]=v[30]=v[31]=64;for(const id of [1,5,9,13,17,21,25])delete v[id];t.mod=Math.min(t.mod,i===1||i===2?0:Math.round((dub&&i===7?5:3)*song.complexity/100));for(const [cc,id] of [[16,74],[17,75],[81,104],[30,93],[31,94]])t.cc[cc]=v[id];}
 // Foreground bass avoids kick attacks and leaves a short gap before next beat.
 for(const sec of song.sections){const used=new Set();sec.notes[2]=sec.notes[2].map(n=>{const step=n.step%4===0&&n.step+1<song.steps?n.step+1:n.step;return {...n,step,len:Math.min(n.len,Math.max(.15,4-(step%4)-.15),song.steps-step-.15),micro:0}}).filter(n=>{if(used.has(n.step))return false;used.add(n.step);return true}).sort((a,b)=>a.step-b.step);}
 // Limit simultaneous melodies, open inversions and long chord gates. Preserve each active role.
 for(const sec of song.sections){for(const n of sec.notes[7]){if(n.pitches.length>=3){const a=[...n.pitches].sort((x,y)=>x-y);if(a[0]<52)a[0]+=12;n.pitches=[...new Set(a)].sort((x,y)=>x-y);}if(!mel)n.len=Math.min(n.len,dub?1.1:.7);}
  for(const i of [8,10,13]){let original=sec.notes[i],filtered=original.filter(n=>!sec.notes[7].some(c=>Math.abs(c.step-n.step)<=1));if(filtered.length)sec.notes[i]=filtered;}
 }
 for(let i=0;i<16;i++){const sec=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=sec?structuredClone(sec.notes[i]):[];}
 song.soundDesignVersion=5;song.voicingStudy.why=p.why;song.voicingStudy.family+=' / kick-tail and foreground mix revision';return song;
}
root.ForgeMixDesign={apply,palettes};if(typeof module!=='undefined')module.exports=root.ForgeMixDesign;
})(typeof window!=='undefined'?window:globalThis);

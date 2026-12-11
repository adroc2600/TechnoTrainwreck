/* Original, genre-specific patch families; values are native coarse codes,
   not calibrated Hz/dB/ms. No third-party patch data. */
(function(root){'use strict';
const profiles={
 Detroit:{family:'Electric machine funk',bass:[24,43,62,13,82,32,54,9,7],chord:[32,47,65,8,81,26,16,10,4],lead:[24,44,70,6,77,35,52,12,3],fm:[7,22,34],sw:[45,62,7,34],space:[24,30,42],motion:2,why:'A round but articulated bass supports off-grid funk; a bright harmonic FM stab supplies a short electric-key attack, with warm string support. Keep the midrange clear for chord rhythm.'},
 'Hard Techno':{family:'Short warehouse pressure',bass:[76,86,57,17,91,23,40,6,22],chord:[80,94,72,12,85,18,10,6,13],lead:[75,92,77,12,80,25,40,7,12],fm:[7,30,22],sw:[82,92,13,37],space:[14,18,26],motion:2,why:'Shorter gates and release isolate the kick transient; saw-rich midrange stabs supply rave energy without turning the entire mix into a distorted layer.'},
 'Dub Techno':{family:'Filtered chord and dark echo',bass:[0,0,52,3,64,38,64,8,0],chord:[78,86,43,10,86,36,20,14,3],lead:[0,24,49,4,73,27,22,10,0],fm:[3,12,32],sw:[32,45,5,26],space:[84,55,67],motion:3,why:'The bass is deliberately plain, while a harmonically rich source is darkened by the filter. Sparse chord attacks feed the echo; the echo is a rhythmic partner, not a permanent pad.'},
 'Classic Techno':{family:'Compact analog-machine riffs',bass:[42,75,61,12,83,30,46,8,10],chord:[65,83,67,9,83,22,16,9,6],lead:[42,64,69,8,79,28,45,9,5],fm:[7,19,26],sw:[65,79,8,32],space:[28,26,34],motion:2,why:'A compact waveform-rich bass and short synth stabs emphasize the interplay of drum-machine grid and syncopated notes. Small voicing differences leave the repeating hook recognizable.'},
 'Hypnotic Techno':{family:'Narrow-spectrum cyclic pulses',bass:[18,36,53,7,77,28,52,7,5],chord:[24,42,52,6,75,29,17,10,2],lead:[0,28,57,7,76,29,33,9,3],fm:[7,18,38],sw:[32,52,6,29],space:[35,32,45],motion:4,why:'The pitch vocabulary is deliberately narrow. Motion is mostly filter and operator-envelope movement, so repetition remains hypnotic rather than sounding like a new melody on each bar.'},
 'Industrial Techno':{family:'Dry machine tension',bass:[62,88,56,14,85,23,42,6,25],chord:[54,82,61,15,84,19,12,7,13],lead:[30,59,67,12,80,25,30,7,10],fm:[11,32,19],sw:[55,76,10,30],space:[20,26,33],motion:3,why:'Reserve abrasive FM spectra and reduction for metallic punctuation; keep the bass pitched and the master clean. Dark fifth or scale-derived tension is not an excuse for indiscriminate dissonance.'},
 'Minimal Techno':{family:'Dry round clicks and space',bass:[0,18,53,4,72,25,46,6,0],chord:[18,34,56,4,75,20,12,7,0],lead:[0,20,61,3,73,19,18,7,0],fm:[3,11,18],sw:[24,37,4,20],space:[12,13,22],motion:1,why:'A round dry bass and short pluck keep gaps audible; low-level details and velocity variation replace layers of effects and aggressive modulation.'},
 'Melodic Techno':{family:'Tonal progression and soft saws',bass:[18,42,60,6,79,34,57,9,3],chord:[42,65,65,7,80,39,39,15,3],lead:[62,83,73,8,78,43,58,17,4],fm:[7,16,35],sw:[68,82,10,40],space:[43,46,60],motion:3,why:'A stable bass supports the progression, with a softly detuned upper hook and sustained chord color. Delays and slow motion extend the theme while leaving the fundamental stable.'}
};
for(const [name,parent] of Object.entries({"Acid Techno":"Classic Techno","Ambient Techno":"Dub Techno","Bleep Techno":"Minimal Techno","Breakbeat Techno":"Detroit","Deep Techno":"Hypnotic Techno","Electro-Techno":"Detroit","Hardgroove":"Detroit","Schranz":"Hard Techno","Tribal Techno":"Detroit","Dark Techno":"Hypnotic Techno","Peak Time Techno":"Hard Techno","Progressive Techno":"Melodic Techno","Ethereal Techno":"Melodic Techno"}))profiles[name]={...profiles[parent],family:name+" — native starting family"};
const roles=[1,2,7,8,9,10,11,12,13,14], clamp=x=>Math.max(0,Math.min(127,Math.round(x)));
function voice(song,r){const p=profiles[song.genre],complex=song.complexity/100, pick=a=>a[Math.floor(r()*a.length)], dub=song.genre==='Dub Techno', industrial=song.genre==='Industrial Techno', hard=song.genre==='Hard Techno';
 const variants=['round','focused','bright'];const variant=pick(variants),d=variant==='round'?-3:variant==='bright'?3:0;
 song.voicingStudy={family:p.family,variant,why:p.why};
 for(const i of roles){const t=song.tracks[i],v=t.recipe.params,m=t.recipe.engine,low=i<=2, sustained=[9,11,14].includes(i), a=i===2?p.bass:i===7?p.chord:i===8?p.lead:null;
  if(a){const [wa,wb,cut,res,env,dec,sus,rel,drive]=a;Object.assign(v,{74:clamp(cut+d),75:res,76:env,79:dec,87:i===7&&dub?3:0,89:dec,90:sus,91:rel,104:drive});
   if(m===1){v[34]=variant==='bright'?wb:wa;v[37]=i===2&&hard?4:0;v[38]=110;v[44]=i===2?0:(dub&&i===7?36:22);v[40]=wb;v[46]=0;v[36]=v[42]=50;v[47]=1;}
   if(m===3){v[35]=wa;v[36]=wb;v[34]=p.sw[2];v[37]=p.sw[3];v[39]=i===8?5:3;v[40]=0;}
   if(m===0){v[33]=0;v[34]=3;v[35]=p.fm[0];v[46]=clamp(p.fm[1]+d);v[44]=p.fm[2];v[39]=industrial?9:2;v[50]=0;v[40]=0;}
  }
  if(i===1){Object.assign(v,{74:46,75:0,76:64,87:1,89:40,90:44,91:9,93:0,94:0,104:hard?8:0,39:0,46:0,50:0,34:3,35:3,40:0});}
  if(i===9||i===14){v[35]=p.sw[0];v[36]=p.sw[1];v[34]=p.sw[2];v[37]=p.sw[3];v[39]=i===9?8:4;v[40]=industrial&&i===14?3:0;}
  if(i===10){v[33]=0;v[34]=3;v[35]=p.fm[0];v[46]=Math.max(8,p.fm[1]-5);v[44]=Math.max(12,p.fm[2]-8);v[39]=industrial?7:1;v[50]=0;v[40]=0;}
  if(i===11){v[34]=0;v[40]=p.sw[0];v[44]=12;v[46]=0;v[37]=0;v[36]=v[42]=50;}
  if(i===12){v[35]=industrial?11:7;v[46]=industrial?37:23;v[39]=industrial?15:4;v[44]=industrial?15:23;}
  if(i===13){v[34]=industrial?76:42;v[44]=0;v[37]=industrial?8:0;v[46]=0;v[51]=0;v[36]=v[42]=50;}
  // Keep one stable bass source; use key tracking on pitched upper roles to keep
  // brightness from changing excessively over the generated register.
  v[82]=low?0:sustained?14:25;v[75]=Math.min(v[75],i===12?18:17);
  if(low){v[95]=64;v[92]=v[93]=v[94]=0;v[83]=0;v[84]=127;}
  if(i===7){v[93]=p.space[0];v[94]=p.space[1];v[92]=dub?5:Math.min(v[92],8);}
  if(i===8||i===10){v[93]=Math.min(v[93],p.space[0]);v[94]=Math.min(v[94],p.space[1]);}
  if(sustained){v[94]=Math.min(p.space[2],v[94]);v[93]=Math.min(v[93],p.space[0]);v[96]=Math.min(v[96],i===9?25:20);}
  // Single conservative LFO route, using mapped coarse fields; no pitch LFO.
  // Depth raw 64 is zero. This is a new experimental native mapping.
  if([7,9,11,13,14].includes(i)){Object.assign(v,{1:i===13?74:70,5:0,9:64,13:67,17:0,21:0,25:0,29:64+Math.round(p.motion*complex),30:64,31:64});}
  t.mod=Math.min(t.mod,Math.round((low?2:i===7?4:sustained?3:5)*complex));
  for(const [cc,id] of [[16,74],[17,75],[81,104],[30,93],[31,94]])t.cc[cc]=v[id];
  t.soundDesign += ' / '+variant;
 }
 return song;
}
root.ForgeVoicing={profiles,voice};if(typeof module!=='undefined')module.exports=root.ForgeVoicing;
})(typeof window!=='undefined'?window:globalThis);

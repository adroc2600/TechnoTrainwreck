/* Original sound-design constraints. Community mappings are not an official binary spec. */
(function(root){'use strict';
const palettes={
 Detroit:{bass:[45,76,80,38,55,10],chord:[4,34,28,70,86,29,12,15,29,19],lead:[53,77,80,32,35,12],space:[24,24],goal:'Syncopated electric-key attacks, elastic bass and warm string color; let the drum groove breathe.'},
 'Hard Techno':{bass:[83,68,85,27,45,8],chord:[4,30,20,76,83,23,0,9,10,8],lead:[86,79,76,28,30,9],space:[10,15],goal:'Kick-tail pressure and short, bright rave accents. Avoid sustained competing sub or dense chords.'},
 'Dub Techno':{bass:[0,105,64,38,75,9],chord:[4,22,27,48,91,32,0,20,76,48],lead:[30,62,73,23,0,10],space:[32,40],goal:'Dry clean sub; short filtered chord excites a dark, rhythmic echo. The effect is part of the instrument.'},
 'Classic Techno':{bass:[82,69,88,29,40,9],chord:[4,31,23,74,86,25,5,11,23,14],lead:[73,77,82,30,30,11],space:[13,16],goal:'Compact subtractive bass, machine-like hook and direct drum-machine interplay.'},
 'Hypnotic Techno':{bass:[34,74,78,32,52,9],chord:[4,24,25,61,82,27,6,12,29,19],lead:[35,71,73,27,19,10],space:[21,26],goal:'Narrow, recurrent tonal cells with subtle phrase movement instead of constantly changing pitches.'},
 'Industrial Techno':{bass:[78,65,83,27,40,8],chord:[5,34,20,69,86,22,0,10,14,12],lead:[67,72,80,26,20,9],space:[14,20],goal:'Metallic upper accents, driven kick tail and a stable pitch anchor. Put abrasion in selected voices only.'},
 'Minimal Techno':{bass:[10,90,68,29,57,7],chord:[4,18,18,77,73,19,0,7,7,4],lead:[15,79,70,17,0,6],space:[5,7],goal:'Round bass, dry short plucks and silence. Small accents should remain audible without extra FX.'},
 'Melodic Techno':{bass:[36,78,77,34,64,10],chord:[4,28,34,70,80,40,35,17,36,25],lead:[83,85,76,42,56,16],space:[26,32],goal:'Stable pitched bass, gentle detuned harmonic lead and chord progression with controlled release.'}
};
const roleWhy=['Dry quarter-note anchor: retain the accepted drum recipe.','A delayed, softened kick-derived body rather than an independent bass note.','One stable pitched oscillator, no noise or linear detuning; the bass supplies the rhythmic fundamental.','Noise-dominant backbeat; preserve existing drum recipe.','Short high-frequency tick; preserve existing drum recipe.','Longer noise accent for offbeats; preserve existing drum recipe.','Short syncopated percussion; preserve existing drum recipe except neutral FM offsets where applicable.','Short harmonic punctuation; separate brightness envelope from amp contour and keep bass frequencies out.','Defined single-note response; avoid competing with chord attacks.','Slow upper-register wash, quiet enough to sit behind the foreground.','Brief tuned FM pluck; integer operator relationship, no ratio offsets.','Dark held tonal anchor for transitions; avoid competing in the sub register.','Short metallic accent; intentional non-fundamental spectral content, not accidental detuning.','Filtered counter-rhythm: brief, restrained and in the midrange.','Swell at phrase boundary; slow onset and modest effects.','Additional percussion; preserve existing drum recipe except neutral FM offsets where applicable.'];
function apply(song){const p=palettes[song.genre],hard=/Hard|Industrial/.test(song.genre),dub=song.genre==='Dub Techno',mel=song.genre==='Melodic Techno',minimal=song.genre==='Minimal Techno',ind=song.genre==='Industrial Techno';
 const shift=song.voicingStudy?.variant==='bright'?2:song.voicingStudy?.variant==='round'?-2:0;
 const c=(x)=>Math.max(0,Math.min(127,Math.round(x)));
 for(let i=0;i<16;i++){const t=song.tracks[i],v=t.recipe.params;if(t.recipe.engine===0){for(let id=66;id<=69;id++)v[id]=64;}v[99]=63;v[100]=39;t.patchIntent=roleWhy[i];}
 // Stable carrier path; ratio indices are explicit, not guessed frequency multipliers.
 function source(t,w,ratio,level,dec,secondary=false){const v=t.recipe.params;
  if(t.recipe.engine===0){Object.assign(v,{33:0,34:3,35:({3:3,4:7,5:11,7:19})[ratio]??7,36:0,37:63,38:0,39:0,40:0,41:1,43:0,44:dec,45:0,46:level,47:0,48:20,49:0,50:0,51:0,52:1,53:1,54:0,55:1,56:1,66:64,67:64,68:64,69:64,70:0,71:0,72:0});}
  if(t.recipe.engine===1){Object.assign(v,{33:64,34:w,35:0,36:50,37:0,38:105,39:64,40:secondary?38:w,41:0,42:50,43:0,44:secondary?27:0,45:0,46:0,47:1,48:0,49:0,50:18,51:secondary?3:0,52:0,53:127});}
  if(t.recipe.engine===3){Object.assign(v,{33:64,34:hard?8:mel?7:4,35:w,36:w,37:hard?35:mel?38:23,38:2,39:3,40:0});}
 }
 function contour(t,cut,env,dec,sus,rel,att=0){Object.assign(t.recipe.params,{74:c(cut+shift),75:5,76:env,78:0,79:Math.max(12,dec-5),80:0,81:rel,87:att,88:127,89:dec,90:sus,91:rel,97:1,98:1});}
 let t=song.tracks[2],v=t.recipe.params;source(t,p.bass[0],3,0,25);contour(t,...p.bass.slice(1),1);Object.assign(v,{83:0,84:127,92:0,93:0,94:0,95:64,96:72,104:hard?18:0});
 t=song.tracks[7];v=t.recipe.params;const [ratio,level,ad,cut,env,dec,sus,rel,delay,rev]=p.chord;source(t,dub?83:hard?90:mel?74:70,ratio,level,ad,dub);contour(t,cut,env,dec,sus,rel);Object.assign(v,{75:dub?12:7,83:26,84:127,92:0,93:delay,94:rev,96:dub?61:53,104:hard?7:0});
 t=song.tracks[8];v=t.recipe.params;source(t,p.lead[0],ind?5:4,ind?30:20,23);contour(t,...p.lead.slice(1));Object.assign(v,{83:26,84:127,92:0,93:dub?28:mel?30:12,94:dub?19:mel?22:9,96:46,104:hard?6:0});
 t=song.tracks[10];v=t.recipe.params;source(t,28,4,minimal?12:23,18);contour(t,75,76,22,0,7);Object.assign(v,{83:30,84:127,92:0,93:dub?28:mel?24:12,94:dub?17:9,96:37,104:0});
 for(const i of [9,11,12,13,14]){t=song.tracks[i];v=t.recipe.params;const pad=[9,11,14].includes(i);source(t,pad?48:ind?83:40,i===12?7:4,i===12?35:18,22);contour(t,pad?58:72,pad?64:78,pad?52:20,pad?52:0,pad?22:8,pad?(i===14?38:24):0);Object.assign(v,{83:pad?35:30,84:127,92:0,93:i===12?5:p.space[0],94:i===12?5:p.space[1],96:pad?21:i===12?26:24,104:i===12&&ind?14:0});}
 // Kick-related tail: tame FM sidebands, remove secondary transient, use AHD contour.
 t=song.tracks[1];v=t.recipe.params;Object.assign(v,{43:4,44:0,47:4,48:0,34:Math.min(v[34],9),35:Math.min(v[35],9),49:0,50:0,54:0,55:0,57:110,87:hard?9:14,88:0,89:v[56],90:0,91:12,97:0,94:hard?28:dub?18:14});song.rumbleDesign.wetSend=v[94];song.rumbleDesign.ampMode='AHD';song.rumbleDesign.why=p.goal+' The softened dry kick body is the primary tail; use a modest shared reverb return, which cannot be ducked independently.';
 // Base values stay editable; no forced static locks. Modulation budget only for selected foreground/texture roles.
 for(let i=0;i<16;i++){t=song.tracks[i];v=t.recipe.params;for(const [cc,id] of [[16,74],[17,75],[81,104],[30,93],[31,94]])t.cc[cc]=v[id];t.mod=[7,8,10,13].includes(i)?Math.round((dub&&i===7?8:5)*song.complexity/100):0;}
 song.patchStudy={goal:p.goal,version:6,lockPolicy:'Sparse phrase accents only; static values stay in the preset. Zero complexity gives no generated locks.',mapping:'FM offsets raw 64 (observed initialized hardware baseline), portamento words 63/39; carrier index 3 = 1:1, A index 7 = 2:1 (11 = 3:1); Wavetone linear offset 50 = 0 Hz. Other raw controls are not calibrated.'};song.soundDesignVersion=6;return song;
}
root.ForgePatchLab={apply,palettes,roleWhy};if(typeof module!=='undefined')module.exports=root.ForgePatchLab;
})(typeof window!=='undefined'?window:globalThis);

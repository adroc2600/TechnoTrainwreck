/* Original phrase composer. Musical patterns are authored here, not transcriptions. */
(function(root){'use strict';
const F=root.Forge||(typeof require==='function'?require('./engine'):null);
const P={
 Detroit:{why:'Machine funk: syncopated bass and chord answers, accented hats, a recurring electric-key hook.',bass:[[2,5,7,10,14],[1,4,6,10,13],[2,6,9,11,14]],hat:[1,3,5,7,9,11,13,15],perc:[3,10,15],extra:[6,11],stab:[[3,11],[2,9,14],[6,13]],lead:[2,7,12],arp:[1,7,13],rhythm:[0,0,4,2,0],progress:[0,0,0,3],voices:[0,2,4,6],levels:[100,45,82,63,48,48,54,62,54,32,47,30,38,38,30,43],focus:7},
 'Hard Techno':{why:'Driving kick and low-end pressure; short rave answers, rolling hats and a sparse industrial counter-rhythm.',bass:[[1,2,3,5,6,7,9,10,11,13,14,15],[2,3,6,7,10,11,14,15]],hat:[1,2,3,5,6,7,9,10,11,13,14,15],perc:[3,7,11,15],extra:[5,13,15],stab:[[6,14],[3,11],[2,10]],lead:[3,11],arp:[3,7,11,15],rhythm:[0,0,0,4],progress:[0,0,0,0],voices:[0,4],levels:[110,67,78,65,46,48,47,53,46,24,40,27,43,34,28,41],focus:7},
 'Dub Techno':{why:'One dark chord with room for echoes; dry bass, understated hats and a small amount of incidental texture.',bass:[[2,6,10,14],[2,7,10],[1,6,10,15]],hat:[3,7,11,15],perc:[7,15],extra:[13],stab:[[2],[6],[10]],lead:[10],arp:[3,11],rhythm:[0,0,0,0],progress:[0,0,0,0],voices:[0,2,4,6],levels:[98,40,76,45,38,43,40,64,39,32,35,28,30,30,25,33],focus:7},
 'Classic Techno':{why:'A repeating synth riff and a functional 909-style groove; small phrase changes instead of an unrelated melody every bar.',bass:[[2,5,6,10,13,14],[1,3,6,9,11,14],[2,6,10,14]],hat:[1,3,5,7,9,11,13,15],perc:[3,7,14],extra:[11,15],stab:[[2,10],[4,12],[7,15]],lead:[2,6,9,14],arp:[1,5,9,13],rhythm:[0,0,2,0,4,0],progress:[0,0,0,0],voices:[0,2,4],levels:[104,45,80,62,48,50,49,56,57,28,43,29,38,36,27,40],focus:8},
 'Hypnotic Techno':{why:'A recurring three-step accent cycle against four-on-the-floor, short tonal cells, and small timbral changes.',bass:[[1,4,7,10,13],[2,5,8,11,14],[1,3,6,9,12,15]],hat:[1,3,5,7,9,11,13,15],perc:[3,6,11,14],extra:[7,15],stab:[[5,13],[3,11],[7]],lead:[2,8,14],arp:[1,4,7,10,13],rhythm:[0,0,4,0,2],progress:[0,0,0,0],voices:[0,4],levels:[104,48,79,53,43,48,50,48,43,29,53,29,38,40,25,39],focus:10},
 'Industrial Techno':{why:'Grinding, interlocking percussion. Keep abrasion on metallic accents and leave the bass fundamental stable.',bass:[[1,3,5,7,9,11,13,15],[2,3,6,7,10,11,14,15]],hat:[3,7,11,15],perc:[1,4,7,10,13,15],extra:[3,9,14],stab:[[3,11],[6,14],[7]],lead:[5,13],arp:[1,7,13],rhythm:[0,0,0,0],progress:[0,0,0,0],voices:[0,3],levels:[110,65,79,58,45,49,56,48,43,26,36,28,55,37,29,48],focus:12},
 'Minimal Techno':{why:'Kick, round bass and a few precise clicks; empty steps are part of the groove.',bass:[[2,7,10],[2,6,13],[3,8,14]],hat:[3,7,15],perc:[5,11],extra:[15],stab:[[6],[10],[3]],lead:[11],arp:[5,13],rhythm:[0,0,0,2],progress:[0,0,0,0],voices:[0,2],levels:[98,38,74,49,42,43,48,45,38,24,40,24,33,34,24,34],focus:6},
 'Melodic Techno':{why:'Rolling bass around the kick, slowly moving minor harmony, a melodic answer, and an arpeggio that outlines the same chords.',bass:[[1,2,3,5,6,7,9,10,11,13,14,15],[2,3,6,7,10,11,14,15]],hat:[3,7,11,15],perc:[7,15],extra:[11],stab:[[2,10],[0,8],[4,12]],lead:[2,5,10,14],arp:[1,3,5,7,9,11,13,15],rhythm:[0,2,4,2],progress:[0,0,5,3],voices:[0,2,4],levels:[100,37,79,58,40,45,42,56,62,37,47,29,30,32,28,35],focus:8}
};
// Keep 16 available roles but use a small foreground at any one time. Six DJ-friendly scenes.
const A={
 Detroit:[[0,4,6,13],[0,2,3,4,5,7,15],[7,8,9,11,14],[0,2,4,6,10],[0,2,3,4,5,7,8,12],[0,1,4,5,13]],
 'Hard Techno':[[0,1,4,6],[0,1,3,4,5,12],[7,8,9,11,14],[0,2,4,6,10,15],[0,1,3,4,5,7,12,15],[0,2,4,5,13]],
 'Dub Techno':[[0,4,9],[0,2,4,5,7],[7,8,9,11,14],[0,2,4,10,13],[0,2,3,5,7,12],[0,1,4,6,15]],
 'Classic Techno':[[0,4,6,13],[0,2,3,4,5,8],[7,8,9,11,14],[0,2,4,6,10,15],[0,2,3,4,5,7,8,12],[0,1,4,5,13]],
 'Hypnotic Techno':[[0,4,6,13],[0,2,4,5,6,10],[7,8,9,11,14],[0,1,4,6,10],[0,2,3,4,5,10,12,15],[0,1,4,5,13]],
 'Industrial Techno':[[0,1,4,6],[0,1,3,5,6,12],[7,8,9,11,14],[0,2,4,6,10,13],[0,1,3,4,5,7,12,15],[0,2,4,5,13]],
 'Minimal Techno':[[0,4,6],[0,2,4,5,6],[7,8,9,11,14],[0,2,4,10,13],[0,2,3,4,5,12,15],[0,1,4,6]],
 'Melodic Techno':[[0,4,6,9],[0,2,3,5,7,10],[7,8,9,11,14],[0,2,4,7,10,13],[0,2,3,4,5,7,8,15],[0,1,4,5,12]]};
const refs={Detroit:'https://www.attackmagazine.com/technique/beat-dissected/belleville-techno/','Hard Techno':'https://www.attackmagazine.com/technique/tutorials/warehouse-rolling-techno-bass/','Dub Techno':'https://www.studiobrootle.com/dub-techno-production/','Classic Techno':'https://www.attackmagazine.com/technique/deconstructed/joey-beltram-energy-flash/','Hypnotic Techno':'https://www.attackmagazine.com/technique/beat-dissected/create-raw-hypnotic-techno-like-silent-servant/','Industrial Techno':'https://www.attackmagazine.com/technique/beat-dissected/industrial-techno/','Minimal Techno':'https://www.attackmagazine.com/technique/beat-dissected/sub-zero-minimal-techno/','Melodic Techno':'https://www.native-instruments.com/blogs/blog/melodic-techno'};
// Independent, seeded musical directions. Keep the quarter-note pulse and genre scale,
// but change onset placement, melodic contour, chord shape and phrase length.
const directions=[
 {name:'Syncopated pressure',rhythm:'Offset answers and irregular accents',shift:1, density:1, inversion:0, articulation:.85, loops:[4,8,4,4,8,4]},
 {name:'Deep pocket',rhythm:'Sparse call and response with room for tails',shift:0,density:.68,inversion:1,articulation:1.28,loops:[4,12,4,4,8,4]},
 {name:'Rolling motion',rhythm:'Interlocking syncopation and recurring accents',shift:2,density:1.15,inversion:0,articulation:.9,loops:[4,8,2,6,12,4]},
 {name:'Evolving machine funk',rhythm:'Rotating percussion and a longer tonal phrase',shift:3,density:.9,inversion:2,articulation:1.05,loops:[6,8,4,4,12,6]}
];
function variation(song,p,r,pick){
 const d=pick(directions), c=song.complexity/100, min=song.genre==='Minimal Techno', dub=song.genre==='Dub Techno', hard=/Hard|Industrial/.test(song.genre),mel=song.genre==='Melodic Techno',det=song.genre==='Detroit',hyp=song.genre==='Hypnotic Techno';
 const rot=(a,n)=>a.map(x=>(x+n+16)%16).sort((a,b)=>a-b), unique=a=>[...new Set(a)].sort((a,b)=>a-b);
 const mask=(a,{offset=0,avoidKick=false,expand=false}={})=>{let out=rot(a,offset);if(avoidKick)out=out.map(x=>x%4===0?x+1:x);if(out.length>2&&(d.density<.8||c<.25))out=out.filter((x,i)=>i===0||i%2===0||r()<.3);if(expand&&c>.35&&d.density>1){const opts=Array.from({length:16},(_,i)=>i).filter(x=>!out.includes(x)&&(!avoidKick||x%4));if(opts.length)out.push(pick(opts));}return unique(out);};
 const bass=mask(pick(p.bass),{offset:pick([0,0,1,-1]),avoidKick:true,expand:!min&&!dub}),stab=mask(pick(p.stab),{offset:pick([0,1,2,-1]),expand:!dub&&!min});
 const lead=mask(p.lead,{offset:pick([0,1,2,3,-1]),expand:!dub&&!min}),arp=mask(p.arp,{offset:pick([0,1,2,3]),expand:!min&&!dub});
 const hat=mask(p.hat,{offset:pick([0,0,2,4]),expand:!min&&!dub}),perc=mask(p.perc,{offset:pick([0,1,2,3]),expand:!min}),extra=mask(p.extra,{offset:pick([0,1,2,3])});
 const openHat=pick(dub?[[2,10,14],[2,10],[6,14]]:min?[[2,10],[6,14],[2,6,10]]:[[2,6,10,14],[2,10,14],[2,6,14],[6,10,14]]);
 const accents=hard?[0,0,0,4,0,2]:dub?[0,0,2,4,0,6]:hyp?[0,0,4,2,0,1]:min?[0,0,2,0,4]:[0,2,4,5,6,0,1];
 const size=pick(hyp?[3,5,7]:[3,4,5,6,8]),motif=Array.from({length:size},(_,i)=>i===0?0:pick(accents));if(motif.every(x=>x===0))motif[size-1]=pick([2,4]);
 const progress=pick(mel?[[0,0,5,3],[0,5,3,4],[0,3,5,5],[0,2,5,3],[0,3,4,0]]:det?[[0,0,0,3],[0,3,0,4],[0,5,3,0],[0,0,4,3]]:dub?[[0,0,0,0],[0,0,3,0],[0,0,5,0]]:hard||hyp||min?[[0,0,0,0],[0,0,0,0],[0,0,0,2]]:[[0,0,0,0],[0,0,3,0],[0,2,0,4]]);
 const voicing=pick(hard?[[0,4],[0,2],[0,4,7]]:dub||det?[[0,2,4,6],[0,2,4],[0,4,6],[0,2,4,8]]:min?[[0,2],[0,4],[0,2,4]]:[[0,2,4],[0,4],[0,2,4,6],[0,2,4,7]]);
 const loops=d.loops.slice();loops[0]=pick([4,4,6,8]);loops[1]=pick([8,8,12,16]);loops[3]=pick([4,4,6,8]);loops[5]=pick([4,6,8]);
 return {...d,loops,entry:pick([0,1,2]),peak:pick([0,1,2]),exit:pick([0,1,2]),style:d.name,bass,stab,lead,arp,hat,perc,extra,openHat,motif,progress,voicing,shift:pick([0,1,2]),inversion:pick([0,0,d.inversion]),accent:pick([0,1,2]),hookRole:dub?7:hard||hyp?pick([10,10,7]):min?pick([7,10]):pick([7,10]),profileVersion:1};
}
function chordNotes(degree,root,voicing,inversion){let notes=voicing.map(d=>degree(root+d,4)).sort((a,b)=>a-b);for(let i=0;i<Math.min(inversion||0,notes.length-1);i++){notes.push(notes.shift()+12);notes.sort((a,b)=>a-b);}while(Math.max(...notes)>74)notes=notes.map(n=>n-12);while(Math.min(...notes)<48)notes=notes.map(n=>n+12);return [...new Set(notes)].sort((a,b)=>a-b);}
const clone=x=>JSON.parse(JSON.stringify(x));
function apply(song){const p=P[song.genre],g=F.genres[song.genre],dub=song.genre==='Dub Techno',mel=song.genre==='Melodic Techno',det=song.genre==='Detroit',hyp=song.genre==='Hypnotic Techno',industrial=song.genre==='Industrial Techno',hard=song.genre==='Hard Techno'||industrial,min=song.genre==='Minimal Techno';let x=(song.seed^0xc341be09)>>>0;const r=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(r()*a.length)],j=(v,d=2)=>Math.round(v+(r()*2-1)*d);const rootPC=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),degree=(d,oct)=>12*oct+rootPC+g.scale[((d%7)+7)%7]+12*Math.floor(d/7),reg=(n,lo,hi)=>{while(n<lo)n+=12;while(n>hi)n-=12;return n},bass=d=>reg(degree(d,3),36,47),lead=d=>reg(degree(d,5),60,78),mid=d=>reg(degree(d,4),48,65);
const v=variation(song,p,r,pick),rhythm=v.bass,stabs=v.stab,motif=v.motif,shift=v.shift,progress=v.progress;const kickPitch=song.tracks[0].notes[0]?.pitches[0]??36;
let arrangements=clone(A[song.genre]); // each role occurs somewhere, and only one low-end anchor in a section
for(let k=0;k<6;k++){const sec=song.sections[k];sec.tracks=arrangements[k];sec.notes=Array.from({length:16},()=>[]);const on=new Set(sec.tracks);const loops=v.loops.slice();if(dub||hyp||min){loops[1]=Math.max(8,loops[1]);loops[4]=Math.max(8,loops[4]);}if(hard)loops[2]=2;sec.loops=loops[k];
 for(let b=0;b<song.bars;b++){let last=b===song.bars-1,off=b*16,phrase=b%4,deg=progress[song.bars===2?b*2:phrase];const add=(i,s,pitch,vel,len,micro=0)=>{if(!on.has(i)||s<0||s>15)return;let step=off+s;if(sec.notes[i].some(n=>n.step===step))return;sec.notes[i].push({step,pitches:Array.isArray(pitch)?pitch:[pitch],vel:Math.max(1,Math.min(127,Math.round(vel))),len:Math.min(len,song.steps-step-.15),micro});};
  const variation=song.complexity>=50&&last&&k===4;[0,4,8,12].forEach(s=>add(0,s,kickPitch,114,.9));
  // Accents share the kick timing. Rumble uses softened body and delayed onset, not a melodic riff.
  [0,4,8,12].forEach(s=>add(1,s,kickPitch,74,3.65));
  rhythm.forEach((s,i)=>{let d=deg+(i===0?0:hard||dub||min?(i===rhythm.length-1?motif[(b+i)%motif.length]:0):motif[(i+(b%2)*v.accent)%motif.length]);if(variation&&i===rhythm.length-1&&!hard&&!dub&&!min)d=deg+4;let next=rhythm[i+1]??16;add(2,s,bass(d),j(i===0||s%4===2?100:86),Math.min((hard||mel?.72:dub?1.45:1.05)*v.articulation,next-s-.12,4-s%4-.12));});
  [4,12].forEach(s=>add(3,s,60,j(s===12?97:91),.65));
  let hats=k===0||k===5?v.hat.filter((s,i)=>i%2===0):v.hat;hats.forEach((s,i)=>add(4,s,72,j(s%4===3?75:50),.32,s%2?.042:0));
  v.openHat.forEach(s=>add(5,s,72,j(s===2||s===10?86:72),1.15));
  v.perc.forEach((s,i)=>add(6,s,60,j(i%2?64:79),.42,s%2?.042:0));v.extra.filter((s,i)=>k===4||i===0||last).forEach((s,i)=>add(15,s,60,j(i?62:77),.42));
  const chord=chordNotes(degree,deg,v.voicing,v.inversion);
  let ss=dub?(b%2===0?stabs:[]):stabs;if(k===2&&b%2===1&&!mel)ss=[];ss.forEach((s,i)=>add(7,s,chord,j(i?76:86),(dub?.78:mel?2.8:hard?.46:.7)*v.articulation));
  let ls=k===2||k===4?v.lead:v.lead.slice(0,1);ls.forEach((s,i)=>{if(sec.notes[7].some(n=>n.step===off+s))return;let d=deg+(motif[(i+(b%2)*v.accent)%motif.length]);add(8,s,lead(d),j(i===0?86:73),(mel?1.65:.62)*v.articulation);});
  if(b%2===0){add(9,0,lead(deg+4),60,Math.min(12,song.steps-off-.15));add(11,0,mid(deg),54,Math.min(12,song.steps-off-.15));}
  let as=hyp?Array.from({length:16},(_,s)=>s).filter(s=>(off+s+shift)%3===1):v.arp;as.forEach((s,i)=>{if(sec.notes[7].some(n=>n.step===off+s))return;const d=deg+(motif[(i+(b%2)*v.accent)%motif.length]);add(10,s,lead(d),j(i%3===0?81:61),(mel?.62:.42)*v.articulation);});
  (industrial?[3,6,11,15]:[7,15]).forEach((s,i)=>add(12,s,lead(deg+4),j(i?61:76),.36));(min||dub?[9]:[5,13]).forEach(s=>add(13,s,mid(deg),66,.45));if(last)add(14,12,lead(deg+4),60,3.4);
 }
 // Only genuine nonempty roles; deterministic fallback for a sparse one-bar phrase.
 for(const i of [...sec.tracks]){if(!sec.notes[i].length){const step=i===8?9:3;sec.notes[i].push({step,pitches:[lead(progress[0]+(i===8?4:0))],vel:65,len:.5,micro:0});}sec.notes[i].sort((a,b)=>a.step-b.step);}
}
 song.composition={rhythms:{bass:rhythm,stab:stabs,lead:v.lead,arp:v.arp,hat:v.hat,openHat:v.openHat,percussion:v.perc},motif,progress,voicing:v.voicing,inversion:v.inversion,variation:{style:v.style,rhythm:v.rhythm,articulation:v.articulation,hookRole:v.hookRole,profileVersion:v.profileVersion,entry:v.entry,peak:v.peak,exit:v.exit}};song.productionStudy={version:1,goal:p.why,reference:refs[song.genre],mix:'Explicit per-role track mixer levels; no arbitrary inherited gain. Main hook plus one answer, stable percussion accents and phrase-level development.',drums:'Generated drum recipes retain their original reference pitch; existing drum presets trigger at middle C (Digitone II C5).'};if(song.rumbleDesign){song.rumbleDesign.onset=0;song.rumbleDesign.gate=3.65;song.rumbleDesign.why+=" Triggers coincide with the kick so the compressor can duck the softened tail.";}song.mixLevels=p.levels.slice();song.kitFX.patternVolume=85;
 for(let i=0;i<16;i++){const sec=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=sec?clone(sec.notes[i]):[];}
 return song;
}
function adaptPresets(song){if(!song.productionStudy||!song.preservePresetSounds)return song;const drumRoles=[0,3,4,5,6,15];for(const sec of song.sections){for(const i of drumRoles)for(const n of sec.notes[i])n.pitches=[60];for(const n of sec.notes[1]){n.pitches=[60];n.len=2.8;} // actual substitute remains unverified
 // Chord-labelled presets can already contain internal intervals; avoid multiplying built-in chords.
 if(/CHORD|CHRD|CH STUB|HARD 5TH|7THPAD/i.test(song.tracks[7].presetName))for(const n of sec.notes[7])n.pitches=[n.pitches[0]];
 // Do not run every sustained preset as a busy 16th-note arp if its name suggests a pad/drone.
 if(/PAD|DRONE|WASH|ATMOS/i.test(song.tracks[10].presetName)&&sec.notes[10].length>2)sec.notes[10]=sec.notes[10].filter((n,j)=>j%2===0);
 }for(let i=0;i<16;i++){const s=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=s?clone(s.notes[i]):[];}return song;}
root.ForgeComposition={apply,adaptPresets,profiles:P,chordNotes};if(typeof module!=='undefined')module.exports=root.ForgeComposition;
})(typeof window!=='undefined'?window:globalThis);

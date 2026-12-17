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
Object.assign(P,{"Acid Techno":{"why":"A resonant low-pass filter is played as a musical instrument: repeated notes become new phrases as brightness, accent and articulation change.","bass":[[0,2,3,6,7,9,10,12,14],[1,2,4,6,8,9,11,13,15]],"hat":[1,3,5,7,9,11,13,15],"perc":[3,7,11,15],"extra":[6,13],"stab":[[6],[14]],"lead":[3,11],"arp":[1,7,13],"rhythm":[0,0,4,1,0,6],"progress":[0,0,0,0],"voices":[0,4],"levels":[103,42,100,60,44,46,42,30,30,24,28,20,30,25,25,36],"focus":2},"Ambient Techno":{"why":"A rhythmic framework supports slowly changing timbre and depth rather than demanding a constant peak.","bass":[[2,10],[5,13]],"hat":[7,15],"perc":[11],"extra":[15],"stab":[[2],[10]],"lead":[8],"arp":[7,15],"rhythm":[0,4,2],"progress":[0,0,5,3],"voices":[0,2,4,6],"levels":[76,24,65,34,30,28,30,50,40,64,30,45,22,26,45,20],"focus":9},"Bleep Techno":{"why":"Extreme contrast between simple high electronic signals and very deep bass, with gaps making both obvious.","bass":[[1,6,10],[3,8,14]],"hat":[3,7,11,15],"perc":[6,13],"extra":[15],"stab":[[3],[11]],"lead":[2,9],"arp":[1,6,11,14],"rhythm":[0,0,4,2],"progress":[0,0,0,0],"voices":[0,4],"levels":[97,25,94,54,42,42,42,36,58,24,65,22,30,32,22,30],"focus":10},"Breakbeat Techno":{"why":"The kick does not simply mark every quarter; displaced bass and snare make the rhythm lurch and recover.","bass":[[2,5,9,13],[1,6,10,15]],"hat":[1,3,6,9,11,14],"perc":[2,7,12],"extra":[5,15],"stab":[[3,10],[5,14]],"lead":[1,7,13],"arp":[2,6,11],"rhythm":[0,2,4,6],"progress":[0,0,3,0],"voices":[0,2,4],"levels":[103,28,81,74,48,40,54,48,50,26,44,25,40,34,25,49],"focus":7},"Deep Techno":{"why":"Depth comes from contrast between near dry events and distant layers rather than simply reducing tempo.","bass":[[2,6,11,14],[3,7,10]],"hat":[3,7,11,15],"perc":[5,13],"extra":[15],"stab":[[5],[13]],"lead":[2,10],"arp":[1,7,13],"rhythm":[0,0,4,2],"progress":[0,0,0,0],"voices":[0,4,6],"levels":[96,38,82,46,38,42,39,50,40,48,44,44,30,34,34,30],"focus":10},"Electro-Techno":{"why":"Syncopated backbeat and machine bass, with a more angular pulse than straight techno.","bass":[[1,3,6,8,11,14],[2,5,7,10,13]],"hat":[1,3,6,7,9,11,14,15],"perc":[2,6,11],"extra":[5,13],"stab":[[3,11],[6,14]],"lead":[1,5,9,13],"arp":[2,7,12],"rhythm":[0,4,0,6,2],"progress":[0,0,0,3],"voices":[0,4],"levels":[102,25,90,74,47,39,49,45,58,22,46,25,40,36,24,42],"focus":8},"Hardgroove":{"why":"The syncopated percussion and rolling pocket, rather than distortion or a large drop, are the foreground.","bass":[[2,5,7,10,13,15],[1,3,6,9,11,14]],"hat":[1,2,3,5,7,9,10,11,13,15],"perc":[1,4,7,10,13,15],"extra":[3,6,9,12,15],"stab":[[3,9,14],[2,7,12]],"lead":[6,14],"arp":[3,11],"rhythm":[0,2,4,0],"progress":[0,0,0,3],"voices":[0,2,4,6],"levels":[104,34,78,63,56,52,69,54,37,20,39,23,53,38,23,65],"focus":6},"Schranz":{"why":"Repeated percussive intensity and textured distortion are more important than long melodic drops.","bass":[[1,2,3,5,6,7,9,10,11,13,14,15]],"hat":[1,2,3,5,6,7,9,10,11,13,14,15],"perc":[1,3,6,7,9,11,14,15],"extra":[2,5,8,11,14],"stab":[[6],[14]],"lead":[7,15],"arp":[3,7,11,15],"rhythm":[0,0,0,1],"progress":[0,0,0,0],"voices":[0,3],"levels":[110,77,65,66,53,53,67,40,34,19,38,22,64,38,24,61],"focus":12},"Tribal Techno":{"why":"Layered rhythmic conversation, syncopation and repeating percussion motifs dominate over melodic development.","bass":[[2,5,10,13],[1,6,9,14]],"hat":[1,3,5,7,9,11,13,15],"perc":[0,3,6,8,11,14],"extra":[2,5,8,10,13,15],"stab":[[5],[13]],"lead":[7,15],"arp":[3,11],"rhythm":[0,4,0,2],"progress":[0,0,0,0],"voices":[0,4],"levels":[100,32,77,54,48,48,73,42,33,23,37,25,59,42,27,72],"focus":6},"Dark Techno":{"why":"Low-register tension, shadowed space and restrained dissonance rather than constant maximal noise.","bass":[[2,6,10,14],[1,5,9,13]],"hat":[3,7,11,15],"perc":[3,10,15],"extra":[6,13],"stab":[[5,13],[7]],"lead":[3,11],"arp":[1,4,7,10,13],"rhythm":[0,0,1,4],"progress":[0,0,0,0],"voices":[0,3],"levels":[104,58,76,53,40,42,47,50,43,40,45,42,53,34,35,36],"focus":10},"Peak Time Techno":{"why":"A clear energy trajectory and an immediately recognizable hook make the peak effective.","bass":[[2,3,6,7,10,11,14,15],[1,3,6,9,11,14]],"hat":[1,3,5,7,9,11,13,15],"perc":[3,7,11,15],"extra":[6,14],"stab":[[2,10],[6,14]],"lead":[3,7,11,15],"arp":[2,6,10,14],"rhythm":[0,4,0,2],"progress":[0,0,3,0],"voices":[0,4,7],"levels":[108,63,78,66,48,53,51,64,59,28,47,25,43,35,44,44],"focus":7},"Progressive Techno":{"why":"Small changes compound over longer phrases, with delayed resolution rather than constant drops.","bass":[[1,3,6,9,11,14],[2,5,8,11,14]],"hat":[3,7,11,15],"perc":[7,15],"extra":[11],"stab":[[2,10],[5,13]],"lead":[2,6,10,14],"arp":[1,3,5,7,9,11,13,15],"rhythm":[0,2,4,6],"progress":[0,5,3,4],"voices":[0,2,4,6],"levels":[99,32,79,52,40,44,38,56,54,42,61,36,27,31,37,32],"focus":10},"Ethereal Techno":{"why":"Lightness, floating layers and softened attacks over a restrained rhythmic center.","bass":[[2,6,11],[3,8,14]],"hat":[3,7,15],"perc":[7,13],"extra":[15],"stab":[[3],[11]],"lead":[5,13],"arp":[2,6,10,14],"rhythm":[0,4,2,6],"progress":[0,0,5,3],"voices":[0,2,4,6],"levels":[91,26,73,43,33,36,34,52,48,59,50,45,25,29,43,25],"focus":9}});Object.assign(A,{"Acid Techno":[[0,2,4],[0,2,3,4,5,6,15],[2,7,8,9,11,14],[0,2,4,6,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,2,4,5,13]],"Ambient Techno":[[0,2,4,9],[0,2,3,4,5,6,9,15],[7,8,9,11,14],[0,2,4,6,9,10,13],[0,2,3,4,5,6,7,8,9,10,12,15],[0,1,4,5,9,13]],"Bleep Techno":[[0,2,4,10],[0,2,3,4,5,6,10,15],[7,8,9,10,11,14],[0,2,4,6,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,10,13]],"Breakbeat Techno":[[0,2,4,7],[0,2,3,4,5,6,7,15],[7,8,9,11,14],[0,2,4,6,7,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,7,13]],"Deep Techno":[[0,2,4,10],[0,2,3,4,5,6,10,15],[7,8,9,10,11,14],[0,2,4,6,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,10,13]],"Electro-Techno":[[0,2,4,8],[0,2,3,4,5,6,8,15],[7,8,9,11,14],[0,2,4,6,8,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,8,13]],"Hardgroove":[[0,2,4,6],[0,2,3,4,5,6,15],[6,7,8,9,11,14],[0,2,4,6,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,6,13]],"Schranz":[[0,2,4,12],[0,2,3,4,5,6,12,15],[7,8,9,11,12,14],[0,2,4,6,10,12,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,12,13]],"Tribal Techno":[[0,2,4,6],[0,2,3,4,5,6,15],[6,7,8,9,11,14],[0,2,4,6,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,6,13]],"Dark Techno":[[0,2,4,10],[0,2,3,4,5,6,10,15],[7,8,9,10,11,14],[0,2,4,6,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,10,13]],"Peak Time Techno":[[0,2,4,7],[0,2,3,4,5,6,7,15],[7,8,9,11,14],[0,2,4,6,7,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,7,13]],"Progressive Techno":[[0,2,4,10],[0,2,3,4,5,6,10,15],[7,8,9,10,11,14],[0,2,4,6,10,13],[0,2,3,4,5,6,7,8,10,12,15],[0,1,4,5,10,13]],"Ethereal Techno":[[0,2,4,9],[0,2,3,4,5,6,9,15],[7,8,9,11,14],[0,2,4,6,9,10,13],[0,2,3,4,5,6,7,8,9,10,12,15],[0,1,4,5,9,13]]});Object.assign(refs,{"Acid Techno":"https://www.attackmagazine.com/technique/tutorials/tearing-acid-techno-bassline-with-synthmaster2/","Ambient Techno":"https://sonaa.ca/en/styles/techno/","Bleep Techno":"https://www.musicradar.com/news/the-beginners-guide-to-bleep","Breakbeat Techno":"https://www.attackmagazine.com/technique/beat-dissected/skippy-broken-techno/","Deep Techno":"https://undergroundtalent.co.uk/techno-music-and-sub-genres-explained/","Electro-Techno":"https://undergroundtalent.co.uk/techno-music-and-sub-genres-explained/","Hardgroove":"https://ra.co/features/692","Schranz":"https://ra.co/exchange/42","Tribal Techno":"https://daily.redbullmusicacademy.com/2015/07/london-techno-untold-story/","Dark Techno":"https://undergroundtalent.co.uk/techno-music-and-sub-genres-explained/","Peak Time Techno":"https://www.samplesoundmusic.com/blogs/news/techno-explained-styles-sounds-and-subgenres-you-should-know","Progressive Techno":"https://www.samplesoundmusic.com/blogs/news/techno-explained-styles-sounds-and-subgenres-you-should-know","Ethereal Techno":"https://www.attackmagazine.com/technique/beat-dissected/ethereal-techno/"});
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
 const size=pick(hyp?[3,5,7]:[3,4,5,6,8]),motif=Array.from({length:size},(_,i)=>i===0?0:pick(accents));if(!["Detroit","Hard Techno","Dub Techno","Classic Techno","Hypnotic Techno","Industrial Techno","Minimal Techno","Melodic Techno"].includes(song.genre)){for(let i=0;i<motif.length;i++)motif[i]=i===0?0:pick(p.rhythm);}if(motif.every(x=>x===0))motif[size-1]=pick([2,4]);
 const expanded=!["Detroit","Hard Techno","Dub Techno","Classic Techno","Hypnotic Techno","Industrial Techno","Minimal Techno","Melodic Techno"].includes(song.genre);
 const progress=expanded?p.progress.slice():pick(mel?[[0,0,5,3],[0,5,3,4],[0,3,5,5],[0,2,5,3],[0,3,4,0]]:det?[[0,0,0,3],[0,3,0,4],[0,5,3,0],[0,0,4,3]]:dub?[[0,0,0,0],[0,0,3,0],[0,0,5,0]]:hard||hyp||min?[[0,0,0,0],[0,0,0,0],[0,0,0,2]]:[[0,0,0,0],[0,0,3,0],[0,2,0,4]]);
 const voicing=expanded?p.voices.slice():pick(hard?[[0,4],[0,2],[0,4,7]]:dub||det?[[0,2,4,6],[0,2,4],[0,4,6],[0,2,4,8]]:min?[[0,2],[0,4],[0,2,4]]:[[0,2,4],[0,4],[0,2,4,6],[0,2,4,7]]);
 const loops=d.loops.slice();loops[0]=pick([4,4,6,8]);loops[1]=pick([8,8,12,16]);loops[3]=pick([4,4,6,8]);loops[5]=pick([4,6,8]);
 return {...d,loops,entry:pick([0,1,2]),peak:pick([0,1,2]),exit:pick([0,1,2]),style:d.name,bass,stab,lead,arp,hat,perc,extra,openHat,motif,progress,voicing,shift:pick([0,1,2]),inversion:pick([0,0,d.inversion]),accent:pick([0,1,2]),hookRole:expanded?(p.focus===2||p.focus===6||p.focus===9||p.focus===12?7:p.focus):dub?7:hard||hyp?pick([10,10,7]):min?pick([7,10]):pick([7,10]),profileVersion:1};
}
function chordNotes(degree,root,voicing,inversion){let notes=voicing.map(d=>degree(root+d,4)).sort((a,b)=>a-b);for(let i=0;i<Math.min(inversion||0,notes.length-1);i++){notes.push(notes.shift()+12);notes.sort((a,b)=>a-b);}while(Math.max(...notes)>74)notes=notes.map(n=>n-12);while(Math.min(...notes)<48)notes=notes.map(n=>n+12);return [...new Set(notes)].sort((a,b)=>a-b);}
const clone=x=>JSON.parse(JSON.stringify(x));
// Original rooted phrases: mostly tonic with a short octave/fifth answer,
// explicit rests and non-uniform accents. Keep pitch movement intelligible.
const acidPatterns=[
{mask:[0,2,3,5,6,8,10,11,14,15],cell:[0,0,12,0,0,0,7,0,3,0],acc:[0,3,7],slides:[1,6,8]},
{mask:[0,1,3,6,7,9,10,12,14],cell:[0,12,0,0,7,0,3,0,12],acc:[0,4,6],slides:[0,3,5]},
{mask:[1,2,4,5,7,8,11,12,13,15],cell:[0,7,0,12,0,0,0,3,0,12],acc:[1,4,8],slides:[0,2,6]},
{mask:[0,3,4,6,9,10,11,13,15],cell:[0,0,12,0,3,0,7,0,0],acc:[0,4,7],slides:[1,4,5]}];
// Canonical roles here. Relayout moves bass to T08 and tail to T09.
// A scratch draft has a mapped coarse cutoff before the owner provides a
// native initializer. Never let the act of capturing it change the phrase.
const baseCutoff=t=>t.presetBytes?.[28+2*74]??t.recipe?.params?.[74];
function acidInterval(scale,value){
 if(!scale||scale.includes(value%12))return value;
 // Keep the answer on the nearest scale tone. Prefer the higher color in a tie.
 return scale.reduce((a,b)=>Math.abs(b-value)<=Math.abs(a-value)?b:a);
}
function acidLine(song,phrase,cell,pitch,k,lock,shapeAccents=true){
 const {mask,acc,slides}=phrase, notes=[], depth=song.complexity/100;
 const base=lock?baseCutoff(song.tracks[2]):0;
 for(let bar=0;bar<song.bars;bar++){
  const answer=bar%2===1;
  // Keep the head and the entire slide chains. Vary a detached response.
  const free=mask.map((_,i)=>i).filter(i=>i>0&&!slides.includes(i)&&!slides.includes(i-1));
  const reply=free.at(-1);
  for(let j=0;j<mask.length;j++){
   const step=bar*16+mask[j],progress=step/song.steps;
   const slide=slides.includes(j)&&mask[j+1]===mask[j]+1&&cell[j]!==cell[j+1];
   if(k===0&&free.includes(j)&&j!==reply)continue;
   if(k===2&&j>0&&!slide&&!slides.includes(j-1))continue;
   if(k===3&&j===reply&&bar===song.bars-1)continue;
   const response=j===reply&&(answer||k===4);
   const interval=response?(k===4&&!answer?12:cell[j]===0?acidInterval(song.harmonyScale?.notes,7):0):cell[j];
   const accent=acc.includes(j)||response;
   const motion=[-12+14*progress,18*progress,-9+8*progress,34*progress,16+10*Math.sin(progress*2*Math.PI)][k];
   const vel=(accent?113:77)+[-8,0,-12,Math.round(8*progress),4][k]+Math.round(depth*(accent?5:-9));
   // A delayed source must release before its straight destination ends.
   // Preserve an overlap into a delayed destination and a gap at the wrap.
   const late=step%2?song.swing/100:0;
   const linked=Math.min(1.375,1.4375-Math.ceil(late*16)/16);
   // Give a detached accent more body only when there is a written rest.
   // Leave the slide chain, including its landing note, intact.
   const space=(mask[j+1]??16)-mask[j];
   const lean=shapeAccents&&accent&&!slides.includes(j-1)&&space>=2;
   const detached=lean?(answer||k===2?1:.875):
    response&&late<.25 ? .75 : response||k===2 ? .625 : .5;
   const len=slide?linked:detached;
   const n={step,pitches:[pitch+interval],vel,len,micro:0};
   // Velocity and a fixed brightness contrast are articulation even at zero.
   // A separate bounded sweep and close accents add progressively more motion.
   if(lock){
    const paired=accent&&notes.at(-1)?.vel>95&&step-notes.at(-1).step<=2;
    n.cutoffLock=Math.max(18,Math.min(100,base+(accent?12:-3)+Math.round(depth*(motion+(paired?5:0)))));
   }
   notes.push(n);
  }
 }
 return notes;
}
function acidDrums(sec,k,steps){
 // Keep the kick and clap landmarks. Answer the odd bar with an open space
 // before the turnaround and accent a surviving hat away from a bass attack.
 const hats=sec.notes[4], bass=new Set(sec.notes[2].map(n=>n.step));
 sec.notes[4]=hats.filter(n=>!(n.step%32>=30||k===3&&n.step>=steps-2));
 for(const n of sec.notes[4]){
  const answer=n.step%32>=16;
  const lift=k===3?Math.round(15*n.step/steps):k===4?9:0;
  n.vel=Math.max(1,Math.min(115,55+lift+(bass.has(n.step)?-9:7)+(answer?8:0)));
 }
 if(k===4)for(const n of sec.notes[6])if(n.step%16>=12)n.vel=Math.min(115,n.vel+12);
}
// One repeated metal accent, with its longer answers in the remaining
// spaces. These are canonical role indices until the physical relayout.
function acidBacking(song,sec,k,pitch,overrides){
 const ns=sec.notes,v=song.composition.variation,upper=pitch+12,answerPitch=upper+acidInterval(song.harmonyScale?.notes,7);
 const arp=(k===3||k===4)&&ns[10].length>0;
 const busy=new Set([...ns[0],...ns[1],...ns[2]].map(n=>n.step));
 for(const i of [7,8,9,10,11,13,14])ns[i]=[];
 const push=(i,step,pitches,vel,len,lift=0)=>{
  const n={step,pitches,vel,len,micro:0},t=song.tracks[i];
  if(!overrides[i]&&t.melodicDesign?.filterLock&&song.complexity>0&&lift){
   const base=baseCutoff(t);
   n.cutoffLock=Math.max(26,Math.min(92,base+Math.round(lift*song.complexity/100)));
  }
  ns[i].push(n);busy.add(step);
 };
 for(let bar=0;bar<song.bars;bar++){
  const start=16*bar,last=bar===song.bars-1,answer=bar%2===1||song.bars===1;
  const gaps=(lo,hi)=>Array.from({length:hi-lo},(_,j)=>start+lo+j).filter(s=>!busy.has(s)&&s%4!==0);
  // A pair of written notes in one half-bar becomes one held chord if
  // native arp is chosen. Keep that half-bar free of other upper parts.
  const turn=arp&&bar===Math.max(0,song.bars-2);
  if(turn){
   const a=gaps(0,5)[0],b=gaps(5,8).at(-1);
   if(a!==undefined&&b!==undefined){
    push(10,a,[upper],66,.5,4);
    push(10,b,[answerPitch],56,.375,-3);
   }
  }
  const early=gaps(0,8),late=gaps(8,16);
  const pulse=early[v.peak%early.length],reply=late.at(-1);
  if(k===2){
   // Only one upper bed. A two-note call resolves as the kick returns.
   if(bar%2===0){
    const air=v.entry!==1;
    push(air?9:11,early[0],[answerPitch],air?53:49,air?4:6,-6);
   }
   push(8,late[0],[answerPitch],75,.625,6);
   if(answer&&reply!==late[0])push(8,reply,[upper],68,.5,-4);
   continue;
  }
  if(!turn&&(k===1||k===3||k===4||k===0&&bar>=Math.floor(song.bars/2)||k===5&&bar<Math.floor(song.bars/2))){
   const ramp=k===3?(bar+1)/song.bars:0;
   push(13,pulse,[upper],k===0||k===5?51:Math.round(68+13*ramp),.375,k===3?Math.round(-8+25*ramp):k===4?9:-5);
  }
  if(k===1||k===4){
   // The stab returns at the same offset in Peak. The intervening bars
   // answer on the fifth or double the metallic pulse more quietly.
   if(answer)push(7,reply,[upper,answerPitch],k===4?81:69,.5,k===4?10:-4);
   else if(k===4)push(8,reply,[answerPitch],72,.5,7);
   else if(v.style!=='Deep pocket')push(13,late[0],[answerPitch],51,.3125,-11);
  }else if(k===3){
   if(last){
    const rise=late[0];
    push(14,rise,[answerPitch],67,Math.min(4,start+15.5-rise),16);
   }else{
    push(13,late[0],[answerPitch],60,.375,4);
    if(bar>=Math.floor(song.bars/2)&&late.length>1)push(13,reply,[upper],71,.375,12);
   }
  }
 }
}
function acidSections(song,phrase,cell,pitch,designed,overrides){
 const r=song.rumbleDesign?.kind==='native reverb-fed rumble'?song.rumbleDesign:null;
 const fallback=clone(song.sections.map(s=>s.notes[1]).sort((a,b)=>b.length-a.length)[0]);
 const lock=designed&&!overrides[2]&&song.tracks[2].melodicDesign?.filterLock;
 const directions=['Introduce the reduced cell.','Alternate the tonic cell and its answer.','Expose linked notes between kick entries.','Omit the last detached answer to prepare the return.','Bring back the full cell with a high response.','Leave the bass line out for the mix-out.'];
 for(const [k,sec] of song.sections.entries()){
  const ns=sec.notes;
  ns[1]=[];ns[2]=k===5?[]:acidLine(song,phrase,cell,pitch,k,lock);
  if(k===5){
   if(r){
    // The earlier template can already be empty. Follow the final kick,
    // leaving room before the next attack and the pattern boundary.
    ns[1]=ns[0].flatMap((kick,i,kicks)=>{
     const step=kick.step+r.onset;
     const len=Math.min(r.gate,(kicks[i+1]?.step??song.steps)-step-.15);
     return len>0?[{step,pitches:[r.sourcePitch],vel:r.velocity-4*(i%2),len,micro:0}]:[];
    });
   }else if(!designed||overrides[1]){
    ns[1]=fallback.length?fallback:ns[0].filter(n=>n.step+1<song.steps).map(n=>({
     step:n.step+1,pitches:[60],vel:90,len:Math.min(2.5,song.steps-n.step-1.15),micro:0
    }));
   }
  }
  if(song.transitionDesign){
   acidDrums(sec,k,song.steps);
   sec.transitionNote=directions[k];
  }
  for(const i of [7,8,10])ns[i]=ns[i].filter((n,j)=>j%4===0&&!ns[2].some(a=>a.step===n.step));
  if(designed)acidBacking(song,sec,k,pitch,overrides);
  sec.tracks=ns.flatMap((a,i)=>a.length?[i]:[]);
 }
 if(song.transitionDesign){
  song.transitionDesign.hookRole=song.tracks[2].name;
  song.transitionDesign.sharedFX=!!r&&song.sections[5].notes[1].length>0;
  song.transitionDesign.why='The bass cell leads through Peak. Linked notes stay together while detached answers, hat accents and rests change. Pattern cues repeat on each loop.';
 }
 song.acidStudy={metalAnswers:designed,mask:phrase.mask,cell,accents:phrase.mask.map((_,j)=>phrase.acc.includes(j)),why:'Tonic cell with octave and scale-tone answers. Overlapping gates request connected notes. Glide depends on the assigned sound.'};
}
function special(song,{designed=false,overrides={}}={}){
 const acid=song.genre==='Acid Techno',broken=['Breakbeat Techno','Electro-Techno'].includes(song.genre),expanded=!!P[song.genre]&&["Acid Techno","Ambient Techno","Bleep Techno","Breakbeat Techno","Deep Techno","Electro-Techno","Hardgroove","Schranz","Tribal Techno","Dark Techno","Peak Time Techno","Progressive Techno","Ethereal Techno"].includes(song.genre);if(!expanded)return song;
 const clone=x=>JSON.parse(JSON.stringify(x));let seed=(song.seed^0xacc1d303)>>>0;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 const template=i=>clone(song.sections.map(s=>s.notes[i]).sort((a,b)=>b.length-a.length)[0]||[]);
 if(acid){
 const pc=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),pitch=43+((pc+5)%12);
 const phrase=pick(acidPatterns),scale=song.harmonyScale?.notes||F.genres[song.genre].scale;
 const third=rand()<.5?scale[1]:acidInterval(scale,3);
 const cell=phrase.cell.map(d=>d===3?third:acidInterval(scale,d));
 acidSections(song,phrase,cell,pitch,designed,overrides);
 }else if(broken){const bass=template(2);const grid=song.genre==='Electro-Techno'?pick([[0,3,8,11],[0,6,8,14],[0,2,8,11]]):pick([[0,6,10],[0,3,10,14],[0,7,11]]);for(const sec of song.sections){if(!sec.notes[0].length)continue;sec.notes[1]=[];const hits=sec.notes[0];const kick=hits[0];if(bass.length&&['Groove','Build','Peak'].includes(sec.name))sec.notes[2]=clone(bass);const nn=[];for(let b=0;b<song.bars;b++)for(const x of grid){if(sec.name==='Breakdown'&&x!==0)continue;nn.push({...kick,step:b*16+x,pitches:kick.pitches.slice(),len:.85});}sec.notes[0]=nn;sec.tracks=sec.notes.flatMap((n,i)=>n.length?[i]:[]);}}
 else if(['Ambient Techno','Ethereal Techno','Deep Techno'].includes(song.genre)){const pad=template(9),drone=template(11);for(let k=0;k<6;k++){const sec=song.sections[k];if(k<5){if(pad.length)sec.notes[9]=clone(pad);if(k===2&&drone.length)sec.notes[11]=clone(drone);}if(song.genre==='Ambient Techno'){for(const i of [3,4,5,6,12,15])sec.notes[i]=sec.notes[i].filter((n,j)=>j%2===0);if(k===2)sec.notes[0]=[];}sec.tracks=sec.notes.flatMap((n,i)=>n.length?[i]:[]);}}
 else if(['Hardgroove','Tribal Techno','Schranz'].includes(song.genre)){const perc=template(6),extra=template(15);for(let k=0;k<6;k++){const sec=song.sections[k];if([1,3,4].includes(k)){sec.notes[6]=clone(perc);sec.notes[15]=clone(extra);for(const i of [6,15])sec.notes[i].forEach((n,j)=>n.vel=j%3===0?105:72);}sec.tracks=sec.notes.flatMap((n,i)=>n.length?[i]:[]);}}
 for(let i=0;i<16;i++){const s=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=s?clone(s.notes[i]):[];}return song;
}
function apply(song){const p=P[song.genre],g=F.genres[song.genre],dub=song.genre==='Dub Techno',mel=song.genre==='Melodic Techno',det=song.genre==='Detroit',hyp=song.genre==='Hypnotic Techno',industrial=song.genre==='Industrial Techno',hard=song.genre==='Hard Techno'||industrial,min=song.genre==='Minimal Techno';let x=(song.seed^0xc341be09)>>>0;const r=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(r()*a.length)],j=(v,d=2)=>Math.round(v+(r()*2-1)*d);const rootPC=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),degree=(d,oct)=>12*oct+rootPC+F.degree(song.harmonyScale?.notes||g.scale,d),reg=(n,lo,hi)=>{while(n<lo)n+=12;while(n>hi)n-=12;return n},bass=d=>reg(degree(d,3),36,47),lead=d=>reg(degree(d,5),60,78),mid=d=>reg(degree(d,4),48,65);
const v=variation(song,p,r,pick),rhythm=v.bass,stabs=v.stab,motif=v.motif,shift=v.shift,progress=v.progress;const kickPitch=song.tracks[0].notes[0]?.pitches[0]??36;
let arrangements=clone(A[song.genre]); // each role occurs somewhere, and only one low-end anchor in a section
for(let k=0;k<6;k++){const sec=song.sections[k];sec.tracks=arrangements[k];sec.notes=Array.from({length:16},()=>[]);const on=new Set(sec.tracks);const loops=v.loops.slice();if(dub||hyp||min){loops[1]=Math.max(8,loops[1]);loops[4]=Math.max(8,loops[4]);}if(hard)loops[2]=2;sec.loops=loops[k];
 for(let b=0;b<song.bars;b++){let last=b===song.bars-1,off=b*16,phrase=b%4,deg=progress[song.bars===2?b*2:phrase];const add=(i,s,pitch,vel,len,micro=0)=>{if(!on.has(i)||s<0||s>15)return;let step=off+s;if(sec.notes[i].some(n=>n.step===step))return;sec.notes[i].push({step,pitches:Array.isArray(pitch)?pitch:[pitch],vel:Math.max(1,Math.min(127,Math.round(vel))),len:Math.min(len,song.steps-step-.15),micro});};
  const variation=song.complexity>=50&&last&&k===4;(song.genre==='Breakbeat Techno'?pick([[0,6,10],[0,3,10,14]]):song.genre==='Electro-Techno'?pick([[0,3,8,11],[0,6,8,14]]):[0,4,8,12]).forEach(s=>add(0,s,kickPitch,114,.9));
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
 special(song);return song;
}
function adaptPresets(song){if(!song.productionStudy||!song.preservePresetSounds)return song;const drumRoles=[0,3,4,5,6,15];for(const sec of song.sections){for(const i of drumRoles)for(const n of sec.notes[i])n.pitches=[60];for(const n of sec.notes[1]){n.pitches=[60];if(!song.genreCore?.phrase)n.len=2.8;} // actual substitute remains unverified
 // Chord-labelled presets can already contain internal intervals; avoid multiplying built-in chords.
 if(/CHORD|CHRD|CH STUB|HARD 5TH|7THPAD/i.test(song.tracks[7].presetName))for(const n of sec.notes[7])n.pitches=[n.pitches[0]];
 // Do not run every sustained preset as a busy 16th-note arp if its name suggests a pad/drone.
 if(/PAD|DRONE|WASH|ATMOS/i.test(song.tracks[10].presetName)&&sec.notes[10].length>2)sec.notes[10]=song.genre==='Detroit'||song.genreCore?.phrase?sec.notes[10].slice(0,2):sec.notes[10].filter((n,j)=>j%2===0);
 }for(let i=0;i<16;i++){const s=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=s?clone(s.notes[i]):[];}return song;}
// 1.0.2: original genre-specific core loops. Canonical track indices, not physical slots.
// [foreground, low end, bass rhythm, foreground rhythm, intervals, gate, chord intervals,
//  percussion rhythm, counter rhythm, backbeat, hook timbre, description]
const clubProfiles={
 Detroit:[7,'bass',[2,5,7,10,14],[3,10],[0,0,5,0],.8,[0,3,7,10],[3,7,11,15],[1,9,14],[4,12],'electric keys','Syncopated bass and scale-based key answers over a steady kick.'],
 'Hard Techno':[7,'rumble',[2,6,10,14],[2,11],[0,0,0,0],.35,[0,7,12],[3,7,11,15],[1,5,9,13],[4,12],'rave stab','A driving kick supports short rave stabs with space between attacks.'],
 'Dub Techno':[7,'bass',[2,6,10,14],[3,11],[0,0,0,0],.8,[0,3,7,10],[7,15],[5,13],[],'dub chord','A filtered chord leaves the second bar open for its echoes over a dry bass.'],
 'Classic Techno':[8,'bass',[2,5,10,13],[2,6,9,14],[0,7,0,12],.6,[0,5,7],[3,11],[7,15],[4,12],'organ pulse','Repeating organ-like FM pulses and compact bass over drum-machine rhythms.'],
 'Hypnotic Techno':[8,'bass',[1,3,6,9,11,14],[1,4,7,10,13],[0,0,7,0,3],.48,[0,7],[3,8,13],[5,11],[12],'hypnotic pluck','A five-event cell with cyclic accents and slowly changing spectrum, not a chord progression.'],
 'Industrial Techno':[12,'rumble',[2,6,10,14],[3,6,11,14],[0],.4,[0,1,6],[1,7,9,15],[2,5,13],[4,12],'metal strike','Short metallic strikes and displaced accents alternate with a quieter answer.'],
 'Minimal Techno':[8,'bass',[3,7,14],[5,13],[0,7],.35,[0,3],[3,11],[15],[12],'micro blip','Sparse dry blips and a round bass; empty steps are an essential part of the rhythm.'],
 'Melodic Techno':[8,'bass',[2,6,10,14],[1,5,9,13],[0,7,10,7],1.15,[0,3,7],[7,15],[3,11],[4,12],'melodic lead','A recurring lead with slow minor harmonic development, offbeat bass and a restrained pad.'],
 'Ambient Techno':[9,'bass',[2,10],[0],[0],13.5,[0,7,14],[15],[7],[],'ambient wash','Sustained open intervals with a sparse pulse; pads evolve without dense arpeggios or heavy rumble.'],
 'Bleep Techno':[8,'bass',[1,7,10,14],[3,6,12],[0,12,7],.28,[0,7],[3,11],[7,15],[4,12],'sine bleep','Very deep bass and isolated high, simple electronic bleeps; avoid wide chords and reverb masking.'],
 'Breakbeat Techno':[7,'bass',[2,5,9,13],[3,11],[0,0,0,0],.55,[0,3,7],[3,7,13,15],[1,9,14],[4,12],'break stab','Broken kicks, syncopated bass and snare with short offbeat stabs.'],
 'Deep Techno':[8,'bass',[2,5,9,14],[3,8,13],[0,0,7],.7,[0,7],[7,15],[5,11],[],'deep pulse','Muted rolling bass, restrained FM pulses and a slowly shifting distant layer.'],
 'Electro-Techno':[8,'bass',[1,3,6,9,11,14],[2,5,10,13],[0,7,12,3],.52,[0,7],[3,7,11,15],[1,9,13],[4,12],'electro pulse','Broken robotic kick/snare grid and a sharply articulated square-like answer to the bass.'],
 Hardgroove:[6,'bass',[2,5,8,11,14],[0,3,6,10,13],[0],.32,[0,7],[0,3,6,10,13],[2,5,9,12,15],[4,12],'funk percussion','Percussion is the hook: syncopated interlocking layers and a compact rolling bass.'],
 Schranz:[6,'rumble',[2,6,10,14],[0,2,3,6,7,10,11,14,15],[0],.28,[0,7],[0,2,3,6,7,10,11,14,15],[1,5,8,9,12,13],[4,12],'driven percussion','Two short percussion voices exchange accents over a steady kick.'],
 'Tribal Techno':[6,'bass',[2,6,9,14],[0,3,6,9,12,15],[0],.5,[0,7],[0,3,6,9,12,15],[2,5,8,11,14],[4,12],'interlocking toms','Interlocking tom-like and hand-drum-inspired accents; rhythmic conversation instead of multiple melodies.'],
 'Dark Techno':[8,'rumble',[2,6,10,14],[2,7,11],[0,1,0],.75,[0,1,7],[3,11],[7,15],[12],'dark pulse','The low pulse rises to its scale neighbor and returns over sparse metallic accents.'],
 'Peak Time Techno':[7,'rumble',[2,6,10,14],[2,6,11,14],[0,0,0,0],.55,[0,7,12],[3,7,11,15],[1,9,13],[4,12],'peak stab','A clear short rave hook and strong low-end anchor, with density increasing toward the peak.'],
 'Progressive Techno':[8,'bass',[2,6,10,14],[1,4,6,9,11,14],[0,7,3,10,7,12],.72,[0,3,7],[7,15],[3,11],[4,12],'progressive pluck','A repeated pluck develops over a gradual minor chord progression rather than frequent unrelated hooks.'],
 'Ethereal Techno':[9,'bass',[2,7,10,14],[0],[0],12,[0,7,14],[7,15],[11],[],'ethereal pad','Softened attacks, open upper intervals and airy echoes above a steady restrained pulse.' ]
};
// Detroit uses a single degree plan for the bass, keys and answering part.
// Work in canonical roles until the library restores drums-first order.
function detroitMotion(notes,section,steps,depth,cutoff){
 let lastBar=-1;
 for(const n of notes){
  const bar=Math.floor(n.step/16),first=bar!==lastBar;
  lastBar=bar;
  // The stronger attack swaps on the second bar, then rotates in Build.
  const strong=first!==!!((bar+(section===3?1:0))%2);
  const lift=[-8,0,-11,Math.round(10*n.step/steps),5,-10][section];
  n.vel=(strong?89:76)+lift+Math.round(depth/100*(strong?14:-12));
  delete n.cutoffLock;
  if(cutoff!=null&&depth){
   const arc=[-12,0,-9,20*n.step/steps,8,-8][section];
   const delta=arc+(strong?16:-12)+((bar%4)-1)*3;
   n.cutoffLock=F.clamp(cutoff+Math.round(depth/100*delta),14,112);
  }
 }
}
function detroitArrangement(song,designed,overrides,captured){
 const {bars,steps,tracks:t}=song;
 const H=root.ForgeHarmony||(typeof require==='function'?require('./harmony'):null);
 const scale=H.scaleFor(song),pc=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root);
 const degree=d=>F.degree(scale,d);
 // Keep the composition independent of depth and sound rerolls.
 let state=Math.imul(song.seed^0xd37a017,0x9e3779b1)>>>0;
 const pick=list=>list[Math.floor(((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)*list.length)];
 const target=pick(['seventh','add9','seventh','sus4','triad']);
 const shape=target==='add9'&&degree(8)!==14?'seventh':target,voicing=H.shapes[shape].steps;
 // Keep the fifth perfect and leave space around the suspension or ninth.
 const colors=[3,5,4,6,2].filter(d=>degree(d+4)-degree(d)===7&&
  (shape!=='sus4'||degree(d+3)-degree(d)===5)&&(shape!=='add9'||degree(d+8)-degree(d)===14));
 const turnaround=pick(colors.length?colors:[3,4]);
 const fourth=colors.includes(3)?3:turnaround;
 const cycle=pick([[0,0,fourth,turnaround],[0,fourth,0,turnaround],[0,0,turnaround,fourth]]);
 const progression=bars===2?[0,turnaround]:[...cycle,0,turnaround,fourth,0].slice(0,bars);
 const keys=designed&&!overrides[7]&&t[7].melodicDesign;
 const cutoff=keys?.filterLock&&baseCutoff(t[7])<128?baseCutoff(t[7]):null;
 const single=!keys&&/CHORD|CHRD|CH STUB|HARD 5TH|7THPAD/i.test(t[7].presetName);
 const arpChoice=pick(['off','off','native','off','written','native']);
 const arp=arpChoice!=='off'&&t[10].machine!=='FM Drum';
 const native=arp&&arpChoice==='native'&&designed&&!overrides[10]&&!!t[10].melodicDesign;
 const keyHead=pick([3,6,7]),keyTail=pick([9,10,11]),bassHead=pick([1,2]);
 const mask=pick([[1,5,7,10,14],[2,5,9,11,15],[2,6,7,10,13],[1,3,6,9,14]]);
 const hats=pick([[1,3,5,7,9,11,13,15],[1,3,7,9,11,15],[3,5,7,11,13,15],[1,5,7,9,13,15]]);
 const rimShift=pick([0,1,2]),doubleHat=pick([7,11,15]),extra=pick([1,5,9,13]);
 const cues=[
  'Introduce the bass and one key attack. A rim pickup leads into Groove.',
  'Answer the bass with the keys. The rim changes its ending on even bars.',
  'Leave the downbeat open and lengthen the key answer over a distant pad.',
  'Bring the bass back, rotate the strong key attack and leave the last pickup open.',
  'Bring back the full answer and accent the offbeat pickup.',
  'Reduce the bass to the pulse and leave the upper replies out.'
 ];
 for(const [k,sec] of song.sections.entries()){
  const ns=Array.from({length:16},()=>[]),full=k===1||k===4;
  for(let bar=0;bar<bars;bar++){
   const off=bar*16,answer=bar%2===1,last=bar===bars-1;
   const d=progression[bar],bass=36+(pc+degree(d))%12;
   const rootKey=54+(pc+degree(d)+6)%12;
   const chord=voicing.map(v=>rootKey+degree(d+v)-degree(d));
   const put=(i,s,pitches,vel,len,micro=0)=>{
    ns[i].push({step:off+s,pitches:Array.isArray(pitches)?pitches:[pitches],vel,len,micro});
   };
   if(k!==2)for(const s of [0,4,8,12])put(0,s,60,109,.8125);
   if(full||k===3&&bar>=bars/2)for(const s of [4,12])put(3,s,60,s===4?85:93,.5);
   const open=full?[2,6,10,14]:k===3?[6,14]:[];
   if(full&&answer)open.push(doubleHat);
   for(const s of open)put(5,s,60,s%2?54:75,s%2?.375:.75);
   for(const [j,s] of hats.entries()){
    if(open.includes(s)||(!full&&k!==3&&j%2))continue;
    put(4,s,60,(j+bar)%3===0?79:51,.25,(j+bar)%2?1/24:0);
   }
   // Keep the first attack as the link through every section. Vary the
   // second placement, then fit the bass to the remaining syncopations.
   const second=answer?[13,14,15][keyTail-9]:keyTail;
   const keySteps=k===0||k===5?[keyHead]:k===3?[keyHead,answer?keyTail:14]:[keyHead,second];
   const free=[1,2,3,5,6,7,9,10,11,13,14,15].filter(s=>!keySteps.includes(s));
   const wanted=[bassHead,...mask.filter(s=>s>2),answer?15:13];
   const bassSteps=[...new Set(wanted)].filter(s=>free.includes(s)).sort((a,b)=>a-b);
   const low=k===2?[]:k===5?bassSteps.slice(0,1):k===0?bassSteps.filter((_,j)=>j%2===0):
    k===3&&last?bassSteps.filter(s=>s<13):bassSteps;
   for(const s of keySteps){
    const delayed=s%2?song.swing/100:0;
    const room=low.includes(s+1)?Math.floor((1-delayed-.0625)*16)/16:1;
    const gate=k===2?Math.min(2.5,15.5-s):Math.min(s%4===3?.5:.8125,room);
    put(7,s,single?chord[0]:chord,80,gate);
   }
   for(const [j,s] of low.entries()){
    const next=Math.min(low[j+1]??16,4*(Math.floor(s/4)+1),keySteps.find(x=>x>s)??16);
    // Use exact sixteenth fractions in the supported gate grid. A delayed
    // pickup releases before the next key, kick or pattern wrap.
    const room=next-s-(s%2?song.swing/100:0);
    const gate=Math.min(j===0?1.25:answer?.75:.875,Math.floor((room-.0625)*16)/16);
    const interval=j===0?0:j===low.length-1&&(answer||k===4)?12:(j+(answer?1:0))%3===2?degree(d+4)-degree(d):0;
    put(2,s,bass+interval,j===0?99:j%2===1?78:90,gate);
   }
   const holes=free.filter(s=>!low.includes(s));
   // Reserve one upper response per turn. The arp has real input notes
   // and replaces the short lead instead of doubling it.
   if(k===2&&bar%2===0)put(9,0,chord[2]+12,50,6);
   if((k===2||k===3||k===4)&&(answer||last)){
    const turn=holes.filter(s=>s<13);
    if(arp&&k!==2&&turn.length>=2){
     const s=turn[0];
     if(native)put(10,s,chord,63,Math.min(3.5,15.5-s));
     else {put(10,s,chord[0]+12,69,.5);put(10,turn.at(-1),chord[2]+12,58,.375);}
    }else if(turn.length)put(8,turn.at(-1),chord[answer?1:2]+12,69,.5);
   }
   const space=holes.filter(s=>![8,10].some(i=>ns[i].some(n=>n.step===off+s)));
   if(k===0&&last)put(6,space.at(-1),60,56,.3125,1/24);
   if(full||k===3){
    const call=space[rimShift%Math.min(2,space.length)];
    const end=answer?space.at(-1):space[Math.floor(space.length/2)];
    for(const s of new Set([call,end]))put(6,s,60,s===call?85:answer?73:55,.3125,s%2?1/24:0);
    if(k===4){
     const counter=space.find(s=>s>=extra&&s!==call&&s!==end);
     if(counter!=null)put(15,counter,60,answer?65:54,.3125);
    }
   }
  }
  ns.forEach(row=>row.sort((a,b)=>a.step-b.step));
  detroitMotion(ns[7],k,steps,song.complexity,cutoff);
  sec.notes=ns;sec.tracks=ns.flatMap((row,i)=>row.length?[i]:[]);sec.transitionNote=cues[k];
 }
 const groove=song.sections[1],intervals=groove.notes[7][0].pitches.map(p=>p-groove.notes[7][0].pitches[0]);
 const rhythm=i=>groove.notes[i].filter(n=>n.step<16).map(n=>n.step);
 delete song.rumbleDesign;
 if(!captured){
  // Generated levels are finalized after the sound editor. Preserve a
  // captured mix including its own shared effects without setting defaults.
  if(!designed)Object.assign(song.mixLevels,{0:94,2:85,4:45,5:48,6:46,7:69,8:38,9:25,10:33,15:34});
  if(song.kitFX)Object.assign(song.kitFX,{patternVolume:82,delayVolume:100,reverbVolume:100,chorusVolume:100,
   delayTime:15,feedback:21,delayHP:18,delayLP:72,reverbDecay:40});
 }
 const why='The kick holds the downbeats. Bass, keys and rim trade syncopated answers.'+
  (bars>1?' The last key attack moves on alternate bars.':'');
 song.genreCore={name:keys?'Electric keys':'Chord answer',why,foreground:t[7].name,lowEnd:'Kick and pitched bass',
  kickMask:rhythm(0),hookMask:rhythm(7),cell:rhythm(2),intervals,progression,harmonyMode:'Diatonic root-position answers',
  detroit:{shape:single?null:shape,native}};
 song.transitionDesign={version:2,sharedFX:false,hookRole:t[7].name,why:cues.join(' ')};
 if(song.productionStudy)song.productionStudy.goal=why;
 song.composition??={};
 Object.assign(song.composition,{progress:progression,voicing:intervals,inversion:0,motif:rhythm(2),
  rhythms:{bass:rhythm(2),stab:rhythm(7),lead:[],arp:[],hat:rhythm(4),openHat:rhythm(5),percussion:rhythm(6)}});
 for(let i=0;i<16;i++)t[i].notes=clone((groove.notes[i].length?groove:song.sections.find(s=>s.notes[i].length))?.notes[i]||[]);
 return song;
}
// Isolate the two performed controls on the exact saved key phrase.
// This is an offline copy. It never selects a destination or sends data.
function detroitComparison(source){
 const t=source?.tracks?.[9],groove=source?.sections?.[1];
 if(source?.genre!=='Detroit'||source.trackLayout!==F.layoutId||!source.genreCore?.detroit||
    source.designMethod!=='native-seeded'||!source.transitionDesign||source.detroitComparison||
    !t?.nativeDesign||!t.melodicDesign?.filterLock||t.keptSound||t.presetMigration||
    t.presetBytes[28+2*74]>=128||!source.mixLevels?.[9]||groove?.name!=='Groove'||
    !groove.tracks.includes(9)||!groove.notes[9].length)
  throw Error('Generate a Detroit song using a native T10 template with editable cutoff.');
 const B=root.ForgeLibrary||(typeof require==='function'?require('./library'):null);
 for(const tr of source.tracks){
  const p=B.preset(tr.presetBytes,t.presetVersion);
  if(tr.presetVersion!==p.version||tr.machine!==p.machine||tr.presetName!==p.name)throw Error('Preset metadata mismatch.');
 }
 const atDepth=depth=>{
  const notes=structuredClone(groove.notes[9]);
  detroitMotion(notes,1,source.steps,depth,t.presetBytes[28+2*74]);
  return notes;
 };
 const original=atDepth(source.complexity);
 if(original.some((n,j)=>n.vel!==groove.notes[9][j].vel||n.cutoffLock!==groove.notes[9][j].cutoffLock))
  throw Error('The Groove key accents or locks have changed. Use the original T10 phrase.');
 const song=structuredClone(source),levels=[0,25,50,75,100,0];
 song.detroitComparison={levels,sourceComplexity:source.complexity};
 song.sections=levels.map((depth,k)=>{
  const sec=structuredClone(groove);
  sec.name=k===5?'REF 0':'MOD '+depth;
  sec.loops=1;
  sec.notes[9]=atDepth(depth);
  sec.transitionNote='T10 velocity and cutoff at '+depth+'% with the same electric-key rhythm.';
  return sec;
 });
 song.tracks.forEach((tr,i)=>{tr.notes=structuredClone(song.sections[1].notes[i]);});
 delete song.arpInputTrack;delete song.arpPlan;
 if(song.harmonyChords)delete song.harmonyChords[12];
 song.transitionDesign.why='The same Groove plays at five depths. The last slot repeats the first.';
 return song;
}
// Canonical low-end role. Decide before designing the patch or its shared FX.
function prefersTail(song){
 if(clubProfiles[song.genre]?.[1]!=='rumble')return false;
 return song.genre!=='Peak Time Techno'||(Math.imul(song.seed^0x3ca5,0x9e3779b1)>>>0)<0xa0000000;
}
// The written foreground and its modulation share one ordinal sequence.
// Increasing depth never moves a note or consumes another random draw.
function phraseMotion(notes,genre,k,steps,depth,cutoff){
 const [hook]=clubProfiles[genre],percussion=hook===6||hook===12;
 const pad=hook===9,hyp=genre==='Hypnotic Techno',industrial=genre==='Industrial Techno';
 const gentle=pad||['Minimal Techno','Deep Techno','Dub Techno'].includes(genre);
 const cycle=hyp?4:genre==='Tribal Techno'?3:genre==='Schranz'?5:0;
 let lastBar=-1,index=0;
 for(const [j,n] of notes.entries()){
  const b=Math.floor(n.step/16),position=n.step/steps;
  index=b!==lastBar?0:index+1;lastBar=b;
  const accent=cycle?j%cycle===0:pad?b%4===0:industrial?index%2===b%2:index===(b+(k===3?1:0))%2;
  const weight=accent?1:-1,amount=depth/100;
  const lift=[-8,0,-12,Math.round(14*position)-5,5,-11][k];
  const base=pad?67:gentle?75:percussion?84:82;
  n.vel=base+lift+weight*(pad?5:9)+Math.round(amount*weight*(percussion?16:gentle?10:13));
  delete n.cutoffLock;
  if(cutoff==null||!depth)continue;
  const contour=hyp?Math.sin(j*Math.PI/10)*11:pad||genre==='Progressive Techno'?position*25-9:
    industrial?(b%2?9:-8):genre==='Dub Techno'?6-index*11:((b%4)-1)*3;
  const change=weight*(gentle?13:17)+contour+[-10,0,-14,24*position-6,8,-8][k];
  n.cutoffLock=F.clamp(cutoff+Math.round(change*amount),6,120);
 }
}
function phraseComparison(source){
 const track=source?.genreCore?.phrase?.track,t=source?.tracks?.[track],groove=source?.sections?.[1];
 if(!clubProfiles[source?.genre]||source.trackLayout!==F.layoutId||source.phraseComparison||
    source.designMethod!=='native-seeded'||!source.transitionDesign||!t?.nativeDesign||!t.melodicDesign?.filterLock||
    t.keptSound||t.presetMigration||t.presetBytes[28+2*74]>=128||!source.mixLevels?.[track]||
    groove?.name!=='Groove'||!groove.tracks.includes(track)||!groove.notes[track].length)
  throw Error('Generate a fresh song with editable cutoff on the foreground track.');
 const B=root.ForgeLibrary||(typeof require==='function'?require('./library'):null);
 for(const tr of source.tracks){
  const p=B.preset(tr.presetBytes,t.presetVersion);
  if(tr.presetVersion!==p.version||tr.machine!==p.machine||tr.presetName!==p.name)throw Error('Preset metadata mismatch.');
 }
 const atDepth=depth=>{
  const notes=structuredClone(groove.notes[track]);
  const speed=groove.clocks?.[track]?.speed??1;
  for(const n of notes)n.step/=speed;
  phraseMotion(notes,source.genre,1,source.steps,depth,t.presetBytes[28+2*74]);
  for(const n of notes)n.step*=speed;
  return notes;
 };
 if(atDepth(source.complexity).some((n,j)=>n.vel!==groove.notes[track][j].vel||n.cutoffLock!==groove.notes[track][j].cutoffLock))
  throw Error('The original Groove accents or cutoff locks have changed.');
 const song=structuredClone(source),levels=[0,25,50,75,100,0];
 song.phraseComparison={levels,track,sourceComplexity:source.complexity};
 song.sections=levels.map((depth,k)=>{
  const sec=structuredClone(groove);
  sec.name=k===5?'REF 0':'MOD '+depth;sec.loops=1;
  sec.notes[track]=atDepth(depth);
  sec.transitionNote='Compare the same '+t.name.toLowerCase()+' phrase with velocity and cutoff motion at '+depth+'%.';
  return sec;
 });
 song.tracks.forEach((tr,i)=>{tr.notes=structuredClone(song.sections[1].notes[i]);});
 delete song.arpInputTrack;delete song.arpPlan;
 if(song.harmonyChords)delete song.harmonyChords[12];
 song.transitionDesign.why='Groove repeats at five depths. The last slot repeats the first.';
 return song;
}

// Compare close inversions by total motion in the three ordered voices.
// The first gesture sets the register. Preserve all three pitch classes.
function leadTriad(previous,notes){
 if(!previous||previous.length!==3||new Set(notes.map(x=>x%12)).size!==3)return notes;
 const options=[notes];
 for(let k=1;k<3;k++){
  const rotated=[...notes.slice(k),...notes.slice(0,k).map(x=>x+12)];
  for(const shift of [0,-12]){
   const voicing=rotated.map(x=>x+shift);
   if(voicing[0]>=48&&voicing[2]<=76)options.push(voicing);
  }
 }
 const motion=row=>row.reduce((sum,p,j)=>sum+Math.abs(p-previous[j]),0);
 return options.reduce((a,b)=>motion(b)<motion(a)?b:a);
}
// Preserve the previous four-bar melodic theme at its reference depth.
// Sample the old rhythm and contour choices once, independently of depth.
function melodicTheme(seed){
 let x=(seed^0x5d2a1c07)>>>0;
 const rand=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
 const pick=xs=>xs[Math.floor(rand()*xs.length)];
 const roots=pick([[0,0,5,3],[0,5,3,4],[0,3,5,4]]);
 const rotate=row=>{
  const shift=pick([0,0,1,-1]);
  const result=row.map(n=>(n+shift+16)%16).sort((a,b)=>a-b);
  if(result.length>2&&rand()<.65){
   const j=1+Math.floor(rand()*(result.length-1));
   result[j]=(result[j]+pick([-1,1])+16)%16;
  }
  return [...new Set(result)].sort((a,b)=>a-b);
 };
 const mask=rotate([1,5,9,13]),bass=rotate([2,6,10,14]);
 // Preserve the former two-hit percussion choice and lead phase.
 rotate([3,11]);
 if(rand()<.6){rand();rand();}
 rand();rand();
 const shift=pick([0,0,1]);
 return {roots,mask,bass,cell:[0,1,2,3].map(j=>[0,4,2,6,4,7][(j+shift)%4+shift])};
}
function phrasePlan(song,designed,overrides,captured){
 const g=song.genre,[hook,,bass,mask,,,,,,,name,why]=clubProfiles[g];
 let state=Math.imul(song.seed^0x9246b7,0x9e3779b1)>>>0;
 const pick=xs=>xs[Math.floor(((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)*xs.length)];
 const want=prefersTail(song);
 const retained=captured||!!overrides[1]||(!designed&&!song.tracks[1].presetSelection?.rumbleSubstitute);
 const tail=want&&(retained||!!song.rumbleDesign);
 const low=tail?(song.rumbleDesign?'tail':'retained'):want?'fallback':'bass';
 const sparse=['Minimal Techno','Dub Techno','Deep Techno','Ambient Techno','Ethereal Techno'].includes(g);
 const broken=g==='Breakbeat Techno',electro=g==='Electro-Techno',ambient=g==='Ambient Techno';
 const kick=broken?pick([[0,6,10],[0,3,10,14],[0,7,11]]):electro?pick([[0,3,8,11],[0,6,8,14],[0,2,8,11]]):
  ambient?[0,8]:[0,4,8,12];
 const rigid=electro&&pick([true,false]);
 const tone=song.tracks[hook];
 const single=hook===7&&!tone.melodicDesign&&/CHORD|CHRD|CH STUB|HARD 5TH|7THPAD/i.test(tone.presetName);
 const harmonic=g==='Progressive Techno'||g==='Melodic Techno';
 const theme=g==='Melodic Techno'?melodicTheme(song.seed):null;
 const roots=theme?.roots||pick([[0,0,5,3],[0,3,5,4],[0,5,3,4]]);
 const route=song.bars===2?[0,roots[2]]:[...roots,0,roots[2],roots[1]||3,0];
 const progression=Array.from({length:song.bars},(_,j)=>harmonic?route[j]:0);
 const upper=['Classic Techno','Melodic Techno','Deep Techno','Electro-Techno','Progressive Techno','Ethereal Techno','Peak Time Techno'].includes(g);
 // A separate draw keeps the arp independent of mask edits and sound selection.
 const responseMode=(Math.imul(song.seed,0x9e3779b1)>>>0)%7;
 const choice=upper?['native','off','off','native','written','written','off'][responseMode]:['Dub Techno','Ambient Techno'].includes(g)?pick(['off','off','off','written']):'off';
 const arp=choice!=='off'&&song.tracks[10].machine!=='FM Drum';
 const native=!!(arp&&choice==='native'&&designed&&!overrides[10]&&song.tracks[10].melodicDesign);
 const shape=single?null:hook===9?'open':hook!==7?null:g==='Dub Techno'?pick(['seventh','seventh','sus4','triad']):
  broken?'triad':pick(['fifth','open','triad']);
 const chords={};
 if(shape)chords[F.inverse[hook]]=shape;
 if(harmonic){chords[9]='triad';chords[11]='fifth';}
 if(electro||g==='Classic Techno')chords[9]='fifth';
 if(g==='Deep Techno')chords[11]='fifth';
 const width=hook===9?[13]:g==='Classic Techno'||harmonic&&!arp?[10]:[];
 const phrase={track:F.inverse[hook],native,low,rigid,shape,chords,width,doubles:[],accents:g==='Hypnotic Techno'?4:null};
 const cutoff=designed&&!overrides[hook]&&tone.melodicDesign?.filterLock&&baseCutoff(tone)<128?baseCutoff(tone):null;
 const hats=pick(sparse?[[1,7,11],[3,7,15],[1,5,11,15],[3,9,13]]:[[1,3,5,7,9,11,13,15],[1,3,7,9,11,15],[3,5,7,11,13,15],[1,5,7,9,13,15]]);
 const open=pick(sparse?[[2,10],[6,14],[2,14]]:broken?[[2,9,14],[3,6,13]]:[[2,6,10,14],[2,6,10,14],[2,6,14]]);
 const shifts=pick([0,1,2,3]),head=pick([0,0,1,-1]);
 const vary=(row,shift)=>row.map(s=>(s+shift+16)%16).sort((a,b)=>a-b);
 // Vary the pickup or the release of a cell without changing its role.
 // Hypnotic keeps five events. Dark always resolves the middle neighbor.
 const masks={
  'Hard Techno':[mask,[2,10],[3,11],[3,13],[6,14]],
  'Dark Techno':[mask,[1,6,9],[2,5,11],[3,7,13],[2,9,14]],
  'Hypnotic Techno':[mask,[2,5,8,11,14],[1,4,7,11,14],[2,5,8,12,15]],
  'Industrial Techno':[mask,[1,6,9,14],[2,5,11,13],[3,7,10,15]],
  Hardgroove:[mask,[0,3,5,10,13],[0,3,6,9,13],[0,2,6,10,13]],
  Schranz:[mask,[0,1,3,6,7,9,11,14,15],[0,2,3,5,7,10,11,13,15],[0,2,3,6,7,9,11,14,15]],
  'Tribal Techno':[mask,[0,3,6,9,13,15],[0,3,6,10,12,15],[0,3,7,9,12,15]]
 };
 const hm=theme?.mask||(masks[g]?pick(masks[g]):vary(mask,hook===9||hook===6?0:head));
 const bm=theme?.bass||vary(bass,pick([0,1,-1,0]));
 const lift=pick([1,5,7,9,11,13,15]);
 if(!theme&&bm.length>1&&!bm.includes(lift)){
  const j=pick([0,1,bm.length-1]);
  if(Math.abs(lift-bm[j])<=4||hook===9)bm[j]=lift;
  bm.sort((a,b)=>a-b);
 }
 const cell=theme?.cell||({
  'Classic Techno':pick([[0,4,0,7],[0,0,4,2],[0,7,4,0]]),
  'Hypnotic Techno':pick([[0,0,4,0,2],[0,2,0,0,4],[0,4,0,2,0]]),'Dark Techno':[0,1,0],
  'Bleep Techno':pick([[0,7,4],[0,7,0],[7,0,4]]),
  'Electro-Techno':pick([[0,4,7,2],[0,7,4,0]]),
  'Minimal Techno':pick([[0,0],[0,4]]),'Deep Techno':[0,0,4],
  'Progressive Techno':[0,4,2,6,4,7]
 })[g]||[0];
 return {g,hook,name,why,tail,sparse,broken,electro,ambient,kick,rigid,harmonic,arp,native,shape,phrase,cutoff,
  progression,hats,open,shifts,hm,bm,cell,pick};
}
// Canonical roles until library assignment maps the complete arrangement
// to physical tracks. Plan each bar against the actual kick and answer.
function genreArrangement(song,{designed=false,overrides={},captured=false}={}){
 if(song.genre==='Detroit')return detroitArrangement(song,designed,overrides,captured);
 if(!clubProfiles[song.genre])return song;
 const H=root.ForgeHarmony||(typeof require==='function'?require('./harmony'):null);
 const {g,hook,name,why,tail,sparse,broken,electro,ambient,kick,rigid,harmonic,arp,native,shape,phrase,
  cutoff,progression,hats,open,shifts,hm,bm,cell,pick}=phrasePlan(song,designed,overrides,captured);
 const {tracks:t,bars,steps}=song;
 const [,low,,,,gate,,perc,extra,clap]=clubProfiles[g];
 const pc=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root);
 const scale=H.scaleFor(song),degree=d=>F.degree(scale,d);
 const sub=d=>36+(pc+degree(d))%12;
 const high=(d,base=60)=>base+pc+degree(d);
 const chord=(d,offsets,base=48)=>offsets.map(i=>high(d+i,base));
 const drum=hook===6||hook===12,pad=hook===9,industrial=hook===12,heavy=low==='rumble';
 const hardgroove=g==='Hardgroove',tribal=g==='Tribal Techno',schranz=g==='Schranz',peak=g==='Peak Time Techno';
 const dub=g==='Dub Techno',deep=g==='Deep Techno',minimal=g==='Minimal Techno',bleep=g==='Bleep Techno';
 const hard=g==='Hard Techno',hyp=g==='Hypnotic Techno',dark=g==='Dark Techno';
 const repeat=pick([0,1,2]),rimShift=pick([0,-1,1]),pickup=pick([7,11,15]);
 const sw=s=>s%2?song.swing/100:0;
 const padAnswer=pick([[0,4],[0,7],[4,7]]),padDelay=pick([0,1,2]);
 const replyShift=pick([0,1,2,3,4,5,6,7]);
 const sorted=row=>[...new Set(row)].sort((a,b)=>a-b);
 const rotation=(row,by)=>sorted(row.map(s=>(s+by+16)%16));
 const cues=[
  'Introduce the first attack and a reduced pulse. Keep the answer for Groove.',
  'Establish the full phrase and listen for the change in emphasis.',
  'Leave out the kick and low layer. Let the foreground carry the break.',
  peak?'Play once. Leave the final beat silent before the return.':'Restore the pulse and increase the emphasis toward the return.',
  'Bring back the complete hook with a second rhythmic layer.',
  'Thin the upper rhythm and shorten the reply.'
 ];
 if(!tail)delete song.rumbleDesign;
 for(const [k,sec] of song.sections.entries()){
  const ns=Array.from({length:16},()=>[]),intro=k===0,full=k===1||k===4,br=k===2,build=k===3,exit=k===5;
  for(let b=0;b<bars;b++){
   const off=b*16,odd=b%2===1,last=b===bars-1,d=progression[b],turn=odd||last;
   const returnGap=peak&&build&&last,limit=returnGap?12:16;
   const put=(i,s,pitches,vel,len,micro=0)=>{
    if(s<0||s>=limit||ns[i].some(n=>n.step===off+s))return;
    const room=Math.min(steps-off-s,returnGap?limit-s:Infinity);
    ns[i].push({step:off+s,pitches:Array.isArray(pitches)?pitches:[pitches],vel,
     len:Math.min(len,room),micro:rigid?0:micro/24});
   };
   const hits=br?[]:kick.filter(s=>s<limit);
   for(const s of hits)put(0,s,60,s===0?109:broken&&odd?100:106,.8125);
   if(tail)for(const [j,s] of hits.entries()){
    const r=song.rumbleDesign;
    const vel=(r?.velocity??96)-((j+b)%2)*4;
    const duration=Math.min(r?.gate??2.5,Math.floor((3-sw(s+1)-.125)*8)/8);
    put(1,s+1,60,vel,duration);
   }
   // An even snare landmark separates broken kicks from the offbeat hats.
   const claps=full||build&&!returnGap?clap:[];
   for(const s of claps)put(3,s,60,s===4?84:93,.5);
   const ghost=broken&&full&&odd?(pickup===7?7:11):-1;
   if(ghost>=0)put(3,ghost,60,49,.25,1);
   const opens=full?(odd&&repeat===2&&open.length>1?open.slice(1):open):build?[open.at(-1)]:[];
   for(const s of opens)put(5,s,60,odd?68:75,.625);
   for(const [j,s] of hats.entries()){
    if(opens.includes(s)||(!full&&!build&&j%2)||exit&&j>2)continue;
    if(full&&odd&&j>0&&j%4===shifts)continue;
    const hot=(j+b+shifts)%3===0;
    const micro=rigid?0:(j+b)%2?(broken||hardgroove?-1:1):0;
    put(4,s,60,s===ghost?39:hot?79:51,.25,micro);
   }
   if(full&&odd&&!opens.includes(pickup))put(4,pickup,60,47,.25,rigid?0:1);

   // Retain the first foreground event across all six section boundaries.
   // A rotating answer is shorter and quieter than its underlying drum.
   let main=hm.slice();
   if(dub&&odd)main=main.slice(0,1);
   if((intro||exit||br)&&main.length>1)main=main.filter((_,i)=>i%(exit?3:2)===0);
   if(build&&last&&main.length>1)main=main.slice(0,-1);
   if(br&&dark)main=hm.slice();
   if(peak&&k===4&&turn){
    // Keep the downbeat answer, then displace the second stab before the pickup.
    main=sorted([main[0],main[1]+[-1,1,2,0][shifts],main[2],15]);
   }
   if(industrial&&last&&main.length>1)main=main.filter(n=>n<13);
   if(hard&&turn&&full)main=[main[0],Math.min(main[1]+[-2,-1,1,2][shifts],15)];
   if(dark&&turn&&full)main=[main[0],main[1]+(repeat-1),Math.min(main[2]+[1,2,-1,0][shifts],15)];
   if((hardgroove||schranz)&&odd&&full)main=sorted([...main.slice(0,-1),schranz?13:14]);
   if(tribal&&odd&&full)main=sorted([...main.slice(0,-1),14]);
   if(pad){
    // Ambient can sustain into the following bar. Ethereal keeps a
    // common upper fifth when the third voice falls away at the exit.
    const held=ambient&&!odd&&!last&&(br||repeat===1);
    const rest=ambient&&odd&&(br||repeat===1);
    const notes=chord(0,exit&&b>0?[0,4]:odd?padAnswer:[0,4,7],60);
    const onset=odd&&!br?padDelay:0;
    if(!rest)put(hook,onset,notes,70,held?24:exit?8:br?15:odd?11:ambient?14:12);
    if((br||k===4)&&(!arp||!turn)&&(!odd||last)&&!held)
     put(11,ambient?8:4,high(0,48),ambient?43:48,ambient?6:8);
   }else for(const [j,s] of main.entries()){
    if(drum){put(hook,s,60,82,industrial&&odd?.25:tribal?.5:schranz?.25:.3125,
     s%4===0?0:industrial&&odd?-1:tribal||hardgroove?1:0);continue;}
    if(hook===7){
     const pitches=shape?chord(d,H.shapes[shape].steps):high(d,48);
     const room=Math.floor((16-s-sw(s)-.0625)*16)/16;
     put(7,s,pitches,88,Math.min(room,br?1:exit?.3125:dub&&odd?1:Math.round(gate*16)/16));
     continue;
    }
    const i=hm.indexOf(s),delta=cell[(i<0?j:i)%cell.length];
    let pitch=high(d+delta,dark?48:bleep?72:60);
    if(harmonic)while(pitch>83)pitch-=12;
    const next=main[j+1]??16;
    const space=Math.floor((next-s-sw(s)-.0625)*16)/16;
    const length=br&&!hyp?gate*1.5:exit?gate*.75:gate;
    put(hook,s,pitch,80,Math.min(space,Math.round(length*16)/16),electro&&!rigid&&s%2?1:0);
   }
   // Keep the lower percussion voice distinct from its answer. Only
   // the marked end accent may double, at a deliberately lower velocity.
   if(hook===6&&(full||build||br)){
    const offset=tribal?b%3:odd?1:0;
    const answers=rotation(extra,offset+replyShift).filter(s=>!main.includes(s));
    if(!hardgroove||repeat!==0||k===4){
     for(const [j,s] of answers.entries())if(!br||j===0)
      put(15,s,60,j===0?75:odd?60:54,tribal?.375:.25,s%2?(shifts%2?-1:1):0);
     if(full&&odd&&(schranz||hardgroove&&repeat===2)){
      const s=main.at(-1);put(15,s,60,44,.25);
      if(k===1)phrase.doubles.push(off+s);
     }
    }
   }else if((full||build)&&!pad){
    const groove=rotation(perc,rimShift+(odd?1:0));
    for(const [j,s] of groove.entries()){
     if((sparse||industrial)&&j>0||s===ghost||hits.includes(s)||main.includes(s))continue;
     put(6,s,60,j===0?78:odd?53:64,.3125,s%2?1:0);
    }
    if(k===4&&!sparse&&!industrial)for(const s of extra.slice(0,2))
     if(!main.includes(s)&&!groove.includes(s))put(15,s,60,53,.25,s%2?-1:0);
   }
   // Budget each gate against the actual displaced kick, reply and wrap.
   // T08 is an explicit fallback if T09 lacks a usable native source.
   if(!tail&&!br){
    const blocked=s=>hits.includes(s)||((electro||hook===6)&&main.includes(s));
    const candidates=odd?sorted([...bm.slice(0,-1),[13,14,15][shifts%3]]):bm;
    const used=new Set(),line=[];
    for(const start of candidates){
     const s=[start,start+1,start-1,start+2].find(x=>x>0&&x<limit&&!blocked(x)&&!used.has(x));
     if(s!==undefined){used.add(s);line.push(s);}
    }
    line.sort((a,b)=>a-b);
    const notes=exit?line.slice(0,1):intro?line.filter((_,j)=>j%2===0):line;
    for(const [j,s] of notes.entries()){
     const next=Math.min(notes[j+1]??limit,hits.find(x=>x>s)??limit,electro?main.find(x=>x>s)??limit:limit);
     const room=Math.floor((next-s-sw(s)-.125)*16)/16;
     const interval=electro&&j===1?12:!sparse&&!harmonic&&!heavy&&odd&&j===notes.length-1?degree(4):0;
     put(2,s,sub(d)+interval,j===0?98:odd?76:85,Math.min(room,bleep?1.5:sparse?1.25:odd?.75:.875));
    }
   }
   // Upper lines take turns. Held T13 trigs replace sustained harmony
   // for that bar, keeping the lead and bass independent of arp selection.
   const response=arp&&turn&&(k===4||build&&!peak);
   if(response){
    const start=pad?11:dub?7:5;
    if(native)put(10,start,chord(d,[0,2,4],60),62,song.bpm>=136||deep||pad?Math.min(5.5,15.5-start):4);
    else {put(10,start,high(d,60),62,.5);put(10,start+3,high(d+4,60),56,.375);}
   }else if((br||build||k===4)&&!pad){
    if(harmonic){
     if(odd||bars===1&&k===4){
      const triad=chord(d,[0,2,4]);
      // Bring the root back underneath the upper voices at the peak.
      put(7,6,k===4?triad:leadTriad(ns[7].at(-1)?.pitches,triad),65,1.5);
     }
     else put(9,0,chord(d,[0,4],60),53,8);
    }else if(deep&&!odd)put(9,0,chord(0,[0,4],60),49,9);
    else if(hard||dark||peak||industrial){
     if(turn&&!returnGap){
      const strike=industrial?[7,9,10,11,13,14,6,5][replyShift]:11;
      if(!industrial||!main.includes(strike))put(industrial?15:12,strike,60,63,.3125,industrial&&shifts%2?-1:0);
     }
    }else if(broken&&turn)put(8,14,high(4),57,.5);
    else if((g==='Classic Techno'||electro)&&turn)put(7,14,chord(0,[0,4]),57,.5);
   }
  }
  for(const row of ns)row.sort((a,b)=>a.step-b.step);
  phraseMotion(ns[hook],g,k,steps,song.complexity,cutoff);
  sec.notes=ns;sec.tracks=ns.flatMap((row,i)=>row.length?[i]:[]);sec.transitionNote=cues[k];
  if(heavy&&br)sec.loops=2;
  if(peak&&build)sec.loops=1;
 }
 // A captured mix and its common returns are owned by the captured kit.
 if(!captured){
  const levels=song.mixLevels;
  Object.assign(levels,{0:t[0].kickProtected?78:heavy?95:ambient?88:91,1:song.rumbleDesign?.trackLevel??65,
   2:bleep?88:sparse?78:81,3:broken||electro?65:55,4:41,5:43,6:43,7:45,8:40,9:32,
   10:34,11:25,12:40,13:30,14:24,15:drum?48:34});
  levels[hook]=drum?67:pad?57:bleep?59:sparse?63:69;
  if(song.kitFX)Object.assign(song.kitFX,{patternVolume:82,masterDrive:0,delayVolume:100,reverbVolume:100,
   chorusVolume:100,delayTime:dub?23:15,feedback:dub?49:pad?34:heavy?22:deep?26:19,
   delayHP:dub?27:18,delayLP:dub?56:72,reverbDecay:ambient?94:pad?83:dub?68:deep?71:heavy?48:39});
 }
 const ns=song.sections[1].notes;
 const rhythm=i=>ns[i].filter(n=>n.step<16).map(n=>n.step);
 const intervals=ns[hook][0].pitches.map(p=>p-ns[hook][0].pitches[0]);
 const lowEnd=phrase.low==='fallback'?'T08 pitched bass fallback. No compatible T09 source.':
  phrase.low==='retained'?'Kick and retained T09 source':tail?'Kick and reverb-fed T09':'Kick and pitched bass';
 song.genreCore={name,why,foreground:t[hook].name,lowEnd,kickMask:rhythm(0),hookMask:rhythm(hook),
  cell:ns[hook].filter(n=>n.step<16).map(n=>n.pitches[0]-ns[hook][0].pitches[0]),
  intervals,progression,phrase,harmonyMode:'Written scale degrees and original rhythm'};
 song.transitionDesign={version:3,sharedFX:!!song.rumbleDesign,hookRole:t[hook].name,why:cues.join(' ')};
 if(song.productionStudy)song.productionStudy.goal=why;
 song.composition??={};
 Object.assign(song.composition,{progress:progression,voicing:intervals,inversion:0,motif:song.genreCore.cell,
  rhythms:{bass:rhythm(2),stab:rhythm(7),lead:rhythm(8),arp:rhythm(10),hat:rhythm(4),openHat:rhythm(5),percussion:rhythm(6)},
  variation:{...song.composition.variation,hookRole:hook,profileVersion:3}});
 for(const [i,tr] of t.entries()){
  const sec=ns[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);
  tr.notes=structuredClone(sec?.notes[i]||[]);
 }
 return song;
}

// Reuse the saved Groove and the generator's articulation. All six patterns
// share one patch, so this tests velocity and cutoff with a fixed envelope.
function acidComparison(source){
 if(source?.genre!=='Acid Techno'||source.trackLayout!==F.layoutId||source.version!==1||
    source.designMethod!=='native-seeded'||source.soundSource!=='library'||!source.preservePresetSounds||
    source.acidComparison||!source.transitionDesign||source.sections?.length!==6||source.tracks?.length!==16||
    ![1,2,4,8].includes(source.bars)||source.steps!==source.bars*16)
  throw Error('Generate a new Acid Techno song from native sound templates first.');
 const D=root.ForgeTechnoDesign||(typeof require==='function'?require('./techno-design'):null);
 const B=root.ForgeLibrary||(typeof require==='function'?require('./library'):null);
 const t=source.tracks[7],b=t.presetBytes,groove=source.sections[1];
 if(!t.acidVoice||!t.melodicDesign?.filterLock||!t.nativeDesign||t.keptSound||t.presetMigration||
    t.machine!=='Wavetone'||t.presetSelection?.reason==='Manual role override'||!source.mixLevels?.[7]||
    ![2,3].includes(t.presetVersion)||groove.name!=='Groove'||!groove.tracks.includes(7))
  throw Error('Use a freshly generated T08 Wavetone from a matching native library.');
 for(const tr of source.tracks){
  const p=B.preset(tr.presetBytes,t.presetVersion);
  if(tr.presetVersion!==p.version||tr.machine!==p.machine||tr.presetName!==p.name)throw Error('Preset metadata mismatch.');
 }
 const {env,decay}=D.acidContour(t.soundVariant,source.complexity);
 const word=id=>b[28+2*id]*256+b[29+2*id];
 if(!D.acidCompatible(b)||b[245]!==1||b[331]!==0||word(76)!==env*256||word(79)!==decay*256)
  throw Error('The T08 sound differs from the generated Acid design.');
 const {mask,cell}=source.acidStudy||{};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const phrase=acidPatterns.find(p=>same(mask,p.mask));
 const pc=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(source.root);
 const scale=source.harmonyScale?.notes||F.genres[source.genre].scale;
 if(!phrase||pc<0||![scale[1],acidInterval(scale,3)].some(third=>
    same(cell,phrase.cell.map(d=>d===3?third:acidInterval(scale,d)))))
  throw Error('Use an original Acid phrase to compare modulation.');
 // acidLine expects canonical roles. Leave the source in the physical layout.
 const spec={harmonyScale:source.harmonyScale,bars:source.bars,steps:source.steps,swing:source.swing,tracks:F.inverse.map(i=>source.tracks[i])};
 // A saved 1.3.3 comparison must retain its original detached lengths.
 const line=(complexity,shape)=>acidLine({...spec,complexity},phrase,cell,43+(pc+5)%12,1,true,shape);
 const shaped=same(line(source.complexity,true),groove.notes[7]);
 if(!shaped&&!same(line(source.complexity,false),groove.notes[7]))
  throw Error('The Groove bass or its locks have changed. Use an unedited Acid phrase.');
 const song=structuredClone(source),levels=[0,25,50,75,100,0];
 song.acidComparison={kind:'groove',levels,sourceComplexity:source.complexity};
 song.sections=levels.map((c,k)=>{
  const sec=structuredClone(groove);
  sec.name=k===5?'REF 0':'MOD '+c;
  sec.loops=1;
  sec.notes[7]=line(c,shaped);
  sec.transitionNote='T08 velocity and cutoff at '+c+'%. The filter envelope stays fixed.';
  return sec;
 });
 song.tracks.forEach((tr,i)=>{tr.notes=structuredClone(song.sections[1].notes[i]);});
 // The Outro is absent. Let the normal base kit settings apply in every slot.
 delete song.rumbleDesign;
 song.transitionDesign.sharedFX=false;
 song.transitionDesign.why='Repeat Groove with increasing T08 movement. The last pattern repeats the first.';
 if(song.productionStudy)song.productionStudy.goal=song.transitionDesign.why;
 return song;
}

root.ForgeComposition={apply,prefersTail,phraseComparison,detroitComparison,acidComparison,acidLine,acidPatterns,adaptPresets,profiles:P,chordNotes,special,clubProfiles,genreArrangement};if(typeof module!=='undefined')module.exports=root.ForgeComposition;
})(typeof window!=='undefined'?window:globalThis);

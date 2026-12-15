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
function acidLine(song,phrase,cell,pitch,k,lock){
 const {mask,acc,slides}=phrase, notes=[], depth=song.complexity/100;
 const base=lock?song.tracks[2].presetBytes[28+74*2]:0;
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
   const interval=response?(k===4&&!answer?12:cell[j]===0?7:0):cell[j];
   const accent=acc.includes(j)||response;
   const motion=[-12+14*progress,18*progress,-9+8*progress,34*progress,16+10*Math.sin(progress*2*Math.PI)][k];
   const vel=(accent?113:77)+[-8,0,-12,Math.round(8*progress),4][k]+Math.round(depth*(accent?5:-9));
   // A delayed source must release before its straight destination ends.
   // Preserve an overlap into a delayed destination and a gap at the wrap.
   const late=step%2?song.swing/100:0;
   const linked=Math.min(1.375,1.4375-Math.ceil(late*16)/16);
   const detached=response&&late<.25 ? .75 : response||k===2 ? .625 : .5;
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
 const ns=sec.notes,v=song.composition.variation,upper=pitch+12;
 const arp=(k===3||k===4)&&ns[10].length>0;
 const busy=new Set([...ns[0],...ns[1],...ns[2]].map(n=>n.step));
 for(const i of [7,8,9,10,11,13,14])ns[i]=[];
 const push=(i,step,pitches,vel,len,lift=0)=>{
  const n={step,pitches,vel,len,micro:0},t=song.tracks[i];
  if(!overrides[i]&&t.melodicDesign?.filterLock&&song.complexity>0&&lift){
   const base=t.presetBytes[28+74*2];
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
    push(10,b,[upper+7],56,.375,-3);
   }
  }
  const early=gaps(0,8),late=gaps(8,16);
  const pulse=early[v.peak%early.length],reply=late.at(-1);
  if(k===2){
   // Only one upper bed. A two-note call resolves as the kick returns.
   if(bar%2===0){
    const air=v.entry!==1;
    push(air?9:11,early[0],[upper+7],air?53:49,air?4:6,-6);
   }
   push(8,late[0],[upper+7],75,.625,6);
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
   if(answer)push(7,reply,[upper,upper+7],k===4?81:69,.5,k===4?10:-4);
   else if(k===4)push(8,reply,[upper+7],72,.5,7);
   else if(v.style!=='Deep pocket')push(13,late[0],[upper+7],51,.3125,-11);
  }else if(k===3){
   if(last){
    const rise=late[0];
    push(14,rise,[upper+7],67,Math.min(4,start+15.5-rise),16);
   }else{
    push(13,late[0],[upper+7],60,.375,4);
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
 song.acidStudy={metalAnswers:designed,mask:phrase.mask,cell,accents:phrase.mask.map((_,j)=>phrase.acc.includes(j)),why:'Tonic cell with octave and fifth answers. Overlapping gates request connected notes. Glide depends on the assigned sound.'};
}
function special(song,{designed=false,overrides={}}={}){
 const acid=song.genre==='Acid Techno',broken=['Breakbeat Techno','Electro-Techno'].includes(song.genre),expanded=!!P[song.genre]&&["Acid Techno","Ambient Techno","Bleep Techno","Breakbeat Techno","Deep Techno","Electro-Techno","Hardgroove","Schranz","Tribal Techno","Dark Techno","Peak Time Techno","Progressive Techno","Ethereal Techno"].includes(song.genre);if(!expanded)return song;
 const clone=x=>JSON.parse(JSON.stringify(x));let seed=(song.seed^0xacc1d303)>>>0;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
 const template=i=>clone(song.sections.map(s=>s.notes[i]).sort((a,b)=>b.length-a.length)[0]||[]);
 if(acid){
 const pc=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),pitch=43+((pc+5)%12);
 const phrase=pick(acidPatterns),cell=phrase.cell.slice(),second=(song.harmonyScale?.notes||F.genres[song.genre].scale)[1];if(rand()<.5)for(let j=0;j<cell.length;j++)if(cell[j]===3)cell[j]=second;
 acidSections(song,phrase,cell,pitch,designed,overrides);
 }else if(broken){const bass=template(2);const grid=song.genre==='Electro-Techno'?pick([[0,3,8,11],[0,6,8,14],[0,2,8,11]]):pick([[0,6,10],[0,3,10,14],[0,7,11]]);for(const sec of song.sections){if(!sec.notes[0].length)continue;sec.notes[1]=[];const hits=sec.notes[0];const kick=hits[0];if(bass.length&&['Groove','Build','Peak'].includes(sec.name))sec.notes[2]=clone(bass);const nn=[];for(let b=0;b<song.bars;b++)for(const x of grid){if(sec.name==='Breakdown'&&x!==0)continue;nn.push({...kick,step:b*16+x,pitches:kick.pitches.slice(),len:.85});}sec.notes[0]=nn;sec.tracks=sec.notes.flatMap((n,i)=>n.length?[i]:[]);}}
 else if(['Ambient Techno','Ethereal Techno','Deep Techno'].includes(song.genre)){const pad=template(9),drone=template(11);for(let k=0;k<6;k++){const sec=song.sections[k];if(k<5){if(pad.length)sec.notes[9]=clone(pad);if(k===2&&drone.length)sec.notes[11]=clone(drone);}if(song.genre==='Ambient Techno'){for(const i of [3,4,5,6,12,15])sec.notes[i]=sec.notes[i].filter((n,j)=>j%2===0);if(k===2)sec.notes[0]=[];}sec.tracks=sec.notes.flatMap((n,i)=>n.length?[i]:[]);}}
 else if(['Hardgroove','Tribal Techno','Schranz'].includes(song.genre)){const perc=template(6),extra=template(15);for(let k=0;k<6;k++){const sec=song.sections[k];if([1,3,4].includes(k)){sec.notes[6]=clone(perc);sec.notes[15]=clone(extra);for(const i of [6,15])sec.notes[i].forEach((n,j)=>n.vel=j%3===0?105:72);}sec.tracks=sec.notes.flatMap((n,i)=>n.length?[i]:[]);}}
 for(let i=0;i<16;i++){const s=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=s?clone(s.notes[i]):[];}return song;
}
function apply(song){const p=P[song.genre],g=F.genres[song.genre],dub=song.genre==='Dub Techno',mel=song.genre==='Melodic Techno',det=song.genre==='Detroit',hyp=song.genre==='Hypnotic Techno',industrial=song.genre==='Industrial Techno',hard=song.genre==='Hard Techno'||industrial,min=song.genre==='Minimal Techno';let x=(song.seed^0xc341be09)>>>0;const r=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(r()*a.length)],j=(v,d=2)=>Math.round(v+(r()*2-1)*d);const rootPC=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),degree=(d,oct)=>12*oct+rootPC+(song.harmonyScale?.notes||g.scale)[((d%7)+7)%7]+12*Math.floor(d/7),reg=(n,lo,hi)=>{while(n<lo)n+=12;while(n>hi)n-=12;return n},bass=d=>reg(degree(d,3),36,47),lead=d=>reg(degree(d,5),60,78),mid=d=>reg(degree(d,4),48,65);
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
function adaptPresets(song){if(!song.productionStudy||!song.preservePresetSounds)return song;const drumRoles=[0,3,4,5,6,15];for(const sec of song.sections){for(const i of drumRoles)for(const n of sec.notes[i])n.pitches=[60];for(const n of sec.notes[1]){n.pitches=[60];n.len=2.8;} // actual substitute remains unverified
 // Chord-labelled presets can already contain internal intervals; avoid multiplying built-in chords.
 if(/CHORD|CHRD|CH STUB|HARD 5TH|7THPAD/i.test(song.tracks[7].presetName))for(const n of sec.notes[7])n.pitches=[n.pitches[0]];
 // Do not run every sustained preset as a busy 16th-note arp if its name suggests a pad/drone.
 if(/PAD|DRONE|WASH|ATMOS/i.test(song.tracks[10].presetName)&&sec.notes[10].length>2)sec.notes[10]=song.genre==='Detroit'?sec.notes[10].slice(0,2):sec.notes[10].filter((n,j)=>j%2===0);
 }for(let i=0;i<16;i++){const s=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=s?clone(s.notes[i]):[];}return song;}
// 1.0.2: original genre-specific core loops. Canonical track indices, not physical slots.
// [foreground, low end, bass rhythm, foreground rhythm, intervals, gate, chord intervals,
//  percussion rhythm, counter rhythm, backbeat, hook timbre, description]
const clubProfiles={
 Detroit:[7,'bass',[2,5,7,10,14],[3,10],[0,0,5,0],.8,[0,3,7,10],[3,7,11,15],[1,9,14],[4,12],'electric keys','Syncopated bass and scale-based key answers over a steady kick.'],
 'Hard Techno':[7,'rumble',[2,6,10,14],[2,11],[0,0,0,0],.35,[0,7,12],[3,7,11,15],[1,5,9,13],[4,12],'rave stab','Relentless kick and tail with short, detuned rave punctuation; no busy melodic counterpoint.'],
 'Dub Techno':[7,'bass',[2,6,10,14],[3,11],[0,0,0,0],.8,[0,3,7,10],[7,15],[5,13],[],'dub chord','One filtered minor-seventh chord acts as a rhythmic source for echoes; a dry round bass leaves room for repeats.'],
 'Classic Techno':[10,'bass',[2,5,10,13],[2,6,9,14],[0,7,0,12],.6,[0,5,7],[3,11],[7,15],[4,12],'organ pulse','Repeating organ-like FM pulses and compact bass over drum-machine rhythms.'],
 'Hypnotic Techno':[10,'bass',[1,3,6,9,11,14],[1,4,7,10,13],[0,0,7,0,3],.48,[0,7],[3,8,13],[5,11],[12],'hypnotic pluck','A five-event cell with cyclic accents and slowly changing spectrum, not a chord progression.'],
 'Industrial Techno':[12,'rumble',[2,6,10,14],[3,6,11,14],[0],.4,[0,1,6],[1,7,9,15],[2,5,13],[4,12],'metal strike','Grinding FM percussion, off-grid accents and kick-tail pressure with sparse dissonant punctuation.'],
 'Minimal Techno':[10,'bass',[3,7,14],[5,13],[0,7],.35,[0,3],[3,11],[15],[12],'micro blip','Sparse dry blips and a round bass; empty steps are an essential part of the rhythm.'],
 'Melodic Techno':[8,'bass',[2,6,10,14],[1,5,9,13],[0,7,10,7],1.15,[0,3,7],[7,15],[3,11],[4,12],'melodic lead','A recurring lead with slow minor harmonic development, offbeat bass and a restrained pad.'],
 'Ambient Techno':[9,'bass',[2,10],[0],[0],13.5,[0,7,14],[15],[7],[],'ambient wash','Sustained open intervals with a sparse pulse; pads evolve without dense arpeggios or heavy rumble.'],
 'Bleep Techno':[10,'bass',[1,7,10,14],[3,6,12],[0,12,7],.28,[0,7],[3,11],[7,15],[4,12],'sine bleep','Very deep bass and isolated high, simple electronic bleeps; avoid wide chords and reverb masking.'],
 'Breakbeat Techno':[7,'bass',[2,5,9,13],[3,11],[0,0,0,0],.55,[0,3,7],[3,7,13,15],[1,9,14],[4,12],'break stab','Broken kicks, syncopated bass and snare with short offbeat stabs.'],
 'Deep Techno':[10,'bass',[2,5,9,14],[3,8,13],[0,0,7],.7,[0,7],[7,15],[5,11],[],'deep pulse','Muted rolling bass, restrained FM pulses and a slowly shifting distant layer.'],
 'Electro-Techno':[8,'bass',[1,3,6,9,11,14],[2,5,10,13],[0,7,12,3],.52,[0,7],[3,7,11,15],[1,9,13],[4,12],'electro pulse','Broken robotic kick/snare grid and a sharply articulated square-like answer to the bass.'],
 Hardgroove:[6,'bass',[2,5,8,11,14],[0,3,6,10,13],[0],.32,[0,7],[0,3,6,10,13],[2,5,9,12,15],[4,12],'funk percussion','Percussion is the hook: syncopated interlocking layers and a compact rolling bass.'],
 Schranz:[6,'rumble',[2,6,10,14],[0,2,3,6,7,10,11,14,15],[0],.28,[0,7],[0,2,3,6,7,10,11,14,15],[1,5,8,9,12,13],[4,12],'driven percussion','Dense repeating percussive pressure and strong kick-tail energy; almost no melodic foreground.'],
 'Tribal Techno':[6,'bass',[2,6,9,14],[0,3,6,9,12,15],[0],.5,[0,7],[0,3,6,9,12,15],[2,5,8,11,14],[4,12],'interlocking toms','Interlocking tom-like and hand-drum-inspired accents; rhythmic conversation instead of multiple melodies.'],
 'Dark Techno':[10,'rumble',[2,6,10,14],[2,7,11],[0,1,0],.75,[0,1,7],[3,11],[7,15],[12],'dark pulse','Low-register semitone tension, metallic punctuation and deep kick pressure.'],
 'Peak Time Techno':[7,'rumble',[2,6,10,14],[2,6,11,14],[0,0,0,0],.55,[0,7,12],[3,7,11,15],[1,9,13],[4,12],'peak stab','A clear short rave hook and strong low-end anchor, with density increasing toward the peak.'],
 'Progressive Techno':[10,'bass',[2,6,10,14],[1,4,6,9,11,14],[0,7,3,10,7,12],.72,[0,3,7],[7,15],[3,11],[4,12],'progressive pluck','A repeated pluck develops over a gradual minor chord progression rather than frequent unrelated hooks.'],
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
 const degree=d=>scale[d%7]+12*Math.floor(d/7);
 // Keep the composition independent of depth and sound rerolls.
 let state=Math.imul(song.seed^0xd37a017,0x9e3779b1)>>>0;
 const pick=list=>list[Math.floor(((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)*list.length)];
 const shape=pick(['seventh','add9','seventh','sus4','triad']),voicing=H.shapes[shape].steps;
 // Keep the fifth perfect and leave space around the suspension or ninth.
 const colors=[3,5,4,6,2].filter(d=>degree(d+4)-degree(d)===7&&
  (shape!=='sus4'||degree(d+3)-degree(d)===5)&&(shape!=='add9'||degree(d+8)-degree(d)===14));
 const turnaround=pick(colors);
 const cycle=pick([[0,0,3,turnaround],[0,3,0,turnaround],[0,0,turnaround,3]]);
 const progression=bars===2?[0,turnaround]:[...cycle,0,turnaround,3,0].slice(0,bars);
 const keys=designed&&!overrides[7]&&t[7].melodicDesign;
 const cutoff=keys?.filterLock&&t[7].presetBytes[28+2*74]<128?t[7].presetBytes[28+2*74]:null;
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
function genreArrangement(song,{designed=false,overrides={},captured=false}={}){
 if(song.genre==='Detroit')return detroitArrangement(song,designed,overrides,captured);
 const p=clubProfiles[song.genre];if(!p)return song;const [hook,low,bassMask,hookMask,baseCell,gate,baseIntervals,basePerc,baseExtra,clap,timbre,why]=p;
 let state=(song.seed^0x5d2a1c07)>>>0;const r=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(r()*a.length)];
 const pc=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),scale=song.harmonyScale?.notes||F.genres[song.genre].scale;
 const reg=(pitch,a,b)=>{while(pitch<a)pitch+=12;while(pitch>b)pitch-=12;return pitch};const rootBass=reg(36+pc,36,47),mid=reg(48+pc,48,59),upper=reg(60+pc,60,71);
 const progression=['Melodic Techno','Progressive Techno'].includes(song.genre)?pick([[0,0,5,3],[0,5,3,4],[0,3,5,4]]):[0,0,0,0];
 const phase=pick([0,0,1,-1]),rotate=(a,n)=>a.map(x=>(x+n+16)%16).sort((a,b)=>a-b),unique=a=>[...new Set(a)].sort((a,b)=>a-b);
 const tweakMask=(mask,amount=1)=>{let out=mask.slice();if(out.length>2&&song.complexity>35&&r()<.65){const j=1+Math.floor(r()*(out.length-1));out[j]=(out[j]+pick([-amount,amount])+16)%16;}return unique(out);};
 const hm=hook===9?hookMask.slice():hook===6||hook===12?tweakMask(hookMask):tweakMask(rotate(hookMask,phase)),bm=tweakMask(rotate(bassMask,pick([0,0,1,-1]))),perc=hook===6?hm:tweakMask(basePerc),extra=tweakMask(rotate(baseExtra,pick([0,0,1,-1])));
 let cell=baseCell.slice(),intervals=baseIntervals.slice();if(hook===8||hook===10){if(cell.length>2&&r()<.6){const j=1+Math.floor(r()*(cell.length-1));cell[j]=pick(cell);}if(r()<.45)cell=cell.slice().reverse();}
 if(hook===7&&song.genre==='Dub Techno'){intervals=pick([baseIntervals,[0,3,7],[0,3,10],[0,5,7,10]]).slice();if(r()<.5){intervals.push(intervals.shift()+12);intervals.sort((a,b)=>a-b);}}
 if(hook===7&&['Hard Techno','Peak Time Techno'].includes(song.genre))intervals=pick([[0,7],[0,7,12],[0,3,7]]).slice();
 const broken=song.genre==='Breakbeat Techno'||song.genre==='Electro-Techno',ambient=song.genre==='Ambient Techno',sparse=['Minimal Techno','Bleep Techno','Dub Techno','Ambient Techno','Ethereal Techno'].includes(song.genre),heavy=low==='rumble',percussive=hook===6||hook===12;
 const kick=broken?pick(song.genre==='Electro-Techno'?[[0,3,8,11],[0,6,8,14],[0,2,8,11]]:[[0,6,10],[0,3,10,14],[0,7,11]]):ambient?[0,8]:[0,4,8,12];
 const lowRole=heavy?1:2, v=song.composition?.variation||{}, hats=sparse?pick([[3,7,15],[1,7,11,15],[3,11,15]]):pick([[1,3,5,7,9,11,13,15],[3,5,7,11,13,15],[1,3,7,9,11,15]]),oh=sparse?pick([[6,14],[2,10],[10,14]]):[2,6,10,14];
 // One primary voice, a restrained answer only where it makes musical sense.
 const answer=percussive?15:hook===9?11:hook===7?10:7;const harmonic=['Melodic Techno','Progressive Techno'].includes(song.genre);const degree=(d)=>scale[((d%7)+7)%7]+12*Math.floor(d/7);const diatonic=(d,steps)=>steps.map(x=>mid+degree(d+x));
 const templates=Array.from({length:16},()=>[]),add=(i,step,pitches,vel,len,micro=0)=>{if(step<0||step>=song.steps||templates[i].some(n=>n.step===step))return;templates[i].push({step,pitches:Array.isArray(pitches)?pitches:[pitches],vel:Math.max(1,Math.min(127,Math.round(vel))),len:Math.max(.15,Math.min(len,song.steps-step-.15)),micro});};
 const shiftCell=pick([0,0,1]),acc=pick([0,1,2]),drumPitch=60;
 for(let b=0;b<song.bars;b++){const off=16*b,d=progression[song.bars===2?b*2:b%4],deg=scale[d], rb=reg(rootBass+deg,36,47),ch=mid+deg;
  kick.forEach(s=>add(0,off+s,drumPitch,114,.85));
  if(heavy){const rp=song.rumbleDesign;for(const s of kick)if(s<15)add(1,off+s+1,drumPitch,rp?rp.trackLevel>90?112:105:96,rp?.gate??2.5);}
  else for(let j=0;j<bm.length;j++){let s=bm[j];if(kick.includes(s))s++;if(s>=16||kick.includes(s))continue;let next=bm[j+1]??16;const pitch=rb+(song.genre==='Electro-Techno'&&j%4===2?12:0);add(2,off+s,reg(pitch,36,52),j%3===acc?103:87,Math.max(.25,Math.min(heavy?.5:sparse?1.3:.85,next-s-.14,4-s%4-.14)));}
  clap.forEach(s=>add(3,off+s,drumPitch,s===12?95:87,.48));hats.forEach((s,j)=>add(4,off+s,drumPitch,j%3===acc?83:52,.25,s%2?.035:0));oh.forEach(s=>add(5,off+s,drumPitch,77,.78));
  perc.forEach((s,j)=>add(6,off+s,drumPitch,j%3===acc?107:72,percussive?gate:.36,s%2?.03:0));extra.forEach((s,j)=>add(15,off+s,drumPitch,j%3===1?91:64,.32));
  if(hook===12)hm.forEach((s,j)=>add(12,off+s,drumPitch,j%2?76:102,gate));
  else if(hook===7||hook===9){const voicing=intervals.map(x=>ch+x+(hook===9?12:0));hm.forEach((s,j)=>{if(hook===7&&song.genre==='Dub Techno'&&b%2&&j>0)return;add(hook,off+s,voicing,j?83:95,gate);});}
  else if(!percussive){hm.forEach((s,j)=>{const base=song.genre==='Bleep Techno'?upper+12:song.genre==='Dark Techno'?mid:upper;let ix=(j+(song.genre==='Hypnotic Techno'?b:0)+shiftCell)%cell.length;const pitch=harmonic?upper+degree(d+([0,4,2,6,4,7][(ix+shiftCell)%6])):base+deg+cell[ix];add(hook,off+s,reg(pitch,song.genre==='Dark Techno'?48:60,song.genre==='Bleep Techno'?89:83),j%3===acc?99:73,gate);});}
  if(!percussive){if(hook===7)add(10,off+((hm[0]+6)%16),upper+7,66,.38);else if(hook===9)add(11,off,mid+deg,60,12);else if(harmonic)add(7,off+11,diatonic(d,[0,2,4]),71,1.7);else if(!['Bleep Techno','Minimal Techno'].includes(song.genre))add(7,off+11,[ch,ch+intervals[1]],71,.5);}
  if(!percussive&&['Melodic Techno','Progressive Techno','Deep Techno','Ethereal Techno','Ambient Techno'].includes(song.genre)&&hook!==9)add(9,off,harmonic?diatonic(d,[0,4,7]).map(n=>n+12):[ch+12,ch+19],62,12);
  if(heavy&&!percussive)add(12,off+15,drumPitch,75,.35);
 }
 // Preserve a core in successive patterns; build through additions and subtraction.
 const intro=[0,4,lowRole,hook],groove=[0,4,5,lowRole,hook,3,6],breakdown=[hook,4,answer],build=[0,4,lowRole,hook,6,answer],peak=[0,3,4,5,lowRole,hook,6,answer,15],outro=[0,4,lowRole,hook];
 if(percussive){groove.push(15);breakdown.push(15);build.push(15);}if(heavy&&!percussive)peak.push(12);if(['Melodic Techno','Progressive Techno','Deep Techno'].includes(song.genre)){breakdown.push(9);build.push(9);peak.push(9);}if(sparse){for(const a of [groove,peak]){if(!percussive){a.splice(a.indexOf(6),1);}}if(song.genre==='Dub Techno'||song.genre==='Minimal Techno'||song.genre==='Bleep Techno'){const j=peak.indexOf(answer);if(j>=0)peak.splice(j,1);}}if(ambient){breakdown.splice(1,1);}
 const layouts=[intro,groove,breakdown,build,peak,outro];const clone=x=>structuredClone(x);
 for(let k=0;k<6;k++){const sec=song.sections[k];sec.notes=templates.map((ns,i)=>{if(!layouts[k].includes(i))return [];let notes=clone(ns);if(i===4&&[0,5].includes(k))notes=notes.filter((n,j)=>j%2===0);if(i===5&&k===1&&sparse)notes=notes.filter((n,j)=>j%2===0);if(i===hook&&k===0&&notes.length>2)notes=notes.filter((n,j)=>j%2===0);if(i===hook&&k===5&&notes.length>2)notes=notes.filter((n,j)=>j%2===0);if(i===hook&&designed&&!overrides[i]&&song.complexity>0&&song.tracks[i].melodicDesign?.filterLock){const base=song.tracks[i].presetBytes[28+74*2];for(const n of notes)n.cutoffLock=Math.max(12,Math.min(115,base+[-8,0,-10,7,12,-5][k]+(n.vel>90?4:0)+Math.round(4*n.step/song.steps)));}return notes;});
  // Never fire both hats together. Incoming layer previews are intentionally sparse.
  const open=new Set(sec.notes[5].map(n=>n.step));sec.notes[4]=sec.notes[4].filter(n=>!open.has(n.step));
  if(k<5&&song.bars>=2&&!sparse&&!percussive){const next=layouts[k+1].find(i=>!layouts[k].includes(i)&&templates[i].length&&[3,5,6,15].includes(i));if(next!==undefined){const n=templates[next].at(-1);sec.notes[next]=[{...clone(n),step:song.steps-1,vel:Math.min(68,n.vel),len:.35}];}}
  const finalOpen=new Set(sec.notes[5].map(n=>n.step));sec.notes[4]=sec.notes[4].filter(n=>!finalOpen.has(n.step));sec.notes.forEach(ns=>ns.sort((a,b)=>a.step-b.step));sec.tracks=sec.notes.flatMap((ns,i)=>ns.length?[i]:[]);sec.transitionNote=['Introduce the recurring hook and low-end anchor.','Add percussion around the same phrase.','Remove the low end; retain the recognizable motif.','Restore the pulse and introduce a restrained answer.','Fullest version of the same groove, not a new composition.','Strip back to the original core.'][k];
  if(sparse)sec.loops=[Math.max(4,sec.loops),Math.max(8,sec.loops),4,Math.max(4,sec.loops),Math.max(8,sec.loops),Math.max(4,sec.loops)][k];else if(heavy&&k===2)sec.loops=2;
 }
 // Preserve captured mixer exactly. Generated/preset mix is consciously sparse.
 if(!captured){const l=song.mixLevels;l[0]=heavy?105:100;l[2]=song.genre==='Bleep Techno'?98:83;l[hook]=percussive?72:hook===9?62:hook===7?74:78;l[answer]=Math.min(l[answer],42);l[4]=Math.min(50,l[4]);l[5]=Math.min(53,l[5]);l[6]=percussive?72:Math.min(43,l[6]);l[15]=percussive?60:36; if(heavy&&song.rumbleDesign)l[1]=song.rumbleDesign.trackLevel;
  if(song.kitFX){const dub=song.genre==='Dub Techno',wet=hook===9||song.genre==='Deep Techno';Object.assign(song.kitFX,{patternVolume:82,delayVolume:100,reverbVolume:100,chorusVolume:100,delayTime:dub?23:15,feedback:dub?54:wet?38:heavy?25:22,delayHP:dub?23:18,delayLP:dub?55:72,reverbDecay:wet?102:dub?88:heavy?70:43});}
 }
 if(!heavy&&song.rumbleDesign){delete song.rumbleDesign;} // no rumble in these selected interpretations, no shared rumble override
 if(heavy&&song.rumbleDesign)song.rumbleDesign.why+=' Used as the low-end anchor in the club sections; no competing T08 bass.';
 song.transitionDesign={version:2,sharedFX:!!song.rumbleDesign,hookRole:song.tracks[hook].name,why:'Shared core phrase; additions, removal and controlled cutoff motion create transitions. Sparse styles intentionally leave tracks unused.'};
 song.genreCore={name:timbre,why,foreground:song.tracks[hook].name,lowEnd:heavy?'Kick + rumble':'Kick + pitched bass',kickMask:kick,hookMask:hm,cell,intervals,progression};
 if(song.productionStudy)song.productionStudy.goal=why+(captured?' Captured sounds, mixer and mapped FX are retained.':designed?' Generated voices follow the native genre recipe.':' Existing sound records are untouched; choose appropriate presets for the foreground and low-end roles.');song.composition??={};song.composition.progress=progression;song.composition.motif=cell.slice();song.composition.voicing=intervals.slice();song.composition.rhythms={bass:bm,stab:hook===7?hm:[],lead:hook===8?hm:[],arp:hook===10?hm:[],hat:hats,openHat:oh,percussion:perc};song.composition.variation={...v,hookRole:hook,profileVersion:2};song.composition.inversion=0;song.genreCore.harmonyMode=harmonic?'Diatonic chord-tone motion':'Original interval cell / parallel voicing';
 for(let i=0;i<16;i++){const sec=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);song.tracks[i].notes=sec?clone(sec.notes[i]):[];}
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
 if(!phrase||pc<0||!(same(cell,phrase.cell)||same(cell,phrase.cell.map(x=>x===3?source.harmonyScale?.notes?.[1]:x))))
  throw Error('Use an original Acid phrase to compare modulation.');
 // acidLine expects canonical roles. Leave the source in the physical layout.
 const spec={bars:source.bars,steps:source.steps,swing:source.swing,tracks:F.inverse.map(i=>source.tracks[i])};
 const line=complexity=>acidLine({...spec,complexity},phrase,cell,43+(pc+5)%12,1,true);
 if(!same(line(source.complexity),groove.notes[7]))
  throw Error('The Groove bass or its locks have changed. Use an unedited Acid phrase.');
 const song=structuredClone(source),levels=[0,25,50,75,100,0];
 song.acidComparison={kind:'groove',levels,sourceComplexity:source.complexity};
 song.sections=levels.map((c,k)=>{
  const sec=structuredClone(groove);
  sec.name=k===5?'REF 0':'MOD '+c;
  sec.loops=1;
  sec.notes[7]=line(c);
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

root.ForgeComposition={apply,detroitComparison,acidComparison,acidLine,acidPatterns,adaptPresets,profiles:P,chordNotes,special,clubProfiles,genreArrangement};if(typeof module!=='undefined')module.exports=root.ForgeComposition;
})(typeof window!=='undefined'?window:globalThis);

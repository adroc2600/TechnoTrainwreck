/* Original music-theory and performance choices. Native field facts: XRCST SYXGRID v24.38
 * and DNX measured mappings (see GENRE-RESEARCH.md); not Elektron's official SysEx API. */
(function(root){'use strict';
const modes={
 'Natural minor':{notes:[0,2,3,5,7,8,10],why:'Minor third and flat sixth give a dark, grounded tonal center without a strong classical leading-tone cadence.'},
 Dorian:{notes:[0,2,3,5,7,9,10],why:'A minor third with a raised sixth adds lift and machine funk while keeping a minor color.'},
 Phrygian:{notes:[0,1,3,5,7,8,10],why:'The flat second creates close semitone tension against the tonic; useful for darker repetitive hooks.'},
 Locrian:{notes:[0,1,3,5,6,8,10],why:'The flat second and diminished fifth create unstable, mechanical tension; use sparingly over a tonic pedal.'},
 'Harmonic minor':{notes:[0,2,3,5,7,8,11],why:'The raised seventh pulls toward the tonic; useful for dramatic melodic arrivals, not mandatory for techno.'},
 Mixolydian:{notes:[0,2,4,5,7,9,10],why:'A major third and flat seventh provide a brighter, open funk color without a conventional leading-tone cadence.'}
};
const pools={Detroit:['Dorian','Natural minor','Mixolydian'],'Hard Techno':['Phrygian','Natural minor','Harmonic minor'],'Dub Techno':['Natural minor','Dorian'],'Classic Techno':['Natural minor','Dorian','Phrygian'],'Hypnotic Techno':['Phrygian','Natural minor','Dorian'],'Industrial Techno':['Locrian','Phrygian','Natural minor'],'Minimal Techno':['Dorian','Natural minor'],'Melodic Techno':['Natural minor','Dorian','Harmonic minor'],'Acid Techno':['Phrygian','Natural minor','Dorian'],'Ambient Techno':['Natural minor','Dorian','Mixolydian'],'Bleep Techno':['Dorian','Natural minor'],'Breakbeat Techno':['Natural minor','Dorian','Phrygian'],'Deep Techno':['Natural minor','Dorian'],'Electro-Techno':['Dorian','Natural minor','Phrygian'],Hardgroove:['Dorian','Natural minor','Mixolydian'],Schranz:['Phrygian','Natural minor','Locrian'],'Tribal Techno':['Dorian','Natural minor'],'Dark Techno':['Phrygian','Natural minor','Locrian'],'Peak Time Techno':['Natural minor','Phrygian','Harmonic minor'],'Progressive Techno':['Natural minor','Dorian','Harmonic minor'],'Ethereal Techno':['Dorian','Natural minor','Mixolydian']};
function random(seed){let x=seed>>>0;x=Math.imul(x^(x>>>16),0x85ebca6b);x=Math.imul(x^(x>>>13),0xc2b2ae35);x=(x^(x>>>16))>>>0;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function choose(genre,seed){const salt=[...genre].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,0);const r=random(Math.imul(seed^salt^0x79e20d1a,0x9e3779b1)>>>0),name=pick(r,pools[genre]||['Natural minor']);return {name,notes:[...modes[name].notes],why:modes[name].why};}
const pc=song=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),mod=(n,m)=>((n%m)+m)%m;
function scaleFor(song){return song.harmonyScale?.notes||((root.Forge||require('./engine')).genres[song.genre].scale);}
const isIn=(n,song)=>scaleFor(song).includes(mod(n-pc(song),12));
function nearest(n,song){if(isIn(n,song))return n;for(let d=1;d<12;d++){if(n+d<=127&&isIn(n+d,song))return n+d;if(n-d>=0&&isIn(n-d,song))return n-d;}return n;}
function degreeAt(n,d,song){const sc=scaleFor(song),tonic=pc(song),off=n-tonic,k=sc.indexOf(mod(off,12));if(k<0)throw Error('Chord root outside selected scale');const i=k+d;return tonic+Math.floor(off/12)*12+sc[mod(i,7)]+12*Math.floor(i/7);}
const shapes={triad:{steps:[0,2,4],why:'A root, third and fifth establish a clear harmonic color with three voices.'},seventh:{steps:[0,2,4,6],why:'A diatonic seventh adds jazz or dub color and lets echoes carry more harmonic information.'},sus4:{steps:[0,3,4],why:'A fourth replaces the third, leaving major/minor identity open and creating suspended tension.'},fifth:{steps:[0,4],why:'A root and diatonic fifth create an uncluttered interval stab; in Locrian this can be diminished.'},open:{steps:[0,4,7],why:'A fifth plus octave gives a wide open voicing without a dense middle register.'},add9:{steps:[0,2,4,8],why:'A ninth adds airy color above a triad, useful for pads and spacious melodic lines.'}};
function shapePool(genre){if(['Detroit','Dub Techno','Deep Techno'].includes(genre))return ['seventh','triad','sus4','add9'];if(['Melodic Techno','Progressive Techno','Ambient Techno','Ethereal Techno'].includes(genre))return ['triad','seventh','open','add9','sus4'];if(['Hard Techno','Schranz','Dark Techno','Industrial Techno','Peak Time Techno'].includes(genre))return ['fifth','open','triad'];return ['fifth','triad','sus4'];}
function refreshNotes(song){for(let i=0;i<16;i++){const s=song.sections[1]?.notes?.[i]?.length?song.sections[1]:song.sections.find(s=>s.notes?.[i]?.length);if(s)song.tracks[i].notes=structuredClone(s.notes[i]);else song.tracks[i].notes=[];}}
// This operates only in physical track order, after the original composition is final.
// One shared scale keeps unrelated tracks from drifting into conflicting keys.
function compose(song,{designed=false,overrides={}}={}){
 const r=random((song.seed^0x34a9d2e7)>>>0),chords={},tonal=[7,9,10,11,12,13];
 if(!song.sections.every(s=>s.notes))return song;
 delete song.arpInputTrack;
 for(const i of tonal){const track=song.tracks[i];const notes=song.sections.flatMap(s=>s.notes[i]);if(!notes.length)continue;
  if(song.genre==='Acid Techno'&&i===7)continue; // dedicated accent/slide phrase stays intact
  // Quantize written pitches, not percussion or intentional pitch/spectral modulation.
  // Chord-labeled library sounds may already contain internal intervals; do not expand single notes.
  const multi=notes.some(n=>n.pitches.length>1),shape=multi?pick(r,shapePool(song.genre)):null,inversion=shape&&r()<.35?1:0;
  if(shape)chords[i]={shape,inversion,why:shapes[shape].why+(inversion?' First inversion moves the lowest tone up an octave, lightening the low register.':' Root-position voicing keeps the center clear.')};
  for(const n of notes){const p=nearest(n.pitches[0],song);if(shape&&n.pitches.length>1){let ps=shapes[shape].steps.map(d=>degreeAt(p,d,song));if(inversion)ps.push(ps.shift()+12);ps=ps.map(x=>{while(x>115)x-=12;return x;});n.pitches=[...new Set(ps)].sort((a,b)=>a-b);}else n.pitches=[...new Set(n.pitches.map(x=>nearest(x,song)))];}
 }
 song.harmonyChords=chords;
 // Native arp needs sustained chord trigs instead of a dense grid of short notes.
 // On selected newly generated songs only, use T13 or a lead to hold a chord.
 const arpy=['Detroit','Classic Techno','Hypnotic Techno','Melodic Techno','Deep Techno','Electro-Techno','Progressive Techno','Ethereal Techno','Peak Time Techno'];
 if(designed&&arpy.includes(song.genre)&&r()<.70){const candidates=[12,10].filter(i=>!overrides[i]&&song.tracks[i].melodicDesign&&song.tracks[i].machine!=='FM Drum'&&song.sections.filter(s=>s.notes[i].length).length>=3);if(candidates.length){const i=pick(r,candidates),shape=pick(r,['triad','seventh','sus4']);song.arpInputTrack=i;chords[i]={shape,inversion:0,why:shapes[shape].why+' Held chord trigs are prepared as arpeggiator input; the selected sound determines whether they play as a chord or arpeggio.'};for(const s of song.sections){const ns=s.notes[i];if(!ns.length)continue;const groups=new Map();for(const n of ns){const block=Math.floor(n.step/8);if(!groups.has(block))groups.set(block,n);}s.notes[i]=[...groups.values()].map((n,j,a)=>{const p=nearest(n.pitches[0],song),end=Math.min(song.steps-.15,a[j+1]?.step??song.steps-.15);return {...n,pitches:shapes[shape].steps.map(d=>degreeAt(p,d,song)),len:Math.max(.15,Math.min(6,end-n.step-.12))};});}}}
 refreshNotes(song);return song;
}
function writeArp(track,r){const b=track.presetBytes,old=b.slice(),mode=pick(r,[2,3,4]),speed=pick(r,[9,13,13]),noteLen=speed===9?30:14; // 1/8 or 1/16; 1/16 or 1/32 gate
 b[324]=0; // poly input chord; arpeggiator emits one pitch at a time
 b[331]=mode;b[332]=speed;b[333]=0;b[334]=noteLen;b[335]=15;b[336]=255;b[337]=255;b.fill(0,338,354);
 track.nativeArp={mode:['OFF','TRUE','UP','DOWN','CYCL'][mode],speed:speed===9?'1/8':'1/16',noteLength:noteLen===30?'1/16':'1/32',range:1,why:'Cycle the actual chord pitches in time; short notes leave space for drums. Zero offsets keep the arpeggio inside the input harmony.'};
 // Merge into the existing recipe byte diff, retaining the original seed baseline.
 if(track.nativeDesign){let a=track.nativeDesign.byteChanges||[];for(const off of [324,...Array.from({length:23},(_,j)=>331+j)]){const j=a.findIndex(q=>q.offset===off),before=j<0?old[off]:a[j].before;if(before===b[off]){if(j>=0)a.splice(j,1);}else if(j>=0)a[j].after=b[off];else a.push({offset:off,before,after:b[off]});}track.nativeDesign.byteChanges=a;track.nativeDesign.why=track.nativeDesign.why.replace('arp off,','arp configured below,').replace('Monophonic with explicit envelope retrigger.','Polyphonic chord input for arpeggiation.')+' Native ARP '+track.nativeArp.mode+', '+track.nativeArp.speed+'; held chord trigs supply pitches.';}
}
function performance(song,{designed=false,overrides={},keep=[]}={}){
 const r=random(((song.soundSeed??song.seed)^0x481d8bcf)>>>0),locked=new Set(keep);const arpTrack=song.arpInputTrack;
 // Do not rewrite existing/captured preset records. Kit voice settings for normal
 // uploads default to unison off; captured kits use captured settings when available.
 for(let i=0;i<16;i++){const t=song.tracks[i];if(locked.has(i))continue;delete t.nativeArp;delete t.voiceUnison;
  if(song.soundSource!=='captured')t.voiceUnison={enabled:false,amount:1,spread:0,why:'One voice per note avoids needless voice stealing.'};else if(t.capturedVoice)t.voiceUnison=structuredClone(t.capturedVoice);
  if(!designed||overrides[i]||!t.melodicDesign||!t.presetBytes)continue;
  if(i===arpTrack&&song.sections.some(s=>s.notes[i]?.some(n=>n.pitches.length>1&&n.len>=2))){writeArp(t,r);}
 }
 if(designed&&song.genre!=='Acid Techno'&&r()<.78&&!song.tracks.some(t=>t.voiceUnison?.enabled&&t.keptSound)){
  const candidates=[10,12,11,13].filter(i=>!locked.has(i)&&!overrides[i]&&i!==arpTrack&&song.tracks[i].melodicDesign&&song.tracks[i].machine!=='FM Drum'&&song.sections.some(s=>s.notes[i]?.length)&&song.sections.every(s=>s.notes[i]?.every(n=>n.pitches.length===1)));
  if(candidates.length){const i=pick(r,candidates),t=song.tracks[i];t.voiceUnison={enabled:true,amount:2,spread:pick(r,[12,20,28]),why:'Two voices widen a single-note lead, pluck or drone; keep low end and polyphonic chord tracks single-voice to conserve the 16-voice pool.'};}
 }
 return song;
}
// Native kit format v3/4: dynamic voice allocation and mapped unison settings.
// Write only fields we own; no voice reservation or layering changes on captured legacy kits.
function writeKit(payload,song){const v=new DataView(payload.buffer,payload.byteOffset,payload.byteLength);if(![3,4].includes(v.getUint32(89092)))return;
 for(let i=0;i<16;i++){const t=song.tracks[i],u=t.voiceUnison;if(!u)continue;const o=89088+10265+i*5;if(!Number.isInteger(u.amount)||u.amount<1||u.amount>8||!Number.isInteger(u.spread)||u.spread<0||u.spread>127)throw Error('Invalid unison configuration');payload[o]=Number.isInteger(u.allocation)&&u.allocation>=0&&u.allocation<=16?u.allocation:0;payload[o+1]=(u.enabled?0:128)|(u.amount-1);payload[o+2]=u.spread;}
}
root.ForgeHarmony={choose,scaleFor,compose,performance,writeKit,isIn,shapes};if(typeof module!=='undefined')module.exports=root.ForgeHarmony;
})(typeof window!=='undefined'?window:globalThis);

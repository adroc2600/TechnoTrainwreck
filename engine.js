/* Original music-theory and performance choices. Native field facts: XRCST SYXGRID v24.38
 * and DNX measured mappings (see GENRE-RESEARCH.md); not Elektron's official SysEx API. */
(function(root){'use strict';
const modes={
 'Melodic minor':{notes:[0,2,3,5,7,9,11],why:'The raised sixth and seventh pull a minor line upward. Keep the ascending form on the return.'},
 'Phrygian dominant':{notes:[0,1,4,5,7,8,10],why:'The flat second rubs against the pedal while a major third opens the next response.'},
 'Minor pentatonic':{notes:[0,3,5,7,10],why:'The minor third and seventh stand out. Wide steps leave space for syncopated answers.'},
 'Major pentatonic':{notes:[0,2,4,7,9],why:'A clear major third and sixth give open, uncluttered melodic answers.'},
 Major:{notes:[0,2,4,5,7,9,11],why:'A bright third and leading tone give the return to the root a clear direction.'},
 Diminished:{notes:[0,2,3,5,6,8,9,11],why:'Alternating whole and half steps create recurring tritones over a stable pedal.'},
 'Whole tone':{notes:[0,2,4,6,8,10],why:'Equal whole steps soften the sense of cadence. Let the bass define the center.'},
 Chromatic:{notes:[0,1,2,3,4,5,6,7,8,9,10,11],why:'All twelve pitches are available. Repeated roots and short semitone turns establish a center.'},
 'Minor sixth pentatonic':{notes:[0,3,5,7,9],why:'A natural sixth supplies a Dorian lift in a five-note line.'},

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
// Appendix E gives keyboard names, not SysEx identifiers.
const panelNames={'Natural minor':'Aeolian (Minor)',Major:'Ionian (Major)','Minor pentatonic':'Pentatonic Minor',
 'Major pentatonic':'Pentatonic Major',Diminished:'Whole-Half Diminished','Minor sixth pentatonic':null};
const colors={
 Detroit:['Minor pentatonic','Major'],'Hard Techno':['Diminished','Chromatic'],'Dub Techno':['Minor pentatonic'],
 'Classic Techno':['Minor pentatonic'],'Hypnotic Techno':['Natural minor'],'Industrial Techno':['Diminished','Chromatic'],
 'Minimal Techno':['Minor pentatonic'],'Melodic Techno':['Melodic minor'],'Acid Techno':['Harmonic minor','Chromatic','Phrygian dominant'],
 'Ambient Techno':['Whole tone','Major pentatonic'],'Bleep Techno':['Minor pentatonic'],'Breakbeat Techno':['Minor pentatonic'],
 'Deep Techno':['Minor pentatonic'],'Electro-Techno':['Chromatic'],Hardgroove:['Major pentatonic'],
 Schranz:['Diminished'],'Tribal Techno':['Minor pentatonic'],'Dark Techno':['Harmonic minor'],
 'Peak Time Techno':['Phrygian dominant'],'Progressive Techno':['Melodic minor'],'Ethereal Techno':['Major pentatonic']
};
function choose(genre,seed,selection='auto'){
 const salt=[...genre].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,0);
 const r=random(Math.imul(seed^salt^0x79e20d1a,0x9e3779b1)>>>0),core=pools[genre]||['Natural minor'];
 const familiar=pick(r,core),color=colors[genre];
 // Retain the original seed's modal choice in three of four arrangements.
 const name=selection==='auto'?(color&&r()<.25?pick(r,color):familiar):selection;
 if(!Object.hasOwn(modes,name))throw Error('Unknown musical scale');
 const panel=Object.hasOwn(panelNames,name)?panelNames[name]:name;
 return {name,notes:[...modes[name].notes],why:modes[name].why,panel};
}
// Existing motifs encode seven functions per octave (4 is the fifth, 7
// the octave). Project these functions onto the selected pitch collection.
// Chromatic writing keeps a minor scaffold and permits semitone neighbors.
function degree(scale,d){
 const k=mod(d,7);
 if(scale.length===7)return scale[k]+12*Math.floor(d/7);
 const target=(scale.includes(3)?[0,2,3,5,7,9,10]:[0,2,4,5,7,9,11])[k];
 const interval=scale.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a);
 return interval+12*Math.floor(d/7);
}
const pc=song=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),mod=(n,m)=>((n%m)+m)%m;
function scaleFor(song){return song.harmonyScale?.notes||((root.Forge||require('./engine')).genres[song.genre].scale);}
const isIn=(n,song)=>scaleFor(song).includes(mod(n-pc(song),12));
function nearest(n,song){if(isIn(n,song))return n;for(let d=1;d<12;d++){if(n+d<=127&&isIn(n+d,song))return n+d;if(n-d>=0&&isIn(n-d,song))return n-d;}return n;}
function degreeAt(n,d,song){const sc=scaleFor(song),tonic=pc(song),off=n-tonic,k=sc.indexOf(mod(off,12));if(k<0)throw Error('Chord root outside selected scale');const i=k+d;return sc.length===7?tonic+Math.floor(off/12)*12+degree(sc,i):nearest(n+degree(sc,d),song);}
const shapes={triad:{steps:[0,2,4],why:'A root, third and fifth establish a clear harmonic color with three voices.'},seventh:{steps:[0,2,4,6],why:'A diatonic seventh adds jazz or dub color and lets echoes carry more harmonic information.'},sus4:{steps:[0,3,4],why:'A fourth replaces the third, leaving major/minor identity open and creating suspended tension.'},fifth:{steps:[0,4],why:'A root and diatonic fifth create an uncluttered interval stab; in Locrian this can be diminished.'},open:{steps:[0,4,7],why:'A fifth plus octave gives a wide open voicing without a dense middle register.'},add9:{steps:[0,2,4,8],why:'A ninth adds airy color above a triad, useful for pads and spacious melodic lines.'}};
function shapePool(genre){if(['Detroit','Dub Techno','Deep Techno'].includes(genre))return ['seventh','triad','sus4','add9'];if(['Melodic Techno','Progressive Techno','Ambient Techno','Ethereal Techno'].includes(genre))return ['triad','seventh','open','add9','sus4'];if(['Hard Techno','Schranz','Dark Techno','Industrial Techno','Peak Time Techno'].includes(genre))return ['fifth','open','triad'];return ['fifth','triad','sus4'];}
function refreshNotes(song){for(let i=0;i<16;i++){const s=song.sections[1]?.notes?.[i]?.length?song.sections[1]:song.sections.find(s=>s.notes?.[i]?.length);if(s)song.tracks[i].notes=structuredClone(s.notes[i]);else song.tracks[i].notes=[];}}
// This operates only in physical track order, after the original composition is final.
// One shared scale keeps unrelated tracks from drifting into conflicting keys.
function arrange(song,{designed=false,overrides={}}={}){
 const r=random((song.seed^0x34a9d2e7)>>>0),chords={},tonal=[7,9,10,11,12,13];
 if(!song.sections.every(s=>s.notes))return song;
 delete song.arpInputTrack;delete song.arpPlan;
 // The club composer resolves scale degrees while the bass, chord and
 // upper response are still connected. Keep those attacks and registers.
 const phrase=song.genreCore?.phrase;
 if(phrase){
  const active=i=>song.sections.flatMap(sec=>sec.notes[i]);
  for(const [i,shape] of Object.entries(phrase.chords)){
   if(shapes[shape]&&active(i).some(n=>n.pitches.length>1))
    chords[i]={shape,inversion:0,why:shapes[shape].why};
  }
  const input=active(12);
  if(input.length){
   song.arpPlan={shape:'triad',why:'A separate upper answer follows the current bass degree.'};
   if(phrase.native&&designed&&!overrides[12]&&input.every(n=>n.pitches.length>1&&n.len>=2)){
    song.arpInputTrack=12;
    chords[12]={shape:'triad',inversion:0,why:'Held notes feed the native T13 arpeggiator.'};
   }
  }
  song.harmonyChords=chords;refreshNotes(song);return song;
 }
 // The Detroit composer already built each voicing from its scale degree.
 // Rebuilding it from the bottom pitch would change the intended chord.
 const detroit=song.genre==='Detroit'&&song.genreCore?.detroit;
 if(detroit){
  const {shape,native}=detroit;
  if(shape&&song.sections.some(s=>s.notes[9].some(n=>n.pitches.length>1)))
   chords[9]={shape,inversion:0,why:shapes[shape].why};
  const input=song.sections.flatMap(s=>s.notes[12]);
  if(input.length){
   song.arpPlan={shape:shape||'triad',why:'The upper answer uses pitches from the current key stab.'};
   if(native&&designed&&!overrides[12]&&input.some(n=>n.pitches.length>1&&n.len>=2)){
    song.arpInputTrack=12;
    chords[12]={shape:shape||'triad',inversion:0,why:'Held chord trigs feed the native T13 arpeggiator.'};
   }
  }
  song.harmonyChords=chords;refreshNotes(song);return song;
 }
 for(const i of tonal){const track=song.tracks[i];const notes=song.sections.flatMap(s=>s.notes[i]);if(!notes.length)continue;
  if(song.genre==='Acid Techno'&&i===7)continue; // dedicated accent/slide phrase stays intact
  if(song.genre==='Acid Techno'&&song.acidStudy?.metalAnswers&&i===9){
   // The short fifth is voiced against T08. Adding thirds or inverting
   // this answer changes the register and chord density of the riff.
   chords[i]={shape:'fifth',inversion:0,why:shapes.fifth.why};
   continue;
  }
  // Quantize written pitches, not percussion or intentional pitch/spectral modulation.
  // Chord-labeled library sounds may already contain internal intervals; do not expand single notes.
  const multi=notes.some(n=>n.pitches.length>1),shape=multi?pick(r,shapePool(song.genre)):null,inversion=shape&&r()<.35?1:0;
  if(shape)chords[i]={shape,inversion,why:shapes[shape].why+(inversion?' First inversion moves the lowest tone up an octave, lightening the low register.':' Root-position voicing keeps the center clear.')};
  for(const n of notes){const p=nearest(n.pitches[0],song);if(shape&&n.pitches.length>1){let ps=shapes[shape].steps.map(d=>degreeAt(p,d,song));if(inversion)ps.push(ps.shift()+12);ps=ps.map(x=>{while(x>115)x-=12;return x;});n.pitches=[...new Set(ps)].sort((a,b)=>a-b);}else n.pitches=[...new Set(n.pitches.map(x=>nearest(x,song)))];}
 }
 song.harmonyChords=chords;
 // T13 is the only automatically programmed arpeggiator. An optional part
 // is a chord-tone cycle, never a single-pitch placeholder. Keep the core
 // rhythmic cell and shared pitches across adjacent sections.
 const i=12,t=song.tracks[i], arpy=['Detroit','Classic Techno','Hypnotic Techno','Melodic Techno','Deep Techno','Electro-Techno','Progressive Techno','Ethereal Techno','Peak Time Techno'];
 const existing=song.sections.some(s=>s.notes[i].length), eligible=t.machine!=='FM Drum';
 if(eligible&&(existing||(arpy.includes(song.genre)&&song.complexity>=35&&r()<.45))){
  const shape=pick(r,['triad','seventh','sus4']), steps=shapes[shape].steps, dir=pick(r,[1,-1]);
  const rootNote=60+pc(song), prog=song.genreCore?.progression||[0,0,0,0];
  const chordAt=step=>{const bar=Math.floor(step/16),d=prog[song.bars===2?bar*2:bar%4]||0;return steps.map(k=>degreeAt(degreeAt(rootNote,d,song),k,song));};
  if(!existing){const mask=pick(r,[[2,5,7,10,13,15],[1,4,6,9,12,14],[3,6,9,11,14]]);const notes=Array.from({length:song.bars},(_,bar)=>mask.map((step,j)=>({step:bar*16+step,pitches:[rootNote],vel:j%3===0?80:63,len:.55,micro:0}))).flat();for(const k of [1,3,4]){const sec=song.sections[k];sec.notes[i]=structuredClone(notes);if(k===1)sec.notes[i]=sec.notes[i].filter((_,j)=>j%2===0);if(!sec.tracks.includes(i))sec.tracks.push(i);sec.tracks.sort((a,b)=>a-b);}if(song.soundSource!=='captured'&&song.mixLevels)song.mixLevels[i]=Math.max(42,Math.min(song.mixLevels[i]||52,60));}
  const allSteps=[...new Set(song.sections.flatMap(s=>s.notes[i].map(n=>n.step)))].sort((a,b)=>a-b), index=new Map(allSteps.map((step,j)=>[step,j]));
  // Acid only converts an existing answer, never the T08 line. Use a
  // separate seed so sound selection cannot turn a written hook into an arp.
  const acidArp=song.genre==='Acid Techno'&&existing&&song.complexity>=50&&random(song.seed^0xaced13)()<.45;
  const native=designed&&!overrides[i]&&t.melodicDesign&&(acidArp||arpy.includes(song.genre)&&r()<.70);
  song.arpPlan={shape,why:shapes[shape].why+' The T13 part cycles tones of this diatonic chord family in the selected scale.',direction:dir===1?'ascending':'descending'};
  if(native){song.arpInputTrack=i;chords[i]={shape,inversion:0,why:shapes[shape].why+' Held chord trigs feed the native T13 arpeggiator.'};}
  else delete chords[i];
  for(const sec of song.sections){let ns=sec.notes[i];if(!ns.length)continue;
   if(native){const groups=new Map();for(const n of ns){const block=Math.floor(n.step/8);if(!groups.has(block))groups.set(block,n);}sec.notes[i]=[...groups.values()].map((n,j,a)=>{const block=Math.floor(n.step/8);
    // Start in the original hole. Keep the gate inside this half bar.
    if(acidArp){
     const gaps=Array.from({length:5},(_,j)=>block*8+j).filter(step=>!sec.notes[7].some(q=>q.step===step));
     const start=gaps.sort((u,v)=>Math.abs(u-n.step)-Math.abs(v-n.step))[0]??block*8;
     return {...n,step:start,pitches:chordAt(start),len:Math.min(4.5,block*8+8-start-.15)};
    }
    const start=block*8+Math.min(3,allSteps.find(step=>Math.floor(step/8)===block)%8);return {...n,step:start,pitches:chordAt(start),len:Math.min(4.5,song.steps-start-.15)};});}
   else {for(const n of ns){const ps=chordAt(n.step);n.pitches=[ps[mod(dir*index.get(n.step),ps.length)]];n.len=Math.min(n.len,.8);}
    if(new Set(ns.flatMap(n=>n.pitches)).size<2){if(ns.length>1){const last=ns.at(-1);last.pitches=[chordAt(last.step).find(p=>p!==ns[0].pitches[0])];}else{const n=ns[0],step=n.step+2<song.steps?n.step+2:Math.max(0,n.step-2);if(step!==n.step)ns.push({...n,step,pitches:[chordAt(step).find(p=>p!==n.pitches[0])],len:Math.min(.55,song.steps-step-.15)});ns.sort((a,b)=>a.step-b.step);}}
   }
  }
 }
 refreshNotes(song);return song;
}
// An arrangement offers T13 a window. Test that window against simultaneous
// attacks, held pitches and the space to hear each chord before enabling ARP.
function arpWindow(song){
 let peak=0,density=0,overlap=0,voices=0,span=Infinity,count=0,width=0;
 for(const [k,s] of song.sections.entries()){
  const row=s.notes[12];
  if(!row.length||!s.tracks.includes(12))continue;
  if(k===3||k===4)peak++;
  for(const [j,n] of row.entries()){
   count++;
   const pitches=new Set(n.pitches).size;
   width=Math.max(width,pitches);
   const start=n.step+n.micro+(n.step%2?song.swing/100:0);
   const gate=Math.min(n.len,(row[j+1]?.step??song.steps)-start);
   span=Math.min(span,pitches<2?0:gate/(pitches-1));
   let busy=0;
   for(const i of s.tracks){
    if(i===12)continue;
    const tr=song.tracks[i],mult=tr.voiceUnison?.enabled?tr.voiceUnison.amount:1;
    for(const q of root.Forge.timedNotes(song,i,k)){
     if(q.step>=n.step&&q.step<n.step+4)density++;
     if(q.step<=n.step&&q.step+q.len>n.step){
      busy+=q.pitches.length*mult;
      if(i===9||i===10)overlap++;
     }
    }
   }
   voices=Math.max(voices,busy+1);
  }
 }
 const reserved=song.tracks.reduce((sum,t,i)=>sum+(i===12?0:t.voiceUnison?.allocation||0),0);
 const room=!!count&&reserved<16&&voices<=14&&overlap<=count&&density/count<=13;
 const slow=span>2.12&&(song.bpm>=136||song.genre==='Deep Techno'||song.genre==='Ethereal Techno'||density>count*6||width>3||song.genre==='Acid Techno'&&song.complexity<75);
 return {count,peak,room,span,voices,slow};
}
function compose(song,options={}){
 arrange(song,options);
 if(!song.sections.every(s=>s.notes))return song;
 // Fold fixed riff intervals into the chosen scale without changing attacks,
 // pitch order, accents, slides or lock positions. Drums retain their tuning.
 for(const s of song.sections)for(const i of [7,9,10,11,12,13]){
  for(const n of s.notes[i])n.pitches=[...new Set(n.pitches.map(p=>nearest(p,song)))];
 }
 const window=arpWindow(song);
 const {count,peak,room,span,voices,slow}=window;
 const eligible=song.arpInputTrack===12;
 const play=eligible&&room&&peak&&span>1.08;
 if(eligible&&!play){
  // Keep a two-note written answer in a busy turn, without adding voices.
  for(const s of song.sections)s.notes[12]=s.notes[12].flatMap((n,j,a)=>{
   const line=[{...n,pitches:[n.pitches[0]],len:.5}];
   if((a[j+1]?.step??song.steps)>n.step+2&&n.pitches.length>1)
    line.push({...n,step:n.step+2,pitches:[n.pitches.at(-1)],len:.375,vel:Math.max(1,n.vel-6)});
   return line;
  });
  delete song.arpInputTrack;delete song.harmonyChords[12];
 }
 song.arpDecision={voices,why:play?
  'A held T13 chord answers the phrase in the build or return. '+(slow?'A wider pulse leaves the surrounding attacks clear.':'The close pulse fits the chord tones inside the available gate.'):
  !count?'The foreground phrase leaves T13 silent.':eligible?'The available space favors short written replies.':'The arrangement supplies a written upper answer.'};
 refreshNotes(song);return song;
}
function writeArp(track,r,window){const b=track.presetBytes,old=b.slice(),mode=pick(r,[2,3,4]),speed=window.slow?9:13,noteLen=speed===9?30:14; // 1/8 or 1/16; 1/16 or 1/32 gate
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
  if(designed&&!overrides[i]&&t.presetBytes&&(i!==12||song.genre==='Acid Techno'||song.genre==='Detroit'||song.genreCore?.phrase)&&t.presetBytes[331]!==0){const before=t.presetBytes[331];t.presetBytes[331]=0;if(t.nativeDesign){const changes=t.nativeDesign.byteChanges||[],old=changes.find(c=>c.offset===331);if(old){old.after=0;if(old.before===0)changes.splice(changes.indexOf(old),1);}else changes.push({offset:331,before,after:0});t.nativeDesign.byteChanges=changes;}}
  if(!designed||overrides[i]||!t.melodicDesign||!t.presetBytes)continue;
  if(i===12&&i===arpTrack){
   const window=arpWindow(song);
   if(window.count&&window.span>1.08&&window.room)writeArp(t,r,window);
  }
 }
 if(designed&&song.genre!=='Acid Techno'&&song.genre!=='Detroit'&&r()<.78&&!song.tracks.some(t=>t.voiceUnison?.enabled&&t.keptSound)){
  // Reserve width for the selected single-note part. Keep ARP and
  // stacked chords independent, especially on the busy return.
  const eligible=song.genreCore?.phrase?song.genreCore.phrase.width:[10,12,11,13];
  const candidates=eligible.filter(i=>!locked.has(i)&&!overrides[i]&&i!==arpTrack&&song.tracks[i].melodicDesign&&song.tracks[i].machine!=='FM Drum'&&song.sections.some(s=>s.notes[i]?.length)&&song.sections.every(s=>s.notes[i]?.every(n=>n.pitches.length===1)));
  if(candidates.length){const i=pick(r,candidates),t=song.tracks[i];t.voiceUnison={enabled:true,amount:2,spread:pick(r,[12,20,28]),why:'Two voices widen a single-note lead, pluck or drone; keep low end and polyphonic chord tracks single-voice to conserve the 16-voice pool.'};}
 }
 return song;
}
// Native kit format v3/4: dynamic voice allocation and mapped unison settings.
// Write only fields we own; no voice reservation or layering changes on captured legacy kits.
function writeKit(payload,song){const v=new DataView(payload.buffer,payload.byteOffset,payload.byteLength);if(![3,4].includes(v.getUint32(89092)))return;
 for(let i=0;i<16;i++){const t=song.tracks[i],u=t.voiceUnison;if(!u)continue;const o=89088+10265+i*5;if(!Number.isInteger(u.amount)||u.amount<1||u.amount>8||!Number.isInteger(u.spread)||u.spread<0||u.spread>127)throw Error('Invalid unison configuration');payload[o]=Number.isInteger(u.allocation)&&u.allocation>=0&&u.allocation<=16?u.allocation:0;// The DN2 retains a minimum stored unison amount of two even when disabled.
 // OS 1.12 build 0062 normalizes 0x80 to 0x81; match the valid wire value up front.
 payload[o+1]=(u.enabled?0:128)|(Math.max(2,u.amount)-1);payload[o+2]=u.spread;}
}
root.ForgeHarmony={arpWindow,modes,degree,choose,scaleFor,compose,performance,writeKit,isIn,shapes};
})(typeof window!=='undefined'?window:globalThis);

(function(root){
'use strict';
const genres={Detroit:{bpm:138,range:[125,145],swing:12,density:.82,drive:12,space:22,scale:[0,2,3,5,7,9,10]},'Hard Techno':{bpm:155,range:[145,170],swing:3,density:.92,drive:42,space:12,scale:[0,1,3,5,7,8,10]},'Dub Techno':{bpm:122,range:[110,135],swing:10,density:.63,drive:5,space:64,scale:[0,2,3,5,7,8,10]},'Classic Techno':{bpm:132,range:[120,145],swing:7,density:.78,drive:19,space:24,scale:[0,2,3,5,7,8,10]},'Hypnotic Techno':{bpm:140,range:[130,150],swing:5,density:.78,drive:14,space:37,scale:[0,1,3,5,7,8,10]},'Industrial Techno':{bpm:150,range:[135,165],swing:2,density:.86,drive:52,space:28,scale:[0,1,3,5,6,8,10]},'Minimal Techno':{bpm:126,range:[115,135],swing:15,density:.51,drive:6,space:20,scale:[0,2,3,5,7,9,10]},'Melodic Techno':{bpm:124,range:[118,135],swing:5,density:.78,drive:8,space:44,scale:[0,2,3,5,7,8,10]}};
Object.assign(genres,{"Acid Techno":{"bpm":140,"range":[125,155],"swing":5,"density":0.82,"drive":24,"space":22,"scale":[0,1,3,5,7,8,10]},"Ambient Techno":{"bpm":116,"range":[90,130],"swing":3,"density":0.45,"drive":3,"space":65,"scale":[0,2,3,5,7,8,10]},"Bleep Techno":{"bpm":124,"range":[115,138],"swing":12,"density":0.58,"drive":5,"space":17,"scale":[0,2,3,5,7,9,10]},"Breakbeat Techno":{"bpm":136,"range":[120,155],"swing":10,"density":0.78,"drive":13,"space":24,"scale":[0,2,3,5,7,8,10]},"Deep Techno":{"bpm":130,"range":[118,145],"swing":5,"density":0.6,"drive":8,"space":53,"scale":[0,2,3,5,7,8,10]},"Electro-Techno":{"bpm":132,"range":[115,150],"swing":8,"density":0.72,"drive":12,"space":20,"scale":[0,2,3,5,7,9,10]},"Hardgroove":{"bpm":143,"range":[132,155],"swing":13,"density":0.94,"drive":18,"space":16,"scale":[0,2,3,5,7,9,10]},"Schranz":{"bpm":158,"range":[145,180],"swing":2,"density":0.98,"drive":46,"space":12,"scale":[0,1,3,5,7,8,10]},"Tribal Techno":{"bpm":136,"range":[125,150],"swing":14,"density":0.9,"drive":13,"space":25,"scale":[0,2,3,5,7,9,10]},"Dark Techno":{"bpm":138,"range":[125,155],"swing":3,"density":0.73,"drive":25,"space":38,"scale":[0,1,3,5,7,8,10]},"Peak Time Techno":{"bpm":137,"range":[128,150],"swing":3,"density":0.87,"drive":25,"space":23,"scale":[0,2,3,5,7,8,10]},"Progressive Techno":{"bpm":126,"range":[118,140],"swing":5,"density":0.72,"drive":9,"space":40,"scale":[0,2,3,5,7,8,10]},"Ethereal Techno":{"bpm":122,"range":[110,138],"swing":5,"density":0.56,"drive":4,"space":58,"scale":[0,2,3,5,7,8,10]}});
const layout=[['Kick','FM Drum'],['Rumble','FM Tone'],['Bass','Wavetone'],['Clap','FM Drum'],['Closed hat','FM Drum'],['Open hat','FM Drum'],['Percussion','FM Tone'],['Chord stab','Swarmer'],['Lead','Wavetone'],['Atmosphere','Swarmer'],['Arpeggio','FM Tone'],['Drone','Wavetone'],['Metallic','FM Tone'],['Rhythmic texture','Wavetone'],['Transition FX','Swarmer'],['Extra percussion','FM Drum']];
const sections=[{name:'Intro',loops:4,tracks:[0,4,6,9,13]},{name:'Groove',loops:8,tracks:[0,1,2,3,4,5,6,7,12,15]},{name:'Breakdown',loops:4,tracks:[7,8,9,10,11,14]},{name:'Build',loops:4,tracks:[0,2,4,6,7,8,10,13,14,15]},{name:'Peak',loops:8,tracks:[0,1,2,3,4,5,6,7,8,10,12,13,14,15]},{name:'Outro',loops:4,tracks:[0,1,4,5,9,11,13]}];
const notes=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const clamp=(v,a=0,b=127)=>Math.max(a,Math.min(b,Math.round(v)));
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function generate(opts){const base=genres[opts.genre]; if(!base)throw Error('Unknown genre'); const requestedRoot=opts.root??opts.rootNote??'auto',requestedScale=opts.scale??'auto';
if(!opts.retainKey&&requestedRoot!=='auto'&&!notes.includes(requestedRoot))throw Error('Unknown root note');
const keySelection=opts.retainKey?{root:opts.retainKey.root,scale:opts.retainKey.harmonyScale?.name||'auto',...opts.retainKey.keySelection,why:'The existing key anchors the retained sequence.'}:
 {root:requestedRoot,scale:requestedScale,why:(requestedRoot==='auto'?'Seeded root':'Selected root')+' and '+(requestedScale==='auto'?'a weighted '+opts.genre+' scale.':'the selected pitch collection.')};
const seed=opts.seed>>>0, harmonyScale=opts.retainKey?.harmonyScale??(globalThis.ForgeHarmony||(typeof require==='function'?require('./harmony'):null)).choose(opts.genre,seed,requestedScale),g={...base,scale:harmonyScale.notes}, r=rng(seed), pick=a=>a[Math.floor(r()*a.length)], n=(a,b)=>Math.floor(a+r()*(b-a+1)), bars=clamp(opts.bars,1,8), bpm=clamp(opts.bpm,60,220), complexity=clamp(opts.complexity,0,100), drawnRoot=n(0,11), root=notes.includes(opts.retainKey?.root)?notes.indexOf(opts.retainKey.root):requestedRoot==='auto'?drawnRoot:notes.indexOf(requestedRoot), swing=clamp(opts.swing??g.swing,0,30), steps=bars*16;
const tracks=layout.map(([name,machine],i)=>{const drum=machine==='FM Drum', pad=[9,11,14].includes(i), bass=[1,2].includes(i), stab=i===7, hat=[4,5].includes(i), kick=i===0;let cc={95:[104,63,84,74,53,57,60,73,66,42,52,37,48,45,44,55][i],90:100,84:pad?n(20,45):0,85:127,86:kick?n(34,52):pad?n(50,78):hat?n(8,29):n(20,48),87:drum?0:pad?n(62,90):bass?n(42,70):n(12,42),88:pad?n(35,60):bass?n(6,16):n(8,27),91:drum?0:1,92:1,89:i<3?64:n(46,82),16:kick?n(95,120):bass?n(38,68):hat?n(93,125):n(48,95),17:kick?n(0,8):n(5,25),20:0,21:n(20,45),22:0,23:n(10,25),24:drum?64:n(64,84),81:clamp(g.drive+n(0,12)),30:kick||bass?0:clamp(g.space+n(-9,14)+(stab?22:0)),31:kick?0:bass?5:clamp(g.space+n(-8,12)),29:pad||stab?n(12,32):0,78:0,79:0};
if(drum){Object.assign(cc,{40:kick?64:n(60,68),41:kick?n(22,38):n(2,15),42:kick?n(44,78):n(0,25),44:kick?0:n(10,60),45:kick?0:n(12,60),46:kick?n(0,12):n(12,46),47:kick?n(0,8):n(0,26),49:n(10,32),50:0,51:kick?n(0,10):n(25,65),53:n(10,35),54:0,55:kick?0:n(15,55),56:0,57:kick?n(42,65):hat?n(5,20):n(15,38),59:kick?118:hat?n(5,25):n(25,65),70:0,71:hat?(i===4?n(8,20):n(26,48)):n(15,38),73:kick?n(12,25):n(15,36),74:hat?n(75,100):n(15,60),75:n(75,115),77:kick?0:hat?n(90,115):n(65,95)});}
else if(machine==='FM Tone'){Object.assign(cc,{44:n(62,68),45:n(0,12),46:bass?n(0,13):n(8,38),47:64,48:0,49:n(20,55),50:0,51:bass?n(12,32):n(30,72),52:0,53:n(15,45),54:0,55:bass?n(0,22):n(20,65),56:0,60:0});}
else if(machine==='Wavetone'){Object.assign(cc,{40:64,41:bass?n(12,38):n(25,92),42:n(0,18),43:105,44:64,45:n(12,75),46:n(0,15),47:bass?n(12,36):n(30,65),55:n(0,15),59:i===13?n(12,32):0});}
else {Object.assign(cc,{40:64,41:n(20,90),42:n(8,38),43:n(36,78),45:n(15,75),46:n(10,45),47:n(0,12)});}
// Avoid undocumented receive behavior for machine selection and discrete operator ratio CCs.
return {name,machine,cc,phase:r()*Math.PI*2,mod:Math.round((kick?0:bass?7:16)*complexity/100),notes:[]};});
const degree=(d,oct)=>{return clamp(12*oct+root+globalThis.ForgeHarmony.degree(g.scale,d),0,127);};
const motif=Array.from({length:8},()=>pick([0,0,0,2,4,5,6])); const bassMask=pick([[2,6,10,14],[0,3,7,10,14],[2,5,8,11,14],[1,4,7,12,15]]), chordMask=pick([[3,10],[2,7,14],[4,12],[1,11]]);
for(let b=0;b<bars;b++){for(let s=0;s<16;s++){let step=b*16+s;for(let i=0;i<16;i++){let on=false,pitch=60,vel=n(65,100),len=.65;const hit=p=>r()<p*g.density;const d=motif[(s+Math.floor(b/2))%8];switch(i){case 0:on=s%4===0;pitch=36;vel=n(105,118);len=.9;break;case 1:on=s%4===2;pitch=degree(0,2);vel=n(64,82);len=1.2;break;case 2:on=bassMask.includes(s)||s===15&&hit(.25);pitch=degree(s%4===2?0:d,2);vel=n(83,108);len=n(5,12)/10;break;case 3:on=s===4||s===12;pitch=60;vel=n(84,104);len=.6;break;case 4:on=s%2===1&&hit(.88)||s%4===2;pitch=72;vel=n(45,85);len=.32;break;case 5:on=s%4===2;pitch=72;vel=n(65,87);len=1.1;break;case 6:on=[3,7,11,15].includes(s)&&hit(.68);pitch=degree(pick([0,2,4,6]),4);len=.45;break;case 7:on=chordMask.includes(s)&&(b===0||hit(.93));pitch=[degree(b%4===3?5:0,4),degree(b%4===3?7:2,4),degree(b%4===3?9:4,4)];if(opts.genre==='Dub Techno'||opts.genre==='Detroit')pitch.push(degree(b%4===3?11:6,4));len=opts.genre==='Dub Techno'?1.4:.8;break;case 8:on=[1,5,9,13].includes(s)&&hit(.62);pitch=degree(d,5);len=1.2;break;case 9:on=s===0&&b%2===0;pitch=degree(4,5);vel=65;len=Math.min(12,steps-step-.2);break;case 10:on=s%2===0&&hit(.63);pitch=degree(d,5);len=.6;break;case 11:on=s===0&&b%2===0;pitch=degree(0,3);vel=60;len=Math.min(12,steps-step-.2);break;case 12:on=[6,11,15].includes(s)&&hit(.6);pitch=degree(pick([2,5,6]),5);len=.45;break;case 13:on=[2,5,9,13].includes(s)&&hit(.56);pitch=degree(d,4);len=.7;break;case 14:on=s===14&&(b===bars-1||b%2===1);pitch=degree(6,5);len=1.5;break;case 15:on=[1,7,10,15].includes(s)&&hit(.55);pitch=60;len=.45;break;}
if(on)tracks[i].notes.push({step,pitches:Array.isArray(pitch)?pitch:[pitch],vel,len:Math.min(len,steps-step-.15),micro:i===0?0:n(-2,2)/100});}}}
for(let i=0;i<16;i++)if(!tracks[i].notes.length)tracks[i].notes.push({step:i%16,pitches:[degree(0,4)],vel:65,len:.5,micro:0});
return {version:1,seed,keySelection,harmonyScale,genre:opts.genre,bpm,bars,steps,complexity,swing,root:notes[root],tracks,sections:sections.map(x=>({...x,tracks:[...x.tracks]}))};}
function sectionNotes(song,i,section){return section!=null&&song.sections[section]?.notes? song.sections[section].notes[i]:song.tracks[i].notes;}
function timedNotes(song,i,section){
 const ns=sectionNotes(song,i,section),clock=song.sections[section]?.clocks?.[i];
 if(!clock)return ns;
 const {steps,speed}=clock;
 if(!Number.isInteger(steps)||steps<2||steps>song.steps||![.125,.25,.5,.75,1,1.5,2].includes(speed))throw Error('Invalid local track clock');
 const result=[];
 for(let start=0;start<song.steps*speed;start+=steps){
  for(const n of ns){
   if(n.step>=steps)throw Error('Trig outside local track length');
   if(start+n.step<song.steps*speed)result.push({...n,step:(start+n.step)/speed,
    // SYXGRID H147 (emulator): only grid placement scales with track
    // speed. LEN stays in pattern sixteenths. Hardware check pending.
    at:(start+n.step+(n.step%2?song.swing/100:0)+n.micro)/speed});
  }
 }
 return result;
}
function events(song,section=null,muted=[],mod=true,cycle=0){
 const native=root.ForgeNative||(typeof require==='function'?require('./native'):null);
 const gate=native?.gateSteps??(steps=>steps);
 let events=[], active=section!==null&&section!==undefined?song.sections[section].tracks:null;const add=(t,data)=>events.push({t,data});song.tracks.forEach((tr,i)=>{if(muted.includes(i)||active&&!active.includes(i))return;let ch=i, prior=new Map();for(const note of [...timedNotes(song,i,section)].sort((a,b)=>a.step-b.step)){let t=Math.max(0,note.at??note.step+(note.step%2?song.swing/100:0)+note.micro);let end=Math.min(song.steps-.015,t+gate(note.len));if(end<=t)continue; if(mod&&tr.mod&&note.step%2===0){let v=clamp(tr.cc[16]+Math.sin(note.step/song.steps*Math.PI*2+tr.phase+cycle*.43)*tr.mod);add(t,[0xb0+ch,16,v]);}for(const p of note.pitches){let old=prior.get(p);if(old&&old.t>=t)old.t=Math.max(0,t-.001);add(t,[0x90+ch,p,note.vel]);let off={t:end,data:[0x80+ch,p,0]};events.push(off);prior.set(p,off);}}});return events;}
// Stable time sorting; note-offs before ons at an identical timestamp.
function ordered(song,section,muted,mod,cycle){return events(song,section,muted,mod,cycle).sort((a,b)=>a.t-b.t||((a.data[0]&240)===128?0:1)-((b.data[0]&240)===128?0:1));}
function midi(song,arranged=false,includeCC=false){const u32=x=>[(x>>>24)&255,(x>>>16)&255,(x>>>8)&255,x&255],u16=x=>[(x>>>8)&255,x&255],txt=s=>Array.from(new TextEncoder().encode(s)),vlq=x=>{let a=[x&127];while(x>>=7)a.unshift((x&127)|128);return a;};const chunk=(id,b)=>[...txt(id),...u32(b.length),...b], tempo=Math.round(60000000/song.bpm), ppq=480, ticks=120, end=[0xff,0x2f,0];let out=[...chunk('MThd',[...u16(1),...u16(17),...u16(ppq)]),...chunk('MTrk',[0,0xff,0x51,3,(tempo>>16)&255,(tempo>>8)&255,tempo&255,0,0xff,0x58,4,4,2,24,8,0,...end])];let es=[], offset=0, cycle=0;const blocks=arranged?song.sections.map((s,i)=>[i,s.loops]):[[song.sections[1]?.notes?1:null,1]];for(const [section,loops] of blocks)for(let l=0;l<loops;l++){for(const e of ordered(song,section,[],includeCC,cycle++))es.push({...e,t:e.t+offset});offset+=song.steps;}
for(let i=0;i<16;i++){const title=txt(i===12?(root.SongState?.role(song,i)||'Upper part'):song.tracks[i].name);let b=[0,0xff,3,...vlq(title.length),...title], last=0;if(includeCC)for(const [cc,v] of Object.entries(song.tracks[i].cc))b.push(0,0xb0+i,+cc,v);for(const e of es){if((e.data[0]&15)!==i)continue;let t=Math.round(e.t*ticks);b.push(...vlq(Math.max(0,t-last)),...e.data);last=t;}b.push(...vlq(Math.max(0,offset*ticks-last)),...end);out.push(...chunk('MTrk',b));}return new Uint8Array(out);}
// Musical algorithms retain their original role order; only this explicit permutation
// maps semantic roles onto hardware tracks. Every track-indexed array travels together.
const order=[0,3,4,5,6,12,15,2,1,7,8,9,10,11,13,14], inverse=layout.map((_,i)=>order.indexOf(i)), layoutId='drums-first-v46';
function relayout(song,physical=true){const isPhysical=song.trackLayout===layoutId;if(isPhysical===physical)return song;const perm=physical?order:inverse, idx=physical?inverse:order, reorder=a=>perm.map(i=>a[i]);
 if(!Array.isArray(song.tracks)||song.tracks.length!==16)throw Error('Invalid song track layout');
 song.tracks=reorder(song.tracks);for(const s of song.sections){s.tracks=s.tracks.map(i=>idx[i]).sort((a,b)=>a-b);if(s.notes)s.notes=reorder(s.notes);}
 if(song.mixLevels)song.mixLevels=reorder(song.mixLevels);if(song.capturedMix?.levels)song.capturedMix.levels=reorder(song.capturedMix.levels);if(song.presetSelection?.tracks)song.presetSelection.tracks=reorder(song.presetSelection.tracks);
 if(song.sidechain?.tracks)song.sidechain.tracks=song.sidechain.tracks.map(i=>idx[i]).sort((a,b)=>a-b);
 // Generated sound names carry their physical track number, including materialized presets.
 song.tracks.forEach((t,i)=>{if(t.recipe&&/^(?:TTW|TF) \d{2} /.test(t.presetName||'')){t.presetName=t.presetName.replace(/^(?:TTW|TF) \d{2} /,'TTW '+String(i+1).padStart(2,'0')+' ').slice(0,16).trimEnd();if(t.presetBytes){const b=Array.from(t.presetBytes);b.fill(0,12,28);Array.from(new TextEncoder().encode(t.presetName)).forEach((v,j)=>b[12+j]=v);t.presetBytes=b;}}});
 if(physical)song.trackLayout=layoutId;else delete song.trackLayout;return song;
}
function canonical(song,fn){const physical=song.trackLayout===layoutId;if(physical)relayout(song,false);try{return fn();}finally{if(physical)relayout(song,true);}}
function migrateSong(song){const actual=song.tracks.map(t=>t.name);if(song.trackLayout===layoutId){if(!actual.every((name,i)=>name===layout[order[i]][0]))throw Error('Invalid drums-first track labels');return song;}if(song.trackLayout||!actual.every((name,i)=>name===layout[i][0]))throw Error('Unrecognized saved track layout');return relayout(song,true);}
root.Forge={timedNotes,degree:root.ForgeHarmony.degree,roots:notes,sectionNotes,genres,layout:order.map(i=>layout[i]),legacyLayout:layout,order,inverse,layoutId,relayout,canonical,migrateSong,generate:opts=>relayout(generate(opts),true),events:ordered,midi,clamp};if(typeof module!=='undefined')module.exports=root.Forge;
})(typeof window!=='undefined'?window:globalThis);

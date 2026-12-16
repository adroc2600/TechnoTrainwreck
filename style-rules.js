/* One bounded phrase pass, only on a freshly assigned physical layout.
 * No preset writes or new native fields. See Resources/styles.js for the
 * production rationale. Numeric tolerances below are listening prompts. */
(function(root){
'use strict';
const F=root.Forge||require('./engine');
const styles=root.StyleProfiles||(typeof require==='function'?require('./Resources/styles'):null);
const rhythm=root.Rhythms||(typeof require==='function'?require('./Resources/rhythms'):null);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const tag=i=>'T'+String(i+1).padStart(2,'0');
const distinct=items=>new Set(items).size;
const manual=t=>t.keptSound||t.presetSelection?.reason==='Manual role override';

// At faster tempi shorten the decays before the editor applies the
// existing machine guards. These are small control deltas, not milliseconds.
function contour(song,base){
 const profile=styles[song.genre];
 if(!profile||!base)return base;
 const amount=Math.round(profile.phrasing.tempoTrim*clamp((song.bpm-profile.bpm)/(profile.range[1]-profile.bpm),0,1));
 if(!amount)return base;
 return {...base,body:Math.max(55,base.body-amount),closed:base.closed-Math.ceil(amount/2),
  open:base.open-amount,bass:{...base.bass,decay:base.bass.decay-amount}};
}

function shape(song){
 const p=styles[song.genre];
 if(!p||song.trackLayout!=='drums-first-v46'||song.soundSourceSwapDraft||song.soundSourceSwap||
   song.acidComparison||song.phraseComparison||song.detroitComparison||song.sections.length!==6||
   !song.sections.every(s=>s.notes?.length===16))return song;
 const {pulse,cadence,contrast,gateTrim,topTrim}=p.phrasing;
 const {steps,tracks}=song;
 const initial=song.sections.map(s=>({
  hats:new Map(s.notes[2].map(n=>[n.step,n.vel])),low:s.notes[7].map(n=>n.len)
 }));
 const changes=[];
 for(const [k,section] of song.sections.entries()){
  const rows=section.notes,hats=rows[2],foreground=new Set(rows[p.hook].map(n=>n.step));
  const low=rows[7],ends=k===3||k===5;
  const limit=k===3&&p.rule==='pressure'?steps-4:steps;
  const changesHere={accents:0,shortened:0,omitted:0,pickup:0};
  changes.push(changesHere);
  // Treat a gap after a prominent strike as the answer. Soften coincidences
  // instead of trying to make every attack stand out by raising its level.
  for(const n of hats){
   const bar=Math.floor(n.step/16);
   const phase=cadence==='rotate'?bar%3:0;
   const accent=pulse.includes((n.step+phase)%16)||foreground.has(n.step-1);
   const last=n.step>=limit-8;
   const slope=last&&ends?(cadence==='rise'&&k===3?1:-1)*(8+n.step-limit)/7:0;
   const delta=foreground.has(n.step)?-contrast:Math.round(contrast*((accent ? .6 : -.3)+slope));
   const vel=clamp(n.vel+delta,25,109);
   n.vel=vel;
  }
  // Do not move a kick, foreground note, bass, lock or any T13 input.
  // The pickup is written, never a claimed conditional trig or retrig.
  if(k===3&&hats.length){
   if(cadence==='cut'){
    const last=hats.at(-1);
    if(hats.length>1&&last.step>=limit-4&&last.cutoffLock==null)hats.pop();
   }else if(['late','rush','rotate'].includes(cadence)){
    const busy=new Set(rows.flat().map(n=>n.step));
    const offsets=cadence==='rush'?[2,1,3]:cadence==='rotate'?[3,1,2,5]:[1,3,2,4];
    const gap=offsets.map(n=>limit-n).find(step=>!busy.has(step));
    if(gap!==undefined){
     hats.push({step:gap,vel:cadence==='rush'?83:63,len:.25,micro:0,pitches:[60]});
     hats.sort((a,b)=>a.step-b.step);changesHere.pickup=gap+1;
    }
   }
  }
  // Keep the 303 articulation intact. Elsewhere separate supporting bass
  // from the next answer and from the pickup into the following bar.
  if(gateTrim)for(const [j,n] of low.entries()){
   const turn=foreground.has(n.step+1)||(!low[j+1]||Math.floor(n.step/16)!==Math.floor(low[j+1].step/16));
   if(!turn)continue;
   if(!rhythm)n.len=Math.min(n.len,Math.max(.3125,n.len-gateTrim/16));
   n.vel=clamp(n.vel-(k===4?2:Math.ceil(contrast/2)),1,127);
  }
 }
 const trims=[];
 if(song.soundSource!=='captured'&&song.mixLevels&&topTrim){
  for(const i of [2,3]){
   if(manual(tracks[i])||!song.mixLevels[i]||!song.sections.some(s=>s.notes[i].length))continue;
   song.mixLevels[i]=Math.max(1,song.mixLevels[i]-topTrim);
   trims.push(i);
  }
 }
 rhythm?.shape(song,p);
 for(const i of [2,7]){
  const section=song.sections[1].notes[i].length?song.sections[1]:song.sections.find(s=>s.notes[i].length);
  tracks[i].notes=structuredClone(section?.notes[i]||[]);
 }
 for(const [k,{notes}] of song.sections.entries()){
  const {hats,low}=initial[k],change=changes[k];
  change.shortened=notes[7].filter((n,j)=>n.len<low[j]).length;
  change.accents=notes[2].filter(n=>hats.has(n.step)&&hats.get(n.step)!==n.vel).length;
  change.omitted=[...hats.keys()].filter(step=>!notes[2].some(n=>n.step===step)).length;
  if(!notes[2].some(n=>n.step+1===change.pickup))change.pickup=0;
 }
 song.stylePhrasing={rule:p.rule,changes,trims};
 return song;
}

function matches(p,rows,patterns,song){
 const hook=rows[p.hook],bass=rows[7],low=rows[8],upper=rows[6];
 const first=hook.filter(n=>n.step<16),at=(row,n)=>row.some(x=>x.step===n.step);
 const pitches=row=>row.flatMap(n=>n.pitches);
 const short=hook.every(n=>n.len<=1);
 const backbeat=rows[1].some(n=>n.step%8===4);
 // A sparse arrangement can withhold T07 until Build or Peak.
 const alternates=patterns.some(r=>r[6].some(n=>!at(r[4],n))&&r[4].some(n=>!at(r[6],n)))&&
  patterns.every(r=>r[6].every(n=>!at(r[4],n)||n.vel<=44));
 const bassMoves=distinct(bass.filter((n,j)=>!j||Math.floor(n.step/16)!==Math.floor(bass[j-1].step/16)).map(n=>n.pitches[0]%12))>1;
 const chord=hook.some(n=>n.pitches.length>=2),held=chord&&first.some(n=>n.len>=8);
 switch(p.rule){
  case 'acid':return distinct(pitches(hook))>1&&hook.some(n=>n.len>1)&&hook.some(n=>n.len<1)&&
    Math.max(...hook.map(n=>n.vel))-Math.min(...hook.map(n=>n.vel))>=20&&
    (!song.tracks[7].acidVoice||distinct(hook.map(n=>n.cutoffLock))>1);
  case 'keys':return first.length>=2&&bass.length&&bass.every(n=>!at(hook,n))&&
    first[0].pitches[0]%12===bass[0].pitches[0]%12;
  case 'hammer':return short&&first.length===2&&(!!bass.length!==!!low.length);
  case 'echo':{
   const b=song.tracks[p.hook].presetBytes;
   const captured=song.soundSource==='captured';
   const returns=k=>captured?song.capturedMix?.fx?.[k]?.[0]:song.kitFX?.[k];
   return first.length===2&&(song.bars===1||hook.filter(n=>n.step>=16&&n.step<32).length===1)&&
    (!b||b[28+93*2]>0)&&returns('feedback')>0&&returns('delayVolume')>0;
  }
  case 'organ':return first.length===4&&short&&distinct(pitches(hook))>1;
  case 'orbit':return hook.length===5*song.bars&&hook.every((n,j)=>n.pitches[0]===first[j%5].pitches[0]&&
    (n.vel>80)===(j%4===0));
  case 'forge':return first.length>=3&&short&&hook.some(n=>n.step%4)&&distinct(hook.map(n=>n.vel))>1;
  case 'point':return short&&first.length===2&&distinct(pitches(hook))<=2&&!rows[12].length;
  case 'theme':return distinct(pitches(hook))>=2&&bass.length&&(song.bars===1||bassMoves);
  case 'air':return held&&rows[0].length===song.bars*2;
  case 'bleep':return short&&Math.min(...pitches(hook))>=72&&bass.length&&Math.max(...pitches(bass))<60;
  case 'break':return backbeat&&rows[0].some(n=>n.step%4)&&(song.bars===1||rows[1].some(n=>n.vel<60));
  case 'depth':return first.length===3&&bass.length&&patterns.some(rows=>rows[11].some(n=>n.len>=4));
  case 'robot':return rows[0].some(n=>n.step%4)&&bass.some(n=>n.pitches[0]>=48)&&bass.every(n=>!at(hook,n));
  case 'roll':return alternates&&first.length===5&&hook.some(n=>n.step%4);
  case 'drive':return alternates&&first.length>=8&&short&&(bass.length||low.length);
  case 'tom':return alternates&&first.length===6&&upper.every(n=>!at(hook,n));
  case 'shadow':return first.length===3&&first[0].pitches[0]===first[2].pitches[0]&&
    first[1].pitches[0]-first[0].pitches[0]===song.harmonyScale?.notes[1];
  case 'pressure':return patterns[3]?.flat().every(n=>n.step<song.steps-4)&&
    patterns[4]?.[p.hook].length&&song.sections[3].loops===1;
  case 'progress':return first.length>=5&&bass.length&&(song.bars===1||bassMoves);
  case 'veil':return held&&rows[0].length===song.bars*4;
 }
 return false;
}

function validate(song,{muted=[]}={}){
 const p=styles[song.genre],issues=[],observations=[],metrics={};
 const result={issues,observations,metrics};
 const warn=(code,message,track,pattern)=>{
  if(!issues.some(i=>i.code===code&&i.track===track))issues.push({code,message,track,pattern});
 };
 if(!p||!song.sections?.length){warn('profile','Select a supported profile and at least one pattern.');return result;}
 const excluded=new Set(muted);
 const patterns=song.sections.map(sec=>song.tracks.map((t,i)=>excluded.has(i)||!sec.tracks.includes(i)?[]:sec.notes?.[i]||t.notes||[]));
 const groove=patterns[1]||patterns[0],hook=groove[p.hook];
 const comparison=song.acidComparison||song.detroitComparison||song.phraseComparison||song.genreCore?.phrase?.grooveOnly;
 const levels=song.soundSource==='captured'?song.capturedMix?.levels:song.mixLevels;
 const round=ns=>new Set(ns.map(n=>n.step)),drums=groove.slice(1,7).flat();
 const kick=groove[0],notes=groove.flat(),vel=hook.map(n=>n.vel);
 const active=song.tracks.map((_,i)=>patterns.some(rows=>rows[i].length));
 const low=groove[7].length?7:8;
 const voices=(i,n)=>n.pitches.length*(song.tracks[i].voiceUnison?.enabled?song.tracks[i].voiceUnison.amount:1);
 const rootNote=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root);
 let maxVoices=0,transitions=0;
 if(song.bpm<p.range[0]||song.bpm>p.range[1])warn('tempo','Tempo lies outside the profile’s suggested '+p.range.join('–')+' BPM range.');
 if(song.swing<0||song.swing>30||Math.abs(song.swing-p.swing)>15)warn('swing','Compare the chosen swing with the profile default at the same tempo.');
 const count=p.kick==='half'?2:4;
 if(!kick.length||(p.kick==='broken'?!kick.some(n=>n.step%4):
   kick.length!==count*song.bars||kick.some((n,j)=>n.step!==j*16/count)))
  warn('pulse','Check T01 against the intended '+(p.kick==='broken'?'broken kick pattern':count+' attacks per bar')+'.',0);
 if(!groove[low].length)warn('anchor','No low reply accompanies the main pulse.');
 if(!hook.length)warn('hook',tag(p.hook)+' has no foreground input in this pattern.',p.hook);
 else if(!comparison&&!matches(p,groove,patterns,song))warn('identity',p.failure,p.hook);
 if(hook.length&&!comparison&&song.complexity>0&&song.tracks[p.hook].melodicDesign?.filterLock&&
   song.designMethod==='native-seeded'&&!song.soundSourceSwap&&!hook.some(n=>Number.isInteger(n.cutoffLock)))
  warn('motion',tag(p.hook)+' has no cutoff accents. Compare its velocity changes before adding movement.',p.hook);
 if(!drums.length||distinct(drums.map(n=>n.vel))<2)warn('groove','Listen for a stronger and a lighter drum answer.');
 if(drums.length>song.steps*2)warn('density','Check dense percussion for masking at lower volume.');
 const scale=song.harmonyScale?.notes;
 for(const [i,t] of song.tracks.entries())if(active[i]){
  const id=tag(i),arp=t.presetBytes?.[331],u=t.voiceUnison;
  if(levels?.[i]===0)warn('silent',id+' has note data but zero mixer level.',i);
  if((i===0||i===7||i===8)&&u?.enabled)warn('unison',id+' spends extra voices on the low end.',i);
  if(arp&&i!==12)warn('arp',id+' carries an arpeggiator mode outside the designated T13 role.',i);
  if(t.nativeArp&&!arp)warn('arp',id+' has an arp plan without an enabled native mode.',i);
  if(i===12&&arp&&!patterns.some(rows=>rows[i].some(n=>n.pitches.length>1)))
   warn('arp','Check T13 for single-pitch input before expecting a chord cycle.',i);
  if([7,9,10,11,12].includes(i)&&t.machine==='FM Drum')warn('machine',id+' uses a drum machine for a pitched role. Audition its tuning.',i);
 }
 if(levels?.[low]>levels?.[0]+12&&p.rule!=='acid')warn('balance','Compare the low reply with the kick at matched monitor gain.',low);
 for(const [k,rows] of patterns.entries()){
  const all=rows.flat(),events=[];
  const repeated=new Map();
  for(const [i,row] of rows.entries())if(row.length>=4){
   const key=row.map(n=>[n.step,n.pitches,n.len].join('.')).join('/');
   if(repeated.has(key))warn('doubling',tag(i)+' doubles the written rhythm and pitches on '+tag(repeated.get(key))+'. Check whether the second layer adds definition.',i,k);
   repeated.set(key,i);
  }
  if(!all.length)warn('empty','Pattern '+(k+1)+' has no active attacks.',undefined,k);
  if(rows[7].length&&rows[8].length)warn('layers','Check T08 and T09 for competing low voices.',8,k);
  if(rows[8].length&&song.rumbleDesign&&rows[8].some(n=>!rows[0].some(q=>q.step+1===n.step)))
   warn('tail','Check the low reply against the active kick positions.',8,k);
  for(const [i,row] of rows.entries())for(const n of row){
   if(Math.abs(n.micro)>.125&&!(i===2&&rhythm?.writtenOffset(song,row,n))||song.genreCore?.phrase?.rigid&&n.micro)
    warn('timing',tag(i)+' has unusual displacement. Check the grid and swing together.',i,k);
   if(scale&&[7,9,10,11,12,13].includes(i)&&n.pitches.some(x=>!scale.includes((x-rootNote+120)%12)))
    warn('pitch',tag(i)+' has a pitch outside the selected scale. Listen for an intentional passing tone.',i,k);
   if(n.cutoffLock!=null&&(n.cutoffLock<0||n.cutoffLock>127))warn('lock',tag(i)+' has a cutoff outside the mapped range.',i,k);
   }
  for(const [i,row] of rows.entries())if(row.length)for(const n of F.timedNotes(song,i,k)){
   const v=voices(i,n);
   events.push([n.step,v],[n.step+n.len,-v]);
  }
  let live=0;
  for(const [,delta] of events.sort((a,b)=>a[0]-b[0]||a[1]-b[1]))maxVoices=Math.max(maxVoices,live+=delta);
  if(!k||comparison)continue;
  const prev=patterns[k-1];
  if(!rows.some((row,i)=>row.some(n=>prev[i].some(q=>q.step===n.step&&String(q.pitches)===String(n.pitches)))))
   warn('continuity','Check pattern '+(k+1)+' for a missing shared attack.',undefined,k);
  if(JSON.stringify(prev)===JSON.stringify(rows))warn('variation','Adjacent patterns have identical notes. Consider a change of accent.',undefined,k);
  else transitions++;
 }
 if(maxVoices>16)warn('voices','Written gates may exceed the shared sixteen voices. Audition releases and unison.');
 Object.assign(metrics,{maxVoices,transitions,hookStarts:hook.length,kickStarts:kick.length,occupied:round(notes).size});
 observations.push(tag(p.hook)+' contributes '+hook.length+' foreground attacks'+(vel.length?' at velocity '+Math.min(...vel)+'–'+Math.max(...vel):'')+'.',
  'The main pattern uses '+round(notes).size+' of '+song.steps+' start positions. T01 supplies '+kick.length+' attacks.',
  'The busiest written overlap is '+maxVoices+' voices counting chord input and unison. This estimate excludes release tails, timing shifts and the arp’s output rhythm.');
 if(!comparison)observations.push(transitions+' of '+(patterns.length-1)+' transitions change note, timing or lock data.');
 return result;
}
root.StyleRules={shape,validate,contour};
if(typeof module!=='undefined')module.exports=root.StyleRules;
})(typeof window!=='undefined'?window:globalThis);

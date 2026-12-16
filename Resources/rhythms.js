/* One step is a sixteenth. Onsets and gates are independent. Odd cycles
 * and quick answers use ordinary trigs inside the existing pattern length. */
(function(root){
'use strict';
const styles=root.StyleProfiles||(typeof require==='function'?require('./styles'):null);
const plan=(bass,lead,cycle,turn,goal)=>({bass,lead,cycle,turn,goal});
const profiles={
 'Acid Techno':plan(null,[.375,.625],3,'lift','Leave the short and linked bass notes exposed. Let a clipped upper reply and a light backbeat pickup mark the turn.'),
 Detroit:plan([.625,1.5],[.5,1.5],3,'lift','Trade syncopated bass and keys against a steady kick. Leave a pocket before each reply.'),
 'Hard Techno':plan([.375,.75],[.25,.5],4,'rush','Keep the low end clipped under the quarter pulse and accelerate the closed hats into the change.'),
 'Dub Techno':plan([1.5,3],[.5,.75],0,'space','Hold the bass towards the next kick. Leave room after isolated chord stabs for delay repeats.'),
 'Classic Techno':plan([.625,1],[.5,.875],3,'lift','Alternate short organ cuts with a longer answer and let the backbeat lead into the turn.'),
 'Hypnotic Techno':plan([.75,1.5],[.375,.75],5,'orbit','Keep the five-note motif stable while a separate percussion pulse moves across the beat.'),
 'Industrial Techno':plan([.5,.875],[.375,.5],7,'rush','Use short metallic impacts and a seven-step accent cycle around the low pulse.'),
 'Minimal Techno':plan([.5,1.25],[.25,.5],0,'space','Set two clipped gestures against a quiet gap. Keep the backbeat light and the space audible.'),
 'Melodic Techno':plan([.875,1.5],[1,3],4,'lift','Let a longer lead note answer a short pickup over the changing bass roots.'),
 'Ambient Techno':plan([2,4],[2,4],0,'space','Stretch the harmony across the half-time kick and leave the top of the bar sparse.'),
 'Bleep Techno':plan([1,2.5],[.25,.375],3,'space','Contrast very short high bleeps with low notes that fill the spaces around the kick.'),
 'Breakbeat Techno':plan([.375,1],[.375,.875],3,'three','Follow the displaced kick with a clipped low reply. Let the hats break away from the backbeat.'),
 'Deep Techno':plan([1.125,2],[.75,2],0,'space','Give the bass and sustained harmony room to overlap around a sparse three-note response.'),
 'Electro-Techno':plan([.5,.875],[.375,.75],4,'grid','Fit the octave bass between robotic lead attacks and keep the broken pulse clear.'),
 Hardgroove:plan([.375,.75],[.375,.625],3,'three','Keep the two hand percussion lines interlocked. Answer their accents with a short hat turn.'),
 Schranz:plan([.25,.5],[.25,.375],4,'rush','Keep the driving percussion short, then push a compact hat run into the transition.'),
 'Tribal Techno':plan([.625,1],[.5,.875],7,'three','Let high and low drums trade positions while a three-part answer cuts across the pulse.'),
 'Dark Techno':plan([.625,1.25],[.5,1.5],5,'space','Alternate a brief low motif with a held resolution and cut a gap in the upper rhythm.'),
 'Peak Time Techno':plan([.5,1],[.5,1],4,'rush','Increase the subdivision before the build drops out. Keep the final beat free of attacks.'),
 'Progressive Techno':plan([1,1.5],[.75,2],3,'lift','Shape the longer motif with held phrase endings and a restrained pickup into the next harmony.'),
 'Ethereal Techno':plan([1.25,2.5],[1.5,3],0,'space','Let held chords span the pulse while the upper percussion leaves space for their tails.')
};

const swingTicks=s=>Math.round(s.swing*24/100);
// Compensate for odd-step swing in the existing timing model. At higher
// swings the third triplet would fall outside the editor's half-step bound.
function turnNotes(s,kind){
 const late=swingTicks(s);
 if(kind==='three'&&late<=4)return [[0,0,83],[1,8-late,51],[3,-8-late,69]];
 if(kind==='rush')return [[1,12-late,45],[2,0,76],[3,0,59]];
 return [[0,0,74],[1,0,47],[2,0,69],[3,0,55]];
}
function writtenOffset(s,row,n){
 if(!n.micro||Math.abs(n.micro)>.5)return false;
 const base=n.step-n.step%4;
 return ['three','rush'].some(kind=>turnNotes(s,kind).every(([step,ticks])=>
  row.some(q=>q.step===base+step&&q.micro===ticks/24))&&
  turnNotes(s,kind).some(([step,ticks])=>n.step===base+step&&n.micro===ticks/24));
}
const hit=(from,step,vel,ticks=0)=>({step,pitches:[...from.pitches],vel,len:.25,micro:ticks/24});
function answer(s,p,rows,k,plan){
 const hats=rows[2],claps=rows[1],perc=rows[4],limit=s.steps-(k===3&&p.rule==='pressure'?4:0);
 const {cycle,turn}=plan;
 // Open the long half of each dub bass pair just after the kick.
 // Leave the second attack in place as a contrasting shorter answer.
 if(p.rule==='echo')for(const n of rows[7]){
  const start=n.step-n.step%8;
  if([2,3].includes(n.step%8)&&n.cutoffLock==null&&rows[0].some(q=>q.step===start)&&
     !rows[7].some(b=>b.step<n.step&&b.step>start))n.step=start+1;
 }
 // Accent phase continues over bar lines. Preserve the actual foreground
 // velocities and any quiet intentional doubles on the companion track.
 if(cycle&&p.hook!==4)for(const n of perc){
  const phase=n.step%cycle;
  n.vel=Math.max(25,Math.min(112,n.vel+(phase===1?7:phase===0?-5:0)));
 }
 if(k!==3&&k!==4)return;
 if(turn==='orbit'&&k===4&&perc.length&&!perc.some(n=>n.cutoffLock!=null)){
  const start=perc[0].step%cycle,src=perc[0],line=[];
  for(let step=start;step<limit;step+=cycle){
   if(!rows[6].some(n=>n.step===step))line.push(hit(src,step,step%4===0?48:69));
  }
  if(line.length)rows[4]=line;
 }
 if(!hats.length)return;
 if(turn==='space'&&k===3&&hats.length>2){
  const j=hats.findIndex(n=>n.step>=limit-6&&n.cutoffLock==null);
  if(j>=0)hats.splice(j,1);
 }
 if(['lift','three'].includes(turn)&&claps.length&&s.complexity>=25){
  const taken=new Set([...claps,...rows[p.hook],...rows[0],...perc].map(n=>n.step));
  const gap=[7,5,3].map(j=>limit-j).find(step=>!taken.has(step));
  if(gap!==undefined){
   claps.push(hit(claps[0],gap,k===3?43:36));
   claps.sort((a,b)=>a.step-b.step);
  }
 }
 if(!['three','rush','grid'].includes(turn)||s.complexity<50||s.genreCore?.phrase?.rigid)return;
 // Reserve one beat ahead of the final pickup. The open hat, existing
 // locks and the transition's last beat all take priority over ornaments.
 const kind=k===4&&s.complexity>=75?turn:'grid',fill=turnNotes(s,kind);
 for(let base=limit-8;base>=Math.max(0,limit-16);base-=4){
  const inBeat=n=>n.step>=base&&n.step<base+4;
  if(hats.some(n=>inBeat(n)&&n.cutoffLock!=null)||rows[3].some(inBeat))continue;
  rows[2]=[...hats.filter(n=>!inBeat(n)),...fill.map(([d,t,v])=>hit(hats[0],base+d,v,t))]
   .sort((a,b)=>a.step-b.step);
  break;
 }
}

// Use the mapped AMP and send controls of the actual patch, or the same
// controls from its unbound scratch recipe. A fixed AHD hit can ignore LEN.
function articulation(track){
 const control=id=>{
  const x=track.presetBytes?track.presetBytes[28+2*id]:track.recipe?.params?.[id];
  return Number.isInteger(x)&&x>=0&&x<=127?x:undefined;
 };
 const gated=control(97)===1||control(97)===0&&control(88)===127;
 return {slow:gated&&control(87)>=20,tail:gated&&control(91)>=36||control(93)>=60||control(94)>=72};
}
function duration(s,p,plan,i,k,j,n,env){
 const strong=j%2===0,open=k===2||k===5;
 const pair=([short,long])=>strong||open?long:short;
 if(i===1)return n.vel<60 ? .25 : .5;
 if(i===2)return n.vel>=76 ? .375 : .25;
 if(i===3)return s.bpm>=145||env.tail ? .5 : strong?1:.75;
 if(i<7)return i===5 ? .3125 : strong ? .5 : .25;
 if(i===7)return p.rule==='echo'&&n.step%8===1?plan.bass[1]:pair(plan.bass);
 if(i===11||i===13)return (p.rule==='air'||open||env.slow)?16:strong?12:8;
 if(i===14)return p.rule==='acid' ? .375 : strong ? .5 : .25;
 if(i===15)return open||env.slow?4:1.5;
 if(p.rule==='acid')return pair(plan.lead);
 const target=i===9&&p.hook!==9?pair([.5,1]):pair(plan.lead);
 if(i===9&&p.rule==='keys'&&k===2)return 3;
 if(env.tail&&!env.slow)return Math.min(target,i===9 ? .625 : 1.5);
 if(env.slow&&target>1)return Math.max(target,2);
 return target;
}

// Round down on the native LEN ladder when a kick or another attack
// leaves too little room. Never extend a gate through a pattern boundary.
function bounded(len,limit){
 const value=Math.min(len,limit);
 const unit=value>=8 ? .5 : value>=4 ? .25 : value>=2 ? .125 : 1/16;
 return Math.max(.125,Math.floor(value/unit)*unit);
}
function fitGates(s,indices){
 const p=styles[s.genre],plan=profiles[s.genre];
 if(!plan||!p||s.trackLayout!=='drums-first-v46')return s;
 for(const i of indices){
  if(!s.tracks[i]||[0,8,12].includes(i)||i===7&&p.rule==='acid')continue;
  const t=s.tracks[i],env=articulation(t);
  for(const [k,section] of s.sections.entries()){
   const rows=section.notes,row=rows?.[i];
   if(!row?.length)continue;
   const blockers=i===7?[...rows[0],...(p.rule==='keys'?rows[9]:[])]:i===9&&p.rule==='keys'?rows[7]:[];
   for(const [j,n] of row.entries()){
    const delay=n.micro+(n.step%2?s.swing/100:0);
    let room=Math.min(section.clocks?.[i]?.steps??s.steps,row[j+1]?.step??s.steps)-n.step;
    if(i===7)room-=.125;
    for(const b of blockers)if(b.step>n.step)room=Math.min(room,b.step-n.step-.125);
    let target=duration(s,p,plan,i,k,j,n,env);
    if(i===7){
     const turn=rows[p.hook].some(x=>x.step===n.step+1)||
      Math.floor(n.step/16)!==Math.floor((row[j+1]?.step??s.steps)/16);
     if(turn)target=Math.max(.25,target-p.phrasing.gateTrim/16);
     if(env.tail)target=Math.max(.25,target-.25);
    }
    n.len=bounded(target,room-Math.max(0,delay)+Math.min(0,row[j+1]?.micro||0));
   }
  }
  const row=s.sections[1]?.notes?.[i]?.length?s.sections[1].notes[i]:s.sections.find(sec=>sec.notes?.[i]?.length)?.notes[i];
  t.notes=structuredClone(row||[]);
 }
 return s;
}
// Keep trigs in local step coordinates. Compress even pad entrances onto
// half-speed steps, keeping the harmony aligned to its original master beat.
// A slow pad may hold through the space previously left between attacks.
function clocks(s,section,k){
 const {notes}=section;
 const set=(i,steps,speed)=>{
  section.clocks??=Array(16).fill(null);
  section.clocks[i]={steps,speed};
 };
 if(['Ambient Techno','Deep Techno','Progressive Techno','Melodic Techno','Ethereal Techno'].includes(s.genre)){
  for(const i of [11,13]){
   const row=notes[i];
   if(row.length&&row.every(n=>n.step%4===0&&!n.micro)&&!(k===1&&s.genreCore?.phrase?.track===i)){
    for(const n of row)n.step/=2;
    set(i,s.steps/2,.5);
   }
  }
 }
 if(k!==4)return;
 // Three five-step accents make one local cycle against the four-beat kick.
 // Only loop the cell when this reproduces the intended interlock exactly.
 const perc=notes[4];
 if(s.genre==='Hypnotic Techno'&&perc.length&&perc.every((n,j)=>n.step===perc[0].step+5*j&&n.cutoffLock==null)
    &&perc.at(-1).step+5>=s.steps){
  notes[4]=perc.filter(n=>n.step<15);
  set(4,15,1);
 }
 // Accelerate only a sparse supporting line. Dense drum exchanges and
 // foreground riffs keep their written pacing.
 const extra=notes[6];
 if(['Schranz','Hard Techno','Industrial Techno'].includes(s.genre)&&s.complexity>=75&&
    extra.length&&extra.length<=3*s.bars&&extra.every(n=>n.cutoffLock==null))
  set(6,s.steps,2);
}
function shape(s,p){
 const plan=profiles[s.genre];
 if(!plan)return s;
 for(const [k,section] of s.sections.entries()){
  answer(s,p,section.notes,k,plan);
  clocks(s,section,k);
 }
 return fitGates(s,s.tracks.keys());
}
const api={profiles,shape,fitGates,writtenOffset};
root.Rhythms=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

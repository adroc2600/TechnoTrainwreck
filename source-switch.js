'use strict';
// Rebuild sound settings from a clean, deterministic baseline, then restore the
// current composition. Do not run a generator over the user's edited notes.
(function(root){
function swap(current,assign,{soundSeed,keep=[]}={}){
 const kept=new Set(keep);
 for(const i of kept)if(!Number.isInteger(i)||i<0||i>=16||!current.tracks[i]?.presetBytes)throw Error('Keep Sound requires an assigned native patch on each selected track');
 const F=root.Forge||(typeof require==='function'?require('./engine'):null);
 const next=F.generate({genre:current.genre,bpm:current.bpm,bars:current.bars,complexity:current.complexity,swing:current.swing,seed:current.seed,retainKey:current});
 if(soundSeed!==undefined){if(!Number.isInteger(soundSeed)||soundSeed<0||soundSeed>0xffffffff)throw Error('Invalid sound seed');next.soundSeed=soundSeed;}
 next.soundRerollPrevious=current.tracks.map(t=>({seed:t.nativeDesign?.seed||t.presetName,machine:t.machine,variant:t.soundVariant,timbre:soundSeed===undefined?undefined:coreData(t)}));
 next.soundSourceSwapDraft=true; if(current.harmonyScale)next.harmonyScale=structuredClone(current.harmonyScale);else delete next.harmonyScale;
 assign(next); delete next.soundSourceSwapDraft; delete next.soundRerollPrevious; // Throws before touching the current song if a source is unavailable.
 const clean=notes=>structuredClone(notes||[]).map(n=>{delete n.cutoffLock;return n;});
 const withLocks=(notes,reference)=>{const locks=new Map((reference||[]).filter(n=>Number.isInteger(n.cutoffLock)).map(n=>[n.step,n.cutoffLock]));return clean(notes).map(n=>{if(locks.has(n.step))n.cutoffLock=locks.get(n.step);return n;});};
 // Do not overlay Intro/Build/etc. locks on six copies of the same Groove.
 // A kept comparison track gets its original automation back below.
 const grooveOnly=current.phraseComparison||current.genreCore?.phrase?.grooveOnly;
 const generatedSections=grooveOnly?[]:next.sections;
 next.sections=structuredClone(current.sections).map((sec,k)=>{
   if(sec.notes)sec.notes=sec.notes.map((ns,i)=>withLocks(ns,generatedSections[k]?.notes?.[i]));
   if(sec.transitionNote)sec.transitionNote='Original arrangement retained during sound-source change; audition the new sound palette and transitions.';
   return sec;
 });
 next.tracks.forEach((t,i)=>{t.notes=withLocks(current.tracks[i].notes,grooveOnly?[]:t.notes);});
 if(current.sidechain)next.sidechain=structuredClone(current.sidechain);
 if(current.composition)next.composition=structuredClone(current.composition);
 if(current.genreCore)next.genreCore=structuredClone(current.genreCore);else delete next.genreCore;
 next.root=current.root;
 if(current.keySelection)next.keySelection=structuredClone(current.keySelection);
 if(current.arpDecision)next.arpDecision=structuredClone(current.arpDecision);else delete next.arpDecision;
 if(current.harmonyChords)next.harmonyChords=structuredClone(current.harmonyChords);else delete next.harmonyChords;
 if(current.arpPlan)next.arpPlan=structuredClone(current.arpPlan);else delete next.arpPlan;
 if(Number.isInteger(current.arpInputTrack))next.arpInputTrack=current.arpInputTrack;else delete next.arpInputTrack;
 if(next.transitionDesign)next.transitionDesign={...next.transitionDesign,why:'Existing sequence and arrangement retained exactly; new sound-specific filter locks are applied only on matching steps. Audition transitions with the new palette.'};
 if(next.productionStudy)next.productionStudy.goal+=' Sound source swapped on the existing composition; no note, timing, velocity or arrangement changes. New source may need register, articulation or rumble timing adjustments by ear.';
 if(next.rumbleDesign)next.rumbleDesign.why+=' Existing trigs were retained during the source swap; check their timing against the kick.';
 // Keep exact current native sounds and their sound-specific automation. Shared FX follow the selected source.
 const oldLevels=current.soundSource==='captured'?current.capturedMix?.levels:current.mixLevels;
 const newLevels=next.soundSource==='captured'?next.capturedMix?.levels:next.mixLevels;
 for(const i of kept){
   const old=current.tracks[i],fresh=next.tracks[i];
   if(!fresh.presetBytes||fresh.presetVersion!==old.presetVersion)throw Error('Kept sound T'+String(i+1).padStart(2,'0')+' is incompatible with the selected source/firmware. Unlock it first.');
   next.tracks[i]=structuredClone(old);next.tracks[i].keptSound=true;
   if(current.genreCore?.phrase&&next.presetSelection?.tracks)next.presetSelection.tracks[i]=next.tracks[i].presetSelection;
   if(Number.isInteger(oldLevels?.[i])&&newLevels)newLevels[i]=oldLevels[i];
   for(let k=0;k<next.sections.length;k++)if(next.sections[k].notes&&current.sections[k].notes)next.sections[k].notes[i]=structuredClone(current.sections[k].notes[i]);
 }
 // A retained T09 may be a library sound. Never apply a fresh generated
 // rumble recipe to that source or a substituted patch to a retained tail.
 const tail=next.sections.some(sec=>sec.tracks.includes(8)&&sec.notes?.[8]?.length);
 const manualTail=next.tracks[8].presetSelection?.reason==='Manual role override';
 if(!tail||manualTail||next.designMethod!=='native-seeded')delete next.rumbleDesign;
 else if(kept.has(8)){
   if(current.rumbleDesign)next.rumbleDesign=structuredClone(current.rumbleDesign);
   else delete next.rumbleDesign;
 }else if(!next.rumbleDesign&&(current.genreCore?.phrase||current.rumbleDesign||next.genre==='Acid Techno'&&next.tracks[8].presetSelection?.rumbleSubstitute)){
   throw Error('No compatible T09 source for the retained sequence. Keep T09 or select a manual override.');
 }
 if(next.transitionDesign)next.transitionDesign.sharedFX=!!next.rumbleDesign;
 if(tail&&next.genreCore?.phrase){
   next.genreCore.phrase.low=next.rumbleDesign?'tail':'retained';
   next.genreCore.lowEnd=next.rumbleDesign?'Kick and reverb-fed T09':'Kick and retained T09 source';
 }
 if(current.phraseComparison){
   const track=current.phraseComparison.track;
   if(kept.has(track))next.phraseComparison=structuredClone(current.phraseComparison);
   else{
     // Later rerolls still have a repeated Groove, even after the comparison
     // label disappears. Section-specific modulation no longer applies.
     if(next.genreCore?.phrase)next.genreCore.phrase.grooveOnly=true;
     const notice='Groove velocities retained. Changing the foreground sound removed its comparison cutoff locks.';
     for(const sec of next.sections)sec.transitionNote=notice;
     if(next.transitionDesign)next.transitionDesign.why=notice;
   }
 }
 if(current.detroitComparison){
   if(kept.has(9))next.detroitComparison=structuredClone(current.detroitComparison);
   else{
     // A replacement sound cannot inherit a calibration from the old patch.
     for(const sec of next.sections){
       sec.notes[9]=clean(sec.notes[9]);
       sec.transitionNote='Retained Groove velocities. Replacing T10 removed the comparison cutoff locks.';
     }
     next.tracks[9].notes=clean(next.tracks[9].notes);
   }
 }
 if(kept.size)next.keptSoundTracks=[...kept].sort((a,b)=>a-b);
 const H=root.ForgeHarmony||(typeof require==='function'?require('./harmony'):null);
 H.performance(next,{designed:next.designMethod==='native-seeded',overrides:Object.fromEntries(next.tracks.flatMap((t,i)=>t.presetSelection?.reason==='Manual role override'?[[i,true]]:[])),keep:[...kept]});
 next.soundSourceSwap=true;
 return next;
}
// Editing one role must not implicitly reroll any unchecked neighbors.
// Reuse assignment, override and automation guards, then take just this role.
function replaceTrack(current,assign,i){
 if(!Number.isInteger(i)||i<0||i>=16)throw Error('Invalid track selection');
 const keep=current.tracks.flatMap((_,j)=>i===j?[]:[j]);
 const changed=swap(current,assign,{keep,soundSeed:current.soundSeed});
 const next=structuredClone(current);
 next.tracks[i]=changed.tracks[i];
 if((i===9&&current.detroitComparison)||i===current.phraseComparison?.track){
   delete next.detroitComparison;
   delete next.phraseComparison;
   if(current.phraseComparison)next.genreCore=changed.genreCore;
   for(const [k,sec] of next.sections.entries())sec.transitionNote=changed.sections[k].transitionNote;
   if(next.transitionDesign)next.transitionDesign.why=next.sections[0].transitionNote;
 }
 next.sections.forEach((sec,k)=>{sec.notes[i]=changed.sections[k].notes[i];});
 if(next.presetSelection)next.presetSelection.tracks[i]=changed.tracks[i].presetSelection;
 if(next.keptSoundTracks)next.keptSoundTracks=next.keptSoundTracks.filter(j=>j!==i);
 if(i===8){
   if(next.genreCore?.phrase)next.genreCore=changed.genreCore;
   if(changed.rumbleDesign)next.rumbleDesign=changed.rumbleDesign;
   else delete next.rumbleDesign;
   if(next.transitionDesign)next.transitionDesign.sharedFX=!!next.rumbleDesign;
 }
 next.soundSourceSwap=true;
 return {song:next,changed:!!differences(current,next).length};
}
// Reroll the palette independently of the composition. Try a few seeds if a
// limited compatible library happens to select the exact same sound records.
function reroll(current,assign,nextSeed,{keep=[]}={}){
 if(new Set(keep).size===16)return {song:current,changed:false};
 let best=null,bestScore=-1,seed=(nextSeed()>>>0);const previous=current.soundSeed??current.seed;
 const eligible=16-new Set(keep).size;
 // Prefer a candidate changing more real sound controls, not just names or tags.
 // A bounded search avoids repeated palettes without requiring any MIDI reads.
 for(let i=0;i<4;i++){
   if(seed===previous)seed=(seed+1)>>>0;
   const next=swap(current,assign,{soundSeed:seed,keep});
   const audible=timbreDifferences(current,next).length,records=differences(current,next).length;
   const score=audible*100+records;
   if(score>bestScore){best=next;bestScore=score;}
   if(audible===eligible)break;
   seed=(seed+0x9e3779b9)>>>0;
 }
 return {song:best,changed:timbreDifferences(current,best).length>0};
}
// Ignore preset name, tags, header and footer. Include native synthesis and
// performance data, but don't equate these differences with measured audio.
function coreData(t){return t?.presetBytes?Array.from(t.presetBytes.slice(28,245)).join(','):JSON.stringify(t?.recipe||null)}
function timbreData(t){return JSON.stringify([coreData(t),t?.presetBytes?.slice(245,355)||null,voiceData(t)])}
function timbreDifferences(before,after){return after.tracks.map((t,i)=>timbreData(t)!==timbreData(before?.tracks?.[i])?i:null).filter(i=>i!==null)}

function trackData(t){return JSON.stringify([t?.presetBytes||t?.recipe||null,voiceData(t)])}
function voiceData(t){const u=t?.voiceUnison;return u?[u.enabled,u.amount,u.spread,u.allocation||0]:null}
function differences(before,after){return after.tracks.map((t,i)=>trackData(t)!==trackData(before?.tracks?.[i])?i:null).filter(i=>i!==null)}
function patchId(t){let h=2166136261;for(const c of trackData(t))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(16).padStart(8,'0')}
root.ForgeSourceSwitch={swap,replaceTrack,replaceAcidTrack:replaceTrack,reroll,differences,timbreDifferences,patchId};if(typeof module!=='undefined')module.exports=root.ForgeSourceSwitch;
})(typeof window!=='undefined'?window:globalThis);

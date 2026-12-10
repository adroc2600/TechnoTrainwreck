'use strict';
// Rebuild sound settings from a clean, deterministic baseline, then restore the
// current composition. Do not run a generator over the user's edited notes.
(function(root){
function swap(current,assign){
 const F=root.Forge||(typeof require==='function'?require('./engine'):null);
 const next=F.generate({genre:current.genre,bpm:current.bpm,bars:current.bars,complexity:current.complexity,swing:current.swing,seed:current.seed});
 assign(next); // Throws before touching the current song if a source is unavailable.
 const clean=notes=>structuredClone(notes||[]).map(n=>{delete n.cutoffLock;return n;});
 const withLocks=(notes,reference)=>{const locks=new Map((reference||[]).filter(n=>Number.isInteger(n.cutoffLock)).map(n=>[n.step,n.cutoffLock]));return clean(notes).map(n=>{if(locks.has(n.step))n.cutoffLock=locks.get(n.step);return n;});};
 const generatedSections=next.sections;
 next.sections=structuredClone(current.sections).map((sec,k)=>{
   if(sec.notes)sec.notes=sec.notes.map((ns,i)=>withLocks(ns,generatedSections[k]?.notes?.[i]));
   if(sec.transitionNote)sec.transitionNote='Original arrangement retained during sound-source change; audition the new sound palette and transitions.';
   return sec;
 });
 next.tracks.forEach((t,i)=>{t.notes=withLocks(current.tracks[i].notes,t.notes);});
 if(current.sidechain)next.sidechain=structuredClone(current.sidechain);
 if(current.composition)next.composition=structuredClone(current.composition);
 next.root=current.root;
 if(next.transitionDesign)next.transitionDesign={...next.transitionDesign,why:'Existing sequence and arrangement retained exactly; new sound-specific filter locks are applied only on matching steps. Audition transitions with the new palette.'};
 if(next.productionStudy)next.productionStudy.goal+=' Sound source swapped on the existing composition; no note, timing, velocity or arrangement changes. New source may need register, articulation or rumble timing adjustments by ear.';
 if(next.rumbleDesign)next.rumbleDesign.why+=' Existing trigs were retained during the source swap; check their timing against the kick.';
 next.soundSourceSwap=true;
 return next;
}
root.ForgeSourceSwitch={swap};if(typeof module!=='undefined')module.exports=root.ForgeSourceSwitch;
})(typeof window!=='undefined'?window:globalThis);

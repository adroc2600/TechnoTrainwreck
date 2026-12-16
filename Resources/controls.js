/* Name-based teaching for mapped sound fields. Numerical meanings live in the existing synth map. */
(function(root){
'use strict';
const rules=[
 [/algorithm|routing|filter type|trigger|mode|reset|destination|portamento enable|phase$|table|wave|noise type|multiplier|start phase/,'A discrete selection or switch. Compare adjacent choices on the panel at equal level. A higher code has no general direction of change.'],
 [/ratio/,'This tunes a frequency relationship. A different ratio moves the sidebands even at fixed depth. Try the neighboring displayed ratio and listen for pitch clarity. Codes are not frequency multiples.'],
 [/sweep time/,'Lengthens the pitch fall. Shorter values concentrate it into a click, longer ones expose the descent. Check with sweep depth.'],
 [/sweep depth/,'Sets the excursion of the drum pitch envelope. A larger excursion can separate the initial edge from the body. A smaller one exposes the tuned sustain.'],
 [/filter envelope \(/,'Sets the extent and direction of cutoff motion around the resting frequency. Move toward 64 for less movement, away for more. Resonance makes this easier to hear.'],
 [/cutoff/,'Moves the filter boundary. On a low-pass, raising it admits upper harmonics and lowering it softens the edge. Check the filter type and any trig locks first.'],
 [/resonance/,'Emphasizes the filter boundary. More can bring out a whistle, less restores a smoother contour. Recheck apparent bass level after changing it.'],
 [/attack|amp delay/,'Spaces the onset away from its trigger. More time softens or delays the entrance. Less time makes the initial event clearer. Check it against the attack of the other layers.'],
 [/decay/,'Sets how long this stage falls toward its next level. A longer decay can connect two attacks and a shorter one separates them. Sustain or end level determines how far it falls.'],
 [/hold/,'Extends the stage before decay. Increase to give the hit more body and decrease for separation. AMP HOLD in AHD ignores note-off at fixed 0–126 settings. NOTE follows the gate.'],
 [/sustain| end/,'Sets the level reached after decay. Raise to retain more of this component and lower to expose its initial transient. Short gates may hide the change.'],
 [/release/,'Controls the tail after note-off in a sustaining envelope. Longer tails can join chord changes and spend voices. Shorten to clear the next attack.'],
 [/delay send|reverb send|chorus send/,'Feeds a shared processor. Increase to hear more of this voice in the return or reduce to bring the dry attack forward. Check return level before raising a send.'],
 [/pan/,'Moves the direct signal left below 64 or right above 64. Compare with center in mono. Stereo returns can remain wide.'],
 [/overdrive|fold|reduction|distortion|feedback|harmonics/,'Reshapes the spectrum before later processing. Compare either side of the current setting at matched loudness. Stronger processing can mask pitch and transient detail.'],
 [/lfo.*(depth|speed|fade)/,'A bipolar modulation setting. Compare a smaller departure from neutral 64. Direction, rate and audibility depend on the other MOD page settings and destination.'],
 [/detune|drift|animation/,'Introduces motion between components. More separation or movement can make a sustained tone shimmer. Reduce for a steadier center and check in mono.'],
 [/tune|offset|octave|pitch|fine/,'Sets a pitch relationship or offset. Check the displayed unit before moving up or down. Compare beating and the interval to the bass at unchanged level.'],
 [/level|volume/,'Changes this component’s contribution. Raise to foreground it and lower to expose other layers. For a modulator this changes spectral depth before perceived level.'],
 [/modulation|ring mod/,'Changes how one signal affects another. Listen to the new partials as depth increases and to the original source as it decreases. Verify switches separately.'],
 [/mix/,'Balances signal components. Compare either direction while holding oscillator levels and tuning still. A missing source can make this sound like a level change.'],
 [/width|base/,'Sets an edge or span of the pass band. Listen for low content dropping out as the base rises or high content returning as width increases. Check the position in the signal path.'],
 [/key track/,'Changes how strongly this control follows pitch. Play two notes an octave apart before and after a small adjustment.'],
 [/noise|grain|transient/,'Changes the character of the unpitched attack. Compare adjacent settings with the tonal body unchanged and check for masking of the hats.'],
 [/delay/,'Moves the start of this contour. Increasing it can expose the dry onset. Reducing it can join the contours.']
];
function page(id){
 if(id<33)return 'MOD';
 if(id<73)return 'SYN';
 if(id<=85||id===105)return 'FLTR';
 if((id>=92&&id<=94)||id>=101)return 'FX';
 if(id===99||id===100)return 'TRIG 2';
 return 'AMP';
}
function explain(p,t){
 const name=p.name.toLowerCase(),mode=t.parameters.find(x=>x.id===97)?.value;
 if((mode===0&&[90,91].includes(p.id))||(mode===1&&p.id===88))return 'Stored but outside this amplitude mode. Leave it alone for this comparison.';
 return rules.find(([re])=>re.test(name))?.[1]||'Check the displayed setting on the original sound before editing. Its direction and scale have not been established here.';
}
// Compare controls in documented native units. Do not extrapolate an enum
// order or derive milliseconds, Hz, or operator ratios from stored choices.
function rationale(p,t){
 const mode=t.parameters.find(x=>x.id===97)?.value;
 if((mode===0&&[90,91].includes(p.id))||(mode===1&&p.id===88))return 'Outside this AMP mode. Keep the stored value.';
 const low=[0,7,8].includes(t.i),drum=t.i<7;
 const preserved=!p.changed&&!p.generated;
 const what=preserved?'Keep the source setting. ':p.changed&&p.before!=null?
  (p.value>p.before?'Increased. ':'Reduced. '):'';
 if(p.id===95)return p.value===64?'Center the dry voice between the speakers.':(p.value<64?'Left':'Right')+' of center. Compare the direct layer with the stereo returns.';
 if([92,93,94].includes(p.id))return !p.value?'No feed from this send at rest. The shared return may still contain other sounds.':
  what+(low?'Check how far this return extends into the next kick.':'Listen for an answer to the dry attack in the gaps.');
 if(p.id===76)return p.value===64?'Neutral depth. The filter contour alone will not move the cutoff.':
  (p.value<64?'Negative':'Positive')+' envelope depth. Compare the direction of the sweep against the resting cutoff.';
 if(p.id===104)return !p.value?'No additional track drive at rest. Compare the clean edge with the master processing.':
  what+'Drive can add upper partials. Match the output level when checking definition.';
 if(p.id<33)return [29,30,31].includes(p.id)&&p.value===64?'Neutral depth. Check locks for other motion.':
  'Read with the MOD destination and depth. This control alone cannot establish audible movement.';
 const name=p.name.toLowerCase();
 if(/index|type|mode|reset|trigger|routing|portamento|wave|table|phase$/.test(name))return (preserved?'Retain this choice. ':'Match this panel choice. ')+'Verify the machine and menu label before comparing adjacent options.';
 if(/noise|transient/.test(name))return what+'Use the noise or transient against the pitched body to locate the attack in the drum pattern.';
 if(/sweep/.test(name))return what+'Separate the pitch gesture at the strike from the settled body note.';
 if(/attack|delay/.test(name))return what+(drum?'Check that the onset still marks the subdivision.':'Listen for a softened entrance behind the drum attack.');
 if(/decay|hold|sustain|release| end/.test(name))return what+(low?'Leave room for the next low attack.':drum?'Separate nearby strokes. Check the next hat.':'Balance sustain against the next pitch or chord change.');
 if(/tune|detune|drift|ratio|pitch|octave|offset|fine|animation/.test(name))return what+(low?'Check the center pitch against the kick and bass.':'Listen for beating or a changed interval above the bass.');
 if(page(p.id)==='FLTR')return what+(low?'Balance low weight against audible upper harmonics.':'Separate the upper layer from the bass and the brighter percussion.');
 if(page(p.id)==='SYN')return what+'Compare the component balance with filter and amplifier held steady.';
 return what+(drum?'Check the accent against the rest of the percussion.':'Keep the phrase clear without covering the drum attack.');
}
const api={page,explain,rationale};
root.StudyControls=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

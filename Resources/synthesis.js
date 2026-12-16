/* Musical targets for initialized voices in the drums-first layout.
 * These are design choices in coarse controls. The source of native machine
 * defaults is always the owner's initialized pattern. See also styles.js
 * and sources.js for genre and bibliographic context. */
(function(root){
'use strict';
const profiles={};
function style(genre,drums,voices,colour,goal){
 const [body,hit,drive,closed,open]=drums;
 const [backbeat,percussion,metal,extra,bass,chord,lead,bed,answer]=voices;
 const [cutoff,timbre,spread,echo,room]=colour;
 profiles[genre]={body,hit,drive,closed,open,backbeat,percussion,metal,extra,
  bass,chord,lead,bed,answer,cutoff,timbre,spread,echo,room,goal};
}
// A paired pulse and response, decay budgets and a shared spectral balance.
// Repeated topologies are intentional where a single part has the same job.
style('Acid Techno',[60,37,9,14,30],
 ['clap','rim','plate','shaker','acid','iron','pulse','air','iron'],[53,34,5,13,9],
 'Keep a resonant single oscillator in front. Let short driven metal answer it in a higher register.');
style('Detroit',[62,38,7,16,36],
 ['clap','rim','bell','tom','elastic','keys','saw','strings','pluck'],[67,25,12,13,15],
 'Let the FM attacks of the keys and dry bass alternate. A warmer string layer fills longer spaces.');
style('Hard Techno',[67,50,17,13,27],
 ['snare','rim','plate','tom','pulse','brass','stack','air','iron'],[65,42,9,10,8],
 'Concentrate impact in the kick and its delayed tail. Use short stacks of upper harmonics between attacks.');
style('Dub Techno',[65,28,6,16,34],
 ['clap','wood','bell','shaker','sub','echo','pluck','strings','wood'],[44,16,7,76,29],
 'Keep the fundamental dry. Feed a filtered short chord into a long shared echo and leave space for its answer.');
style('Classic Techno',[66,43,10,15,39],
 ['clap','rim','ride','tom','saw','organ','pulse','strings','pluck'],[71,29,9,18,10],
 'Combine a square-edged response with a sustained FM organ center and the brighter edge of a ride.');
style('Hypnotic Techno',[65,36,8,15,32],
 ['clap','wood','bell','shaker','rolling','pluck','mallet','mist','mallet'],[52,18,6,25,19],
 'Keep the pitch center steady while the spectral emphasis rotates across a repeating cell.');
style('Industrial Techno',[65,50,16,12,27],
 ['snare','iron','plate','rim','pulse','iron','iron','air','iron'],[58,46,8,11,14],
 'Use short folded metal attacks over a stable floor. Reserve the widest noise for the gaps.');
style('Minimal Techno',[58,34,5,11,26],
 ['clap','wood','bell','rim','sub','mallet','pluck','mist','wood'],[60,13,4,5,3],
 'Separate dry ticks and brief FM plucks with silence around a rounded fundamental.');
style('Melodic Techno',[67,40,8,16,38],
 ['clap','rim','ride','shaker','rolling','brass','stack','strings','pluck'],[67,23,13,29,22],
 'Give the detuned lead a stable dry bass and leave room for each chord change in its release.');
style('Ambient Techno',[62,22,4,19,37],
 ['clap','wood','bell','shaker','sub','keys','mallet','halo','mist'],[49,12,16,24,52],
 'Set the slow chord entrance against a light pulse. Keep the long tails above the bass.');
style('Bleep Techno',[56,31,5,10,22],
 ['snare','rim','bell','wood','sub','pluck','bleep','mist','bleep'],[85,9,3,6,2],
 'Contrast a clear low fundamental with a short, high and nearly bare oscillator.');
style('Breakbeat Techno',[60,52,11,13,29],
 ['snare','tom','ride','rim','elastic','saw','pulse','air','pluck'],[65,31,6,13,8],
 'Leave clipped bass replies between broken kick accents and give the snare a distinct tonal core.');
style('Deep Techno',[68,29,6,14,33],
 ['clap','wood','bell','shaker','rolling','keys','mallet','mist','pluck'],[46,17,8,25,26],
 'Leave a soft FM trace around a dark moving bass and keep the upper wash behind it.');
style('Electro-Techno',[58,46,9,12,25],
 ['snare','rim','plate','wood','pulse','organ','pulse','air','bleep'],[74,29,4,10,4],
 'Separate a gated pulse bass and bright square-edged answer with crisp noise and precise drum releases.');
style('Hardgroove',[61,42,10,14,35],
 ['clap','conga','ride','wood','elastic','organ','pluck','mist','mallet'],[63,27,8,9,7],
 'Pass the accent from tuned skin to wood. A rolling bass and light ride support the exchange.');
style('Schranz',[58,55,20,11,24],
 ['snare','iron','ride','plate','pulse','iron','stack','air','pulse'],[68,48,6,5,5],
 'Use a compact kick and clipped alternating percussion so the fast subdivisions remain distinct.');
style('Tribal Techno',[64,38,9,15,35],
 ['clap','conga','bell','tom','rolling','mallet','wood','mist','mallet'],[60,26,9,12,12],
 'Pair a higher skin attack with a deeper tom response and keep the bass out of the percussion gaps.');
style('Dark Techno',[66,34,13,13,29],
 ['snare','tom','plate','wood','rolling','iron','pulse','mist','iron'],[43,32,7,18,22],
 'Keep the low pulse narrow and let filtered metal emerge from a restrained upper drone.');
style('Peak Time Techno',[64,49,15,14,31],
 ['clap','rim','ride','tom','saw','brass','stack','air','pulse'],[74,36,15,19,15],
 'Use a short bright stack for the return. A compact bass gate keeps the last beat clear.');
style('Progressive Techno',[66,36,7,16,37],
 ['clap','wood','ride','shaker','rolling','saw','saw','strings','pluck'],[63,22,11,28,20],
 'Let the upper waveform open over the chord changes while the bass follows their roots.');
style('Ethereal Techno',[63,26,5,18,40],
 ['clap','wood','bell','shaker','sub','keys','stack','halo','mallet'],[55,15,19,32,44],
 'Keep the fundamental centered and let the animated swarm bloom over a soft pitched answer.');
const rules={profiles};
root.SynthesisRules=rules;
if(typeof module!=='undefined')module.exports=rules;
})(typeof window!=='undefined'?window:globalThis);

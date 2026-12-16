/* Production vocabulary for drums-first-v46. The numerical choices are
 * compositional hypotheses, not measured characteristics of the styles.
 * Pulse locations are zero-based sixteenths. Gate trim is in 1/16 of a step.
 * Label names are listening suggestions, not classifications or endorsements. */
(function(root){
'use strict';
const F=root.Forge||(typeof require==='function'?require('../engine'):null);
const study=root.ForgeStudy||(typeof require==='function'?require('../genre-study'):null);
const profiles={};
function style(genre,rule,hook,labels,sources,techniques,phrasing,rhythm,sound,harmony,transition,mix,failure){
 const base=F.genres[genre],intro=study.introductions[genre],lesson=study.profiles[genre];
 const [pulse,cadence,contrast,gateTrim,topTrim,tempoTrim]=phrasing;
 const kick=rule==='air'?'half':rule==='break'||rule==='robot'?'broken':'four';
 const arp=['keys','organ','theme','depth','robot','pressure','progress','veil','acid'].includes(rule)?
  'Optional upper answer. Use held pitches for native T13 or write the changing pitches directly.':
  rule==='echo'||rule==='air'?'An occasional written T13 dyad can answer a long gap.':'Leave the upper cycle out to expose the main figure.';
 profiles[genre]={
  genre,rule,name:lesson.name,hook,identity:intro.identity,history:intro.context,origins:lesson.history,
  artists:intro.listen,labels,relations:intro.contrast,exercise:intro.exercise,pitfall:intro.pitfall,
  bpm:base.bpm,range:[...base.range],swing:base.swing,density:base.density,kick,drums:intro.drums,
  rhythm,sound,low:intro.low,texture:intro.pitched,harmony,tonality:lesson.harmony,
  transition,arrangement:lesson.arrangement,mix,effects:intro.space,arp,failure,
  phrasing:{pulse,cadence,contrast,gateTrim,topTrim,tempoTrim},
  sequencing:{
   bars:[1,2,4,8],stepsPerBar:16,
   timing:'Keep the main pulse stable. Compare the subdivisions with swing at its minimum before changing an individual attack.',
   motion:'The main attack carries the velocity contour. Use on-note cutoff locks only on a compatible sound. Check the final lane when changing sources.',
   limits:'Compare the track clocks with the master. Alternate endings, displaced accents and omissions use written trigs. The generator does not program conditional trigs, retrigs or trigless locks.'
  },
  sources:[...sources.split(' '),'R27','WIT'],techniques:techniques.split(' '),
  evidence:'The readings support production principles. The rhythm, tempo range, roles, balance and failure tests describe this interpretation. Check the final patch and listen on the intended instrument.'
 };
}
style('Acid Techno','acid',7,'Stay Up Forever · Smitten','R79 R80 R98 R66','resonant gates reply motion balance',
 [[3,7,10,14],'cut',16,0,0,0],
 'Give the resonant line priority. Drop the hat behind linked attacks and let the offbeat come forward where the line inhales.',
 'Drive a harmonically rich Wavetone source into a moving low-pass contour. Repeated levels and brighter accents suggest the 303 interaction. Check the actual mono, glide and retrigger settings before interpreting overlapping gates.',
 'Hear a short tonic figure with octave and fifth replies. A single neighboring degree can change its tension. The fifth above the metal answer needs room between bass attacks.',
 'Reduce the last hat gesture before the return. Listen for the same bass figure emerging through a change of brightness, then let the drums close without it.',
 'Keep the kick dry with a short body. Reserve saturation for the brief upper answers. Compare the pitched line with any synthesized tail separately.',
 'The bass needs changing attacks, short gates and linked pitch changes. A static filter or uniform accent pattern loses the acid gesture.');
style('Detroit','keys',9,'Metroplex · Transmat · KMS','R63 R64 R75','pocket reply voicing fm balance',
 [[1,6,11,14],'late',13,2,0,0],
 'Treat T05, T08 and T10 as three parts of a hocket. Push an upper accent into a remaining gap while keeping T01 regular.',
 'Use a rounded dry bass and a short FM Tone key attack. Let the modulating envelope recede before the body so a chord can keep its pitch identity under the rim.',
 'Follow the common bass and key degree. The suspension can withhold a third or a seventh can add color. Check the pitches of this voicing before naming either interval.',
 'Give the key chord a longer answer in the break. A late upper pickup can mark where the bass and rim rejoin it.',
 'Keep the rim below the keys and place the bass in the center. Compare the first key attack with the next one after adding the hats.',
 'The keys and bass need displaced starts and a shared tonal center. Constant coincident attacks obscure the conversation.');
style('Hard Techno','hammer',9,'CLR · Kne’ Deep','R67 R77 R101 R103','pitchfall gates duck return',
 [[2,5,10,13],'rush',12,4,2,5],
 'Use a firm quarter pulse and short replies beyond the transient. Turn a pair of high attacks toward the return to change the sense of speed.',
 'Shorten the FM Drum pitch fall to separate the transient from the body. Delay a separate low voice by a written step or let a pitched bass fill the gap.',
 'A fifth or narrow stab can state a whole riff. Hold its bottom note steady while changing the position of the second attack.',
 'Thin the low end for the break. Keep the last bright response short so the first returning kick sets the weight.',
 'Audition the low voice dry before raising the shared return. Use one low support at a time and check recovery at the fastest tempo.',
 'Check for repeated kick weight, a distinct low reply and clipped chord attacks. Speed alone cannot provide the contrast.');
style('Dub Techno','echo',9,'Basic Channel · Chain Reaction','R62 R117','space voicing gates balance',
 [[3,11],'cut',12,1,4,3],
 'Let two chord attacks establish the first bar. Withhold the later one in the answer so the delay can continue the rhythm.',
 'A quick filter sweep defines the chord edge. Feed the shared delay from a short source. Compare the send level and the return separately before increasing feedback.',
 'A seventh, suspension or internally voiced preset can leave a recognizable color after one attack. Keep the sub on a much simpler pitch plan.',
 'Ease the hats away on the approach to the return. Count how many repeat positions still carry sound after a chord disappears.',
 'Keep T08 dry. Reduce the low content in the repeats and lower the foreground if several delayed chords mask each other.',
 'Repeated attacks need breathing space and a usable echo path. Check send, feedback and return before adding more chords.');
style('Classic Techno','organ',10,'R&S · Axis','R63 R75','pulse fm reply return',
 [[2,6,9,14],'late',10,2,2,3],
 'Alternate a drum-machine backbeat with a short organ pulse. Shift emphasis toward the second half while the bass keeps its landmarks.',
 'Sustain a little FM color after the initial bite. A short amp release lets the next pulse articulate cleanly without cutting the first note down to a click.',
 'Keep the octave and fifth audible in a small motif. A second part can echo a shared pitch in another register.',
 'Shorten the answer at the end of Build. Let the lead return with the same contour over a changed hat pickup.',
 'Aim for an audible middle register above a compact bass. Lower the upper cycle when it competes with the organ.',
 'The short repeated upper riff should retain a distinct rhythm over the bass and drums.');
style('Hypnotic Techno','orbit',10,'M-Plant · Token','R73 R82 R83','alternate motion fm pocket',
 [[1,4,7,10,13],'rotate',9,1,3,4],
 'Repeat five events against a four-event accent cycle. The louder hits move through the figure over twenty events before they align again.',
 'Use a narrow FM Tone pulse with short modulation decay. Compare the returning attack to the slower cutoff arc before adding any further movement.',
 'Use very few pitch classes. A third or fifth can mark the end of a group while the accent travels independently.',
 'Move a quiet high response around the loop. Keep a fragment of the pulse through the break so the return sounds like the same clock.',
 'Avoid a second loud repeating figure. Give the pulse enough presence to survive at low volume with the return lowered.',
 'The five-attack cell needs a recurring pitch pattern and moving emphasis. Irregular replacement notes can erase its period.');
style('Industrial Techno','forge',5,'Downwards · Perc Trax','R66 R78 R102','metal pitchfall gates duck',
 [[3,6,11,14],'cut',16,3,4,5],
 'Offset short metallic blows against the kick. Let the attack and its quieter answer trade places across the bar line.',
 'Choose a short FM Drum body, an audible noise edge and limited drive. Shorten the upper decay before increasing the amount of metallic modulation.',
 'Treat strike color and register as the motif. The low pedal can remain stable under a spectrally restless upper part.',
 'Pull the high layer away before the return so there is a moment to hear the decay on its own.',
 'Separate the delayed low layer from the strike. Lower the hats against the metallic foreground to test whether the edge remains tolerable.',
 'Check for a recurring displaced metal figure with space between blows and contrasting attacks.');
style('Minimal Techno','point',10,'M-Plant · Plus 8','R65 R21','space gates pocket',
 [[5,13],'cut',9,3,5,3],
 'Give a pair of clicks different weights. Expose the empty subdivisions by thinning the hats near a boundary.',
 'A very short amp release, restrained FM color and little room sound isolate a small attack. Compare the same dry sound at two velocities.',
 'Use one or two pitches. The gap from a blip to a bass answer can do more to mark the phrase than a chord change.',
 'Remove a small detail at the boundary, then put the ordinary loop back under the same pulse.',
 'Start quietly. Check whether the rim, bass release or delay tail covers either small attack.',
 'A busy upper line, continuous returns or an added arp can hide the two-event cell.');
style('Melodic Techno','theme',10,'Afterlife · Herzblut','R74 R75 R128','voicing reply cloud arp return',
 [[1,5,8,13],'rise',10,2,2,3],
 'Mark the lead rhythm with a supporting offbeat bass. Let a quieter hat answer the gaps between its long accents.',
 'Use a rounded lead onset and a filter decay shorter than the body. Compare a focused Wavetone or FM Tone attack with wider Swarmer color where available.',
 'Track the shared degree under the lead. Alternate a chord, a pad or an upper response so a common tone can connect changes without a dense stack.',
 'Carry the lead through the breakdown and raise subdivision accents toward the next full statement.',
 'Leave the lead in front of sustained notes. Check the release of the chord and the voice cost of width before increasing its level.',
 'Look for a recurring pitched theme and a bass foundation that follows its harmonic turns.');
style('Ambient Techno','air',11,'Apollo · Warp','R125 R68','cloud space voicing balance',
 [[6,14],'fade',7,0,6,2],
 'Leave broad gaps between kick attacks and trace the sustained upper intervals across them. Give the hats a quiet, irregular outline.',
 'Use a slow attack and a long body, with a second voice carrying a partial answer. Compare the pad dry before opening up the reverb.',
 'Leave a fifth, octave or common tone sounding across the change. Bass punctuation can outline the root without filling every beat.',
 'Let a long voicing span the break. Fade the final high subdivision so the next low attack can emerge under the end of the pad.',
 'Keep the low voice focused. Listen for the quietest pad attack at the loop boundary and reduce return buildup or width as needed.',
 'The half-pulse and sustained upper layer need space. A constant fast attack in either role works against the design.');
style('Bleep Techno','bleep',10,'Warp · Network','R75 R77','space gates reply balance',
 [[3,6,12],'late',14,2,5,3],
 'Pair a clean high signal with a deep bass reply and leave a rest after the last bleep. The high subdivision can mark the pickup.',
 'Use little modulation or drive on the high pulse and a short release. Keep the sub centered and relatively plain so it reads against the bright note.',
 'Separate the registers by several octaves. Try following the answer on a small speaker where the lowest fundamental may be difficult to hear.',
 'Keep the bleep in the break, then bring the low line back under a familiar high attack.',
 'Check top-end fatigue with the hats in. Lower the hat bus by lowering its individual tracks before darkening the bleep.',
 'The high short signal needs clear register separation from T08. Check for a missing bass or a crowded middle.');
style('Breakbeat Techno','break',9,'Hessle Audio · Ilian Tape','R69 R105','pocket reply gates return',
 [[3,7,10,15],'rush',15,4,1,4],
 'Keep the clap or snare as a point of reference over displaced kicks. Light ghost strokes make a second pass answer the first.',
 'Use a short noise-rich backbeat and tight pitch body. Write the secondary strokes directly as a substitute for slicing a sampled drum break.',
 'Repeat a compact stab above the moving downbeats. Let the bass release before the actual next kick, including the wrap.',
 'A late upper pickup can push into a shifted kick. Count the snare placements through that return to keep your bearings.',
 'Protect the backbeat from bright hat doubles. Check the shortest kick-to-bass spacing with the full groove playing.',
 'Check for broken kick placement, a clear backbeat and a softer response across bars.');
style('Deep Techno','depth',10,'Hypnus · Northern Electronics','R82 R125','fm cloud space motion',
 [[3,8,13],'fade',8,1,4,3],
 'Repeat a muted upper pulse behind a rolling low line. Give one of the upper subdivisions extra room before the return.',
 'Let a restrained FM attack fall away into a softer body. Keep the more distant layer slower and use its send to suggest depth.',
 'Contrast a narrow lead cell with an open interval farther back. One pitch can persist while the texture recedes.',
 'Leave the quiet pulse in place across a kick break. Bring the low line back under it without a large upper fill.',
 'Listen dry and then reintroduce the sustained layer. Keep its low frequencies out of the bass and check that the pulse remains audible.',
 'A narrow repeating pulse, a clearly pitched low part and a contrasting sustained answer should be distinguishable.');
style('Electro-Techno','robot',10,'Submerge · Direct Beat','R105 R69 R63','reply pocket gates arp',
 [[2,5,10,13],'late',13,3,2,4],
 'Use an uneven kick pattern and a clipped snap. Place the bass and upper attacks in separate gaps and keep the rigid variant on its written grid.',
 'Make the snare body shorter than its noise edge. Try a dry pulse-like upper answer with a fast decay and a clearly articulated bass octave.',
 'Use octave jumps as structural accents. The high answer can share the tonic or fifth without doubling the bass rhythm.',
 'Change a late high accent in the build and listen for the octave answer returning on the far side of the gap.',
 'Keep the bass centered. Compare the high answer with the snap and lower whichever masks the next note.',
 'Look for independent bass and upper starts, a displaced kick and an octave answer.');
style('Hardgroove','roll',4,'Theory · Hardgroove','R71 R108','pocket alternate reply gates',
 [[0,3,6,10,13],'rotate',16,3,3,5],
 'Let the round lower drum set a syncopated call and the shorter stroke fill a different gap. Preserve occasional soft doubles as emphasis.',
 'A tuned FM Drum body can outlast its noise edge. Give the response less body and a shorter decay, then compare their attacks with the hats muted.',
 'Support the drum figure with a restricted low line. Hear the two drum registers as a contour before adding pitches.',
 'Rotate the quieter upper accent. Keep the call across the break, then compare the answer at the end of the returned phrase.',
 'Make the lower percussion read clearly against the bass and leave the shorter upper hit behind it. Check that swing does not blur the distinction.',
 'T05 and T07 need separate syncopated attacks. Persistent loud doubles flatten the groove.');
style('Schranz','drive',4,'Abstract · Mental Torments','R99 R100 R66','metal alternate pitchfall duck',
 [[0,2,3,6,7,10,11,14,15],'rush',12,4,5,6],
 'Run a dense short figure against the quarter pulse. Keep the scraping reply briefer and lighter than the repeated midrange attack.',
 'Separate transient, driven body and shortened low tail across the available contours. Compare the noisy upper part with its level reduced before adding drive.',
 'Use rhythmic density and shifting accents for tension. Keep the low note stable under the fast drum cycle.',
 'Make a short last subdivision audible against the busy middle. Restore the heavier figure without another sustained layer.',
 'Listen for kick attacks under the dense top. Lower the hat levels at high density and check the low release at the upper tempo limit.',
 'The repeating middle needs many short attacks, an independent upper response and an audible low anchor.');
style('Tribal Techno','tom',4,'Primate · Intec','R108 R71 R73','alternate pocket reply',
 [[0,3,6,9,12,15],'rotate',14,2,3,4],
 'Set a three-step lower accent against a regular pulse. Listen to the upper answer shifting from one bar to the next.',
 'Give the lower drum a rounded pitch envelope and a longer decay than its sharper answer. Tune each by ear before bringing in the bass.',
 'A lower and an upper drum suggest a melodic contour even with one written pitch. Save harmonic movement for the bass.',
 'Keep the lower call through the break. Let its shorter answer and the high accent rejoin at different positions.',
 'Check whether the bass masks the rounded attack. Leave a clear center and just a little separation for the answering stroke.',
 'The two drum registers need interlocking attacks with a cross-bar change in the reply.');
style('Dark Techno','shadow',10,'Dystopian · Sandwell District','R70 R72','pitchfall gates motion duck',
 [[2,7,11],'fade',11,2,4,4],
 'Leave space around a lower three-note pulse and the occasional metal response. A quieter late hat can expose the resolution.',
 'Use a short modulation decay against a slightly longer tonal body. Compare the low-note tension with the delayed bass layer muted.',
 'Move from the tonic to the first scale neighbor and back. Check the mode to hear whether the interval is a semitone or a whole step.',
 'Keep the neighboring note in the break. Let the high rhythm fade just before the heavier low layer returns.',
 'Listen for a clear pitch above the low support. Thin the low content of the return before boosting the lead.',
 'The low figure should move away by one scale step and resolve to its first pitch.');
style('Peak Time Techno','pressure',9,'Drumcode · KNTXT','R67 R128 R22','pulse return pitchfall balance',
 [[2,6,11,14],'rise',14,3,2,5],
 'Use an insistent short chord over a steady kick. Increase the upper subdivision weight in the build, then clear its last beat.',
 'A firm transient and short stab release leave a hole for either the dry bass or the lower tail. Resist another long foreground layer.',
 'Let the rhythm identify the chord. Repeat a compact voicing and displace a later attack to make the return audible.',
 'Play Build once. Keep its final beat clear of written starts and check whether any effect tail still bridges the gap.',
 'Test the return with one low support and the shared returns lowered. Restore the effects while checking the first downbeat.',
 'The brief build gap and a changed return are part of this arrangement. An uninterrupted fill can conceal both.');
style('Progressive Techno','progress',10,'Bedrock · Lost & Found','R74 R22 R75','voicing motion return arp',
 [[1,4,6,9,11,14],'rise',9,2,3,3],
 'Link short plucks across the bar line. Repeat enough of the opening accent to make the following harmonic change apparent.',
 'Keep the filter attack quick and the body broad enough to hear pitch. Slow the background envelope and keep it behind the pluck.',
 'Make the bass degree and upper motif move together. Listen for the common pitch that links two successive voicings.',
 'Raise the high accents gradually. Follow the degree plan through the last bar and into the first before deciding how often to repeat.',
 'Keep the upper response behind the repeating figure and check how a delayed note sounds over the next bass degree.',
 'A recognizable pluck needs a repeated onset pattern and a coherent change of bass degree over longer phrases.');
style('Ethereal Techno','veil',11,'Erased Tapes · Ki Records','R68 R125','cloud space voicing arp',
 [[2,7,10,14],'fade',8,1,5,3],
 'Keep the quarter pulse clearer than the pad onset. Soften the last upper subdivisions so a sustained tone can show through.',
 'Use a gradual attack and restrained stereo motion. Compare spread and reverb separately to keep the upper interval audible in mono.',
 'Voice an open upper interval and preserve one shared pitch into the quieter answer. Hold the bass in a different register.',
 'Let the pad carry the break. Use a quiet upper answer at the return, then reduce the voicing on the way out.',
 'Keep low notes central. Lower the return if the wider interval seems to disappear when the next chord starts.',
 'A long upper voicing should connect with a regular dance pulse and a related answering chord.');
root.StyleProfiles=profiles;
if(typeof module!=='undefined')module.exports=profiles;
})(typeof window!=='undefined'?window:globalThis);

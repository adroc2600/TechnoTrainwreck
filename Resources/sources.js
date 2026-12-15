/* Public bibliographic pointers and original teaching notes. No source media or runtime fetches. */
(function(root){'use strict';
const catalog={};
function entry(id,title,author,url,section,finding,topics,kind='practitioner tutorial',date=null,genres=['all'],rights='Study link only. No redistribution assumed.'){
 const primary=kind==='manufacturer',theory=kind==='textbook'||kind==='academic study';
 catalog[id]={id,title,author,url,section,finding,topics,kind,date,genres,rights,
   download:url?.endsWith('.pdf')?url:null,depth:primary?'control reference':theory?'technical':'applied',
   reliability:primary?'Primary panel reference':theory?'Theory or research within its stated scope':'Independent example, not a hardware specification',
   relevance:primary?'Panel behavior only. Binary mappings require separate evidence.':'Transferable principle. App values are design choices.',
   extraction:'Selected sections reviewed',implementation:'Teaching and design rationale',local:null};
}
entry('R27','Digitone II User Manual · OS 1.12','Elektron','https://www.elektron.se/media/2026/11/Digitone-2-User-Manual_ENG_OS1.12_261125.pdf','§§7.5.1, 9.6–7, 10.6–12, 11–12, appendices A–B','Separate voice and arp setup from sequencer trigs, locks, envelopes and the shared send effects.','panel, sequencing, mixer','manufacturer','2026-11-25',['all'],'Personal use through Elektron. No redistribution.');
entry('OS','Digitone II release notes','Elektron','https://www.elektron.se/release-notes/digitone-ii','OS 1.11 to 1.12 and earlier changes','Check the OS before following menu instructions. Earlier revisions changed arp speed choices.','firmware','manufacturer');
entry('R337','Electronic Music · Systems, Techniques, and Controls','Allen Strange',null,'pp. 25–29, 64–79, 97–109, 112–126, fig. 8.66','Treat timing gates, pitch and spectral contours as separate functions. Couple two only when a phrase calls for it.','articulation, filters, modulation','textbook');
entry('R0','Computational Music Synthesis','Sean Luke','https://people.cs.gmu.edu/~sean/book/synthesis/Synthesis.pdf','v1.6 §§8.1–3, fig. 131','Modulator frequency places sidebands. Increasing index can weaken the pitch a bass part needs.','FM','textbook','2023');
entry('R2','The Theory and Technique of Electronic Music','Miller Puckette','https://msp.ucsd.edu/techniques/v0.11/book.pdf','§5.5 and §§7.3–4','Distinguish spectral change from volume. Delay feedback applies successive passes of the same processing.','FM, feedback','textbook','2006-12-30');
entry('CMC','Music and Computers','Columbia Computer Music Center','https://sites.music.columbia.edu/cmc/MusicAndComputers/chapter4/04_07.php','§4.7, sound examples 4.25–26','Compare a bright onset with a settling index against the same carrier held alone.','FM','textbook');
entry('WIT','Syncopation, Body-Movement and Pleasure in Groove Music','M. A. G. Witek et al.','https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0094446','Results and Discussion','In the studied drum breaks, moderate displacement often drew stronger movement ratings. Use an audible reference pulse, not a universal density target.','groove','academic study','2014-04-16',['all'],'CC BY. Original study linked.');
entry('MJ','Mathew Jonson · Rhythm, Melody and Chaos','Ableton','https://www.ableton.com/en/blog/mathew-jonson-rhythm-melody-and-chaos/','Melodic accent discussion','Borrow a drummer’s hierarchy of accents when shaping pitched lines.','accents, melody','artist interview');
entry('DUB','Learning Music · Never Tell You','Ableton','https://learningmusic.ableton.com/make-basslines/never-tell-you.html','Bassline analysis','A few displaced entrances can dominate a groove when the chord part stays in the background.','negative space','track analysis',null,['Dub Techno','Deep Techno']);
entry('ECHO','Designing Dub Chords with El Choop / Pizza Hotline','Ableton','https://www.ableton.com/en/blog/designing-dub-chords-in-ableton-live-with-el-chooppizza-hotline/','Chord source and filtering discussion','A harmonically dense chord leaves room to change brightness repeatedly. Adapt the spectrum idea without importing a sampler chain.','filter, stabs','artist interview',null,['Dub Techno']);
entry('R21','Minimal techno case study','Nicolas Bougaïeff','https://eprints.hud.ac.uk/id/eprint/18067/1/nbougaiefffinalthesis.pdf','PDF pp. 36–37, 80','Vary where a small set of events enters the bar before adding new timbres.','minimalism','academic study','2013',['Minimal Techno','Hypnotic Techno']);
entry('R22','EDM forms and structures','Andrei Sfetcu','https://eprints.hud.ac.uk/id/eprint/34829/1/Sfetcu%20THESIS.pdf','PDF pp. 11–13, 21','Interrupting the pulse and returning a familiar figure can articulate a section without new harmony.','arrangement','academic study','2018');
entry('R24','Dub techno','Bahadırhan Koçer','https://polen.itu.edu.tr/bitstreams/73b27023-d89c-4a43-be98-e60baa902072/download','p. 201, Aerial','A static chord can make a change in the background noise feel like an event.','texture','academic study','2023',['Dub Techno']);
entry('R98','Acid Patterns','Dylan Davis','https://www.cambridge.org/core/services/aop-cambridge-core/content/view/1FE37195243684AD6B6912FAE99E99E0/S1355771822000164a.pdf/acid_patterns_how_people_are_sharing_a_visual_notation_system_for_the_roland_tb303_to_create_and_recreate_acid_house_music.pdf','PDF pp. 3, 5–6, 8','Study pitch, time and articulation independently when transcribing an acid line.','accent, slide','academic study',null,['Acid Techno']);
const attack=[
 [62,'Basic Channel-style dub techno','basic-channel-style-dub-techno','Syncopated chord and contrasting echo intervals separate attacks from tails.','Dub Techno','Aykan Esen'],
 [63,'Motor City Detroit techno','motor-city-detroit-techno','Use articulation to separate closed hats even with a steady open hat.','Detroit'],
 [64,'Belleville techno','belleville-techno','Let velocity carry motion against a steady floor.','Detroit'],
 [65,'Sub-zero minimal techno','sub-zero-minimal-techno','Leave most slots free around one short rim answer.','Minimal Techno'],
 [66,'Industrial techno','industrial-techno','Contrasting damaged percussion and a clear attack establish weight.','Industrial Techno'],
 [67,'Thumping techno','thumping-techno','Change the impact of the snare by moving its supporting hits.','Hard Techno'],
 [68,'Ethereal techno','ethereal-techno','Offset individual bright attacks against a soft hat bed.','Ethereal Techno'],
 [69,'Breakbeat techno','breakbeat-techno','Leave holes for secondary drums and reduce accents when two hits meet.','Breakbeat Techno'],
 [70,'Dark techno rumble','dark-techno-rumble','Give the supporting tail a slower start than the kick.','Dark Techno'],
 [71,'Rolling techno','rolling-techno','Ghost claps, pitched drums and omissions propel a fixed pulse.','Hardgroove'],
 [72,'Dark cinematic hypnotic techno','dark-cinematic-hypnotic-techno','Reserve particular bars for added detail.','Hypnotic Techno','Vamp Acid'],
 [73,'Phase Fatale inspired hypnotic techno','hypnotic-techno-inspired-by-phase-fatales-love-is-destructive','Answer a persistent drum with a different texture.','Hypnotic Techno','Vamp Acid'],
 [74,'Progressive techno','progressive-techno','Let the hats pull against a stable beat.','Progressive Techno'],
 [75,'Techno synth stabs','techno-synth-stabs','Use a shorter brightness envelope than loudness envelope to give a chord its bite.','all'],
 [76,'Rumbling techno bass','rumbling-techno-bass-ableton-operator','Make the low voice arrive separately from the drum.','Dark Techno'],
 [77,'Warehouse rolling techno bass','warehouse-rolling-techno-bass','Place bass energy in gaps before reaching for dynamics processing.','all','Aykan Esen'],
 [78,'Processing Berghain kicks','processing-berghain-kicks-with-multiband-distortion','Preserve the bottom octave when adding grit. Multiband processing remains a studio reference.','Hard Techno','Adam Douglas'],
 [79,'Tearing acid techno bassline','tearing-acid-techno-bassline-with-synthmaster2','Use gate contrast against filter drive so an accent changes the contour.','Acid Techno','Adam Douglas'],
 [80,'How to make an acid house bassline','how-to-make-an-acid-house-bassline','Start with a strong waveform, then perform the cutoff and listen for lost body.','Acid Techno','Pierre Wolfs']
];
for(const [i,title,slug,finding,g,by] of attack)entry('R'+i,title,(by?by+' · ':'')+'Attack Magazine','https://www.attackmagazine.com/technique/'+(i<75?'beat-dissected':i<77?'synth-secrets':'tutorials')+'/'+slug+'/',i<75?'Beat Dissected · drum programming':'Synth and processing walkthrough',finding,i<75?'drums':'sound design','practitioner tutorial',null,[g]);
for(const [id,title,slug,finding] of [
 [82,'Raw hypnotic techno','what-is-raw-hypnotic-techno-what-defines-the-underground-sub-genre-and-where-it-comes-from','Shift color at a slower rate than the notes.'],
 [83,'Producing raw hypnotic techno','raw-hypnotic-techno-produzieren-sound-szene-und-die-richtigen-bausteine','Develop FM texture and reduce the exit for the next record.']
])entry('R'+id,title,'SINEE','https://sinee.de/en/magazine/'+slug,'Production discussion',finding,'repetition','practitioner tutorial',null,['Hypnotic Techno']);
for(const [id,slug,finding] of [
 [99,'schranz-kicks','Assign impact and wash different envelopes.'],
 [100,'schranz-kick-layers','Reserve noise for a contrasting top layer.'],
 [101,'hard-techno-rumble-kicks','Gate the support so it does not replace the attack.'],
 [102,'raw-techno-sounds','Separate the crunch from the weight of the kick.']
])entry('R'+id,slug.replaceAll('-',' '),'Jim · Teknovault','https://teknovault.com/blogs/tutorials/'+slug,'Written production notes',finding,'kick layers','commercial tutorial',null,['Hard Techno','Schranz']);
entry('R103','Practical Bass Drum Synthesis','Gordon Reid · Sound On Sound','https://www.soundonsound.com/techniques/practical-bass-drum-synthesis','Figs. 13–15','A noise edge and a pitched body need different time constants.','kick','practitioner tutorial','2002-02');
entry('R105','Practical Snare Drum Synthesis','Gordon Reid · Sound On Sound','https://www.soundonsound.com/techniques/practical-snare-drum-synthesis','Figs. 4–6','Pitch supplies weight and filtered noise supplies the rattle.','snare','practitioner tutorial','2002-04');
entry('R108','Hardgroove production','MuzeMe','https://www.muzeme.io/how-to-make/hardgroove','Percussion and bass','Keep the low phrase compact while percussion carries the changes.','percussion','commercial tutorial',null,['Hardgroove']);
entry('R117','Dub techno production','Studio Brootle','https://www.studiobrootle.com/dub-techno-production/','Chords and effects','Check the rhythmic spacing of the returns with the chord muted.','echo','practitioner tutorial',null,['Dub Techno']);
entry('R125','Ambient techno in ten steps','MusicRadar','https://www.musicradar.com/tutorials/music-production-tutorials/think-in-terms-of-finding-sounds-which-are-the-electronic-equivalent-of-a-string-section-subtle-but-you-know-theyre-there-and-you-would-miss-them-if-they-werent-how-to-start-making-ambient-techno-in-10-steps','Bass and pad steps','Keep the foundation simple enough to reveal slow changes above it.','synthesis','practitioner tutorial',null,['Ambient Techno']);
entry('R128','Eight techno producers on workflow','MusicRadar','https://www.musicradar.com/music-tech/record-everything-all-the-time-and-keep-it-all-8-pro-techno-producers-explain-how-they-create-their-tracks','BEC and percussion examples','Develop a small pitch vocabulary by changing what surrounds it.','variation','artist interviews');
root.StudySources=catalog;
if(typeof module!=='undefined')module.exports=catalog;
})(typeof window!=='undefined'?window:globalThis);

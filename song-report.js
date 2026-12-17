/* Standalone, read-only illustrated song documentation. No hardware I/O. */
(function(root){'use strict';
const F=root.Forge||(typeof require==='function'?require('./engine'):null), N=root.ForgeNative||(typeof require==='function'?require('./native'):null), S=root.ForgeSynth||(typeof require==='function'?require('./synth'):null);
const Study=root.ForgeStudy||(typeof require==='function'?require('./genre-study'):null);
const State=root.SongState||(typeof require==='function'?require('./song-state'):null);
const Course=root.Course||(typeof require==='function'?require('./course'):null);
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=i=>'T'+String(i+1).padStart(2,'0'), note=p=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][p%12]+(Math.floor(p/12)-1), fmt=x=>Number(x.toFixed(3)).toString(), time=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const machines=['FM Tone','Wavetone','FM Drum','Swarmer'];
const colors=['#bf602e','#1c827d','#487db8','#935db1'];
// Resolve the musical role by name, not by the physical track index: V4.6 moved drums first.
const listeningTargets={
 'Kick':'Listen for a firm, repeatable onset and a controlled low-frequency tail; compare it against bass and rumble.',
 'Clap':'Listen for a clear backbeat that cuts through without obscuring the kick or leaving excessive wash.',
 'Closed hat':'Listen for short, distinct subdivision accents and velocity contrast; leave space for the open hat.',
 'Open hat':'Listen for offbeat lift and a contrasting tail that does not swamp the closed hat.',
 'Percussion':'Listen for syncopated answers to the main beat rather than another competing downbeat.',
 'Metallic':'Listen for controlled inharmonic brightness or abrasion; keep the accent behind the kick and main hook.',
 'Extra percussion':'Listen for added groove and peak density without masking the primary drum accents.',
 'Bass':'Listen for a clearly pitched repeating groove; check register and note separation against the kick and rumble.',
 'Rumble':'Listen for a low-end tail that supports the kick and clears before the next hit; check overlap and compressor recovery.',
 'Chord stab':'Listen for recognizable harmonic punctuation with a defined attack and enough space between stabs for effects.',
 'Lead':'Listen for a readable melodic motif above the bass without crowding the chord stabs.',
 'Atmosphere':'Listen for a background layer that adds depth without obscuring the transients or harmonic foreground.',
 'Arpeggio':'Listen for a coherent repeating note pattern and rhythmic motion; check for doubled density if the preset has an internal arp.',
 'Drone':'Listen for a stable sustained tonal anchor, especially during reduced sections; check voice allocation and low-end buildup.',
 'Rhythmic texture':'Listen for a secondary repeating accent that complements rather than duplicates the main bass and percussion.',
 'Transition FX':'Listen for a clearly placed transition accent with a tail that resolves before the next phrase.'
};
const nativeDetroit=song=>song.genre==='Detroit'&&song.preservePresetSounds&&song.tracks.every(t=>t.presetBytes);
const nativeStyles=song=>song.genre!=='Detroit'&&song.genre!=='Acid Techno'&&song.preservePresetSounds&&song.tracks.every(t=>t.presetBytes);
const resolvedGuide=song=>song.genre==='Acid Techno'||nativeDetroit(song)||nativeStyles(song);
const foreground=song=>song.tracks.findIndex(t=>t.name===song.genreCore?.foreground);
const used=(song,i)=>song.sections.some(sec=>sec.tracks.includes(i));
function lowEnd(song){
 const parts=[];
 if(used(song,0))parts.push('T01 kick');
 if(used(song,7))parts.push(song.genreCore?.phrase?.low==='fallback'?'T08 pitched bass fallback':'T08 pitched bass');
 if(used(song,8))parts.push(song.rumbleDesign?.kind==='native reverb-fed rumble'?'T09 reverb-fed tail':'T09 retained sound');
 return parts.join(' + ')||'No active low-end trigs';
}
function patchIntent(song,t,i,muted=[]){
 const role=t.name, target=listeningTargets[role]||'Listen for a distinct contribution to the groove without masking the other parts.';
 const native=t.nativeDesign, parts=[`${role} / ${t.machine||'Unassigned machine'}${t.presetName?' / '+t.presetName:''}.`];
 if(t.unused)return 'Unused track. The mixer is at zero, with no trigs or automation.';
 if(t.soundOrigin){
  const origin=State.soundOrigin(t);
  parts.push(origin.label+'.',origin.reason||'');
 }else{
 if(t.keptSound)parts.push("Kept by user during sound-source change: original native patch, track level and sound-specific locks retained; shared FX may differ.");
 if(native){
   parts.push(`Native source: ${native.seed||t.presetName||'selected preset'}. ${native.why||''}`.trim());
   const changes=(native.changes||[]).filter(c=>c.before!==c.after).map(c=>{
    if(!/^Mapped control /.test(c.name))return c;
    const field=S.describePreset(t)[c.id];
    return {...c,name:field?.known?field.name:'Check source machine'};
   });
   parts.push(changes.length?`Adjusted controls: ${changes.map(c=>`${c.name||'Mapped control'} (${c.after>c.before?'increased':'reduced'})`).join(', ')}. ${resolvedGuide(song)?'Additional setup, preset naming and compatibility changes may apply.':'All other source fields are retained apart from any preset-name or compatibility conversion changes.'}`:'No mapped parameter changes were needed for this seed.');
 }else if(song.preservePresetSounds||t.presetBytes&&!t.recipe){
   parts.push(song.soundSource==='captured'?'Captured kit sound retained.':t.presetSelection?.reason==='Manual role override'?'Manual role override; source sound retained.':'Selected library sound retained.');
   if(t.presetSelection?.reason&&t.presetSelection.reason!=='Manual role override')parts.push(`Selection: ${t.presetSelection.reason}.`);
   if(t.presetMigration)parts.push('Compatibility conversion was applied before sound assignment.');
   if(role==='Rumble'&&t.presetSelection?.rumbleSubstitute)parts.push('Low-end substitute, not a verified kick-derived reverb rumble.');
 }else if(t.recipe){parts.push(t.patchIntent||t.soundDesign||'Generated synthesis recipe; see the track lab for the actual programmed controls.');}
 else{parts.push('Legacy MIDI plan; no native sound recipe available.');}
 }
 const active=song.sections.map((sec,k)=>({sec,notes:resolvedGuide(song)&&muted.includes(i)?[]:F.sectionNotes(song,i,k)||[]})).filter(x=>x.sec.tracks.includes(i)&&x.notes.length), ns=active.flatMap(x=>x.notes), pitches=ns.flatMap(n=>n.pitches||[]).filter(Number.isFinite);
 if(ns.length){const lo=Math.min(...pitches),hi=Math.max(...pitches);parts.push(`Sequence: ${ns.length} trigs across ${active.map(x=>x.sec.name).join(', ')}${pitches.length?'; '+(lo===hi?note(lo):note(lo)+'–'+note(hi)):''}.`);}
 else parts.push('No active trigs in this arrangement.');
 if(muted.includes(i))parts.push('Muted in this export snapshot.');
 const level=((song.soundSource==='captured'||song.retainCapturedMix===true)?song.capturedMix?.levels:song.mixLevels)?.[i];
 if(Number.isFinite(level))parts.push(`Active mixer level ${active.length?level:0}.`);
 if(song.sidechain?.enabled&&song.sidechain.mix>0&&song.sidechain.tracks?.includes(i))parts.push('Routed to the compressor group with T01 as detector.');
 parts.push(target);
 if(song.genre==='Dub Techno'&&['Chord stab','Atmosphere','Transition FX'].includes(role))parts.push('Dub focus: listen for dark, spaced echoes without low-end buildup.');
 if(song.genre==='Minimal Techno'&&role!=='Kick')parts.push('Minimal focus: preserve negative space and avoid unnecessary density.');
 if(/Hard|Industrial/.test(song.genre)&&['Kick','Rumble','Metallic'].includes(role))parts.push('Hard/industrial focus: retain impact without uncontrolled distortion or overlap.');
 return parts.join(' ');
}
function patchStudyText(song){
 if(song.tracks.some(t=>t.soundOrigin))return ['The track index separates sound selection from sequence generation.','Compare the original and final settings in each worksheet. Unlisted controls need checking at the source.'];
 if(nativeStyles(song))return ['Check the source and the active notes on each track. An assigned sound can be present on a silent track.', 'The patch labs show the final mapped controls and active locks. A kept sound can carry its own automation when the rest of the palette changes.'];
 if(song.genre==='Detroit'&&song.preservePresetSounds)return ['Listen for T08 and T10 trading syncopations. The Detroit phrasing table shows which notes and sounds are active.', 'Check the assigned sources, active locks and mixer levels below. The hardware response still needs audition.'];
 if(song.genre==='Acid Techno'&&song.preservePresetSounds)return ['T08 carries the bass phrase. The assigned source and each retained sound are listed below.','Use the resolved controls and active locks to check articulation. Hardware playback remains unverified.'];
 if(song.genreCore&&song.designMethod==='native-seeded')return ['Genre-specific native voice design. '+song.genreCore.why,'Role-specific oscillator, envelope, filter and voice-mode settings replace inherited controls where mapped. FM algorithms and complex ratio encodings are retained where needed. Values are native controls, not calibrated physical units. Audition on the instrument.'];
 if(song.designMethod==='native-seeded')return ['Native-seeded design: start with compatible source records and make bounded edits to selected controls. '+(song.productionStudy?.goal||''),song.transitionDesign?'V5.2 chooses role-appropriate native machine sources, shapes oscillator levels or FM operator envelopes, controls inherited modulation and uses sparse melodic cutoff locks. Native B-ratio encodings, algorithms and wave tables are retained; numerical controls are not calibrated physical units.':'Oscillator topology and modulation are retained except for intentional native edits, including the filtered reverb-fed rumble when available. No generated parameter locks; native control mappings are not calibrated physical units.'];
 if(song.preservePresetSounds)return [song.soundSource==='captured'?'Captured kit design: retain the captured sounds and kit mix.':'Compatible library sound design: retain the selected sound records after compatibility processing. '+(song.productionStudy?.goal||''),'No generated synthesis changes or parameter locks in this mode. Descriptions are listening targets and sequence facts, not measured timbre.'];
 return [song.patchStudy?.goal||'Document the source sound and its intended musical role.',[song.patchStudy?.mapping,song.patchStudy?.lockPolicy].filter(Boolean).join(' ')];
}
const sectionText=['Introduce the pulse and a reduced set of layers.','Bring in the low end and rhythmic/harmonic identity.','Remove the kick and bass from the arrangement to create contrast.','Reintroduce rhythmic motion and prepare the peak.','Combine the main rhythmic and melodic layers for maximum programmed density.','Reduce the arrangement to a mix-out-friendly texture.'];
function table(headers,rows,cls=''){return `<div class="scroll"><table class="${cls}"><thead><tr>${headers.map(x=>`<th>${e(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
const svg=(w,h,body,label)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${e(label)}">${body}</svg>`;
const tx=(x,y,s,o='')=>`<text x="${x}" y="${y}" fill="#263c4b" font-family="system-ui,sans-serif" font-size="12" ${o}>${e(s)}</text>`;
const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${fill}" ${extra}/>`;
const line=(x1,y1,x2,y2,color='#bdc9d0',more='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" ${more}/>`;
const fig=(image,caption)=>`<figure>${image}<figcaption>${e(caption)}</figcaption></figure>`;
const path=(pts,color='#1c827d',w=2)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round"/>`;
function envelope(v,filter=false){if(!v)return '';let ids=filter?[78,null,79,80,81]:[87,88,89,90,91],a=v[ids[0]]||0,hold=filter?0:v[ids[1]]||0,d=v[ids[2]]||0,s=(v[ids[3]]||0)/127,r=v[ids[4]]||0,ahd=!filter&&v[97]===0;let left=30,right=610,base=127,top=25;let lengths=[Math.max(1,a),ahd?Math.max(1,hold):0,Math.max(1,d),ahd?0:40,ahd?0:Math.max(1,r)],sum=lengths.reduce((x,y)=>x+y,0),xx=left,pts=[[xx,base]];let levels=[1,1,ahd?0:s,s,0];for(let i=0;i<5;i++){xx+=(right-left)*lengths[i]/sum;if(lengths[i])pts.push([xx,base-levels[i]*(base-top)])}return svg(640,156,line(left,base,right,base)+line(left,top,left,base)+path(pts,filter?'#487db8':'#bf602e',3)+tx(30,17,filter?'Filter envelope shape':'Amp envelope shape')+tx(610,147,'Relative stages only','text-anchor="end"'), 'Illustrative envelope')}
function arrangement(song,muted,slots){let w=1120,label=150,available=w-label-10,total=song.sections.reduce((a,s)=>a+s.loops,0),x=label,b='';song.sections.forEach((s,i)=>{let width=available*s.loops/total;b+=rect(x,8,width-2,32,colors[i%4]);b+=`<text x="${x+width/2}" y="28" font-size="12" font-family="system-ui" text-anchor="middle" fill="white">${e(slots[i]+' '+s.name)}</text>`;for(let k=0;k<16;k++)b+=rect(x,47+20*k,width-3,14,s.tracks.includes(k)&&!muted.includes(k)?colors[machines.indexOf(song.tracks[k].machine)]||'#536675':'#e2e8ed');x+=width});song.tracks.forEach((t,i)=>b+=tx(8,58+20*i,tr(i)+' '+t.name));return svg(w,377,b,'Arrangement by track and section')}
function locks(t,song,sec,i){return N.planLocks(t,song,sec,i,F.sectionNotes(song,i,sec));}
function lockChart(t,song,i,muted){let w=640,h=178,b=tx(10,16,'Cutoff lock values by section')+line(35,25,35,145)+line(35,145,625,145);let has=false;for(let k=0;k<song.sections.length;k++){if(muted.includes(i)||!song.sections[k].tracks.includes(i))continue;let l=locks(t,song,k,i).find(l=>l.id===74);if(!l)continue;has=true;let pts=l.values.map(p=>[35+p.step/(song.steps-1)*590,145-p.value/127*120]);b+=path(pts,colors[k%4],1.6);for(const [x,y] of pts)b+=`<circle cx="${x}" cy="${y}" r="2" fill="${colors[k%4]}"/>`;b+=tx(35+k*97,163,song.sections[k].name,`style="fill:${colors[k%4]};font-size:10px"`)}b+=tx(9,30,'127')+tx(20,146,'0');if(!has)b+=tx(320,85,'No generated cutoff lock in active patterns','text-anchor="middle"');return svg(w,h,b,'Actual calculated cutoff parameter locks')}
// Named panel controls only: never dump the raw preset parameter array.
function panelValue(t,id){if(t.unused)return '—';if(t.presetBytes){const b=t.presetBytes,w=b[28+2*id]*256+b[29+2*id];return Number.isFinite(w)&&w<=32767?fmt(w/256):'Unverified';}return t.recipe?.params?.[id]??'Inherited';}
function routingStatus(sc,i){return !sc?'Inherited / unknown':!sc.enabled||sc.mix===0?'Bypass (zero wet mix)':i===0?'Detector / dry bypass':sc.tracks.includes(i)?'Compressor group':'Direct bypass';}
function genreIntroduction(song){
 const profile=Study?.profiles[song.genre],g=Study?.introductions?.[song.genre];
 if(!g||!profile)return '';
 const range=F.genres[song.genre]?.range;
 const tempo=range?`${range[0]}–${range[1]} BPM`:'varies by style';
 return `<section id="genre-introduction"><div class="eyebrow">Genre primer / listen before programming</div><h2>Introduction to ${e(profile.name)}</h2><p>${e(g.context)}</p><div class="callout"><b>What makes it ${e(profile.name)}?</b><p>${e(g.identity)}</p></div><h3>How to recognize the style</h3>${table(['Musical element','What to listen for and why'],[['Drums and groove',g.drums],['Kick, bass and rumble',g.low],['Harmony and synthesis',g.pitched],['Space, effects and mixing',g.space],['Arrangement and evolution',profile.arrangement]])}<h3>How it differs from related techno styles</h3><p>${e(g.contrast)}</p><h3>How this generator interprets the style</h3><p>The selected design goal is <b>${e(profile.focus)}</b>. The app offers a tempo range of ${e(tempo)} for this profile; this song is ${e(song.bpm)} BPM. These are application choices, not historical genre boundaries. ${e(profile.groove)} ${e(profile.harmony)} The detailed sequence decisions and actual sound settings follow in the rest of this guide. ${song.tracks.some(t=>t.soundOrigin)?'Check the assigned sounds and the active patterns against these stylistic targets.':song.soundSource==='captured'?'Your captured patches and mixer settings are retained for active tracks, so their timbre may differ from this stylistic target.':song.preservePresetSounds&&song.designMethod!=='native-seeded'?'Existing sounds are retained, so preset timbres may differ from this stylistic target.':'Generated settings are intended to suggest the style, not to guarantee an authentic result.'}</p><h3>Listening references</h3><p>${e(g.listen)}</p><h3>Try it on the Digitone II</h3><p>Work in a scratch project and compare changes at similar listening volume. ${e(g.exercise)}</p><p><b>Common mistake:</b> ${e(g.pitfall)}</p><h3>Further reading</h3><ul><li><a href="${e(g.reference[1])}">${e(g.reference[0])}</a></li>${g.reference[1].endsWith('/'+g.production+'/')?'':`<li><a href="https://www.attackmagazine.com/technique/beat-dissected/${e(g.production)}/">Attack Magazine — related production study</a></li>`}${(g.extraSources||[]).filter(x=>x[1]!==g.reference[1]).map(x=>`<li><a href="${e(x[1])}">${e(x[0])}</a></li>`).join('')}</ul>${song.genre==='Acid Techno'&&song.tracks[7].recipe?.preferredMachine==='Wavetone'?
  `<h3>Acid workshop on FM Tone</h3><ol><li>Solo T08. Listen to how quickly the modulator fades relative to the carrier. Compare a lower modulation level at matched volume.</li><li>Restore the original level and compare the low-pass envelope on accented and unaccented trigs. The operators provide the harmonics for the filter.</li><li>Compare overlapping and detached notes. Check MONO LEGATO, PORT and glide on the instrument. The programmed response still needs a listening test.</li></ol>`:
  song.genre==='Acid Techno'?`<h3>Acid workshop: from dry oscillator to moving line</h3><ol><li>Solo T08; choose a bright harmonically rich source. The generated Wavetone recipe explicitly selects the primary oscillator saw or square target, neutral phase distortion and centered tuning, with OSC2, noise and oscillator interaction disabled. Use LP4 rather than an inherited EQ/comb filter.</li><li>Choose low-pass filtering, increase resonance gradually, reduce cutoff until the line becomes dark. Increase positive envelope depth, use immediate attack and short decay with low sustain. Match loudness before judging.</li><li>Use T08 trig velocity and cutoff locks as complementary accent controls; on the DN2 set velocity modulation to filter cutoff manually if desired. The generated lock values are bounded device codes, not Hz.</li><li>For generated Wavetone T08, check SETUP > TRACK: MONO LEGATO, last-note priority, linear velocity response; PORTAMENTO TYPE: LEGATO ONLY, GLIDE, CONSTANT TIME, amount 100. On TRIG page 2 check PORT is ON. Existing/captured presets keep their original setup; configure those manually. These settings use community-measured bytes and still need a hardware audition. The app does not reproduce the TB-303 accent circuit.</li><li>Play Intro through Peak: the same acid cell evolves via density and filter movement. Adjust cutoff by hand over several repeats. T09 is reserved for the outro; keep the acid line in front rather than adding a second sub.</li></ol><p>Check the active starts, locks and assigned sounds in this export. A retained sound may respond differently to the same notes.</p>`:''}<p class="muted">Genre descriptions are broad listening guides, not rules. Artists and styles overlap; the DN2 exercises are original suggested experiments, not transcriptions or measured results.</p></section>`;
}
function chordLabel(pitches){
 const pcNames=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],classes=[...new Set(pitches.map(n=>n%12))],bass=Math.min(...pitches)%12;
 const quality={'0,3,7':'minor','0,4,7':'major','0,3,6':'diminished','0,3,7,10':'minor 7','0,4,7,11':'major 7','0,4,7,10':'dominant 7','0,3,6,10':'half-diminished 7','0,3,6,9':'diminished 7','0,3,7,11':'minor-major 7','0,5,7':'sus4','0,2,7':'sus2','0,7':'fifth','0,6':'tritone','0,3,7,2':'minor add9','0,2,3,7':'minor add9','0,2,4,7':'major add9'};
 for(const r of classes){const key=classes.map(p=>(p-r+12)%12).sort((a,b)=>a-b).join(',');if(quality[key])return pcNames[r]+' '+quality[key]+(r!==bass?' / '+pcNames[bass]:'');}return classes.length===1?'Octave doubling':'Other interval voicing';
}
function harmonyChapter(song,state){
 const H=song.harmonyScale,roots=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
 const pc=roots.indexOf(song.root),scale=H?.notes||F.genres[song.genre]?.scale||[];
 const {patterns,tracks}=state,key=song.keySelection,degree=n=>scale.indexOf((n-pc+12)%12);
 const names=scale.map(x=>roots[(pc+x)%12]),all=i=>patterns.flatMap(p=>p.tracks[i].notes);
 const rows=[],features=[],outside=[];
 for(const t of tracks){
  const i=t.i,original=song.tracks[i],ns=all(i),label=tr(i)+' '+t.name;
  const unique=[...new Set(ns.filter(n=>n.pitches.length>1).map(n=>
   (i===9?detroitVoicing(n.pitches):chordLabel(n.pitches))+' · '+n.pitches.map(note).join(' – ')))];
  if(unique.length)rows.push([label,unique.slice(0,12).join(' / ')+(unique.length>12?' (more in pattern tables)':''),
   t.arp.active?'These pitches feed the native ARP.':t.arp.enabled===null?'Check the source ARP mode.':'Compare the lowest written pitch with the bass.']);
  if(pc>=0&&scale.length&&[7,9,10,11,12,13].includes(i)){
   const off=[...new Set(ns.flatMap(n=>n.pitches).filter(n=>degree(n)<0).map(n=>roots[n%12]))];
   if(off.length)outside.push(tr(i)+' '+off.join(', '));
  }
  const a=t.arp,u=t.voice;
  if(a.enabled===null&&t.active)features.push([label,'Unknown ARP mode','Check preset','No verified mode is available.']);
  if(a.active){
   const settings=[a.mode,'SPEED '+(a.speed||'check'),'N.LEN '+(a.noteLength||'check'),'RANGE '+(a.range??'check'),
    'LEN '+(a.length??'check'),a.steps?'all steps on':'check step mask',a.offsets?'OFS 0 throughout':'check offsets'];
   const matches=original.nativeArp&&['mode','speed','range','noteLength'].every(k=>a[k]===original.nativeArp[k]);
   features.push([label,matches?'Native ARP':original.nativeArp?'Native ARP · settings differ from plan':'Retained preset ARP',settings.join(' · '),a.type]);
  }
  if(u?.enabled)features.push([label,'Native unison',u.amount+' voices · SPREAD '+u.spread+(t.active?'':' · inactive/muted'),
   'Check allocation against simultaneous notes.']);
 }

 const arpRows=patterns.map(p=>{
  const {notes:ns,arp:a,voice:u}=p.tracks[12],pitches=[...new Set(ns.flatMap(n=>n.pitches))].sort((a,b)=>a-b);
  let type='Inactive / silent';
  if(ns.length){
   if(a.enabled===null)type='Unknown ARP mode · check preset';
   else if(a.enabled)type=a.held?'Native ARP — held chord input':a.varied?'Native ARP enabled — short / changing note inputs':'Native ARP enabled — single pitch input';
   else if(ns.some(n=>n.pitches.length>1))type='Written chord trigs — ARP off';
   else if(a.varied)type=a.type==='Written arpeggio, ARP off'?'Sequenced multi-pitch arpeggio — ARP off':'Multi-pitch sequence — ARP off';
   else type='Single-pitch sequence — not an arpeggio';
  }
  return [p.slot+' · '+p.name,type,a.mode??'Unknown / unmapped',u?.enabled?u.amount+' voices / spread '+u.spread:u?'Off':'Unknown / inherited',
   ns.length,pitches.map(note).join(' · ')||'—',ns.slice(0,12).map(n=>n.pitches.map(note).join('+')).join(' → ')+(ns.length>12?' …':'')||'—'];
 });

 // Compare individual melodic gestures with the last bass attack in the same
 // slot. This is a pitch reference, without inferring a sounding bass tail.
 const movement=[];
 for(const p of patterns){
  const bass=p.tracks[7].timeline;
  const lead=[10,9,12,11,13].find(i=>p.tracks[i].active);
  if(lead===undefined&&!bass.length)continue;
  const i=lead??7,line=p.tracks[i].timeline;
  if(!line.length)continue;
  const ns=line.map(x=>x.note),attack=line.find(x=>x.position>=bass[0]?.position)??line[0],n=attack.note;
  const low=i===7?null:bass.filter(b=>b.position<=attack.position).at(-1)?.note;
  const phrase=ns.slice(0,5).map(x=>x.pitches.map(note).join('+')).join(' → ');
  const pitch=n.pitches[0],delta=low?((pitch-low.pitches[0])%12+12)%12:null;
  const resolution=ns.findIndex((x,j)=>j>0&&x.pitches[0]%12===pc&&ns[j-1].pitches[0]%12!==pc);
  const end=ns.at(-1).pitches[0];
  movement.push([p.slot,tr(i)+' · '+phrase,
   low?note(low.pitches[0])+' at step '+(low.step+1)+' → '+note(pitch)+' at step '+(n.step+1)+' · '+delta+' semitones within the octave':'—',
   resolution>0?note(ns[resolution-1].pitches[0])+' → '+note(ns[resolution].pitches[0])+' reaches the tonic at step '+(ns[resolution].step+1):
   note(end)+(end%12===pc?' ends on the tonic':' leaves the phrase open against the tonic')]);
 }

 const keyboards=[],plan=state.key.keyboardPlan;
 for(const p of patterns){
  if(!p.tracks[0].keyboard)continue;
  const groups=new Map();
  const scope=perTrack=>perTrack==null?'Destination':perTrack?'Per track':'Per pattern';
  for(const t of p.tracks){
   const k=t.keyboard;
   const unknown=p.matched?'Unmapped':'Retained';
   const label=JSON.stringify([k.root??unknown,scope(k.rootPerTrack),k.scale??unknown,scope(k.scalePerTrack)]);
   if(!groups.has(label))groups.set(label,[]);
   groups.get(label).push(tr(t.i));
  }
  for(const [label,parts] of groups)keyboards.push([p.slot,parts.length===16?'All tracks':parts.join(' '),
   ...JSON.parse(label),p.matched?'Matched read-back':'Local encoding']);
 }
 const setup=!plan.root?'The saved key is incomplete. Upload retains the destination keyboard settings.':
  plan.scale?'Native upload sets ROOT '+plan.root+' and SCALE '+plan.scale+'.':
  'Native upload sets ROOT '+plan.root+'. This scale has no confirmed native code. The destination SCALE is retained.';
 const keyText=key?`Root selection · ${key.root??'retained'}. Scale selection · ${key.scale??'retained'}. ${key.why||''}`:'The saved key supplies the pitch reference.';
 return `<section id="harmony"><h2>Harmony and performance / scales, chords, arpeggiators &amp; unison</h2>
 <p><b>${e(song.root+' '+(H?.name||'genre scale'))}</b> — ${e(names.join(' · '))}. ${e(keyText)} ${e(H?.why||'')}</p>
 <h3>Keyboard setup</h3>
 <p>${e(setup)} ROOT and SCALE follow their independent CONFIG settings. Each track keeps its keyboard octave and mode.</p>
 ${keyboards.length?table(['Slot','Tracks','ROOT','ROOT scope','SCALE','SCALE scope','Source'],keyboards):'<p>Draft only. Keyboard settings have not been serialized.</p>'}
 <p>To play along, press FUNC + KEYBOARD. Hold FUNC for CONFIG to check the scope for each setting.
 ${state.key.panel?'The panel reference is ROOT '+e(song.root)+' and SCALE '+e(state.key.panel)+'.':'Use Chromatic and follow the pitches below for this application scale.'}
 Keyboard settings control new input. The sequencer stores the pitches separately. This guide calls MIDI 60 C4. The Digitone II calls it C5.</p>
 ${table(['Degree','Pitch class','Semitones from tonic','Distance to next degree'],scale.map((x,j)=>[j+1,names[j],x,(scale[j+1]??12)-x]))}
 ${outside.length?`<p>Written notes outside the selected scale · ${e(outside.join(' / '))}. Check each against the following attack. A chromatic neighbor may add tension. The pitches alone cannot establish intent.</p>`:''}
 <h3>Motifs and harmonic movement</h3>
 ${movement.length?table(['Slot','Opening input figure','Most recent T08 attack → first matching or later lead step','Listen for resolution'],movement):'<p>No active pitched figure in this export.</p>'}
 <p>Follow the first written pitch through each figure. An octave or fifth above the bass often reinforces it. A semitone rubs against it. Try holding that friction for one extra step before moving back to the root. The table compares attacks over one master pass before swing and reports local step numbers. Release and tuning determine which notes you hear together.</p>
 <h3>Actual chord voicings</h3>
 <p>Moving the lowest voice up an octave opens room below. Adding a seventh increases color and voice cost. These groups are written into the sequencer. Chord Memory and internal oscillator intervals are separate.</p>
 ${rows.length?table(['Track','Actual written pitches','Listening check'],rows):'<p>No active simultaneous chord trigs in this export.</p>'}
 <h3>T13 · ${e(tracks[12].name)} — pattern-by-pattern</h3>
 ${song.arpDecision?.why?`<p>Generation rationale · ${e(song.arpDecision.why)} Check the final input and switch state below after any sound changes or mutes.</p>`:''}
 ${table(['Pattern','Sequencing method','Native ARP mode','Unison','Active trigs','Written pitches','First 12 trigs in order'],arpRows)}
 <h3>Arpeggiator and voice setup</h3>
 ${features.length?table(['Track','Technique','Decoded settings','Listening check'],features):'<p>No active ARP or unison confirmed. Check inherited settings on the device.</p>'}
 <p>Held pitches supply the hardware arpeggiator. A sound change can turn them back into simultaneous notes. Native unison stacks voices on one pitch. The Digitone II shares 16 voices. A four-note chord with two-voice unison can demand eight before release tails. The MIDI preview and export carry input trigs.</p>
 <p>Try muting T08, moving the lowest chord note up an octave in NOTE EDIT, then bringing T08 back. On a single-note lead compare unison off with V.AMNT 2 and modest SPREAD. Listen for missing tails when the full arrangement returns.</p>
 <p class="muted">See the Digitone II OS 1.12 manual §§8.5.2 and 9.7 and Appendix E. Preset and voice data use version-dependent community mappings. Check the behavior by ear.</p></section>`;
}
// Use the same active events, quantization and lock planner as the native writer.
// The hardware interpretation still requires read-back and listening.
function resolvedControls(song){
 const source=t=>{
  if(t.unused)return 'Unused track';
  const origin=State.soundOrigin(t),manual=t.presetSelection?.reason==='Manual role override';
  const category=t.keptSound?'Kept':t.nativeDesign?'Designed':manual?'Manual override':song.soundSource==='captured'?'Captured':'Library';
  return [origin?.label||category,origin&&manual?'Manual override':'',origin?t.presetName:t.nativeDesign?.seed||t.presetName,t.machine].filter(Boolean).join(' · ');
 };
 const values=(t,ids)=>t.unused?'—':ids.map(id=>panelValue(t,id)).join(' / ');
 const amp=(t,i)=>{
  const label=tr(i)+' AMP mode',mode=panelValue(t,97);
  if(mode==='0')return [label+' · A / H / D','AHD · '+values(t,[87,88,89])];
  if(mode==='1')return [label+' · A / D / S / R','ADSR · '+values(t,[87,89,90,91])];
  return [label,'Check panel'];
 };
 return {source,values,amp};
}
function acidChapter(song,slots,muted){
 const kick=song.tracks[0],bass=song.tracks[7],tail=song.tracks[8],b=bass.presetBytes;
 const active=song.sections.map((_,k)=>N.activeTracks(song,k,muted));
 const {source,values,amp}=resolvedControls(song);
 const rows=song.sections.map((sec,k)=>{
  const events=i=>active[k].has(i)?F.sectionNotes(song,i,k):[];
  const ns=events(7),kicks=events(0),tails=events(8);
  const overlaps=ns.filter((n,j)=>ns[j+1]?.step===n.step+1&&n.pitches[0]!==ns[j+1].pitches[0]&&N.lengthCode(n.len)>N.lengthCode(1));
  const cutoff=ns.length?locks(bass,song,k,7).find(l=>l.id===74)?.values.map(x=>x.value)||[]:[];
  return [slots[k]+' '+sec.name,ns.length,ns.filter(n=>n.vel>=100).length,overlaps.length,
   cutoff.length?cutoff.length+' · '+Math.min(...cutoff)+'–'+Math.max(...cutoff):'None',
   tails.length,tails.filter(n=>kicks.some(a=>a.step+1===n.step)).length];
 });
 const glide=!bass.unused&&['Wavetone','FM Tone'].includes(bass.machine)&&b[324]===3&&b[327]===2&&b[328]===0&&b[329]===1&&b[330]===0&&b[326]===100&&panelValue(bass,99)==='64';
 const wave=bass.unused?'—':bass.machine==='Wavetone'?(panelValue(bass,35)==='0'&&{80:'Saw target',120:'Square target'}[panelValue(bass,34)]||'Check waveform')+' · table / wave '+values(bass,[35,34]):bass.machine==='FM Tone'?'FM Tone operators':'Source machine retained';
 const tailActive=active.some(set=>set.has(8));
 return `<section id="acid-phrase"><h2>Acid phrasing and low end</h2>
 <p>These are local settings for this export. A velocity of 100 or more indicates emphasis. Linked pairs count adjacent different pitches with a quantized gate over one step. Verify glide, envelope retrigger and timing on the device.</p>
 ${table(['Pattern','T08 starts','Velocity ≥100','Linked pairs','Cutoff locks · range','T09 starts','One step after active kick'],rows)}
 ${table(['Control','Resolved setting'],[
  ['Starting variation',song.composition?.variation?.style||'Inherited'],['T01 source',source(kick)],amp(kick,0),
  ['T01 body hold / decay / level',kick.machine==='FM Drum'?values(kick,[49,56,57]):'Other machine'],
  ['T01 amp volume / overdrive',values(kick,[96,104])],
  ['T08 source',source(bass)],['Oscillator',wave],
  ['Filter',bass.unused?'—':b[245]===1?'Lowpass 4':'Other / check panel'],
  ['Cutoff / resonance / ENV',[0,1].includes(b[245])?values(bass,[74,75,76]):'Check source filter'],
  ['Filter A / D / S / R',[0,1].includes(b[245])?values(bass,[78,79,80,81]):'Check source filter'],
  ['Play mode',b[324]===3?'Mono legato':'Other / check panel'],
  ['Portamento',glide?'Legato only · glide · constant time · amount 100':'Check source settings'],
  ['PORT / PTIM',values(bass,[99,100])],['T08 drive',panelValue(bass,104)],
  ['T09 source',source(tail)],['T09 participation',tailActive?'Active in marked rows':'Muted or unused'],
  ['T09 body decay / level',tail.machine==='FM Drum'?values(tail,[56,57]):'Other machine'],
  amp(bass,7),amp(tail,8),
  ['T09 direct path',tailActive?routingStatus(song.sidechain,8):'Silent']
 ])}
 ${song.acidComparison?.kind==='groove'?'<p><strong>Groove comparison</strong> · T08 velocity and cutoff vary by pattern. The synthesizer envelope is fixed across the six slots. Compare MOD 0 with MOD 100, then check the intermediate steps and the closing REF 0.</p>':''}
 ${song.acidComparison?.kind==='full'?'<p>The full comparison varies the T08 envelope, velocity and cutoff together. The rest of the song keeps the source arrangement.</p>':''}
 <p>Compare short notes with linked pairs. Add T01 and hats to hear whether the kick body obscures the next accent. ${tailActive?'Try T09 dry, then restore delay and reverb separately. ':''}Envelope times, waveform targets and audible response require a panel check.</p>
 ${table(['Upper track','Source','Active starts','Base filter / overdrive','Delay / reverb'],song.tracks.slice(9).map((t,j)=>{
  const i=j+9,count=song.sections.reduce((a,s,k)=>a+(active[k].has(i)?s.notes[i].length:0),0);
  return [tr(i)+' '+t.name,source(t),count,values(t,[83,104]),values(t,[93,94])];
 }))}</section>`;
}
function detroitVoicing(pitches){
 if(!pitches?.length)return 'No active notes';
 if(pitches.length===1)return 'Single note · '+note(pitches[0]);
 // Diatonic fourths and ninths can change quality with the scale degree.
 const offsets=pitches.map(p=>p-pitches[0]).join(',');
 const altered={'0,6,7':'sus♯4','0,5,6':'sus4 (♭5)','0,3,7,13':'minor add♭9','0,3,6,13':'diminished add♭9'};
 return altered[offsets]?note(pitches[0]).replace(/-?\d+$/,'')+' '+altered[offsets]:chordLabel(pitches);
}
function detroitChapter(song,slots){
 const {source,values,amp}=resolvedControls(song);
 const kick=song.tracks[0],bass=song.tracks[7],tail=song.tracks[8],keys=song.tracks[9];
 const active=i=>song.sections.some(sec=>sec.notes[i].length);
 const groups=new Map();
 const rows=song.sections.map((sec,k)=>{
  const percussion=sec.notes[4],low=sec.notes[7],stabs=sec.notes[9];
  const shared=stabs.filter(n=>low.some(b=>b.step===n.step)).length;
  for(const {pitches} of stabs)groups.set(pitches.join(','),pitches);
  const cutoff=stabs.length?locks(keys,song,k,9).find(l=>l.id===74)?.values.map(x=>x.value)||[]:[];
  return [slots[k]+' '+sec.name,percussion.length,low.length,stabs.length,shared,
   cutoff.length?cutoff.length+' · '+Math.min(...cutoff)+'–'+Math.max(...cutoff):'None',sec.notes[8].length];
 });
 const voices=[...groups.values()].map(pitches=>[detroitVoicing(pitches),pitches.map(note).join(' – '),
  pitches.map(p=>p-Math.min(...pitches)).join(' · '),pitches.length]);
 return `<section id="detroit-phrasing"><h2>Detroit phrasing and low end</h2>
 <p>Listen for a conversation between the bass and chord attacks. Count shared starts on the same sequencer step, then listen for the slight timing differences in the track tables. Counts cover one pass through each pattern.</p>
 ${table(['Pattern','T05 starts','T08 starts','T10 starts','Shared T08 / T10 starts','T10 cutoff locks · range','T09 starts'],rows)}
 <h3>Written T10 voicings</h3>
 ${voices.length?table(['Voicing','Written pitches','Semitones above lowest note','Notes per trig'],voices):'<p>No active T10 notes in this export.</p>'}
 <p>These are sequencer pitches. A single note can still sound like a chord if the assigned patch contains tuned intervals. Check unison and ARP separately below.</p>
 ${table(['Control','Resolved setting'],[
  ['Starting variation',song.composition?.variation?.style||'Inherited'],
  ['T01 source',source(kick)],amp(kick,0),
  ['T01 body hold / decay / level',kick.machine==='FM Drum'?values(kick,[49,56,57]):'Other machine'],
  ['T01 amp volume / overdrive',values(kick,[96,104])],
  ['T08 source',source(bass)],amp(bass,7),
  ['T09 source',source(tail)],['T09 participation',active(8)?'Active in marked rows':'Muted or unused'],amp(tail,8),
  ['T09 direct path',active(8)?routingStatus(song.sidechain,8):'Silent'],
  ['T10 source',source(keys)],amp(keys,9),
  ['T10 FM Tone A decay / level',keys.machine==='FM Tone'?values(keys,[44,46]):'Other machine'],
  ['T10 cutoff / resonance / ENV',[0,1].includes(keys.presetBytes[245])?values(keys,[74,75,76]):'Check source filter'],
  ['T10 amp volume / overdrive',values(keys,[96,104])],
  ['T10 delay / reverb',values(keys,[93,94])],['T10 direct path',active(9)?routingStatus(song.sidechain,9):'Silent'],
  ['T13 source',source(song.tracks[12])],['T13 participation',active(12)?'See T13 pattern table':'Muted or unused']
 ])}
 ${song.detroitComparison?`<p><strong>T10 Groove comparison</strong> · ${active(9)?'Compare T10 velocity and cutoff locks across the six slots with one fixed patch. Listen to the first and fifth slots, then the intermediate settings and the closing reference.':'T10 is inactive. Restore it to hear the comparison.'}</p>`:''}
 <p>Start with T01 and T08. Listen for the bass pickup after each kick. Add T05 and T10, then compare chord tails with the delay and reverb sends down and restored. ${active(8)?'Compare T09 alone, with T01 and in context. ':''}Check timing, dynamics and voice stealing on the instrument.</p></section>`;
}
// Counts here reflect the same active note rows and lock planner as N.build.
// Keep the saved musical plan separate from the actual assignments after a swap.
function phraseChapter(song,slots,i){
 const {source,amp,values}=resolvedControls(song);
 const t=song.tracks[i],id=tr(i),comparison=song.phraseComparison,plan=song.genreCore.phrase;
 const range=a=>a.length?Math.min(...a)+'–'+Math.max(...a):'—';
 const rows=song.sections.map((sec,k)=>{
  const a=sec.notes,hook=a[i],v=hook.map(n=>n.vel);
  const filter=locks(t,song,k,i).find(l=>l.id===74)?.values.map(x=>x.value)||[];
  return [slots[k]+' '+sec.name,a[0].length,a[7].length,a[8].length,hook.length,range(v),
   filter.length?filter.length+' · '+range(filter):'None',a[12].length];
 });
 const groove=song.sections[1].notes;
 const byBar=(index,b)=>groove[index].filter(n=>Math.floor(n.step/16)===b);
 const starts=ns=>ns.map(n=>n.step%16+1).join(' · ')||'—';
 const percussion=i===4||i===5;
 const bars=Array.from({length:song.bars},(_,b)=>{
  const ns=byBar(i,b),low=byBar(7,b),tail=byBar(8,b);
  const layers=percussion?[byBar(4,b),byBar(6,b)]:[low,ns];
  const shared=layers[0].filter(n=>layers[1].some(x=>x.step===n.step));
  return [b+1,starts(byBar(0,b)),starts(low),starts(tail),starts(ns),starts(shared),
   ns.map(n=>n.vel).join(' · ')||'—'];
 });
 const active=index=>used(song,index)?'Active':'Muted or unused';
 const sources=[...new Set([0,7,8,i,...(percussion?[4,6]:[]),12])].map(j=>{
  const patch=song.tracks[j];
  return [tr(j)+' '+patch.name,source(patch),active(j),amp(patch,j)[1],values(patch,[92,93,94]),
   used(song,j)?routingStatus(song.sidechain,j):'Silent'];
 });
 const intro=comparison?
  '<h3>'+id+' Groove comparison</h3><p>'+(!used(song,i)?id+' is inactive in this export.':
  'Compare the first and fifth slots at the same volume. Listen for accent differences and check the cutoff column for any filter changes. The last slot is the starting reference.')+'</p>':'';
 const explanation=!t.soundOrigin&&plan?.accents&&groove[i].length?
  '<p>The written accent cycle targets '+e(plan.accents)+' attacks. The Groove restarts after '+groove[i].length+' attacks in '+song.steps+' steps. Follow the velocities across bar lines and back to step one.</p>':'';
 const tail=used(song,8)?song.rumbleDesign?.kind==='native reverb-fed rumble'?
  'T09 uses a shaped source feeding shared effects. Check the direct route separately from the wet returns.':
  'T09 plays the assigned record. Its audible tail depends on that sound and the shared effects.':'T09 has no active trigs in this export.';
 return `<section id="phrase-guide"><h2>${e(song.genre)} phrasing and low end</h2>
 ${intro}<p>Follow <strong>${id} ${e(t.name)}</strong> across one pass through each pattern. The starting variation was ${e(song.composition?.variation?.style||'inherited')}. ${tail}</p>
 ${table(['Pattern','T01 starts','T08 starts','T09 starts',id+' starts','Velocity range','Cutoff locks · range','T13 starts'],rows)}
 <h3>Groove by bar${comparison?' · '+e(slots[1]+' '+song.sections[1].name):''}</h3><p>The step numbers below restart at one in every bar. Shared starts count matching steps before swing and microtiming. Gate and timing details appear in the track labs.</p>
 ${table(['Bar','Kick','Bass','Tail',id+' steps',percussion?'T05 / T07 shared':'T08 / '+id+' shared',id+' velocities'],bars)}
 ${explanation}<h3>Assigned sounds and direct paths</h3>
 ${table(['Track','Source · sound · machine','Participation','AMP contour','Chorus / delay / reverb','Direct path'],sources)}
 <p>The T13 table in Harmony shows the actual input trigs and preset ARP mode. The mixer table shows effective levels and shared FX for every slot.</p></section>`;
}
function resolvedMotion(song,muted){
 const detroit=nativeDetroit(song),styles=nativeStyles(song),index=styles?foreground(song):detroit?9:7;
 let count=0,cutoff=0;
 song.sections.forEach((_,k)=>{
  for(const i of N.activeTracks(song,k,muted)){
   for(const lane of locks(song.tracks[i],song,k,i)){
    count+=lane.values.length;
    if(i===index&&lane.id===74)cutoff+=lane.values.length;
   }
  }
 });
 const text='This snapshot contains '+count+' active lock values'+(index>=0?', including '+cutoff+' '+tr(index)+' cutoff values. ':'. ');
 if(song.tracks.some(t=>t.soundOrigin))return text+'Inspect the per-step values independently from the stored MOD controls. Sound and sequence may have different origins.';
 if(styles){
  if(!count&&song.designMethod!=='native-seeded')return text+'Existing preset mode creates no parameter locks. Check the velocities and any modulation stored in the sound.';
  if(index<0)return text+'See the individual track tables for any recorded parameter values.';
  if(!cutoff)return text+tr(index)+' has no active cutoff locks in this export. Check the velocity of each attack.';
  return text+'Compare repeated '+tr(index)+' attacks at different velocities and filter settings. Their sound depends on the assigned source.';
 }
 if(!cutoff)return text+tr(index)+' has no active cutoff locks in this export. Check the input velocities and retained sound settings.';
 if(detroit)return text+'Compare the velocity and cutoff on repeated T10 notes. The same cutoff can sound different with a different source patch.';
 if(song.acidComparison?.kind==='groove')return text+'The last slot repeats the starting depth for comparison.';
 if(song.tracks[7].keptSound||song.soundSourceSwap)return text+'The sequence was retained. Check the matching lock values in the track tables.';
 return text+'The Acid design uses velocity and fixed cutoff accents even at zero. Higher settings increase the optional cutoff sweep and shape the generated filter contour.';
}
function make(song,context={}){if(!song||song.tracks?.length!==16)throw Error('Generate a song first.');const acid=song.genre==='Acid Techno'&&song.preservePresetSounds&&song.tracks.every(t=>t.presetBytes),detroit=nativeDetroit(song),styles=nativeStyles(song),resolved=acid||detroit||styles;
 const phraseTrack=styles?foreground(song):-1,comparison=styles?song.phraseComparison:detroit&&song.detroitComparison;

 // Project once. Preserve the generator metadata on each note for the
 // style-specific worksheets, but use the actual active event list.
 // Some early saved sound swaps only included the compressor selection.
 // Preserve a study of the other fields without guessing a valid compressor.
 const partial=song.sidechain&&['threshold','attack','release','mix','ratio'].some(key=>song.sidechain[key]==null);
 if(partial){
  song={...song,sidechain:null};
  context={...context,verifiedSlots:[],status:'Incomplete compressor settings. Reapply the compressor in the app before upload.'};
 }
 const state=State.project(song,context),muted=state.muted;
 if(partial)state.warnings.push('The compressor selection could not be serialized and is excluded from this projection.');
 const slots=state.patterns.map(p=>p.slot), verified=state.patterns.filter(p=>p.verified).map(p=>p.slot);
 const parts={}, render=()=>Course.render(song,state,context,parts,{e,tr,table,note});
 if(context.depth==='quick')return render();
 song={...song,tracks:song.tracks.map((t,i)=>i===12?{...t,name:state.tracks[i].name}:t),sections:song.sections.map((sec,k)=>{
  const rows=state.patterns[k].tracks;
  return {...sec,tracks:rows.filter(t=>t.active).map(t=>t.i),notes:rows.map(t=>{
   const original=new Map(F.sectionNotes(song,t.i,k).map(n=>[n.step,n]));
   return t.notes.map(n=>({...original.get(n.step),...n}));
  })};
 })};
 const sourced=song.tracks.some(t=>t.soundOrigin),original=song.soundSource==='procedural',secSeconds=song.bars*240/song.bpm,
  scale=song.harmonyScale?.notes||F.genres[song.genre]?.scale||[],
  rootIndex=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root),
  scaleNames=rootIndex>=0?scale.map(x=>note((rootIndex+x)%12).replace(/-1$/,'')).join(' · '):'Unknown';
 parts.intro=genreIntroduction(song);
 parts.harmony=harmonyChapter(song,state);
 parts.motion='<p>'+e(resolved?resolvedMotion(song,muted):'Inspect the per-pattern lock values and the stored modulation settings independently.')+'</p>';
 let html='';
if(acid)html+=acidChapter(song,slots,muted);
if(detroit)html+=detroitChapter(song,slots);
if(phraseTrack>=0&&song.sections.length>1)html+=phraseChapter(song,slots,phraseTrack);
if(!sourced&&song.genreCore&&!comparison&&song.sections.length>1){const g=song.genreCore,idx=foreground(song),events=idx<0?[]:F.sectionNotes(song,idx,1);html+=`<section id="genre-recipe"><h2>This song / Genre-specific groove and voice</h2><p>${styles?'Original musical goal · ':''}${e(g.why)}</p>${table(['Decision','Actual plan'],[['Foreground',detroit||styles?g.foreground+' / '+(events.length?song.tracks[idx].presetName:'Inactive in Groove'):g.foreground+' / '+g.name],['Low-end strategy',styles?lowEnd(song):g.lowEnd],[styles?'First Groove input':detroit?'First Groove voicing':'Harmony',detroit||styles?detroitVoicing(events[0]?.pitches):g.harmonyMode||'Original phrase'],['Groove kick steps',F.sectionNotes(song,0,1).map(n=>n.step+1).join(', ')],['Active groove tracks',song.sections[1].tracks.map(i=>tr(i)+' '+song.tracks[i].name).join(', ')]])}<h3>Actual foreground events in Groove</h3>${table(['Step','Notes','Velocity','Gate (steps)'],events.map(n=>[n.step+1,n.pitches.map(note).join(' / '),n.vel,fmt(n.len)]))}<p>Unused voices are intentionally silent. For existing or captured sounds, timbre is determined by your chosen records rather than rewritten by this recipe. Listen to the foreground and low end first.</p></section>`;}
if(!sourced&&song.keptSoundTracks?.length)html+='<p class="notice"><strong>Kept sounds:</strong> '+song.keptSoundTracks.map(i=>'T'+String(i+1).padStart(2,'0')).join(', ')+' retained their original native patches and individual levels. Shared effects follow the selected source.</p>';
if(!sourced&&song.soundSourceSwap)html+='<p class="notice"><strong>Sound-source comparison:</strong> The composition, notes and arrangement were retained during a sound swap. '+(Number.isInteger(song.soundSeed)?'Independent sound palette seed: '+song.soundSeed+'. ':'')+' New sound settings may require register, articulation, rumble timing or mix adjustments; the musical design descriptions are listening targets, not a claim that the arrangement was regenerated.</p>';

 parts.focus=html;
 html='';
html+=`<section id="overview"><h2>Musical blueprint</h2><p>Seed <b>${e(song.seed)}</b> identifies this generation; reproduce it with the same generation settings and sound source. The scale pitch classes are <b>${e(scaleNames)}</b>. The generator derives pitched motifs and chords from the scale while the drum pitches are role-specific. At ${song.bpm} BPM a quarter note lasts ${fmt(60000/song.bpm)} ms and a sixteenth lasts ${fmt(15000/song.bpm)} ms. One ${song.bars}-bar pattern lasts ${fmt(secSeconds)} s.</p><p>Performance order and written layers</p>${table(['Track','Role','Machine','Sound','Total section trigs','Section appearances'],song.tracks.map((t,i)=>[tr(i),t.name,state.tracks[i].machine,state.tracks[i].presetName||'Not assigned',song.sections.reduce((sum,sec,k)=>sum+(sec.tracks.includes(i)&&!muted.includes(i)?F.sectionNotes(song,i,k).length:0),0),song.sections.filter(s=>s.tracks.includes(i)&&!muted.includes(i)).map(s=>s.name).join(', ')||'Muted / inactive']))}<p class="muted">Sound source: ${sourced?'Track-specific choices are listed in the sound palette and worksheets.':original?'Procedural original patches; unmapped fields inherit an initialized record.':song.soundSource==='captured'?(resolved?'Ordered captured kit with 16 sound records, levels and mapped shared FX copied.':'Ordered captured hardware kit; 16 sound records, levels and mapped shared FX copied.'):song.designMethod==='native-seeded'?'Native-seeded, role-specific sound recipes; mapped synthesis settings are rewritten.':'Existing compatible presets; synthesis fields are not rewritten.'} ${muted.length?'Muted in this snapshot: '+e(muted.map(tr).join(', '))+'.':'No local track mutes.'}</p></section>`;

 parts.overview=html;
 html='';
const profile=Study?.profiles[song.genre],c=song.composition;
if(sourced||song.patchStudy||song.designMethod||song.preservePresetSounds){const [goal,mapping]=patchStudyText(song);html+=`<section id="source-patch-design"><h2>Source-first patch design</h2><p>${e(goal)}</p><p>${e(mapping)}</p>${table(['Track','Intent and listening target'],song.tracks.map((t,i)=>[tr(i)+' · '+t.name,patchIntent(song,t,i,muted)]))}<p>Technical references: <a href="https://github.com/xrcstrecords/syxgrid-digitone-ii">SYXGRID community parameter interpretation</a>; <a href="https://www.boog.ie/guides/digitone-2">Boogie machine guide</a>; <a href="https://www.studiobrootle.com/dub-techno-production/">Studio Brootle dub production</a>; <a href="https://www.attackmagazine.com/technique/beat-dissected/">Attack production studies</a>. Numeric native codes are not automatically panel units.</p><p>Audition with complexity 0, solo each part, compare dry and wet at matched volume, and record the hardware result. Only add motion after the source is convincing.</p><p class="muted">Listening targets are intended outcomes, not audio measurements. Audition the actual sound on hardware.</p></section>`;}
 parts.source=html;
 html='';
let elapsed=0,bar=1;html+=`<section id="arrangement"><h2>Arrangement &amp; native slots</h2>${fig(arrangement(song,muted,slots),'Exact planned participation by section. Colored cells are active tracks; gray cells are absent or muted.')}${table(['Slot','Section','Repeats','Bars','Time','Purpose','Transfer'],song.sections.map((s,i)=>{let end=elapsed+s.loops*secSeconds,eb=bar+s.loops*song.bars-1,row=[slots[i],s.name,s.loops,`${bar}–${eb}`,time(elapsed)+'–'+time(end),s.transitionNote||sectionText[i]+(profile&&c?' '+['Establish the central pulse.',profile.groove,profile.harmony,'Shift the rhythmic motif and prepare the return.',profile.sound,'Reduce competing layers for the mix-out.'][i]:''),verified.includes(slots[i])?'Byte verified':context.failedSlot===slots[i]?'Failed / may have changed':'Not verified'];elapsed=end;bar=eb+1;return row}))}<p><b>Song Mode:</b> Enter the above pattern rows and repeat counts manually. The app uploads the six individual patterns, not the hardware Song Mode playlist.</p></section>`;

 parts.arrangement=html;
 parts.charts=song.tracks.map((t,i)=>{
  const params=t.presetBytes?null:t.recipe?.params;
  return '<details><summary>'+tr(i)+' · contour and lock diagrams</summary>'+
   (params?fig(envelope(params),'Illustrative AMP contour. Relative stage settings only.')+
    fig(envelope(params,true),'Illustrative filter contour. Amount and polarity are separate.'):'')+
   fig(lockChart(t,song,i,muted),'Cutoff values at written steps. Connecting lines do not indicate interpolation.')+'</details>';
 });
 return render();
}
const filename=song=>`techno-trainwreck-${String(song.genre).replace(/[^a-z0-9]+/gi,'-')}-${song.seed}-song-guide.html`;
root.ForgeReport={make,filename,locks};if(typeof module!=='undefined')module.exports=root.ForgeReport;
})(typeof window!=='undefined'?window:globalThis);

/* Song-dependent lessons. This renderer only reads the projected patterns and the
 * corresponding source metadata. All text imported from a song is escaped. */
(function(root){
'use strict';
const get=(name,path)=>root[name]||(typeof require==='function'&&require(path));
const Fig=get('ScoreFigures','./score-figures'),Profiles=get('StyleProfiles','./Resources/styles'),
 Lessons=get('ProductionLessons','./Resources/techniques'),Sources=get('StudySources','./Resources/sources'),
 Controls=get('StudyControls','./Resources/controls'),Rules=get('StyleRules','./style-rules');
const titles=['Genre masterclass','Generated song overview','Complete track architecture','Synthesis fundamentals',
 'Drum production','Kick drum masterclass','Bassline masterclass','Rumble and low-end construction','Harmony, melody and musical theory',
 'Native sound design','Filters and envelopes','Modulation masterclass','Advanced sequencing','Pattern by pattern',
 'Pattern transitions','Song arrangement','Effects processing','Mixing and compression','Live performance',
 'Guided patch reconstruction','Educational experiments','Genre authenticity analysis','Research and further learning'];
const roles=[
 'Anchor the low end. Listen for the instant of impact before judging the pitched tail.',
 'Set a midrange backbeat against the kick. Noise length determines how much of the following hat remains clear.',
 'Mark the high subdivision. Compare the quieter ticks with the open hat to find the secondary pulse.',
 'Let a longer bright stroke connect beats. Check for masking when a closed hat arrives.',
 'Give the middle register a syncopated answer. Follow its gaps against the clap.',
 'Put a sharper pitched edge above the percussion. Listen for beating with the chord or drone.',
 'Mark a detail or turnaround in the drum phrase. Compare the last bar with the first.',
 'Set the tonal floor. Follow the distance between the start of each low note and the nearest kick.',
 'Extend low pressure into the gaps. Check the next kick before raising the tail.',
 'Use pitched midrange attacks to mark harmonic rhythm. Compare the lower voice with the bass.',
 'Give the ear a repeatable foreground shape. Listen for the contour above the chord.',
 'Let slow upper motion frame the foreground. Check whether its tail covers the next attack.',
 'Subdivide the upper register. Separate the pitches entered on the grid from any engine-generated notes.',
 'Sustain a reference pitch or texture behind moving parts. Check the interval to the bass.',
 'Thread a repeating detail between hats and pitched attacks. Control its bright edge.',
 'Mark a boundary with contrast. Check whether the gesture recurs every time the pattern loops.'
];
const machines={
 'FM Tone':'Four operators can act as audible carriers or change another operator’s spectrum. Algorithm sets those connections. Compare the modulator envelope with the amplitude contour.',
 'FM Drum':'Swept pitch, FM body, transient and noise give independent ways to place the attack. Shortening the noise can reveal a longer pitched tail.',
 Wavetone:'Two oscillators draw from waveform tables. Wave choice and phase distortion supply partials for the filter. The relative levels determine which oscillator dominates.',
 Swarmer:'A main oscillator sits against six detuned companions. The beating depends on detuning and blend. This oscillator structure is separate from track unison.'
};
const val=(t,id)=>t.parameters.find(p=>p.id===id)?.value;
const visible=v=>v==null?'Check source':Number.isInteger(v)?v:Number(v.toFixed(5));
const count=p=>p.tracks.reduce((n,t)=>n+t.notes.length,0);
const ids=p=>p.tracks.filter(t=>t.active).map(t=>t.i);
const showRange=ns=>ns.length?Math.min(...ns)+'–'+Math.max(...ns):'—';
const lockCount=t=>t.locks.reduce((n,l)=>n+l.values.length,0);
const voice=t=>!t.voice?'Inherited / check kit':t.voice.enabled?t.voice.amount+' voices · spread '+t.voice.spread:'Unison off';
const words=(arr,empty='None')=>arr.length?arr.join(', '):empty;
const format=depth=>({quick:'Quick Reference',detailed:'Detailed Production Guide',full:'Full Educational Masterclass'})[depth];
function render(song,s,context,parts,{e,tr,table,note}){
 const {patterns:P,tracks:T}=s, active=T.filter(t=>t.active), style=Profiles[song.genre];
 if(!style)throw Error('The guide requires a supported genre profile.');
 const depth=['quick','detailed'].includes(context.depth)?context.depth:'full',full=depth==='full',quick=depth==='quick';
 const chosen=full?titles.map((_,i)=>i+1):quick?[2,3,14,18]:[1,2,3,5,6,7,8,9,10,12,13,14,15,16,17,18,21,22,23];
 const used=new Set(), links=(...keys)=>keys.flat().map(id=>{
  if(!Sources[id])throw Error('Missing study source '+id);
  used.add(id);return `<a class="cite" href="#source-${id}" title="${e(Sources[id].title)}">[${id}]</a>`;
 }).join(' ');
 const lesson=id=>{
  const l=Lessons[id];
  return `<aside><strong>${e(l.name)}</strong> ${e(l.lesson)} ${links(l.sources)}<p>${e(l.mistake)} ${e(l.experiment)}</p></aside>`;
 };
 const detail=(title,contents,open=false)=>`<details${open?' open':''}><summary>${e(title)}</summary>${contents}</details>`;
 const first=i=>P.find(p=>p.k===1&&p.tracks[i].active)||P.find(p=>p.tracks[i].active);
 const mark=i=>`<b class="part" style="--part:${Fig.color(i)}">${tr(i)} · ${e(T[i].name)}</b>`;
 const title=song.title||song.name||style.name+' / '+song.seed;
 const ver=P.filter(p=>p.verified).length;
 const check=Rules.validate(song,{muted:s.muted});
 const status=ver===P.length?ver+'/'+P.length+' byte-verified native patterns':context.attempted?ver+'/'+P.length+' patterns verified — incomplete upload':s.serialized?'Software serialization checked · no matching hardware verification':'Draft · native template pending';
 const comparison=song.acidComparison||song.detroitComparison||song.phraseComparison;
 const info=`<p class="status">${e(status)}${context.firmware?' · OS '+e(context.firmware.version)+' / '+e(context.firmware.build):''}</p>
 ${s.warnings.map(w=>`<p class="notice">${e(w)}</p>`).join('')}
 <p>${e(context.status||'The guide records this snapshot only. Later device edits and audible behavior are unknown.')}</p>`;

 const hook=style.hook, phrase=first(hook);
 const scale=song.harmonyScale?.notes||[], tonic=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'].indexOf(song.root);
 const degree=p=>{const j=scale.indexOf((p-tonic+12)%12);return tonic<0||!scale.length?'—':j<0?'outside':j+1;};
 const patterns=()=>table(['Pattern','Use','Steps × repeats','Tracks','Trigs','Locks','Transfer'],P.map(p=>[p.slot,p.name,p.steps+' × '+p.loops,words(ids(p).map(tr),'Silent'),count(p),p.tracks.reduce((n,t)=>n+lockCount(t),0),p.verified?'Verified':context.failedSlot===p.slot?'Failed':'Unverified']));
 const inventory=()=>table(['Role','Source and sound','Machine','Sequence','Active slots','Voice setup','ARP setting'],T.map(t=>[
  tr(t.i)+' '+t.name,t.source+' · '+(t.presetName||'Unnamed')+(t.changed===true?' · changed on last swap':t.changed===false?' · unchanged on last swap':'')+(t.selectedKeep?' · Keep Sound selected':''),t.machine,
  t.muted?'Muted':t.active?t.sequence:'Unused',words(P.filter(p=>p.tracks[t.i].active).map(p=>p.slot),'—'),voice(t),t.arp.mode??'Unknown']));
 const levels=()=>table(['Track',...P.map(p=>p.slot),'AMP','Pan','Chorus','Delay','Reverb','Drive'],T.map(t=>[tr(t.i),...P.map(p=>p.tracks[t.i].level??'Inherited'),...[96,95,92,93,94,104].map(id=>visible(val(t,id)))]));
 function compressor(){
  const rows=P.map(p=>{
   const c=p.compressor;
   return [p.slot,c.source===2?'T01'+(p.tracks[0].active?'':' · no attacks'):'Inherited',c.known?words(c.tracks.map(tr)):'Inherited',c.wet==null?'Inherited':c.wet?'In group':'Bypass',c.mix??'Inherited',...[c.threshold,c.attack,c.release,c.ratio,c.makeup,c.filter].map(x=>x??'Inherited')];
  });
  return `<h3>Sidechain and compressor</h3>${table(['Slot','Detector','Group','FX bus','Mix','Threshold','Attack','Release','Ratio choice','Makeup gain (raw)','Detector filter'],rows)}
  <p>${P.every(p=>!p.compressor.known&&p.compressor.enabled===false)?'Only zero compressor mix is applied. Other settings are inherited. ':''}The detector listens. The group carries audio. With zero wet mix there is no wet contribution. The shared FX bus can follow a different path. Compare the next kick with the direct bass and return in turn. These values cannot establish gain reduction. The ratio is a stored choice. Confirm the ratio label on the unit.</p>`;
 }
 const fxLabels={chorusDepth:'Chorus depth',chorusVolume:'Chorus return level',delayTime:'Delay time',feedback:'Delay feedback',delayHP:'Delay HP',delayLP:'Delay LP',delayVolume:'Delay return',reverbDecay:'Reverb decay',reverbVolume:'Reverb return',reverbPre:'Reverb pre-delay',reverbHP:'Reverb input HP filter',reverbLP:'Reverb input LP filter',masterDrive:'Master drive',patternVolume:'Pattern volume'};
 const effects=()=>table(['Shared setting',...P.map(p=>p.slot)],Object.keys(P[0].fx).map(key=>[fxLabels[key]||key,...P.map(p=>p.fx[key]==null?'Inherited':visible(p.fx[key]))]));
 function relation(t){
  const p=first(t.i);if(!p)return `<p>${mark(t.i)} · ${t.muted?'Muted':'Unused'} in all exported patterns. There is no active sequence to reconstruct.</p>`;
  const r=p.tracks[t.i],ns=r.notes,other=t.i===0?7:0,ref=p.tracks[other].notes;
  const same=ns.filter(n=>ref.some(x=>x.step===n.step)).length, off=ns.filter(n=>n.step%4).length;
  const strong=ns.reduce((a,b)=>b.vel>a.vel?b:a);
  const start=ns[0], end=ns.at(-1);
  const around=ref.length?`${same} of these attacks share a grid step with ${tr(other)}. ${same?'Compare the shared edge with either layer muted.':'Listen for the space between the two parts.'}`:`${tr(other)} leaves this pattern open.`;
  const changed=P.filter(x=>x!==p&&x.tracks[t.i].active&&JSON.stringify(x.tracks[t.i].notes)!==JSON.stringify(ns)).map(x=>x.slot);
  const refSteps=ns.filter(n=>n.step<16).map(n=>n.step+1);
  return `<h3>${mark(t.i)} · ${p.slot}</h3><p>${roles[t.i]} ${e(t.machine)} · ${e(t.presetName||'No source name')}. ${e(t.source)}. Mixer ${r.level??'inherited'}.</p>
  <p>First bar starts on ${refSteps.length?'steps '+refSteps.join(', '):'a full bar of rest'}. Across the pattern, ${off} of ${ns.length} attacks fall between quarter-note positions. ${around} The strongest written hit is step ${strong.step+1} at velocity ${strong.vel} with a gate of ${strong.len} steps. ${strong.ticks?'Its microtiming is '+strong.ticks+' ticks.':'It has no additional microtiming offset.'} ${showRange(ns.map(n=>n.vel))} is the velocity span.</p>
  <p>${t.i>=7?'From '+start.pitches.map(note).join('/')+' to '+end.pitches.map(note).join('/')+', the outer attacks move '+(end.pitches[0]-start.pitches[0])+' semitones. ':''}${lockCount(r)} lock values here. ${changed.length?'Compare the changed notation in '+changed.join(', ')+'.':'No other active slot changes this notation.'}</p>`;
 }
 function notation(t,p){
  const r=p.tracks[t.i];
  if(!r.active)return '';
  const rows=r.notes.map(n=>[n.step+1,n.pitches.map(note).join(' / '),t.i>=7?n.pitches.map(degree).join(' / '):'—',n.vel,n.len,n.ticks,words(r.locks.flatMap(l=>l.values.filter(x=>x.step===n.step).map(x=>l.name+' '+x.value)),'—')]);
  return detail(tr(t.i)+' · '+p.slot+' · '+t.name+' · '+rows.length+' trigs',table(['Step','Pitches','Degrees','Velocity','Gate','Ticks','Locks'],rows));
 }
 function setting(t,ids){
  return words(t.parameters.filter(x=>ids.includes(x.id)).map(x=>x.name.replace(/ raw| index/g,'')+' '+visible(x.value)),'Check on device');
 }
 function program(t){
  const p=first(t.i), original=song.tracks[t.i];
  const changed=t.parameters.filter(x=>x.changed), preset=original.presetSelection;
  const row=x=>[Controls.page(x.id),x.name.replace(/ raw/g,''),visible(x.value),x.changed?(t.kept?'Kept edit from ':'Changed from ')+(x.before==null?'unknown':visible(x.before)):x.generated?'Recipe':'Retained',Controls.explain(x,t)];
  const fields=t.parameters.filter(x=>x.changed||x.generated),other=t.parameters.filter(x=>!x.changed&&!x.generated);
  const list=xs=>table(['Page','Setting','Native units','Origin','What to listen for'],xs.map(row));
  return `<section class="track" id="track${t.i+1}"><h3>${mark(t.i)} / ${e(t.machine)}</h3>
   <p>${e(t.presetName||'Unassigned sound')} · ${e(t.source)} · ${p?'first study slot '+p.slot:'no active trigs'}. ${original.presetMigration?'A keyboard-layout migration was applied. ':''}${preset?.rumbleSubstitute?'T09 is a low-end substitute. Check it in isolation.':''}</p>
   ${p?`<p>${roles[t.i]} ${e(machines[t.machine]||'Check the source machine.')} ${e(original.nativeDesign?.why||'For retained controls the notes below explain function. Original designer intent is unknown.')}</p>`:''}
   ${changed.length?'<h4>Native recipe adjustments</h4>':''}
   ${fields.length?detail(fields.length+' programmed controls',list(fields)):''}
   ${other.length?detail(other.length+' retained controls · inspect on the source',list(other)):''}
   ${parts.charts?.[t.i]||''}
   <a href="#chapter-3">Track index</a></section>`;
 }
 function lab(t){
  const p=first(t.i);
  if(!p)return `<h3>Guided hardware laboratory · ${tr(t.i)}</h3><p>${t.muted?'Muted':'Unused'}. Leave the sequence empty.</p>`;
  const r=p.tracks[t.i],n=r.notes[0],l=r.locks.find(l=>l.values.length),event=l?.values[0];
  const syn=t.parameters.filter(x=>x.id>=33&&x.id<=72).sort((a,b)=>Number(b.changed)-Number(a.changed)).slice(0,5).map(x=>x.id);
  const amp=val(t,97)===0?[87,88,89]:val(t,97)===1?[87,89,90,91]:[87,89];
  return `<article id="lab-${t.i}"><h3>Guided hardware laboratory · ${mark(t.i)}</h3>
  <ol><li>On a copy of ${p.slot}, select ${tr(t.i)} with TRK + TRIG ${t.i+1}. Start with ${e(t.presetName||'the original source')} on ${e(t.machine)}. ${roles[t.i]} Use the <a href="#track${t.i+1}">complete worksheet</a> for all known settings and their origin. Preserve any unlisted settings.</li>
  <li>On SYN, compare ${e(setting(t,syn))}. ${e(machines[t.machine]||'Check the source.')} Do not translate an unconfirmed enum by ear into a number.</li>
  <li>On FLTR check ${e(t.filter||'the original type')} and ${e(setting(t,[74,75,76,78,79,80,81]))}. On AMP check ${e(setting(t,amp))}. Listen for whether the brightness or the level dies away first.</li>
  <li>Use GRID RECORDING. Start at step ${n.step+1} with ${n.pitches.map(note).join(' + ')}, velocity ${n.vel}, gate ${n.len} sixteenths and offset ${n.ticks} ticks. Copy the remaining <a href="#pattern-${p.k}">events and locks</a>. ${l?'Hold step '+(event.step+1)+' and set '+e(l.name)+' to '+event.value+'. Compare the next unlocked attack.':'Leave the steps free of parameter locks for this part.'} ${e(r.arp.type)}.</li>
  <li>Restore ${e(setting(t,[92,93,94,104]))} and track level ${r.level??'from source'}. Compare in context with ${tr(t.i===0?7:0)} where active. ${links('R27')}</li></ol></article>`;
 }
 function transition(a,b){
  const prev=ids(a),next=ids(b),added=next.filter(i=>!prev.includes(i)),gone=prev.filter(i=>!next.includes(i));
  const delta=next.filter(i=>prev.includes(i)).map(i=>{
   const x=a.tracks[i],y=b.tracks[i],map=new Map(x.notes.map(n=>[n.step,n]));
   const same=y.notes.filter(n=>map.has(n.step));
   const pitch=same.filter(n=>String(n.pitches)!==String(map.get(n.step).pitches));
   const change=same.filter(n=>['ticks','len','vel'].some(key=>n[key]!==map.get(n.step)[key]));
   const affected=words(pitch.map(n=>n.step+1),'—');
   return [tr(i),same.length-pitch.length,x.notes.length-same.length,y.notes.length-same.length,affected,change.length,JSON.stringify(x.locks)===JSON.stringify(y.locks)?'Same':'Changed',x.level===y.level?'Same':(x.level??'?')+' → '+(y.level??'?')];
  });
  const effectsChanged=Object.keys(a.fx).filter(key=>a.fx[key]!==b.fx[key]).map(key=>fxLabels[key]||key);
  const diff=count(b)-count(a), shared=delta.reduce((n,r)=>n+r[1],0);
  return `<h3>${a.slot} → ${b.slot} · ${e(a.name)} into ${e(b.name)}</h3>
  <p>${diff?'The next cycle has '+Math.abs(diff)+(diff>0?' more':' fewer')+' attacks.':'The attack count stays constant.'} ${shared} onsets keep their pitch and step. ${shared?'Use those attacks to align the change.':'Cue the first downbeat carefully because there is no matching onset to bridge it.'} Entering layers · ${words(added.map(tr))}. Departures · ${words(gone.map(tr))}.</p>
  <p>${effectsChanged.length?'Shared effects with a setting change · '+e(words(effectsChanged)):'The mapped shared effects stay the same'}. FX bus routing ${a.compressor.wet===b.compressor.wet?'has no observed change':'changes'}. Sound records are shared across the planned patterns. Check tails separately.</p>
  ${Fig.comparison(s,b.k)}
  ${detail('Compare retained layers',table(['Track','Same pitch + step','Removed starts','Added starts','Repitched steps','Velocity, gate or timing changes','Locks','Level'],delta))}`;
 }
 function experiment(t){
  const p=first(t.i),r=p.tracks[t.i], hit=r.notes.reduce((a,b)=>a.vel>b.vel?a:b);
  const newVel=hit.vel>24?hit.vel-18:hit.vel+12;
  const lane=r.locks.find(l=>l.id===74),lock=lane?.values.find(x=>x.value>=8);
  let change,listen;
  const trial=t.i===0&&t.machine==='FM Drum'?[56,'SYN body decay','Compare how quickly the kick gives way to the bass. A shorter pitched body can reveal the following entrance.']:
   t.i===7&&t.filter==='Lowpass 4'?[75,'FLTR resonance','Listen for a less pronounced peak during each sweep. Compare the body of the same low note before judging the accent.']:
   t.i===9&&song.genre==='Dub Techno'?[93,'FX delay send','Listen in the gaps after the chord. A quieter echo can change the perceived rhythm without changing the dry attack.']:
   [2,3].includes(t.i)?[89,'AMP decay','Listen for a larger gap before the next bright onset. Compare against the other hat without raising either level.']:null;
  const value=trial&&val(t,trial[0]);
  if(trial&&Number.isInteger(value)&&value>=8&&!r.locks.some(l=>l.id===trial[0])){
   change='Compare '+trial[1]+' at '+value+' and '+(value-8)+' native units. Match the display scale on the source first. Keep step '+(hit.step+1)+' at velocity '+hit.vel+'.';
   listen=trial[2];
  }else if(lock){
   change=`Hold step ${lock.step+1} and lower its locked FLTR cutoff from ${lock.value} to ${lock.value-8}. Keep velocity and gate fixed.`;
   listen='Does the change affect the accent more than its pitch? A lock moves the starting point for the filter contour.';
  }else if(t.i===12&&r.arp.active&&r.arp.held){
   change=`In ARP change ${e(r.arp.mode)} to OFF. Leave the held pitches in place.`;
   listen='Compare the subdivision with the simultaneous attack. The input voicing and the repeated output are distinct.';
  }else if(t.i===8&&r.level>8){
   change=`On the mixer lower T09 from ${r.level} to ${r.level-8}. Keep T01 unchanged.`;
   listen='Does the initial hit become clearer? A competing tail can mask a transient even when the hit itself stays fixed.';
  }else{
   change=`Hold step ${hit.step+1} and change TRIG velocity from ${hit.vel} to ${newVel}. Keep ${hit.pitches.map(note).join('/')} and the ${hit.len}-step gate.`;
   listen='Compare the prominence of this onset with its neighbors. If little changes, inspect the source velocity response before editing its volume.';
  }
  return `<article><h3>${mark(t.i)} · ${p.slot} · ${e(t.machine)}</h3><p>${change} ${listen} ${roles[t.i]} Use FUNC + NO to return to the temporary save made before this trial.</p></article>`;
 }
 const activeMachines=[...new Set(active.map(t=>t.machine))];
 const roleTable=()=>table(['Part','Relationship to the others','Gate range','Velocity range'],active.map(t=>{
  const n=P.flatMap(p=>p.tracks[t.i].notes);return [tr(t.i),roles[t.i],showRange(n.map(q=>q.len)),showRange(n.map(q=>q.vel))];
 }));
 const motion=()=>table(['Part','Source','Resting cutoff','Envelope','LFO 1 speed / multiplier / fade / destination / shape / phase / mode / depth','LFO 2 / 3 depth','Lock values per slot'],active.map(t=>[
  tr(t.i),t.source,visible(val(t,74)),visible(val(t,76)),[1,5,9,13,17,21,25,29].map(id=>visible(val(t,id))).join(' / '),[30,31].map(id=>visible(val(t,id))).join(' / '),P.map(p=>lockCount(p.tracks[t.i])).join(' · ')]));
 const arp=()=>table(['Slot','T13 input','Mode','Speed','Gate','Octaves','Unison'],P.map(p=>{const t=p.tracks[12],a=t.arp;
  return [p.slot,a.type,a.mode??'Unknown',a.speed??'—',a.noteLength??'—',a.range??'—',voice(t)];}));
 const build=[
 ()=>`${parts.intro}<p>Label listening suggestions · ${e(style.labels)}. Compare releases across years before treating the boundaries as fixed. ${links(style.sources)}</p>
   <p><b>For this study</b> · ${e(style.rhythm)} ${e(style.transition)} ${e(style.mix)}</p><aside>${e(style.failure)} ${e(style.evidence)}</aside>`,
 ()=>`${info}${quick?'':parts.overview}
   <p>Four quarter-note beats per bar, sixteen sixteenth-note steps. ${P.length} pattern slots and ${active.length} tracks with written input. Machines in use · ${e(words(activeMachines))}. ${comparison?'This is a matched Groove comparison. Keep levels constant across slots.':'Use the pattern names and repeats below as a performance plan.'}</p>
   <p>${song.bpm} BPM sits ${song.bpm>=style.range[0]&&song.bpm<=style.range[1]?'within':'outside'} the working range ${style.range.join('–')} BPM. A sixteenth takes about ${Math.round(15000/song.bpm)} ms. Check whether the shortest repeated gesture has time to separate. ${e(style.harmony)}</p>
   ${patterns()}${quick?'':parts.focus}`,
 ()=>`${inventory()}<p>“Unused” refers to the sequence. Its sound may remain in the kit for later edits. A Keep Sound selection applies to future swaps. A kept sound records a completed operation. Shared effects can still change.</p>
   ${quick?table(['Part','Cutoff','Resonance','Attack','Decay','Unison'],active.map(t=>[tr(t.i),...[74,75,87,89].map(id=>visible(val(t,id))),voice(t)])):roleTable()+Fig.voices(s)}`,
 ()=>`<p>A repeating oscillator supplies a fundamental and can supply multiples of it called harmonics. Two slightly different frequencies beat against each other. Distortion can create additional partials before or after filtering. Compare at matched volume to isolate that color. ${links('R337','R27')}</p>
   ${activeMachines.map(m=>`<h3>${e(m)} · ${active.filter(t=>t.machine===m).map(t=>tr(t.i)).join(' / ')}</h3><p>${e(machines[m])}</p>`).join('')}
   ${Fig.synthesis(s)}${activeMachines.some(m=>m?.startsWith('FM'))?lesson('fm'):''}${activeMachines.includes('Swarmer')?lesson('cloud'):''}
   <p>Unison assigns voices to the same attack. Spread distributes them across the stereo field. Check a long chord before widening the next layer because the voice pool is shared.</p>`,
 ()=>`<p>${e(style.drums)} ${links('R105','WIT')}</p>${Fig.rhythm(s)}${active.filter(t=>t.i<7).map(relation).join('')}${lesson('pocket')}
   <p>Listen for coincidence first. A hat on the same step as the foreground can hide its attack. A softer hit one step later can read as an answer. ${e(style.rhythm)}</p>`,
 ()=>`${relation(T[0])}${T[0].active?`<p>${e(machines[T[0].machine])} ${e(T[0].machine==='FM Drum'?setting(T[0],[33,34,35,49,50,54,55,56,57]):setting(T[0],[33,34,35]))}. ${e(setting(T[0],[74,75,87,89,96,104]))}.</p>
   <p>The written note starts the voice. Its sounding fundamental depends on tuning and pitch movement. Compare T01 alone, then add only the active low parts and listen for lost punch. ${full?'<a href="#lab-0">Rebuild this kick</a>':'See the T01 worksheet for its source controls.'}</p>${lesson(T[0].machine==='FM Drum'?'pitchfall':'pulse')}`:''}`,
 ()=>`${relation(T[7])}${T[7].active?`${Fig.roll(s,7)}<p>${e(style.low)} ${e(setting(T[7],[74,75,76,79,89,104]))}. ${T[7].glide?'The mapped mono legato and constant-time glide setup can connect overlapping input. Check note priority by listening.':'A long gate can connect attacks. No mapped glide is established for this patch.'}</p>
   ${song.genre==='Acid Techno'?lesson('resonant'):lesson('space')}${notation(T[7],first(7))}`:''}`,
 ()=>`${Fig.lowEnd(s)}${T[8].active?relation(T[8])+`<p>${song.rumbleDesign&&T[8].machine==='FM Drum'?'T09 derived FM Drum · a separately synthesized voice. A reverb return may extend it.':'T09 plays the assigned source. The source name cannot establish its synthesis or a sampled kick origin.'} A studio alternative would filter a reverberated kick. There is no claim of resampling here. ${e(setting(T[8],[74,87,89,93,94]))}. ${links('R70','R76')}</p>`:'<p>T09 has no active trigs. '+(song.rumbleDesign&&T[8].machine==='FM Drum'?'The assigned T09 derived FM Drum patch is silent in this export. ':'')+'Listen to how T01 decays into the available space before adding a tail.</p>'}`,
 ()=>`<p>${e(style.tonality)} ${links('MJ','R75')}</p>${parts.harmony}${Fig.harmony(s)}
   ${active.filter(t=>[9,10,11,12,13,14,15].includes(t.i)).map(relation).join('')}${T[10].active?Fig.roll(s,10):''}`,
 ()=>`<p>Use the named preset or initialized source as a starting point. Values are native control units. Neutral positions, ratios, modes and menu scales may differ on the display. Unknown fields stay with the sound. Compare to the panel before attempting manual entry. ${links('R27','OS')}</p>
   <div id="tracks">${T.map(t=>`<a class="track-link" href="#track${t.i+1}">${tr(t.i)}</a>`).join(' ')}</div>
   ${parts.source?detail('Source choices and listening targets for all tracks',parts.source):''}${T.map(program).join('')}`,
 ()=>`${lesson('gates')}${Fig.envelopes(s)}
   ${table(['Track','Filter','Cutoff / resonance / ENV','Filter A D S R','Amplitude shape','Drive'],active.map(t=>{
    const a=val(t,97),read=ids=>ids.map(id=>visible(val(t,id))).join(' / ');
    return [tr(t.i),t.filter||'Verify type',read([74,75,76]),read([78,79,80,81]),a===0?'AHD · '+read([87,88,89]):a===1?'ADSR · '+read([87,89,90,91]):'Check mode',visible(val(t,104))];
   }))}<p>ENV around 64 can leave little envelope sweep. A high resonance setting then emphasizes a more stationary band. Change the amount before deciding whether to lengthen decay. ${links('R27','R337')}</p>`,
 ()=>`${parts.motion}${lesson('motion')}${Fig.modulation(s)}${motion()}
   <p>MOD can vary a destination repeatedly or retrigger a waveform. Speed and multiplier work together. Fade determines when depth becomes audible. Read the waveform, destination and trigger labels on the original sound. Unknown enums, synchronization and unmapped LFO 2/3 settings cannot be reconstructed from depth alone. A bipolar depth of 64 is neutral. On the MOD page, FREE lets the oscillator run and TRIG restarts its cycle on an attack. These are options to check on the device. No route is inferred from a nonzero code. ${links('R27')}</p>`,
 ()=>`<p>${e(style.sequencing.limits)} A written pickup repeats each cycle. It does not imply probability, a retrig or a hardware polymeter. Use the pattern events below to reproduce the placement. The app swing setting is ${song.swing}. Check the panel before translating it to a ratio. ${links('R27')}</p>
   ${Fig.timing(s)}${arp()}${lesson('arp')}`,
 ()=>quick?Fig.arrangement(s)+arp():`<p>One-based steps, MIDI C4 = 60, gates in sixteenths and signed microtiming in 1/24-step ticks. Events describe input before any arpeggiator. The tables include every active layer, including single notes and chords.</p>`+P.map(p=>{
  const t=p.tracks[hook],meta=song.stylePhrasing?.changes?.[p.k];
  return `<article id="pattern-${p.k}"><h3>${p.slot} · ${e(p.name)} · ${p.loops}×</h3>
  <p>${e(comparison?'Listen for a change of articulation against the reference Groove.':song.sections[p.k].transitionNote||['Establish a pulse.','Locate the repeating figure.','Expose the space between entrances.','Prepare the downbeat.','Check the return of the main phrase.','Clear the foreground.'][p.k])}
  ${ids(p).length} active tracks · ${count(p)} attacks · ${(count(p)*16/p.steps).toFixed(1)} trigs per bar across all parts. ${t.active?tr(hook)+' begins on step '+(t.notes[0].step+1)+' with '+t.notes[0].pitches.map(note).join('/')+' and '+lockCount(t)+' locked values.':tr(hook)+' rests.'}</p>
  ${meta&&!comparison?`<p>Original phrase pass before edits and mutes · ${meta.accents} hat velocities shaped, ${meta.shortened} bass gates shortened, ${meta.omitted} end hits removed${meta.pickup?', pickup on step '+meta.pickup:''}.</p>`:''}
  ${Fig.pattern(s,p.k)}${full?active.map(t=>notation(t,p)).join(''):''}</article>`;
 }).join(''),
 ()=>`<p>${e(comparison?'Listen with the same monitor level for every slot.':style.transition)} ${links('R22')}</p>${P.slice(1).map(b=>transition(P[b.k-1],b)).join('')}`,
 ()=>`<h3>Arrangement density and voice budgeting</h3>${Fig.arrangement(s)}${parts.arrangement}<p>The repeats are a manual performance plan. The application encodes patterns, without writing a Song Mode playlist. Compare the density with the overlap estimate in chapter 22. A release tail may outlast a gate.</p>`,
 ()=>`${lesson('return')}<p>${e(style.effects)} Follow a track’s send to the shared return. The high-pass clears low energy and the low-pass darkens repeats. Time sets the spacing, feedback governs later repeats, and reverb decay shapes their persistence. The chorus depth changes pitch movement. ${links('R27')}</p>${effects()}`,
 ()=>`<h3>Effective track levels by pattern</h3>${levels()}<p>Level zero marks silent slots or a silent setting. AMP volume and mixer level act separately. Pan center is 64. Values are native units, without any loudness measurement.</p>
  ${compressor()}${quick?effects():Fig.mix(s)+lesson('balance')+lesson('duck')+`<p>${e(style.mix)} In a copy of ${first(0)?.slot||P[0].slot} compare compressor mix at zero and the saved value. Check the detector, then the affected tracks. Shorten release if recovery obscures the following beat. Compare makeup at matched monitoring level. Confirm gain reduction on the device.</p>`}`,
 ()=>`<p>Use a disposable copy. With the active pattern selected, FUNC + YES makes a temporary save. FUNC + NO reloads it and discards subsequent edits to that pattern. Reload before moving on. This safety point does not survive changing projects. ${links('R27')}</p>
  <ol><li>Start with ${P[0].slot}. Count ${P[0].steps/16} bars. Follow the repeats in chapter 16 and cue the next pattern at its boundary.</li>
  <li>${phrase?'In '+phrase.slot+' mute '+tr(hook)+' for one pass. Restore it at step '+(phrase.tracks[hook].notes[0].step+1)+' and listen to how the entrance redefines the pulse.':'The profile foreground is absent. Compare the most active layer with silence.'}</li>
  <li>Before the return, reduce a nonzero delay or reverb send listed in chapter 18. Bring it back over one pass. Listen for the first dry attack before the wash returns. Reload the temporary save.</li></ol>`,
 ()=>`<p>Work on a duplicate with monitoring low. Match the source first, then the mapped edits. Some fields are intentionally preserved and a complete reconstruction from an initialized sound may be impossible. See OS 1.12 §§9.6–7, 10.12 and 11–12. ${links('R27')}</p>${T.map(lab).join('')}`,
 ()=>`<p>For ${e(style.name)}, test this priority first. ${e(style.rhythm)} Start each trial with FUNC + YES on a disposable copy of the indicated pattern. Listen at matched level and restore before the next trial. ${links('R27')}</p>${(full?active:active.filter(t=>[0,7,hook,12].includes(t.i))).map(experiment).join('')}`,
 ()=>`<p>${e(style.failure)} ${links(style.sources)}</p>
  <ul>${check.observations.map(x=>`<li>${e(x)}</li>`).join('')}</ul>
  <aside>${check.issues.length?'Review these observations before uploading.':'The structural checks raised no flags.'} Sound quality, headroom and stylistic credibility need listening.</aside>
  ${check.issues.map(x=>`<p>${e(x.message)}</p>`).join('')}
  <h3>Profile listening prompts</h3>${style.techniques.map(k=>`<p><b>${e(Lessons[k].name)}</b> · ${e(Lessons[k].expected)} ${e(Lessons[k].experiment)} ${links(Lessons[k].sources)}</p>`).join('')}`,
 ()=>`<p>Use these readings to compare approaches. Panel operations come from the Digitone II manual. The app’s engineering choices and binary mappings require separate confirmation. Artist and label suggestions are listening references.</p>
 ${[...used].map(id=>{const x=Sources[id];return `<article id="source-${id}"><h3>[${id}] ${x.url?`<a href="${e(x.url)}">${e(x.title)}</a>`:e(x.title)}</h3><p>${e([x.author,x.date,x.kind,x.section].filter(Boolean).join(' · '))}</p><p>${e(x.finding)}</p></article>`;}).join('')}`
 ];
 const chapters=chosen.map(n=>`<section class="chapter" id="chapter-${n}"><a href="#contents" class="up">Contents ↑</a><span class="kicker">Chapter ${String(n).padStart(2,'0')}</span><h2>${titles[n-1]}</h2>${build[n-1]()}</section>`).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)} · ${format(depth)}</title><style>${css}${Fig.css}</style></head>
 <body><main><header><div class="kicker">Techno Trainwreck · 1.1.0 &nbsp; / &nbsp; Digitone II</div><h1>${e(title)}</h1><p>${format(depth)}</p>
 <div class="facts">${[song.bpm+' BPM',song.root+' '+(song.harmonyScale?.name||'tonal center'),song.bars+' bars',song.complexity+'% motion','Seed '+song.seed,active.length+' active tracks'].map(x=>`<b>${e(x)}</b>`).join('')}</div>
 <p>${e(status)}</p></header><nav id="contents"><h2>Contents</h2>
 <div class="toc">${chosen.map(n=>`<a href="#chapter-${n}"><b>${String(n).padStart(2,'0')}</b> ${titles[n-1]}</a>`).join('')}</div>
 <div class="tools"><button id="expand-all" onclick="document.querySelectorAll('details').forEach(d=>d.open=true)">Expand all</button><button id="collapse-all" onclick="document.querySelectorAll('details').forEach(d=>d.open=false)">Collapse all</button>${quick?'':'<a href="#genre-introduction">Genre introduction</a>'}</div></nav>
 ${chapters}<footer>Techno Trainwreck · Every disaster is a learning opportunity. <a href="#contents">Back to contents</a></footer></main></body></html>`;
}
const css=`
*{box-sizing:border-box}
:root{color:#192e34;background:#e8ece9;font:16px/1.58 system-ui,sans-serif;overflow-wrap:anywhere}
body{margin:0}main{width:min(1120px,100%);margin:auto;background:#fffef9}
header,nav,.chapter,footer{padding:clamp(20px,5vw,64px)}
header{background:#11383a;color:#fffef9;border-top:8px solid #e48254}
header p{color:#cef1e6;margin:.55rem 0}header .kicker{color:#ffbe90}
h1,h2,h3,h4{line-height:1.16;text-wrap:balance;break-after:avoid}
h1,h2{font-family:Georgia,serif;font-weight:500;letter-spacing:-.032em}
h1{font-size:clamp(2.4rem,6vw,5rem);margin:1.25rem 0 .25rem}
h2{font-size:clamp(1.85rem,4vw,3.1rem);margin:.42em 0 .75em}
.chapter section h2,h3{font:650 1.24rem/1.3 system-ui,sans-serif;letter-spacing:0;margin:1.6em 0 .5em}
p,li{max-width:82ch}p{margin:.7em 0 1em}li+li{margin-top:.5em}
.facts{display:flex;gap:16px 32px;flex-wrap:wrap;margin:2rem 0 1rem;padding:1em 0;border-block:1px solid #59807a}
nav{background:#f6f4ed}nav h2{margin-top:0;font-size:2rem}.toc{columns:2 300px;column-gap:2rem}
.toc a{display:block;break-inside:avoid;padding:5px;text-decoration:none;border-bottom:1px solid #d8ddda}
.toc b{display:inline-block;color:#a33717;min-width:2.2em}
.tools{display:flex;gap:.6em;align-items:center;flex-wrap:wrap;margin-top:1.5rem}
button,.track-link{cursor:pointer;background:#fffef9;border:1px solid #a7b8b5;border-radius:4px;color:#105b56;font:inherit;padding:.45em .75em}
button:hover,.track-link:hover,.toc a:hover{background:#dceee9}
.track-link{display:inline-block;margin-bottom:5px;font-size:.88rem;text-decoration:none}
.chapter{border-top:1px solid #becbc7}.kicker,.up{font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#a43716}
.up{float:right;letter-spacing:.04em}a,summary{color:#00645f;text-underline-offset:.17em}
summary{cursor:pointer;padding:10px 0;font-weight:600}details,article,.track{border-top:1px solid #d6dfda;margin:.7em 0}
.cite{font:600 .8rem system-ui;white-space:nowrap}.part{border-left:5px solid var(--part);padding-left:.6em;color:var(--part)}
aside,.notice,.callout{border-left:4px solid #087868;padding:1em 1.25em;margin:1.25em 0;background:#edf5f0}
.notice{border-color:#a43716;background:#fdf0e7}aside strong{display:block;color:#07564f;margin-bottom:.35em}aside p{margin-bottom:0}
.scroll{max-width:100%;overflow-x:auto;margin:1em 0 1.5em}table{border-collapse:collapse;font-size:.88rem;font-variant-numeric:tabular-nums;line-height:1.45;width:100%;overflow-wrap:normal}
th,td{text-align:left;vertical-align:top;padding:.7em;border-bottom:1px solid #d8dfdb;min-width:4em}
th{background:#193f42;color:#fff}tr:nth-child(even) td{background:#f3f5f1}td:first-child{font-weight:600}
figure{margin:1em 0;overflow:auto}svg{display:block;max-width:100%;height:auto}figcaption,.muted,footer{font-size:.9rem;color:#526565}
footer{border-top:1px solid #d8dfdb}.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:1rem}
@media print{body,main,header,nav,:root{background:white;color:black;width:100%;font-size:10pt}header p,header .kicker{color:#193f42}.tools,.up{display:none}header,nav,.chapter,footer{padding:0}.chapter{break-before:page}
 table{font-size:7.5pt;table-layout:fixed;overflow-wrap:anywhere}td,th{padding:3pt;min-width:0}th{background:#ddd;color:black}tr,figure,aside{break-inside:avoid}.scroll,figure{overflow:visible}details::details-content{display:block;content-visibility:visible}summary{color:black}}
`;
root.Course={render,titles};if(typeof module!=='undefined')module.exports=root.Course;
})(typeof window!=='undefined'?window:globalThis);

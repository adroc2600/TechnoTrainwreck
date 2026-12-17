/* Song-dependent lessons. This renderer only reads the projected patterns and the
 * corresponding source metadata. All text imported from a song is escaped. */
(function(root){
'use strict';
const get=(name,path)=>root[name]||(typeof require==='function'&&require(path));
const Fig=get('ScoreFigures','./score-figures'),Profiles=get('StyleProfiles','./Resources/styles'),
 Lessons=get('ProductionLessons','./Resources/techniques'),Sources=get('StudySources','./Resources/sources'),
 Controls=get('StudyControls','./Resources/controls'),Rules=get('StyleRules','./style-rules');
const Rhythms=get('Rhythms','./Resources/rhythms');
const {gateLabel}=get('ForgeNative','./native');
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
const attacks=p=>p.tracks.reduce((n,t)=>n+t.timeline.length,0);
const clockLabel=t=>t.clock?.speed?t.clock.steps+' steps · '+t.clock.speed+'×':'clock unconfirmed';
const ids=p=>p.tracks.filter(t=>t.active).map(t=>t.i);
const showRange=ns=>ns.length?Math.min(...ns)+'–'+Math.max(...ns):'—';
const lockCount=t=>t.locks.reduce((n,l)=>n+l.values.length,0);
const voice=t=>!t.voice?'Inherited / check kit':t.voice.enabled?t.voice.amount+' voices · spread '+t.voice.spread:'Unison off';
const from=t=>['scratch','pattern'].includes(t.origin?.root)?
 [t.origin.slot,Number.isInteger(t.origin.sourceTrack)?'T'+String(t.origin.sourceTrack).padStart(2,'0'):''].filter(Boolean).join(' '):'';
const provenance=t=>t.origin?.kind==='unused'?t.source:[t.source,from(t),t.origin?.name&&t.origin.name!==t.presetName?t.origin.name:'',t.presetName||'Unnamed'].filter(Boolean).join(' · ');
const originName={scratch:'Synthesized from scratch',library:'Library preset',pattern:'Saved pattern',current:'Current sound',unused:'Unused'};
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
  tr(t.i)+' '+t.name,provenance(t)+(t.changed===true?' · changed on last swap':t.changed===false?' · unchanged on last swap':'')+(t.selectedKeep?' · Keep Sound selected':''),t.machine,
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
 // Spacing is measured from the two decoded onsets. A gate can be
 // substantially shorter or longer than the interval to the next attack.
 const durations=new Map([[16,'whole'],[12,'dotted half'],[8,'half'],[6,'dotted quarter'],[4,'quarter'],[3,'dotted eighth'],
  [2,'eighth'],[1.5,'dotted sixteenth'],[1,'sixteenth'],[.75,'dotted 32nd'],[.5,'32nd'],[.25,'64th'],
  [64/24,'quarter triplet'],[32/24,'eighth triplet'],[16/24,'sixteenth triplet']]);
 const duration=x=>durations.get(x)||visible(x)+' × 1/16';
 function common(values){
  const counts=new Map();
  for(const x of values)counts.set(x,(counts.get(x)||0)+1);
  return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([x,count])=>duration(x)+' × '+count).join(', ')||'single entrance';
 }
 function rhythm(t,p){
  const r=p.tracks[t.i],ns=r.notes,mode=val(t,97),speed=r.clock?.speed||1;
  const intervals=ns.slice(1).map((n,j)=>((n.step-ns[j].step)*24+n.ticks-ns[j].ticks)/24);
  // Intervals use local steps, but the encoded gates use pattern sixteenths.
  const gaps=intervals.filter((x,j)=>x/speed>ns[j].len).length;
  const grid=ns.slice(1).map((n,j)=>n.step-ns[j].step),nudged=ns.filter(n=>n.ticks);
  const shifted=ns.filter(n=>n.step%2).length,off=r.timeline.filter(n=>n.position%4).length;
  const sustain=ns.filter(n=>n.len>=4).length;
  const hold=val(t,88),fixed=mode===0&&hold>=0&&hold<=126;
  const tail=mode===1?'ADSR release '+visible(val(t,91))+' shapes the tail once the gate closes. Compare a shorter gate at the same attack position.':
   mode===0&&hold===127?'AHD with HOLD set to NOTE follows the gate. Listen to the decay after note-off.':
   fixed?'AHD with fixed HOLD '+visible(hold)+' ignores note-off at the amplifier. Compare AMP decay '+visible(val(t,89))+' with a shorter setting.':
   'Check the AMP mode and decay on the sound. A gate ending does not guarantee silence.';
  const movement=P.filter(q=>q.tracks[t.i].active).map(q=>{
   const other=q.tracks[t.i].notes;
   const delta=other.length-ns.length, longer=other.filter(n=>n.len>=2).length;
   const positions=new Set(ns.map(n=>n.step));
   const added=other.filter(n=>!positions.has(n.step)).map(n=>n.step+1);
   return [q.slot,other.length,delta>0?'+'+delta:delta,added.slice(0,8).join(', ')+(added.length>8?' …':'')||'—',longer,common(other.map(n=>n.len))];
  });
  return `<p><b>Attack spacing</b> · ${e(common(grid.map(x=>x/speed)))} on the straight grid at ${e(clockLabel(r))}. ${nudged.length?'After local timing edits · '+e(common(intervals.map(x=>x/speed)))+'. ':''}
   ${off?'The '+off+' attacks between beats give the ear a second pulse against the quarter.':'The attacks reinforce the beat. Listen for syncopation in the other parts.'}
   ${shifted} attacks occupy the second step of a swing pair. ${p.swing&&shifted?'Swing '+p.swing+' delays those positions in the app.':'These attacks receive no swing delay in the app.'}
   ${nudged.length?'Offsets span '+showRange(nudged.map(n=>n.ticks))+' ticks among the '+nudged.length+' shifted attacks.':'All local offsets are zero.'}</p>
   <p><b>Gate and space</b> · ${e(common(ns.map(n=>n.len)))}.
   ${intervals.length?'Intervals with a written rest before swing · '+gaps+' of '+intervals.length+'. '+(gaps?'Check how much space that leaves for other parts.':fixed?'Listen for overlap with the following hit.':'Try shortening one gate to break the connected line.'):'One entrance leaves the rest of the pattern free of new attacks.'}
   ${sustain?'Gates of a quarter note or longer · '+sustain+'.':''} ${e(tail)}</p>
   ${movement.length>1?detail(tr(t.i)+' · timing changes against '+p.slot,table(['Slot','Attacks','Change','New grid steps','Gates ≥ eighth','Frequent gates'],movement)):''}`;
 }
 function clocks(){
  const groups=new Map();
  for(const p of P)for(const t of p.tracks.filter(x=>x.active)){
   const c=t.clock, x=c?[c.perTrack?'Per track':'Per pattern',c.steps??'Check',c.speed?c.speed+'×':'Check',
    c.speed&&c.steps?visible(c.steps/c.speed):'Check',c.master??'Check',c.perTrack?(c.change===1?'OFF':c.change??'Check'):'—',
    c.speed&&c.steps&&c.master?visible(c.master*c.speed/c.steps):'Check']:['Unconfirmed',p.steps,'Check','Check','Check','Check','Check'];
   const id=JSON.stringify(x);
   if(!groups.has(id))groups.set(id,{x,slots:new Map()});
   const slots=groups.get(id).slots;
   if(!slots.has(p.slot))slots.set(p.slot,[]);
   slots.get(p.slot).push(tr(t.i));
  }
  const rows=[...groups.values()].map(({x,slots})=>[...x,[...slots].map(([name,parts])=>name+' · '+parts.join(' ')).join(' / ')]);
  return `<h3>Track clocks and phrasing</h3>
   <p>${s.serialized?'Clock settings decoded from the generated patterns.':'Planned clocks only. These settings have not been serialized.'}</p>
   <p>${e(Rhythms?.profiles[song.genre]?.goal||style.rhythm)} A trig starts a note. LEN controls its gate. AMP decay shapes the sound after the attack. A retrig repeats a stroke inside a step. Two written attacks alone cannot establish retrig use.</p>
   <p>Open FUNC + PAGE to check length and speed. At 1× each step lasts one sixteenth. At 2× the same number of steps passes in half the time. In PER TRACK mode, a shorter lane starts over at its own length. RESET brings the lanes back together. CHANGE controls when a queued pattern can enter. A fractional pass ends at the reset. Equal lengths can still carry groups of three across a bar line.</p>
   ${rows.length?table(['Mode','Steps','Speed','Cycle in 1× sixteenths','RESET','CHANGE','Passes per master','Active parts'],rows):'<p>No active steps in these slots.</p>'}
   <p>Read step numbers on each track’s local clock. This guide measures LEN against the pattern pulse. For example, a 1/4 gate spans two local steps at 0.5× or eight at 2×. Check playback on your instrument when using other speeds. Timing offsets use 1/24 of a local step. Negative ticks move the attack earlier and positive ticks move it later.</p>
   <p><b>Check an individual gate.</b> In GRID RECORDING, press the placed TRIG + NOTE EDIT. Select a note and read LEN. The track default can still show 1/16. Play the pattern to compare lengths because the FUNC + YES preview ignores LEN and TIME. AHD with a fixed AMP HOLD ignores note-off. Choose HOLD = NOTE on a copy to hear the gate control the hold stage. See OS 1.12 §§10.3.1 and 11.7.</p>`;
 }
 function relation(t){
  const p=first(t.i);if(!p)return `<p>${mark(t.i)} · ${t.muted?'Muted':'Unused'} in all exported patterns. There is no active sequence to reconstruct.</p>`;
  const r=p.tracks[t.i],ns=r.notes,other=t.i===0?7:0,ref=p.tracks[other].timeline;
  const same=r.timeline.filter(n=>ref.some(x=>x.position===n.position)).length, off=r.timeline.filter(n=>n.position%4).length;
  const strong=ns.reduce((a,b)=>b.vel>a.vel?b:a);
  const start=ns[0], end=ns.at(-1);
  const around=ref.length?`${same} of these attacks share a grid step with ${tr(other)}. ${same?'Compare the shared edge with either layer muted.':'Listen for the space between the two parts.'}`:`${tr(other)} leaves this pattern open.`;
  const changed=P.filter(x=>x!==p&&x.tracks[t.i].active&&JSON.stringify(x.tracks[t.i].notes)!==JSON.stringify(ns)).map(x=>x.slot);
  const refSteps=r.timeline.filter(n=>n.position<16).map(n=>visible(n.position+1));
  return `<h3>${mark(t.i)} · ${p.slot}</h3><p>${roles[t.i]} ${e(t.machine)} · ${e(t.presetName||'No source name')}. ${e(t.source)}. Mixer ${r.level??'inherited'}.</p>
  <p>First bar on the 1× grid starts on ${refSteps.length?'steps '+refSteps.join(', '):'a full bar of rest'}. Across one master pass, ${off} of ${r.timeline.length} attacks fall between quarter-note positions. ${around} The strongest written hit is local step ${strong.step+1} at velocity ${strong.vel} with a gate of ${gateLabel(strong.len)}. ${strong.ticks?'Its microtiming is '+strong.ticks+' ticks.':'It has no additional microtiming offset.'} ${showRange(ns.map(n=>n.vel))} is the velocity span.</p>
  <p>${t.i>=7?'From '+start.pitches.map(note).join('/')+' to '+end.pitches.map(note).join('/')+', the outer attacks move '+(end.pitches[0]-start.pitches[0])+' semitones. ':''}${lockCount(r)} lock values here. ${changed.length?'Compare the changed notation in '+changed.join(', ')+'.':'No other active slot changes this notation.'}</p>`;
 }
 function notation(t,p){
  const r=p.tracks[t.i];
  if(!r.active)return '';
  const rows=r.notes.map(n=>[n.step+1,n.pitches.map(note).join(' / '),t.i>=7?n.pitches.map(degree).join(' / '):'—',n.vel,gateLabel(n.len),n.ticks,words(r.locks.flatMap(l=>l.values.filter(x=>x.step===n.step).map(x=>l.name+' '+x.value)),'—')]);
  return detail(tr(t.i)+' · '+p.slot+' · '+t.name+' · '+clockLabel(r)+' · '+rows.length+' trigs',table(['Local step','Pitches','Degrees','Velocity','Gate (LEN)','Ticks','Locks'],rows));
 }
 function setting(t,ids){
  return words(t.parameters.filter(x=>ids.includes(x.id)).map(x=>x.name.replace(/ raw| index/g,'')+' '+visible(x.value)),'Check on device');
 }
 function palette(){
  if(!T.some(t=>t.origin))return '';
  const rows=[...new Set(T.map(t=>t.source))].map(source=>{
   const group=T.filter(t=>t.source===source);
   return [source,group.length,words(group.filter(t=>t.active).map(t=>tr(t.i)),'Silent'),
    words([...new Set(group.filter(t=>t.active).map(t=>t.machine))],'—')];
  });
  return `<h3>Sound palette · ${e(style.name)}</h3>${table(['Source','Tracks','Active parts','Active machines'],rows)}
   <p>${e(style.drums)} ${e(style.low)} ${e(style.mix)}</p>
   ${song.sourceBalance?`<p>Generation estimate · ${e(song.sourceBalance.reserved)} voices reserved. Peak demand before release tails · ${e(song.sourceBalance.peak)} voices.</p>
   ${song.sourceBalance.notes.map(x=>`<aside>${e(x)}</aside>`).join('')}`:''}
   ${quick?'':activeMachines.map(m=>`<p><b>${e(m)} · ${active.filter(t=>t.machine===m).map(t=>tr(t.i)).join(' / ')}</b> ${e(machines[m])}</p>`).join('')}`;
 }
 function baseline(t){
  const o=t.origin;
  if(!o)return 'Start with '+(t.presetName||'the original source')+' on '+t.machine+'.';
  if(o.kind==='scratch')return 'Begin with an initialized '+t.machine+' sound. '+(o.initialized?
   'Compare the available baseline before setting the generated controls.':'Initialization is pending. Treat the listed values as draft targets.');
  if(o.kind==='current')return 'Start with a copy of the current '+t.machine+' sound '+(t.presetName||'')+'.';
  return 'Start with a copy of '+[from(t),o.name||t.presetName||'the original sound',o.machine||t.machine].filter(Boolean).join(' · ')+'.';
 }
 function soundLesson(t,p){
  if(!p)return '';
  const patch=({
   'FM Drum':[[33,34,35,53,54,55,56,57],
    'Settle the tuned body first. The pitch sweep can give the beginning of the hit a separate perceived pitch. Noise adds broad energy around that attack. Listen for how the body outlasts the transient before adding drive.'],
   'FM Tone':[[33,34,35,36,44,46,48,50],
    'Read the algorithm on the panel to find which operators reach the output. Modulating a carrier produces sidebands spaced at multiples of the modulator frequency. Ratio choices set the spacing. Level and decay shape how quickly that extra brightness fades.'],
   Wavetone:[[34,35,37,38,40,41,43,44,46,51],
    'Check both oscillator levels before judging their tables. Phase distortion bends the waveform and can add harmonics for the filter to select. Drift can reveal beating when both oscillators contribute. Noise can mark a stroke even with the oscillators down.'],
   Swarmer:[[34,35,36,37,39,40],
    'Compare the central oscillator with the swarm. Detuning separates their frequencies so phases slip and reinforce at different times. Blend determines how much of that motion survives alongside the center pitch. Check in mono.']
  })[t.machine];
  const row=p.tracks[t.i],depths=[29,30,31].map(id=>val(t,id));
  const lanes=row.locks.map(l=>{
   const xs=l.values.map(v=>v.value);
   return l.name+' on '+xs.length+' trigs, '+showRange(xs)+' against a base of '+visible(val(t,l.id));
  });
  const motion=depths.every(v=>v===64)?'All three mapped MOD depths are neutral.':
   'Check MOD routing on the sound before attributing any movement to an LFO.';
  const changes=lanes.length?' '+p.slot+' · '+lanes.join('. ')+'. Listen for the locked attacks against their neighbors. These are discrete step values.':
   ' No locks in '+p.slot+'. Compare the velocity and envelope response across attacks.';
  return `<p><b>SYN</b> · ${e(setting(t,patch[0]))}. ${e(patch[1])}</p>
   <p><b>Movement</b> · ${e(motion+changes)} Depth 1 / 2 / 3 · ${depths.map(visible).join(' / ')}. See chapter 12 for the available MOD controls.</p>`;
 }
 function originWorksheet(t,p){
  const o=t.origin;
  if(!o||o.kind==='unused')return '';
  const scratch=o.kind==='scratch',before=scratch?'Initialized value':o.kind==='current'?'Previous value':'Imported value';
  const status=!o.materialized?'Draft targets only. There is no serialized sound to verify.':
   scratch?'Generated settings are decoded from the final sound. '+(o.automatic?
    'Automatic baseline · an empty pattern supplied matching settings on two separate tracks of this machine.'+
     (Number.isInteger(o.witnessTrack)?' The second match was T'+String(o.witnessTrack).padStart(2,'0')+'.':'')+
     ' The check excludes preset names. Factory provenance is unconfirmed.':
    'The baseline is the available initialization record.'):
   o.changed===false?(o.nameChanged?'The name or its formatting changed. ':'Preserved exactly. ')+'No synthesis parameters were changed.':
   o.changed?'The sound record changed. Compare the two columns before applying edits.':'Original comparison unavailable.';
  const held=o.kind==='current'&&o.root!=='current'?'Previously sourced from '+originName[o.root]+'. ':'';
  const changed=o.changed||scratch;
  const why=[...new Set([o.reason,o.selection].filter(Boolean))].join(' ');
  const settings=[['filter','FLTR · machine','Check the filter before matching cutoff and resonance.'],
   ['play','Play mode','Compare overlapping gates for mono note priority or polyphonic sustain.'],
   ['glide','Portamento','Check the transition between overlapping notes.'],
   ['arp','ARP · mode','The switch and the presence of input notes determine whether the arp can play.'],
   ['speed','ARP · SPEED','Sets spacing between generated attacks.'],['gate','ARP · N.LEN','Changes the gate of each output note.'],
   ['octaves','ARP · RANGE','Sets the octave span of the figure.'],
   ['arpLength','ARP · LEN','Determines the step count before the pattern repeats.'],
   ['arpSteps','ARP · steps','A mute suppresses the corresponding attack.'],
   ['arpOffsets','ARP · OFS','A nonzero offset transposes a step in semitones.']];
  const rows=settings.filter(([key])=>o.before[key]!=null||o.after[key]!=null)
   .map(([key,name,why])=>[name,o.before[key]??'Check source',o.after[key]??'Check source',why]);
  if(p){
   const r=p.tracks[t.i],c=p.compressor;
   rows.push(['Mixer · '+p.slot,o.originalLevel??'Unknown',r.level??'Inherited','Balance after AMP volume. Silent sections can set this to zero.'],
    ['Voice setup',voice({voice:o.originalVoice}),voice(r),'Stacking voices costs polyphony. Allocation is separate from unison.'],
    ['Voice allocation',o.originalVoice?.allocation??'Unknown',r.voice?.allocation??'Inherited','Check voice availability against the longest held chord.'],
    ['Compressor · '+p.slot,'Shared',!c.known?'Inherited':c.tracks.includes(t.i)?'In group · mix '+c.mix:'Outside group','Compare the direct signal with the return path in chapter 18.']);
  }
  return `<p><b>${e(provenance(t))}</b> · ${e(o.machine||t.machine)}. ${e(held)}${e(status)} ${o.amount?'Requested treatment · '+e(o.amount)+'.':''}</p>
   <p>${e(why)} ${e(t.i<7?style.drums:[7,8].includes(t.i)?style.low:style.harmony)}</p>
   <p>${e(baseline(t))} ${changed?'Work through SYN, FLTR, AMP, FX and MOD. Set the machine and modes first. Use the native units column for each control and leave retained values in place.':'Use the worksheet to check the retained sound.'}
   ${scratch&&o.machine&&o.machine!==t.machine?'The initialization record uses a different machine. Its SYN values are not comparable.':''}
   Unmapped settings and panel labels require the source or a device check. Shared returns and the sequence are separate from the sound.</p>
   ${soundLesson(t,p)}
   ${rows.length?table(['Setup',before,o.materialized?'Final':'Draft','Interaction'],rows):''}`;
 }
 function program(t){
  const p=first(t.i), original=song.tracks[t.i];
  if(t.origin?.kind==='unused')return `<section class="track" id="track${t.i+1}"><h3>${mark(t.i)} · Unused track</h3><p>No active sound, trigs or locks. The kit reserves this position at zero mixer level.</p></section>`;
  const changed=t.parameters.filter(x=>x.changed), preset=original.presetSelection;
  const row=x=>[Controls.page(x.id),x.name.replace(/ raw/g,''),visible(x.value),x.changed?(t.kept?'Kept edit from ':'Changed from ')+(x.before==null?'unknown':visible(x.before)):x.generated?'Recipe':'Retained',Controls.explain(x,t)];
  const fields=t.parameters.filter(x=>x.changed||x.generated),other=t.parameters.filter(x=>!x.changed&&!x.generated);
  const o=t.origin;
  const list=xs=>!o?table(['Page','Setting','Native units','Origin','What to listen for'],xs.map(row)):
   table(['Page',o.kind==='scratch'?'Initialized value':'Original value','Setting',o.materialized?'Final · Native units':'Draft · Native units','Origin','Function and expected result','Design and listening rationale'],
    xs.map(x=>[Controls.page(x.id),x.before??'Check source',x.name.replace(/ raw/g,''),x.value,
     x.changed?'Modified':x.generated?'Generated':x.before==null?'Decoded':'Preserved',Controls.explain(x,t),Controls.rationale(x,t)]));
  return `<section class="track" id="track${t.i+1}"><h3>${mark(t.i)} / ${e(t.machine)}</h3>
   <p>${e(t.presetName||'Unassigned sound')} · ${e(t.source)} · ${p?'first study slot '+p.slot:'no active trigs'}. ${original.presetMigration?'A keyboard-layout migration was applied. ':''}${preset?.rumbleSubstitute?'T09 is a low-end substitute. Check it in isolation.':''}</p>
   ${originWorksheet(t,p)}
   ${p?rhythm(t,p):''}
   ${p?`<p>${roles[t.i]} ${o?'':e(machines[t.machine]||'Check the source machine.')} ${o?'':e(original.nativeDesign?.why||'For retained controls the notes below explain function. Original designer intent is unknown.')}</p>`:''}
   ${changed.length?'<h4>Native recipe adjustments</h4>':''}
   ${fields.length?detail(fields.length+' programmed controls',list(fields)):''}
   ${other.length?detail(other.length+(o?' additional mapped controls':' retained controls · inspect on the source'),list(other)):''}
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
  <ol><li>On a copy of ${p.slot}, select ${tr(t.i)} with TRK + TRIG ${t.i+1}. ${e(baseline(t))} ${roles[t.i]} Use the <a href="#track${t.i+1}">complete worksheet</a> for all known settings and their origin. Preserve any unlisted settings.</li>
  <li>On SYN, compare ${e(setting(t,syn))}. ${e(machines[t.machine]||'Check the source.')} Do not translate an unconfirmed enum by ear into a number.</li>
  <li>On FLTR check ${e(t.filter||'the original type')} and ${e(setting(t,[74,75,76,78,79,80,81]))}. On AMP check ${e(setting(t,amp))}. Listen for whether the brightness or the level dies away first.</li>
  <li>Check FUNC + PAGE · ${e(clockLabel(r))}. Use GRID RECORDING. Start at step ${n.step+1} with ${n.pitches.map(note).join(' + ')}, velocity ${n.vel}, gate ${gateLabel(n.len)} and offset ${n.ticks} ticks. Copy the remaining <a href="#pattern-${p.k}">events and locks</a>. ${l?'Hold step '+(event.step+1)+' and set '+e(l.name)+' to '+event.value+'. Compare the next unlocked attack.':'Leave the steps free of parameter locks for this part.'} ${e(r.arp.type)}.</li>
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
 function comparisons(t,r){
  if(!t.origin)return '';
  const rows=[];
  function compare(id,less,more,use){
   const x=t.parameters.find(x=>x.id===id);
   if(!x||!Number.isFinite(x.value)||x.value<0||x.value>127||r.locks.some(l=>l.id===id))return;
   const lower=x.value>=16;
   rows.push([Controls.page(id)+' · '+x.name.replace(/ raw/g,''),x.value,Math.round(x.value)+(lower?-12:12),lower?less:more,use]);
  }
  if(t.machine==='FM Drum'){
   compare(35,'Less pitch travel separates the tuned body from the transient.','Greater pitch travel makes the descent easier to hear.','Compare the impact against a short bass note.');
   compare(56,'Earlier body decay clears the next attack.','Slower body decay sustains more pitch.','Choose the space between kick and bass.');
   compare(54,'A quieter noise layer exposes the tuned body.','More noise lifts the unpitched edge.','Bring a stroke forward without retuning it.');
  }else if(t.machine==='FM Tone'){
   compare(46,'Less A signal can reduce modulation depth or the audible operator level.','More A signal can add sidebands or a louder operator.','Compare clarity against the bass. Check the algorithm first.');
   compare(44,'A reaches its end level sooner, concentrating any spectral change near the attack.','A takes longer to settle. Depth changes can linger into the body.','Separate the initial strike from the sustain.');
  }else if(t.machine==='Wavetone'){
   compare(37,'Less phase distortion can simplify the spectrum.','A stronger phase bend can add partials for the filter.','Check oscillator 1 level, then listen for a more legible hook.');
   compare(44,'A quieter second oscillator exposes oscillator 1.','More of oscillator 2 reveals its tuning against oscillator 1.','Check thickness against a neighboring chord.');
  }else if(t.machine==='Swarmer'){
   compare(34,'Closer tuning slows beating between the oscillators.','Wider separation can make the beating faster.','Check held tones in mono with the swarm audible.');
   compare(37,'Less swarm blend exposes the central pitch.','More swarm blend emphasizes detuned voices.','Compare the stability of a long background note.');
  }
  compare(89,'A shorter fall can create more space between attacks.','A longer fall can join neighboring notes.','Match the decay to the groove with sustain below maximum.');
  compare(87,'A faster rise restores the leading edge.','A slower rise can soften the beginning of the note.','Keep the onset clear of the other drum attacks.');
  compare(75,'A lower peak smooths the filter boundary.','A stronger peak can emphasize harmonics near the cutoff.','Compare a clearer pitched figure with a more resonant accent.');
  compare(104,'A weaker nonlinear stage can keep the transient clean.','More drive can add overtones and raise apparent level.','Match loudness before judging definition in a dense passage.');
  compare(94,'Less input to the reverb brings the dry hit forward.','More input to the reverb can extend the sound after the gate.','Try this in a breakdown with the shared return audible.');
  compare(93,'A smaller delay send leaves the dry rhythm clearer.','A higher send feeds louder echoes into the gaps.','Check the shared delay level, then compare syncopation.');
  compare(95,'The dry sound moves left.','The dry sound moves right.','Separate overlapping details in stereo, then check mono.');
  if(!rows.length)return '';
  return detail('Listening trials · suggested alternatives',table(['Control',t.origin.materialized?'Programmed':'Draft','Try instead','Expected change and cause','When to try it'],
   rows.slice(0,t.origin.root==='scratch'?6:3)));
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
   change=`Hold step ${hit.step+1} and change TRIG velocity from ${hit.vel} to ${newVel}. Keep ${hit.pitches.map(note).join('/')} and the ${gateLabel(hit.len)} gate.`;
   listen='Compare the prominence of this onset with its neighbors. If little changes, inspect the source velocity response before editing its volume.';
  }
  return `<article id="trials-${t.i}"><h3>${mark(t.i)} · ${p.slot} · ${e(t.machine)}</h3><p>${change} ${listen} ${roles[t.i]} Use FUNC + NO to return to the temporary save made before this trial.</p>${comparisons(t,r)}</article>`;
 }
 const activeMachines=[...new Set(active.map(t=>t.machine))];
 const roleTable=()=>table(['Part','Relationship to the others','Gate range','Velocity range'],active.map(t=>{
  const n=P.flatMap(p=>p.tracks[t.i].notes),gates=n.map(q=>q.len);
  const range=n.length?[...new Set([Math.min(...gates),Math.max(...gates)])].map(gateLabel).join(' to '):'—';
  return [tr(t.i),roles[t.i],range,showRange(n.map(q=>q.vel))];
 }));
 const motion=()=>table(['Part','Source','Resting cutoff','Envelope','LFO 1 speed / multiplier / fade / destination / shape / phase / mode / depth','LFO 2 / 3 depth','Lock values per slot'],active.map(t=>[
  tr(t.i),t.source,visible(val(t,74)),visible(val(t,76)),[1,5,9,13,17,21,25,29].map(id=>visible(val(t,id))).join(' / '),[30,31].map(id=>visible(val(t,id))).join(' / '),P.map(p=>lockCount(p.tracks[t.i])).join(' · ')]));
 const arp=()=>table(['Slot','T13 input','Mode','Speed','Output N.LEN','Octaves','Unison'],P.map(p=>{const t=p.tracks[12],a=t.arp;
  return [p.slot,a.type,a.mode??'Unknown',a.speed??'—',a.noteLength??'—',a.range??'—',voice(t)];}));
 function arpLesson(){
  const engaged=active.filter(t=>t.arp.active);
  if(!engaged.length){
   const reason=T[12].muted?'T13 is muted.':!T[12].active?'T13 leaves space for the existing accents and tails.':
    T[12].arp.enabled===null?'The T13 preset mode requires a device check.':
    'T13 keeps its written attacks. Listen for the space between them before adding a faster layer.';
   return `<p>No active native arpeggiator is confirmed here. ${reason}</p>`;
  }
  const directions={TRUE:'in entry order',UP:'from low to high',DOWN:'from high to low',CYCL:'up and then down'};
  const examples=engaged.map(t=>{
   const p=P.find(p=>p.tracks[t.i].arp.cycle)||P.find(p=>p.tracks[t.i].arp.held)||first(t.i);
   const r=p.tracks[t.i],a=r.arp;
   const n=r.notes.find(n=>n.step===a.cycle?.step)||r.notes.find(n=>n.pitches.length>1)||r.notes[0];
   const partners=[7,9,10,11,13].filter(i=>i!==t.i&&p.tracks[i].active).map(tr);
   const rate=a.speed==='1/8'?2:a.speed==='1/16'?1:null, gate=a.noteLength==='1/16'?1:a.noteLength==='1/32'?.5:null;
   const gap=gate&&rate?gate<rate?'The shorter output gate leaves a gap for the release.':gate===rate?'This output gate reaches the next attack.':'The output gates can overlap.':'Check the output gate on the device.';
   const mode=a.held?'Spreading held chord tones in time adds motion without writing a new chord on every subdivision.':
    'The preset receives short or single-note input. Check whether the gate allows a second attack.';
   const pitch=n.pitches.map(x=>note(x)+' ('+(degree(x)==='outside'?'outside':degree(x)=== '—'?'unconfirmed':'degree '+degree(x))+')').join(' + ');
   return `<h4>${mark(t.i)} · ${p.slot}</h4>
    <p>${e(mode)} ${partners.length?'Restore '+partners.join(', ')+' one at a time to hear whether the moving notes hide another attack.':'Hear the space against the rhythm before adding another part.'}</p>
    <p>At step ${n.step+1} enter ${e(pitch)} against ${e(song.root+' '+(song.harmonyScale?.name||'genre scale'))}. Use one input gate of ${gateLabel(n.len)}. The source feeds ${a.mode} which sorts pitches ${directions[a.mode]}.
    ${rate?'At '+p.bpm+' BPM, SPEED '+a.speed+' places attacks about '+Math.round(15000*rate/p.bpm)+' ms apart.':'Read SPEED on the device.'}
    ${a.noteLength?'N.LEN '+a.noteLength+' applies to each output.':''} ${gap}
    ${a.cycle?'Compare the opening pass with the diagram.':'Uncertain step data, timing or limited input prevents a reliable output diagram.'}</p>`;
  }).join('');
  return `<h3>Rebuild the native arpeggio</h3>${examples}${Fig.arpeggio(s)}
   <ol><li>On a working copy open ARPEGGIATOR and select the track with its TRIG key. Match MODE, SPEED, RANGE and N.LEN from chapter 9. The preset stores these settings.</li>
   <li>Use knob F for LEN. Move left or right to each step. Set its semitone offset with knob E, activate with UP or mute with DOWN. Check any unconfirmed fields against the original preset.</li>
   <li>Copy the input notes and gates from chapter 14. Toggle FUNC + ARPEGGIATOR to compare the written chord with the moving line.</li>
   <li>Try DOWN instead of UP, then lengthen N.LEN without moving the source. Compare the space left for the lead. Restore the saved copy between trials.</li></ol>`;
 }
 const build=[
 ()=>`${parts.intro}<p>Label listening suggestions · ${e(style.labels)}. Compare releases across years before treating the boundaries as fixed. ${links(style.sources)}</p>
   <p><b>For this study</b> · ${e(style.rhythm)} ${e(style.transition)} ${e(style.mix)}</p><aside>${e(style.failure)} ${e(style.evidence)}</aside>`,
 ()=>`${info}${palette()}${quick?`<p>Written key · ${e(s.key.root+' '+(s.key.name||'genre scale'))}. ${s.key.keyboardPlan.root?'Native upload sets ROOT '+e(s.key.keyboardPlan.root)+(s.key.keyboardPlan.scale?' and SCALE '+e(s.key.keyboardPlan.scale)+'.':' and retains the destination SCALE. Check FUNC + KEYBOARD for live input.'):'Native upload keeps the destination keyboard settings.'}</p>`:parts.overview}
   <p>Four quarter-note beats per bar, sixteen steps at 1×. ${P.length} pattern slots and ${active.length} tracks with written input. Machines in use · ${e(words(activeMachines))}. ${comparison?'This is a matched Groove comparison. Keep levels constant across slots.':'Use the pattern names and repeats below as a performance plan.'}</p>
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
 ()=>`<p>${e(style.tonality)} ${links('MJ','R75')}</p>${parts.harmony}${Fig.scale(s)}${Fig.chord(s)}${Fig.harmony(s)}
   ${active.filter(t=>[9,10,11,12,13,14,15].includes(t.i)).map(relation).join('')}${T[10].active?Fig.roll(s,10):''}`,
 ()=>`<p>Use the named preset or initialized source as a starting point. Values are native control units. Neutral positions, ratios, modes and menu scales may differ on the display. Unknown fields stay with the sound. Compare to the panel before attempting manual entry. ${links('R27','OS')}</p>
   <div id="tracks">${T.map(t=>`<a class="track-link" href="#track${t.i+1}">${tr(t.i)}</a>`).join(' ')}</div>
   ${parts.source?detail('Source choices and listening targets for all tracks',parts.source):''}${T.map(program).join('')}`,
 ()=>`${lesson('gates')}${Fig.envelopes(s)}
   ${table(['Track','Filter','Cutoff / resonance / ENV','Filter A D S R','Amplitude shape','Drive'],active.map(t=>{
    const a=val(t,97),read=ids=>ids.map(id=>id===88&&val(t,id)===127?'NOTE':visible(val(t,id))).join(' / ');
    return [tr(t.i),t.filter||'Verify type',read([74,75,76]),read([78,79,80,81]),a===0?'AHD · '+read([87,88,89]):a===1?'ADSR · '+read([87,89,90,91]):'Check mode',visible(val(t,104))];
   }))}<p>ENV around 64 can leave little envelope sweep. A high resonance setting then emphasizes a more stationary band. Change the amount before deciding whether to lengthen decay. ${links('R27','R337')}</p>`,
 ()=>`${parts.motion}${lesson('motion')}${Fig.modulation(s)}${motion()}
   <p>MOD can vary a destination repeatedly or retrigger a waveform. Speed and multiplier work together. Fade determines when depth becomes audible. Read the waveform, destination and trigger labels on the original sound. Unknown enums, synchronization and unmapped LFO 2/3 settings cannot be reconstructed from depth alone. A bipolar depth of 64 is neutral. On the MOD page, FREE lets the oscillator run and TRIG restarts its cycle on an attack. These are options to check on the device. No route is inferred from a nonzero code. ${links('R27')}</p>`,
 ()=>`<p>${e(style.sequencing.limits)} A written pickup repeats each cycle. It does not imply probability, a retrig or a hardware polymeter. Use the pattern events below to reproduce the placement. The app swing setting is ${song.swing}. Check the panel before translating it to a ratio. ${links('R27')}</p>
   ${clocks()}${Fig.cycles(s)}${Fig.timing(s)}${arp()}${arpLesson()}${lesson('arp')}`,
 ()=>quick?Fig.arrangement(s)+clocks()+arp():`<p>One-based local steps, MIDI C4 = 60, note lengths in musical units and signed microtiming in 1/24-step ticks. For example, 1.375 × 1/16 extends 37.5% beyond a sixteenth. Events describe input before any arpeggiator. The tables include every active layer, including single notes and chords.</p>`+P.map(p=>{
  const t=p.tracks[hook],meta=song.stylePhrasing?.changes?.[p.k];
  return `<article id="pattern-${p.k}"><h3>${p.slot} · ${e(p.name)} · ${p.loops}×</h3>
  <p>${e(comparison?'Listen for a change of articulation against the reference Groove.':song.sections[p.k].transitionNote||['Establish a pulse.','Locate the repeating figure.','Expose the space between entrances.','Prepare the downbeat.','Check the return of the main phrase.','Clear the foreground.'][p.k])}
  ${ids(p).length} active tracks · ${count(p)} stored trigs · ${attacks(p)} attacks per master pass · ${(attacks(p)*16/p.steps).toFixed(1)} per bar including shorter track repeats. ${t.active?tr(hook)+' begins on step '+(t.notes[0].step+1)+' with '+t.notes[0].pitches.map(note).join('/')+' and '+lockCount(t)+' locked values.':tr(hook)+' rests.'}</p>
  ${meta&&!comparison?`<p>Original phrase pass before edits and mutes · ${meta.accents} hat velocities shaped, ${meta.shortened} bass gates shortened, ${meta.omitted} end hits removed${meta.pickup?', pickup on step '+meta.pickup:''}.</p>`:''}
  ${Fig.pattern(s,p.k)}${active.map(t=>notation(t,p)).join('')}</article>`;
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
 ()=>`<p>For ${e(style.name)}, test this priority first. ${e(style.rhythm)} Start each trial with FUNC + YES on a disposable copy of the indicated pattern. Listen at matched level and restore before the next trial. ${links('R27')}</p>${(full?active:active.filter(t=>t.origin||[0,7,hook,12].includes(t.i))).map(experiment).join('')}`,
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
 <body><main><header><div class="kicker">Techno Trainwreck · 1.3.4 &nbsp; / &nbsp; Digitone II</div><h1>${e(title)}</h1><p>${format(depth)}</p>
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

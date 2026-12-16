(function(root){
'use strict';
const dev=()=>location.pathname.endsWith('/index_dev.html');
function el(tag,text,cls){
 const n=document.createElement(tag);
 if(text!=null)n.textContent=text;
 if(cls)n.className=cls;
 return n;
}
function render(song,muted=[]){
 const host=document.getElementById('recipeList');
 if(!host||!song)return;
 const open=new Set([...host.querySelectorAll('details[open]')].map(d=>d.dataset.track));
 host.replaceChildren();
 const state=root.SongState, controls=root.StudyControls;
 const active=song.sections.map((_,k)=>root.ForgeNative.activeTracks(song,k,muted));
 const study=root.StyleRules.validate(song,{muted});
 const panel=document.getElementById('nativeRecipes');
 let review=document.getElementById('listeningChecks');
 if(panel&&!review){
  review=el('details');review.id='listeningChecks';panel.insertBefore(review,host);
 }
 if(review){
  review.replaceChildren(el('summary','Listening checks · '+(study.issues.length?study.issues.length+' to review':'overview')));
  for(const text of [...study.issues.map(i=>i.message),...study.observations])review.append(el('p',text,'sub'));
 }
 song.tracks.forEach((t,i)=>{
  const d=el('details',null,'recipeCard');d.dataset.track=i;d.open=open.has(String(i));
  const events=song.sections.map((sec,k)=>active[k].has(i)?root.Forge.sectionNotes(song,i,k):[]);
  const used=events.some(x=>x.length);
  const title='T'+String(i+1).padStart(2,'0')+' · '+(state.role(song,i,muted)||root.Forge.layout[i][0])+
   (t.unused?'':' · '+t.machine+(t.presetName?' · '+t.presetName:''));
  d.append(el('summary',title+(used||i===12?'':muted.includes(i)?' · Muted':' · Unused')));
  const level=(song.soundSource==='captured'||song.retainCapturedMix===true)?song.capturedMix?.levels[i]:song.mixLevels?.[i];
  const origin=state.soundOrigin(t);
  const source=origin?origin.label:t.keptSound?'Kept sound':t.recipe?'Generated recipe':t.nativeDesign?'Native design':t.presetBytes?'Retained preset':'Awaiting sound assignment';
  d.append(el('p',source+' · Active mixer level '+(used?level??'inherited':0)+' · '+song.sections.map((s,k)=>s.name+' '+events[k].length).join(' · '),'sub'));
  if(origin&&origin.kind!=='unused'){
   const from=['scratch','pattern'].includes(origin.root)?[origin.slot,Number.isInteger(origin.sourceTrack)?'T'+String(origin.sourceTrack).padStart(2,'0'):''].filter(Boolean).join(' '):'';
   d.append(el('p',[from,origin.name,origin.machine,origin.amount,origin.materialized?origin.changed===false?'Sound unchanged':'Native sound':'Draft · initialization pending',
    t.sequenceOrigin&&'Sequence '+t.sequenceOrigin].filter(Boolean).join(' · ')));
   if(origin.automatic)d.append(el('p','Automatic baseline · matching machine settings on two tracks of an empty pattern.'));
   for(const reason of new Set([origin.reason,origin.selection]))if(reason)d.append(el('p',reason));
  }
  const arp=state.arp(t,events.flat(),i===12&&(song.arpInputTrack===12||!!song.arpPlan));
  if(i===12||arp.enabled)d.append(el('p',[arp.type,arp.mode,arp.speed,arp.noteLength&&'Gate '+arp.noteLength].filter(Boolean).join(' · ')));
  if(t.voiceUnison?.enabled)d.append(el('p','Unison · '+t.voiceUnison.amount+' voices · SPREAD '+t.voiceUnison.spread));
  if(!origin&&t.nativeDesign)d.append(el('p',t.nativeDesign.seed+' · '+t.nativeDesign.why));
  if(!origin&&t.patchIntent&&t.recipe)d.append(el('p',t.patchIntent));
  if(!origin&&!t.recipe&&t.presetSelection)d.append(el('p',t.presetSelection.reason));
  const diagnostic=dev();
  const fields=diagnostic&&t.presetBytes?root.ForgeSynth.describePreset(t):state.parameters(t);
  if(fields.length){
   const tab=el('table',null,'recipeTable');
   const add=(tag,values)=>{const row=el('tr');for(const v of values)row.append(el(tag,v));tab.append(row);};
   if(diagnostic&&t.presetBytes){
    add('th',['ID','Parameter','Raw high byte','Native word (decimal)']);
    for(const r of fields)add('td',[r.id,r.name,r.value>>8,r.value]);
   }else{
    add('th',['Page','Parameter','Native units','Origin']);
    for(const r of fields)add('td',[controls.page(r.id),r.name.replace(/ raw/g,''),r.value,r.changed?'Edited from '+(r.before??'unknown'):r.generated?'Recipe':origin&&r.before==null?'Decoded':'Retained']);
   }
   d.append(tab);
  }
  host.append(d);
 });
}
root.ForgeRecipeUI={render};
})(window);

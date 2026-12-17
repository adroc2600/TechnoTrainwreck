/* Self-contained educational figures. Only the final SongState projection
 * supplies musical values. All offsets in the state are zero-based. */
(function(root){
'use strict';
const {gateLabel}=root.ForgeNative||require('./native');
const ink='#192e34',teal='#02665f',rust='#a43716',muted='#52656a',soft='#f4f2ea',rule='#d2d9d6';
const palette=[rust,'#b04837','#85580f','#80500c','#5f6426','#816146','#5f4633',teal,
 '#285769','#433995','#963258','#5e4284','#166c8e','#77437c','#366353','#8b3947'];
const color=i=>palette[i]||ink;
const css=`
figure.sf{background:#fffef9;color:#192e34;border:1px solid #d5dbd7;border-radius:10px;overflow:hidden;margin:1.15rem 0;padding:0;max-width:100%;break-inside:avoid}
.sf .sf-view{overflow-x:auto;scrollbar-width:thin;padding:6px}
.sf .sf-view:focus-visible{outline:3px solid #02665f;outline-offset:-4px}
.sf svg{display:block;width:100%;height:auto;min-width:var(--sf-width);border:0;border-radius:0;background:transparent;font:13px system-ui,sans-serif;font-variant-numeric:tabular-nums}
.sf .sf-hit:hover rect,.sf rect.sf-hit:hover{stroke:#111;stroke-width:2;opacity:1}
.sf figcaption{border-top:1px solid #e0e3dd;line-height:1.5;font-size:.88rem;margin:0;padding:.75rem 1rem;color:#46595d}
.sf figcaption strong{color:#192e34}
.sf-expand>summary{font-size:.94rem;cursor:pointer}
.sf-no{color:#54666b}
@media print{figure.sf{break-inside:avoid;overflow:visible}.sf svg{min-width:0;max-width:100%}.sf .sf-view{overflow:visible}.sf svg *{print-color-adjust:exact;-webkit-print-color-adjust:exact}}`;

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=i=>`T${String(i+1).padStart(2,'0')}`;
const note=n=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1);
const signed=x=>x>0?'+'+x:String(x);
const at=(t,id)=>t.parameters.find(q=>q.id===id)?.value;
const fmt=n=>Number.isFinite(n)?String(n):'—';
const round=n=>Math.round(n*100)/100;
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const sum=(xs,fn)=>xs.reduce((acc,x)=>acc+fn(x),0);
const best=(xs,score)=>xs.reduce((a,b)=>!a||score(b)>score(a)?b:a,null);
const active=p=>p.tracks.filter(t=>t.active);
const tracks=s=>s.tracks.filter(t=>t.active);
const empty=t=>`<p class="sf-no">${esc(t)}</p>`;
const detail=(label,html)=>`<details class="sf-expand"><summary>${esc(label)}</summary>${html}</details>`;
const label=(x,y,msg,fill=ink,anchor='start',size=13,weight=500)=>`<text x="${round(x)}" y="${round(y)}" fill="${fill}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}">${esc(msg)}</text>`;
const line=(x,y,x2,y2,c=rule,stroke=1)=>`<path d="M${round(x)} ${round(y)}L${round(x2)} ${round(y2)}" stroke="${c}" stroke-width="${stroke}"/>`;
const box=(x,y,w,h,fill=soft,attrs='')=>`<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="2" fill="${fill}"${attrs}/>`;
const point=(x,y,c,r=4)=>`<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${c}"/>`;
const curve=(pts,c,sw=3)=>`<polyline fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" points="${pts.map(([x,y])=>round(x)+','+round(y)).join(' ')}"/>`;
const hit=(tip,body)=>`<g class="sf-hit"><title>${esc(tip)}</title>${body}</g>`;
function fig(title,caption,w,h,body,desc=''){
 return `<figure class="sf"><div class="sf-view" tabindex="0" role="region" aria-label="${esc(title)}"><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)}" viewBox="0 0 ${w} ${h}" style="--sf-width:${round(w*.86)}px"><title>${esc(title)}</title><desc>${esc(desc||caption)}</desc>${body}</svg></div><figcaption><strong>${esc(title)}.</strong> ${esc(caption)}</figcaption></figure>`;
}
// Charts use local step columns. LEN is measured in pattern sixteenths.
const gateEnd=(n,t)=>n.step+n.len*(t.clock?.speed||1);
const tip=n=>`Step ${n.step+1} · ${n.pitches.map(note).join(' + ')} · gate ${gateLabel(n.len)} · velocity ${n.vel} · timing ${signed(n.ticks)}/24`;
function lockMap(t){
 const map=new Map();
 for(const lane of t.locks)for(const {step,value} of lane.values){
  if(!map.has(step))map.set(step,[]);
  map.get(step).push(`${lane.name} ${value}`);
 }
 return map;
}
function bars(p,start,count){
 if(active(p).some(t=>t.clock?.perTrack))return `${p.slot} · local steps ${start+1}–${start+count}`;
 const begin=1+start/16,end=(start+count)/16;
 return `${p.slot} · ${begin===end?'bar '+begin:'bars '+begin+'–'+end}`;
}
function axis(start,count,x,cell,h){
 // Position text over the cell representing each step, not the next onset.
 return each(count,j=>{
  const pos=x+j*cell,step=start+j;
  return (j%4===0?line(pos,27,pos,h,step%16?rule:muted,step%16?1:1.5):'')+
    label(pos+cell/2,18,step+1,step%4?muted:ink,'middle',12,step%4?400:750);
 })+line(x+count*cell,27,x+count*cell,h);
}
function grid(s,p,rows,start,count,focus){
 const numbered=focus==='Drums',gates=focus==='Low end',left=numbered?184:162,cw=(920-left)/count,dy=numbered?38:gates?26:30;
 const height=36+rows.length*dy;
 let body=axis(start,count,left,cw,height-8),locked=false;
 rows.forEach((t,j)=>{
  const i=t.i,y=29+j*dy,c=color(i),locks=lockMap(t);
  body+=label(8,y+17,tr(i),c,'start',13,750)+label(44,y+17,s.tracks[i].name,ink,'start',12);
  body+=each(count/4,b=>box(left+cw*b*4+2,y+2,cw*4-4,dy-6,b%2?soft:'#ebece6'));
  const last=t.clock?.steps??p.steps;
  if(last<start+count){
   const from=Math.max(last,start);
   body+=box(left+cw*(from-start),y+2,cw*(start+count-from),dy-6,rule);
  }
  for(const n of t.notes){
   const begin=Math.max(start,n.step),end=Math.min(last,start+count,gateEnd(n,t));
   if(end<=begin)continue;
   const x=left+cw*(begin-start),params=locks.get(n.step),l=params?' · '+params.join(' · '):'';
   const gate=box(x,gates?y+7:y+dy-7,cw*(end-begin),gates?10:4,c);
   // A gate crossing a page boundary continues without a second attack.
   if(n.step<start){body+=hit(tr(i)+' · Held from local step '+(n.step+1)+' · '+gateLabel(n.len),gate);continue;}
   let glyph=gate+(gates
    ?line(x,y+2,x,y+20,ink,2)
    :box(x+1,y+3,cw-2,dy-12,c,numbered?'':` opacity="${round(.36+.64*n.vel/127)}"`)+line(x,y+dy-8,x,y+dy-2,ink,1.5));
   if(numbered){
    glyph+=label(x+cw/2,y+18,n.vel,'white','middle',13,700)+box(x+4,y+24,(cw-8)*n.vel/127,2,'white');
   }else if(!gates&&n.pitches.length>1)glyph+=label(x+cw/2,y+17,n.pitches.length,n.vel>65?'white':ink,'middle',12,750);
   if(params){glyph+=box(x+2,y+2,cw-4,3,ink);locked=true}
   body+=hit(`${tr(i)} · ${tip(n)}${l}`,glyph);
  }
 });
 const key=numbered?'Each number is velocity. Read the short underline as a relative accent.':
  gates?'Vertical ticks mark attacks. Horizontal gates show written lengths clipped at the right edge. Envelope tails and delay returns may extend further.':
  'Darker blocks mark stronger velocities within a row. Numbers show the pitch count of a chord.';
 const cap=key+(gates?'':' The stripe below each attack shows its gate on the local grid.')+(locked?' A dark top edge marks a lock.':'')+' Step columns omit timing shifts.'+
  (rows.some(t=>t.clock?.perTrack)?' Read each track on its own clock. Gray tails lie beyond the local length. See the cycle diagram for repeats.':'');
 return fig(`${focus} · ${bars(p,start,count)}`,cap,932,height,body,rows.map(t=>`${tr(t.i)} at steps ${t.notes.filter(n=>n.step>=start&&n.step<start+count).map(n=>n.step+1).join(', ')||'none'}`).join('. '));
}
function pattern(s,k){
 const p=s.patterns[k],rows=active(p);
 if(!rows.length)return empty(`${p.slot} has no active trigs.`);
 return each(Math.ceil(p.steps/32),b=>grid(s,p,rows,b*32,Math.min(32,p.steps-b*32),'Step grid'));
}
function focusGrid(s,ids,title){
 const rows=p=>active(p).filter(t=>ids.includes(t.i));
 const p=best(s.patterns,p=>rows(p).length*1000+sum(rows(p),t=>t.notes.length));
 if(!p||!rows(p).length)return '';
 const graphs=Array.from({length:p.steps/16},(_,b)=>grid(s,p,rows(p),16*b,16,title));
 return graphs[0]+(graphs.length>1?detail(`Continue the local grid in ${p.slot}`,graphs.slice(1).join('')):'');
}
const rhythm=s=>focusGrid(s,[0,1,2,3,4,5,6],'Drums');
function lowEnd(s){
 const grid=focusGrid(s,[0,7,8],'Low end');
 const voices=tracks(s).filter(t=>[0,7,8].includes(t.i));
 if(!voices.length)return grid;
 // Note numbers give equal-tempered reference frequencies only. A swept
 // drum body or detuned oscillator need not have this fundamental.
 const rows=voices.map(t=>[t,[...new Set(s.patterns.flatMap(p=>p.tracks[t.i].notes.flatMap(n=>n.pitches)))].sort((a,b)=>a-b)]);
 const notes=rows.flatMap(([,ns])=>ns);
 const lo=Math.floor(Math.min(...notes)/12)*12,hi=Math.floor(Math.max(...notes)/12+1)*12;
 const x=n=>200+(n-lo)/(hi-lo)*580,h=44+rows.length*32;
 const hz=n=>round(440*Math.pow(2,(n-69)/12))+' Hz';
 let b='';
 for(let n=lo;n<=hi;n+=12)b+=line(x(n),29,x(n),h-8)+label(x(n),20,hz(n),muted,'middle',12);
 rows.forEach(([t,ns],j)=>{
  const y=46+j*32,c=color(t.i);
  b+=label(12,y+4,tr(t.i)+' · '+t.name,c,'start',13,700)+line(200,y,780,y);
  for(const n of ns)b+=hit(tr(t.i)+' · '+note(n)+' · '+hz(n),point(x(n),y,c,5));
 });
 return grid+fig('Low voices · reference pitch overlap','Written notes at A4 = 440 Hz. Dots in the same column share an input pitch. Tuning, envelopes and overtones can move energy elsewhere. Check overlapping tails by ear. This is a theoretical comparison.',845,h,b);
}
function roll(s,i){
 const p=best(s.patterns,p=>p.tracks[i]?.active?sum(p.tracks[i].notes,n=>n.pitches.length):0),t=p?.tracks[i];
 if(!t?.active)return '';
 const steps=t.clock?.steps||p.steps,c=color(i),left=74,w=868,span=Math.min(32,steps),cw=w/span;
 const graphs=[];
 for(let start=0;start<steps;start+=span){
  const count=Math.min(span,steps-start),end=start+count;
  const notes=t.notes.filter(n=>n.step<end&&gateEnd(n,t)>start);
  if(!notes.length)continue;
  const pitches=[...new Set(notes.flatMap(n=>n.pitches))].sort((a,b)=>b-a);
  const h=pitches.length*23+36;
  let b=axis(start,count,left,cw,h-8);
  pitches.forEach((n,j)=>{
   b+=label(56,45+j*23,note(n),c,'end',14,700)+line(left,49+j*23,left+count*cw,49+j*23);
  });
  for(const n of notes){
   const x=left+Math.max(0,n.step-start)*cw,g=Math.min(gateEnd(n,t),end)-Math.max(n.step,start);
   const bars=n.pitches.map(pitch=>{
    const y=31+pitches.indexOf(pitch)*23;
    const labelFits=g*cw>46&&n.step>=start;
    return box(x,y,g*cw,15,c)+
     (n.step>=start?line(x,y-2,x,y+17,ink,1.7):'')+
     (labelFits?label(x+5,y+12,note(pitch),'white','start',12,650):'');
   }).join('');
   b+=hit(tip(n),bars);
  }
  const title=`${tr(i)} ${s.tracks[i].name} · ${bars(p,start,count)}`;
  const desc=notes.map(tip).join('. ');
  graphs.push(fig(title,'The stripe shows the written gate on a straight local grid at '+(t.clock?.speed||1)+'×. A leading tick marks each attack. Only used pitches appear, with MIDI 60 as C4. Vertical stacks show written input pitches.'+(t.arp?.active?' The native arp processes those inputs.':''),952,h,b,desc));
 }
 return (graphs[0]||'')+(graphs.length>1?detail(`Continue the ${tr(i)} roll in ${p.slot}`,graphs.slice(1).join('')):'');
}
function harmony(s){
 const parts=tracks(s).filter(t=>[9,10,11,12,13,14].includes(t.i));
 return parts.map((t,j)=>{
  const graph=roll(s,t.i);
  return j===0?graph:detail(`${tr(t.i)} ${t.name} · input notes and gates`,graph);
 }).join('');
}
// One octave relative to the selected root. Restrict counts to pitched roles
// so a percussion trigger cannot masquerade as a chromatic harmony.
function scale(s){
 const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],root=names.indexOf(s.key?.root);
 if(root<0||!s.key.notes.length)return '';
 const voiced=[7,9,10,11,12,13].filter(i=>s.tracks[i].active);
 const counts=voiced.map(i=>{
  const row=Array(12).fill(0);
  for(const p of s.patterns)for(const n of p.tracks[i].notes)for(const pitch of n.pitches)row[(pitch-root+12)%12]++;
  return row;
 });
 const cx=j=>121+65*j;
 let body=label(12,26,'Pitch',ink,'start',14,700)+label(12,57,'Semitones')+label(12,86,'Degree');
 body+=each(12,j=>{
  const degree=s.key.notes.indexOf(j);
  return box(cx(j)-29,6,58,29,degree===0?ink:degree<0?soft:teal)+
   label(cx(j),26,names[(root+j)%12],degree<0?muted:'white','middle',15,700)+
   label(cx(j),57,j,muted,'middle')+label(cx(j),86,degree<0?'—':degree+1,ink,'middle',14,650);
 });
 voiced.forEach((i,k)=>{
  const y=98+k*31;
  body+=label(12,y+19,tr(i),color(i),'start',14,700);
  body+=each(12,j=>{
   const num=counts[k][j], c=s.key.notes.includes(j)?color(i):rust;
   return box(cx(j)-29,y,58,26,num?c:soft)+label(cx(j),y+18,num||'·',num?'white':muted,'middle',14);
  });
 });
 return fig(`${s.key.root} · ${s.key.name||'pitch collection'}`,
  'Read from the tonic across one octave. Dark cells in the top row are available degrees. Track rows count written pitches across one pass through each slot. A dash above a count marks a pitch outside the scale.',875,104+31*voiced.length,body);
}
function chord(s){
 const rows=[];
 for(const i of [9,11,12,13,10])for(const p of s.patterns){
  const n=p.tracks[i].notes.find(x=>x.pitches.length>1&&!rows.some(r=>r.i===i&&String(r.n.pitches)===String(x.pitches)));
  if(n&&rows.length<5)rows.push({i,p,n,pitches:[...n.pitches].sort((a,b)=>b-a)});
 }
 if(!rows.length)return '';
 const count=Math.max(...rows.map(r=>r.pitches.length)),width=Math.max(3,rows.length)*176;
 let body='';
 rows.forEach(({i,p,n,pitches},j)=>{
  const x=width*(j+.5)/rows.length;
  body+=label(x,23,`${p.slot} · ${tr(i)} · step ${n.step+1}`,ink,'middle',14,650);
  pitches.forEach((pitch,k)=>{
   const y=38+(count-pitches.length+k)*34;
   body+=box(x-70,y,140,29,color(i))+label(x-46,y+20,note(pitch),'white','start',14,700)+
    label(x+47,y+20,'+'+(pitch-pitches.at(-1)),'white','end',14);
  });
 });
 return fig('Chord spacing','Each stack is one simultaneous input. Read upward from the lowest pitch. The number beside each note gives its distance in semitones above that bass. An ARP can split these inputs in time.',width,45+34*count,body);
}
function arpeggio(s){
 const seen=new Set(),graphs=[];
 for(const p of s.patterns)for(const t of active(p)){
  const a=t.arp,c=a?.cycle;
  if(!c||seen.has(t.i))continue;
  seen.add(t.i);
  const pitches=[...new Set(c.input)].sort((a,b)=>b-a),cw=460/c.order.length;
  let body=label(15,23,'Input',ink,'start',14,700)+label(175,23,'First pass · '+a.mode+' · '+a.speed,ink,'start',14,700);
  pitches.forEach((pitch,j)=>{
   const y=36+32*j;
   body+=box(15,y,125,26,color(t.i))+label(77,y+18,note(pitch),'white','middle',14,650)+line(175,y+26,635,y+26);
   c.order.forEach((n,k)=>{
    if(n!==pitch)return;
    const x=175+k*cw;
    body+=box(x,y,cw-4,26,teal)+label(x+(cw-4)/2,y+18,k+1,'white','middle',14,700);
   });
  });
  graphs.push(fig(`${p.slot} · ${tr(t.i)} · step ${c.step+1} · ${c.input.map(note).join(' + ')}`,
   `Expected opening order at 1× on a straight grid — ${c.order.map(note).join(' → ')}. Numbers count attacks. Cell width shows one SPEED interval. N.LEN ${a.noteLength} sets the gate. Check retrigger phase, turnarounds and release on the device.`,650,42+32*pitches.length,body));
 }
 return graphs.join('');
}
// A separate master-time view keeps stored event tables and manual input
// instructions in track steps, even when a shorter lane loops several times.
function cycles(s){
 const valid=c=>c?.speed>0&&c.speed<=2&&c.steps>=1&&c.steps<=128&&c.master>0;
 const p=s.patterns.find(slot=>active(slot).some(t=>{
  const c=t.clock;
  return valid(c)&&c.perTrack&&(c.steps!==c.master||c.speed!==1);
 }));
 if(!p)return '';
 const tracks=active(p).filter(t=>valid(t.clock));
 const master=tracks[0].clock.master;
 if(!Number.isFinite(master)||master>128)return '';
 const width=716,x=n=>204+width*n/master,h=44+tracks.length*35;
 let body=label(12,20,'Track clock',ink,'start',14,650);
 for(let n=0;n<master;n+=master<=32?4:16){
  body+=label(x(n),20,n+1,muted,'middle')+line(x(n),28,x(n),h-4);
 }
 tracks.forEach((t,j)=>{
  const c=t.clock,period=c.steps/c.speed,y=30+j*35;
  body+=label(12,y+18,`${tr(t.i)} · ${c.steps} steps · ${c.speed}×`,color(t.i),'start',14,650);
  for(let k=0;k*period<master;k++){
   const start=k*period;
   body+=box(x(start),y,Math.max(0,x(Math.min(master,start+period))-x(start)-1),25,k%2?rule:soft)+line(x(start),y,x(start),y+25,ink,1.5);
   for(const n of t.notes){
    const pos=start+n.step/c.speed;
    if(n.step<c.steps&&pos<master)body+=hit(tip(n),line(x(pos),y+6,x(pos),y+21,color(t.i),3));
   }
  }
 });
 return fig(`${p.slot} · repeating track cycles`,
  'One master pass in straight 1× sixteenths. Alternating bands mark successive passes of the stored track. Colored strokes show expected attacks before swing and timing offsets. The event tables retain the local step numbers.',940,h,body);
}
function timing(s){
 const examples=[];
 for(const p of s.patterns)for(const t of active(p)){
  for(let start=0;start<p.steps;start+=16){
   const notes=t.notes.filter(n=>n.step>=start&&n.step<start+16);
   if(notes.length)examples.push({p,t,start,notes});
  }
 }
 const choice=best(examples,o=>sum(o.notes,n=>n.ticks?20:1));
 if(!choice)return '';
 const {p,t,start,notes}=choice,c=color(t.i),left=134,cw=48;
 let b=axis(start,16,left,cw,232);
 b+=label(10,50,'Swing',ink,'start',14,700)+label(10,68,`+${p.swing}% of step`,muted);
 b+=label(10,101,'Velocity',ink,'start',14,700)+label(10,120,'1–127',muted);
 b+=label(10,176,'Microtiming',ink,'start',14,700)+label(10,194,'late ↑   early ↓',muted);
 b+=line(left,140,left+16*cw,140)+line(left,196,left+16*cw,196);
 b+=each(16,j=>{
  const x=left+cw*(j+.5),delay=j%2?p.swing*cw/100:0;
  return line(x,40,x,66,muted,1.5)+line(x,52,x+delay,52,rust,2)+point(x+delay,52,delay?rust:muted);
 });
 const extreme=Math.max(1,...notes.map(n=>Math.abs(n.ticks)));
 for(const n of notes){
  const x=left+cw*(n.step-start+.5),h=n.vel/127*48,dy=n.ticks*19/extreme;
  const glyph=box(x-11,140-h,22,h,c)+label(x,135-h,n.vel,c,'middle',13,700)+
   line(x,196,x,196-dy,c,2)+point(x,196-dy,c,4)+label(x,196-dy+(dy<0?18:-8),signed(n.ticks),c,'middle',13,700);
  b+=hit(tip(n),glyph);
 }
 return fig(`${tr(t.i)} ${s.tracks[t.i].name} · ${bars(p,start,16)}`,
  `Top dots illustrate the app’s swing model for all steps. The second step in each pair is delayed by ${p.swing}% of one step. Compare the written velocities and independent timing offsets below. Each signed unit is 1/24 of a step in the encoder. Confirm the combined feel on the device.`,
  920,243,b,notes.map(tip).join('. '));
}
function modulation(s){
 const p=best(s.patterns,p=>sum(active(p),t=>sum(t.locks,l=>l.values.length)));
 const lanes=p?active(p).flatMap(t=>t.locks.filter(l=>l.values.length).map(l=>({...l,i:t.i}))):[];
 let out='';
 if(lanes.length){
  // Each point is a discrete assignment. Do not imply interpolation across empty steps.
  const width=676,left=216,cw=width/p.steps;
  for(let begin=0;begin<lanes.length;begin+=10){
   const group=lanes.slice(begin,begin+10),height=36+group.length*54;
   let body=each(p.steps/16,j=>line(left+16*j*cw,25,left+16*j*cw,height-5)+label(left+16*j*cw+4,17,`Step ${16*j+1}`,muted));
   group.forEach((l,j)=>{
    const y=76+j*54,c=color(l.i),values=l.values.map(q=>q.value);
    body+=label(8,y-27,`${tr(l.i)} → ${l.name}`,c,'start',13,680)+
     label(8,y-9,`${values.length} locks · ${Math.min(...values)}–${Math.max(...values)}`,muted)+line(left,y,left+width,y);
    for(const {step,value} of l.values){
     const x=left+cw*(step+.5),level=y-value*36/127;
     body+=hit(`${tr(l.i)} · step ${step+1} · ${l.name} ${value}`,line(x,y,x,level,c,1.5)+point(x,level,c,Math.min(3.5,cw*.42)));
    }
   });
   out+=fig(`${p.slot} · parameter locks`,
    'A dot shows a written lock on the 0–127 scale. Empty space leaves that control without a lock on the step. Follow the track and destination at left.',906,height,body,
    group.map(l=>`${tr(l.i)} ${l.name}. ${l.values.map(v=>`Step ${v.step+1} at ${v.value}`).join(', ')}`).join('. '));
  }
 }
 // Conceptual oscillators describe possible trajectories without assuming an
 // LFO destination, phase, depth or waveform in retained preset data.
 const wave=(x,fn,c)=>curve(Array.from({length:129},(_,j)=>[x+j*2,56-25*fn(j/64)]),c);
 let b='';
 for(const [j,[name,fn]] of [
  ['Sine',x=>Math.sin(x*Math.PI*2)],['Triangle',x=>1-4*Math.abs(x%1-.5)],['Square',x=>x%1<.5?1:-1]
 ].entries()){
  const x=16+j*280;
  b+=label(x,18,name,ink,'start',13,680)+line(x,56,x+256,56)+wave(x,fn,[teal,rust,muted][j]);
 }
 return out+fig('LFO shapes · conceptual','Compare gradual motion, constant slopes and alternating levels at one rate. These are examples for listening. Refer to the patch settings for the routes that can be identified.',850,96,b);
}
function synthesis(s){
 const machines=[...new Set(tracks(s).map(t=>t.machine))];
 if(!machines.length)return '';
 const source={
  'FM Drum':'FM body · noise · transient','FM Tone':'4 operators · X/Y mix',
  'Wavetone':'2 oscillators · noise','Swarmer':'Main + 6 detuned oscillators'
 };
 let b='';
 machines.forEach((m,j)=>{
  const y=14+j*42,i=tracks(s).find(t=>t.machine===m).i;
  b+=label(12,y+20,`${tr(i)} · ${m}`,color(i),'start',14,700)+
   box(188,y,246,30)+label(311,y+20,source[m]||'Sound source',ink,'middle')+
   label(454,y+20,'→',muted,'middle',18)+box(474,y,202,30)+label(575,y+20,'Filter + amp shaping',ink,'middle')+
   label(696,y+20,'→',muted,'middle',18)+box(716,y,128,30)+label(780,y+20,'Mixer',ink,'middle');
 });
 let html=fig('Machine families · signal model','One active example per machine. These are possible source components and a simplified path. Component levels and routing depend on the patch.',856,18+machines.length*42,b);
 const shapes=[['Sine',a=>Math.sin(a*2*Math.PI)],['Saw',a=>2*a-1],['Square',a=>a<.5?1:-1]];
 b=shapes.map(([name,wave],j)=>{
  const x=20+270*j;
  const pts=Array.from({length:245},(_,k)=>[x+k,62-22*wave(k%122/122)]);
  return label(x,19,name,ink,'start',14,680)+line(x,62,x+244,62)+curve(pts,[teal,rust,muted][j]);
 }).join('');
 html+=fig('Oscillator waveforms · theory','Two ideal cycles per shape. A sine has one frequency. A saw adds integer harmonics. The equal-duty square emphasizes odd harmonics. Actual oscillator tables, modulation and filtering can change the shape.',830,101,b);
 const drums=tracks(s).filter(t=>t.machine==='FM Drum'&&[34,35].every(id=>Number.isFinite(at(t,id))));
 if(drums.length){
  b=drums.map((t,j)=>{
   const y=24+52*j,time=at(t,34),depth=at(t,35);
   return label(14,y,tr(t.i)+' · time '+time+' · depth '+depth,color(t.i),'start',13,650)+
    line(310,y+15,794,y+15)+curve([[310,y+15-depth/4],[310+time*3.7,y+15],[794,y+15]],color(t.i));
  }).join('');
  html+=fig('FM Drum pitch sweep · conceptual','Sweep time sets the horizontal span and depth the relative excursion of an example fall toward a stable body pitch. The numbers are mapped controls. The linear gesture illustrates the interaction without modeling pitch, polarity or time.',820,52*drums.length+6,b);
 }
 if(machines.some(m=>m==='FM Drum'||m==='FM Tone')){
  const nodes=['Modulator','Depth','Carrier pitch','Output'];
  b=nodes.map((name,j)=>{
   const x=16+201*j;
   return box(x,14,160,36,j===2?teal:soft)+label(x+80,37,name,j===2?'white':ink,'middle',14,680)+(j<3?label(x+180,38,'→',muted,'middle',20):'');
  }).join('');
  html+=fig('FM algorithm · two-operator example','A faster modulator widens the spacing between sidebands. More depth redistributes energy among them. This sketch isolates one interaction within the larger operator network.',795,64,b);
 }
 b=label(22,21,'Ideal saw · relative amplitude',teal,'start',14,680)+
   label(432,21,'Low-pass example · relative response',rust,'start',14,680);
 for(let j=1;j<=10;j++){
  b+=box(33+j*34-24,130-88/j,10,88/j,teal)+label(19+j*34-5,148,j,muted,'middle',12);
 }
 b+=line(16,130,372,130)+label(197,168,'Harmonic number',muted,'middle')+
  line(432,130,810,130)+line(613,36,613,130)+
  `<path d="M432 61H555 C590 61 598 40 613 40 S636 128 765 128 H810" stroke="${rust}" fill="none" stroke-width="3"/>`+
  label(634,42,'Resonant peak',rust)+label(621,168,'Frequency →',muted,'middle');
 return html+fig('Spectrum and response · theory','The nth harmonic of an ideal saw scales as 1/n. A resonant low-pass can emphasize partials around its cutoff while reducing those above it. Both plots are illustrative, without audio measurements.',830,179,b);
}
function shape(t,filter){
 const mode=at(t,97),ahd=!filter&&mode===0;
 if(!filter&&![0,1].includes(mode))return '';
 const ids=filter?[78,79,80,81]:ahd?[87,88,89]:[87,89,90,91];
 const values=ids.map(id=>at(t,id));
 if(!values.every(v=>Number.isFinite(v)&&v>=0&&v<=127))return '';
 const [attack,second,third,release]=values;
 const stages=ahd?['Attack','Hold','Decay']:['Attack','Decay','Sustain','Release'];
 const sustain=ahd?1:third/127;
 // Stage values are dimensions of a sketch. Hold=NOTE and the sustain
 // plateau have unknown lengths, represented here with a fixed width.
 const spans=[attack,ahd&&second===127?48:second,ahd?third:48,...(ahd?[]:[release])];
 const scale=746/Math.max(1,sum(spans,n=>n));
 const pts=[[26,104]];
 let x=26,body=line(x,104,772,104);
 spans.forEach((span,j)=>{
  x+=span*scale;
  pts.push([x,104-72*(ahd?[1,1,0]:[1,sustain,sustain,0])[j]]);
  body+=line(x,22,x,104);
 });
 const c=filter?teal:rust;
 body+=curve(pts,c)+pts.map(([x,y])=>point(x,y,c,3)).join('');
 body+=stages.map((name,j)=>label(26+j*746/stages.length,131,`${name} ${ahd&&j===1&&second===127?'NOTE':values[j]}`,ink,'start',14,670)).join('');
 const extra=ahd?(second===127?' The NOTE hold follows the gate.':' Fixed hold ignores note-off.'):' The sustain plateau assumes a held gate.';
 return fig(`${tr(t.i)} · ${filter?'filter':'amp'} ${ahd?'AHD':'ADSR'} · illustrative`,
  'Mapped controls shape this sketch. Horizontal spans use relative control values with a sample gate, without time calibration.'+extra+
  (filter?' Envelope amount and filter type determine the audible movement.':''),
  800,150,body);
}
function envelopes(s){
 const examples=[];
 for(const t of tracks(s)){
  const graphs=shape(t,false)+shape(t,true);
  if(graphs)examples.push([`${tr(t.i)} ${t.name} · contours`,graphs]);
 }
 return examples.map(([title,body],j)=>j===0?body:detail(title,body)).join('');
}
function comparison(s,k){
 const a=s.patterns[k-1],b=s.patterns[k];
 if(!a||!b)return '';
 const rows=[];
 for(const {i} of s.tracks){
  const shape=t=>{
   const locks=lockMap(t);
   return new Map(t.notes.map(n=>[n.step,[n.pitches.join(','),n.len,n.vel,n.ticks,...(locks.get(n.step)||[])].join('|')]));
  };
  const left=shape(a.tracks[i]),right=shape(b.tracks[i]);
  const steps=new Set([...left.keys(),...right.keys()]);
  if(!steps.size)continue;
  const counts=[0,0,0,0];
  for(const step of steps){
   const key=!left.has(step)?1:!right.has(step)?3:left.get(step)===right.get(step)?0:2;
   counts[key]++;
  }
  rows.push({i,counts,total:steps.size});
 }
 if(!rows.length)return empty(`${a.slot} and ${b.slot} are both empty.`);
 const hues=[muted,teal,'#725118',rust],labels=['Same','Added','Edited','Removed'];
 const max=Math.max(...rows.map(r=>r.total));
 let body=label(8,20,'Track',muted)+label(99,20,`Distinct steps · 0–${max}`,muted)+
  labels.map((name,j)=>label(526+96*j,20,name,hues[j],'middle',13,690)).join('');
 rows.forEach(({i,counts},r)=>{
  const y=32+r*22;
  body+=label(8,y+12,tr(i),color(i),'start',13,700);
  let x=99;
  counts.forEach((n,j)=>{
   const w=347*n/max;
   body+=label(526+96*j,y+12,n,n?hues[j]:muted,'middle',13,n?700:400);
   if(w)body+=box(x,y,w,13,hues[j]);
   x+=w;
  });
 });
 return fig(`${a.slot} → ${b.slot} · trig comparison`,
  'Read the bars in column order. An edit keeps a trig on the same step but changes a pitch, gate, velocity, timing offset or lock. A moved trig counts as one removal and one addition.',
  884,42+rows.length*22,body,rows.map(r=>`${tr(r.i)} ${labels.map((name,j)=>name+' '+r.counts[j]).join(', ')}`).join('. '));
}
function arrangement(s){
 const left=172,w=738,row=21,cell=w/s.patterns.length;
 const counts=s.patterns.map(p=>sum(active(p),t=>t.timeline.length));
 const densities=s.patterns.map((p,j)=>counts[j]*16/p.steps);
 const max=Math.max(1,...densities);
 const points=densities.map((d,j)=>[left+cell*(j+.5),110-54*d/max]);
 let b=label(10,24,'Play order',ink,'start',14,700)+label(10,74,'Trigs per bar',muted)+
  label(10,94,'Density curve',muted)+line(left,110,left+w,110);
 s.patterns.forEach((p,j)=>{
  const x=left+j*cell,mid=x+cell/2,[px,py]=points[j];
  b+=label(mid,22,p.slot,teal,'middle',14,750)+
    label(mid,40,p.name,ink,'middle',12,660)+point(px,py,teal)+
    label(mid,129,round(densities[j]),teal,'middle',13,680)+
    label(mid,150,`${p.loops}× loop`,muted,'middle',12);
 });
 b+=curve(points,teal,2);
 s.tracks.forEach(t=>{
  const y=166+row*t.i;
  b+=label(10,y+13,tr(t.i),color(t.i),'start',13,700)+label(46,y+13,t.name,ink,'start',12);
  s.patterns.forEach((p,j)=>{
   const count=p.tracks[t.i].timeline.length,x=left+cell*j;
   b+=box(x+1,y,cell-3,row-3,count?color(t.i):soft);
   if(count)b+=label(x+cell/2,y+13,count,'white','middle',12,670);
  });
 });
 let x=left;
 const total=sum(s.patterns,p=>p.loops*p.steps/16);
 const y=179+s.tracks.length*row;
 b+=label(10,y+15,`${total} bars · suggested`,ink,'start',13,650);
 for(const p of s.patterns){
  const width=w*p.loops*p.steps/16/total;
  b+=hit(`${p.slot} · ${p.loops*p.steps/16} bars`,box(x,y,Math.max(0,width-2),22,color(p.k))+
    (width>36?label(x+width/2,y+15,p.slot,'white','middle',12,680):''));
  x+=width;
 }
 return fig('Track activity and suggested timeline',
  'Cells count input attacks in one master pass, including shorter track repeats and one attack per chord. The upper curve uses attack density as a rough energy cue. The bottom strip scales by suggested duration in bars. Loop counts are performance suggestions, independent of hardware Song Mode.',
  922,y+34,b,s.patterns.map((p,j)=>`${p.slot} ${p.name} · ${counts[j]} trigs · repeat ${p.loops} times`).join('. '));
}
function voices(s){
 const rows=tracks(s);
 if(!rows.length)return '';
 let b=['Track','Most pitches on one trig','Allocation','Unison','Spread'].map((title,j)=>label([12,200,488,616,742][j],23,title,muted,'start',13,670)).join('');
 rows.forEach((t,j)=>{
  const y=36+26*j,inputs=Math.max(...s.patterns.flatMap(p=>p.tracks[t.i].notes.map(n=>n.pitches.length)));
  const v=t.voice;
  b+=label(12,y+15,tr(t.i),color(t.i),'start',13,700)+label(52,y+15,t.name)+
   each(4,k=>box(200+k*42,y,38,19,k<inputs?color(t.i):soft))+
   label(390,y+15,inputs)+label(488,y+15,v?.allocation===0?'Dynamic':fmt(v?.allocation))+
   label(616,y+15,!v?'—':v.enabled?`${v.amount}×`:'Off')+label(742,y+15,v?.enabled?fmt(v.spread):'—');
 });
 return fig('Voice allocation and written input',
  'Compare chord size with unison voices per note. The shared pool has 16 voices. Arpeggiation, release, note reuse and voice stealing can change playback demand. A dash indicates an unavailable, varying or inactive setting.',
  842,43+26*rows.length,b);
}
function mix(s){
 const rows=tracks(s);
 if(!rows.length)return '';
 const meter=(x,y,value,c)=>{
  const v=Number.isFinite(value)&&value>=0&&value<128?value:null;
  return box(x,y,67,8)+(!v?'':box(x,y,v/127*67,8,c))+label(x+71,y+8,fmt(v),ink,'start',12);
 };
 let b=['Track','Active level','Pan','→ Chorus','→ Delay','→ Reverb'].map((title,j)=>label([10,200,330,450,580,710][j],22,title,muted,'start',13,680)).join('');
 rows.forEach((t,j)=>{
  const y=38+25*j,c=color(t.i);
  const levels=[...new Set(s.patterns.map(p=>p.tracks[t.i]).filter(x=>x.active).map(x=>x.level))];
  b+=label(10,y+9,tr(t.i),c,'start',13,700)+label(47,y+9,t.name);
  b+=levels.length>1?label(200,y+9,'Varies'):meter(200,y,levels[0],c);
  b+=label(330,y+9,fmt(at(t,95)))+meter(450,y,at(t,92),teal)+meter(580,y,at(t,93),rust)+meter(710,y,at(t,94),muted);
 });
 let out=fig('Track mixer and effect sends','Each meter uses the 0–127 control scale. Center pan is 64. Dashes mark unknown settings. The three sends feed shared returns. Check the pattern settings for return levels and listen for any effect of locks.',840,43+25*rows.length,b);
 const routes=new Map();
 for(const p of s.patterns){
  const c=p.compressor;
  const key=c.mix===0?'Bypass':c.known&&c.source===2?`T01 detector → compressor · mix ${c.mix} · shared FX ${c.wet?'routed':'bypass'}`:'Routing unverified';
  const group=key.startsWith('T01')?c.tracks.map(tr).join(' ')||'No tracks selected':'';
  const id=key+group;
  if(!routes.has(id))routes.set(id,{key,group,slots:[]});
  routes.get(id).slots.push(p.slot);
 }
 b='';
 let y=12;
 for(const {key,group,slots} of routes.values()){
  b+=box(8,y,822,group?65:40)+label(18,y+24,slots.join(' · '),ink,'start',13,680)+
    label(310,y+24,key,teal,'start',14,670);
  if(group)b+=label(18,y+49,'Track mask → compressor',rust)+label(310,y+49,group);
  y+=group?74:49;
 }
 return out+fig('Compressor paths by pattern','Detector input governs the gain control. The selected tracks carry the processed signal when they play. The mask can include silent tracks. Confirm gain reduction by listening and watching the device.',840,y+4,b);
}
root.ScoreFigures={css,color,rhythm,lowEnd,roll,harmony,scale,chord,arpeggio,cycles,synthesis,envelopes,modulation,timing,pattern,comparison,arrangement,mix,voices};
if(typeof module!=='undefined')module.exports=root.ScoreFigures;
})(typeof window!=='undefined'?window:globalThis);

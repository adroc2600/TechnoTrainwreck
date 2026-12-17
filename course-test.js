'use strict';
// New guide checks use public synthetic fixtures. No MIDI.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {design,plan}=require('./study-fixture'), State=require('./song-state'),Report=require('./song-report');
const {example,status}=require('./study-samples'),Profiles=require('./Resources/styles');
const Sources=require('./Resources/sources'),Lessons=require('./Resources/techniques');
const {titles}=require('./course');
const {gateLabel}=require('./native');
const track=i=>'T'+String(i+1).padStart(2,'0');
const row=cells=>'<tr>'+cells.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const chapter=(html,i)=>html.split('id="chapter-'+i+'"')[1]?.split('<section class="chapter"')[0]||'';
let guides=0, labs=0, citations=0, cases=0;
function check(song,depth,context={}){
 const snapshot=JSON.stringify(song),s=State.project(song,context),html=Report.make(song,{...context,depth});
 assert.equal(snapshot,JSON.stringify(song));
 assert(!/\bundefined\b|NaN|\[object Object\]|Mapped control \d|0x[a-fA-F0-9]{4}|Raw 16-bit|Parameter record|<script|<iframe|<link |@import|\/References\//.test(html));
 const links=[...html.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
 const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
 const found=new Set(ids);assert.equal(found.size,ids.length);
 for(const id of links){
  assert(found.has(id),'Broken anchor '+id);
  if(id.startsWith('source-')){assert(Sources[id.slice(7)]);citations++;}
 }
 assert(html.includes('Effective track levels by pattern'));
 for(const t of s.tracks){
  const cells=[track(t.i),...s.patterns.map(p=>p.tracks[t.i].level??'Inherited')];
  assert(chapter(html,18).includes(row(cells).slice(0,-5)),cells.join(' '));
 }
 for(const p of s.patterns){
  const c=p.compressor;
  if(c.enabled)assert(chapter(html,18).includes(row([p.slot,'T01'+(p.tracks[0].active?'':' · no attacks'),c.tracks.map(track).join(', ')||'None',
   c.wet?'In group':'Bypass',c.mix,c.threshold,c.attack,c.release,c.ratio,c.makeup,c.filter])));
  assert(html.includes(p.tracks[12].arp.type));
 }
 if(depth==='full'){
  assert.equal(titles.length,23);
  titles.forEach((name,i)=>assert(chapter(html,i+1).includes('<h2>'+name+'</h2>'),name));
  assert.equal((html.match(/Guided hardware laboratory/g)||[]).length,16);
  for(const t of s.tracks){
   const lab=chapter(html,20).split('id="lab-'+t.i+'"')[1]?.split('</article>')[0];
   assert.equal(!!lab,t.active);if(!lab)continue;
   const p=s.patterns.find(p=>p.k===1&&p.tracks[t.i].active)||s.patterns.find(p=>p.tracks[t.i].active);
   const x=p.tracks[t.i].notes[0];
   assert(lab.includes(t.machine)&&lab.includes(p.slot)&&lab.includes('step '+(x.step+1)+' with '));
   assert(lab.includes('velocity '+x.vel+', gate '+gateLabel(x.len)+' and offset '+x.ticks+' ticks'));
   const part=chapter(html,10).split('id="track'+(t.i+1)+'"')[1].split('</section>')[0];
   assert(part.includes(t.source));
   for(const z of t.parameters.filter(x=>x.changed||x.generated))assert(part.includes('<td>'+z.name.replace(/ raw/g,'')+'</td><td>'+Number(z.value.toFixed(5))+'</td>'));
   labs++;
  }
  for(const p of s.patterns)for(const t of p.tracks){
   if(!t.active)continue;
   for(const l of t.locks)for(const a of l.values)assert(chapter(html,14).includes(l.name+' '+a.value));
  }
  assert.equal((chapter(html,15).match(/<h3>/g)||[]).length,s.patterns.length-1);
 }else if(depth==='quick')assert(!chapter(html,20)&&!chapter(html,1));
 else assert(!chapter(html,20)&&chapter(html,21)&&chapter(html,1));
 guides++;
 return html;
}
for(const l of Object.values(Lessons))for(const id of l.sources)assert(Sources[id]);
for(const [j,g] of Object.keys(Profiles).entries()){
 const s=example(g,29+11939*j), context={bank:j%8,status};
 const sizes=['quick','detailed','full'].map(d=>check(s,d,context).length);
 assert(sizes[0]<sizes[1]&&sizes[1]<sizes[2]);
 const silent=check(s,'full',{muted:s.tracks.map((_,i)=>i)});
 assert(!silent.includes('Native ARP — held chord input')&&!chapter(silent,21).includes('Hold step '));
 const legacy=plan(g,42,25,{bars:1});
 assert(check(legacy,'quick').includes('Draft'));
 for(const count of [1,3,5]){
  const partial={...s,sections:s.sections.slice(0,count)};
  check(partial,'full',{muted:[1,4,7]});
 }
 const variants=new Set();
 for(let i=0;i<20;i++){
  const x=design(g,29+i*11939,[0,25,50,75,100][i%5],{bars:[1,2,4,8][i%4]});
  const html=Report.make(x);
  // No cover/title/seed. Compare actual musical observations and experiments.
  const study=chapter(html,21)+chapter(html,22)+chapter(html,15).replace(/<svg[\s\S]*?<\/svg>/g,'');
  variants.add(crypto.createHash('sha256').update(study).digest('hex'));cases++;
 }
 assert.equal(variants.size,20,g+' unique lessons');
}
const s=design('Acid Techno',29,75);
s.title='<img src=x onerror=alert(1)>';s.sections[1].notes[7][0].vel=37;
const h=check(s,'full',{muted:[8,12]});
assert(h.includes('&lt;img')&&!h.includes('<img'));
assert(chapter(h,20).includes('velocity 37,'));
assert(!chapter(h,21).includes('T09 ·')&&!chapter(h,21).includes('T13 ·'));
s.sidechain={enabled:true,tracks:[7,8],makeup:24};
assert(Report.make(s,{verifiedSlots:['A01']}).includes('could not be serialized'));
assert.throws(()=>State.project(s),/Invalid sidechain/);
console.log({guides,uniqueSongStudies:cases,labs,citations});

'use strict';
// Public synthetic records; no personal presets or hardware I/O.
const assert=require('node:assert/strict'),fs=require('node:fs'),F=require('./engine'),N=require('./native'),B=require('./library'),S=require('./synth'),Study=require('./genre-study'),R=require('./song-report');
const names=['BD SINE 2','RUMBLE','BASS','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX'];
function raw(name,m){const b=new Uint8Array(359),v=new DataView(b.buffer);v.setUint32(0,0xbeefbace);v.setUint32(4,3);b.set(Buffer.from(name),12);b[244]=m;v.setUint16(28+2*33,32*256);v.setUint32(355,0xbacef00c);return [...b];}
const library=names.flatMap(n=>[0,1,2,3].map(m=>B.preset(raw(n,m))));
const kit={version:3,sourceSlot:'H15',trackLayout:F.layoutId,presets:names.map((n,i)=>raw('OWN '+n,i%4)),levels:names.map((_,i)=>70+i),fx:Object.fromEntries(Object.keys({...N.FX,...N.RUMBLE_FX}).map(k=>[k,[50,0]]))};
const intros=new Set();let count=0;
assert.deepEqual(Object.keys(Study.introductions).sort(),Object.keys(F.genres).sort());
for(const genre of Object.keys(F.genres))for(const mode of ['designed','library','captured']){
 const song=F.generate({genre,bpm:F.genres[genre].bpm,bars:2,complexity:50,seed:72});S.plan(song);
 if(mode==='captured')B.useCaptured(song,kit,3);else B.assign(song,library,3,{},true,mode==='designed');
 const before=JSON.stringify(song),html=R.make(song,{status:'Synthetic preset fixture; illustrative report only, not a hardware audition.'});
 const intro=html.match(/<section id="genre-introduction">([\s\S]*?)<\/section>/)?.[1];assert(intro,genre+' missing intro');
 assert(html.indexOf('id="genre-introduction"')<html.indexOf('id="overview"'));
 assert(html.includes('href="#genre-introduction"'));assert.equal((html.match(/id="genre-introduction"/g)||[]).length,1);
 assert(intro.includes('Introduction to '+Study.profiles[genre].name));
 for(const h of ['How to recognize the style','Drums and groove','Kick, bass and rumble','Harmony and synthesis','Space, effects and mixing','Arrangement and evolution','How it differs from related techno styles','Listening references','Try it on the Digitone II','Common mistake','Further reading','not historical genre boundaries'])assert(intro.includes(h),genre+' '+h);
 assert(intro.includes(`${song.bpm} BPM`));assert(!/undefined|NaN|<script/.test(intro));assert.equal(JSON.stringify(song),before,'Report mutated song');
 if(mode==='captured')assert(intro.includes('Your captured patches and mixer settings are retained'));
 if(mode==='library')assert(intro.includes('Existing sounds are retained'));
 if(mode==='designed')assert(intro.includes('not to guarantee an authentic result'));
 if(mode==='designed')intros.add(intro);
 if(genre==='Dub Techno'&&mode==='designed'&&process.argv[2])fs.writeFileSync(process.argv[2],html);
 count++;
}
assert.equal(intros.size,Object.keys(F.genres).length);console.log(`${count} genre introductions across all genres and three source modes; content, ordering, navigation and read-only checks passed.`);

'use strict';
// Synthetic software examples. This module never loads local user records.
const F=require('./engine'), S=require('./synth'), B=require('./library');
const names=['BD SINE 2','RUMBLE','BASS','ACID 303','CLAP','CLOSED HAT','OPEN HAT','PERC','CHORD','LEAD','PAD','ARP','DRONE','METALLIC','TEXTURE','ATMOS','FX'];
function preset(name,m,v){
 const b=new Uint8Array(359),d=new DataView(b.buffer);
 d.setUint32(0,0xbeefbace);d.setUint32(4,v);b.set(Buffer.from(name),12);b[244]=m;
 d.setUint16(28+2*33,32*256);d.setUint32(355,0xbacef00c);
 return B.preset([...b]);
}
const pool=v=>names.flatMap(n=>(n==='ACID 303'?[1]:[0,1,2,3]).map(m=>preset(n,m,v)));
const lib=pool(3),sc={enabled:true,tracks:[7,8,9,10,11,12,13,14,15],threshold:24,attack:0,release:40,ratio:5,mix:127,makeup:0};
function plan(genre,seed,complexity,{bars=4,bpm=F.genres[genre].bpm,swing}={}){
 const s=S.plan(F.generate({genre,seed,bars,bpm,complexity,swing}));
 s.sidechain=structuredClone(sc);return s;
}
function design(genre,seed,c,opts={}){
 const s=plan(genre,seed,c,opts),library=opts.library||lib;
 B.assign(s,library,library[0].version,opts.overrides||{},false,opts.designed!==false);return s;
}
module.exports={lib,sc,plan,preset,pool,design};

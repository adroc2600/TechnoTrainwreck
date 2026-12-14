'use strict';
const assert=require('node:assert/strict'),F=require('./engine'),S=require('./synth'),N=require('./native'),Old=process.argv[2]?require(process.argv[2]):null;
let songs=0,drums=0,lanes=0,zero=0;for(const genre of Object.keys(F.genres))for(const bars of [1,2,4,8])for(let seed=0;seed<18;seed++){
 const opts={genre,bars,seed,complexity:[0,75,100][seed%3],bpm:F.genres[genre].bpm};const s=S.plan(F.generate(opts)),o=Old?.plan(F.generate(opts));assert(S.ready(s));assert.equal(s.soundDesignVersion,6);
 if(o)for(const i of [0,1,2,3,4,6]){const prior=o.tracks[o.trackLayout===s.trackLayout?i:F.order[i]];let v={...prior.recipe.params};if(prior.recipe.engine===0)for(let id=66;id<=69;id++)v[id]=64;v[99]=63;v[100]=39;assert.deepEqual(s.tracks[i].recipe.params,v);drums++;}
 for(let i=0;i<16;i++){const t=s.tracks[i],v=t.recipe.params;assert(t.patchIntent);if(t.recipe.engine===0)for(let id=66;id<=69;id++)assert.equal(v[id],64);if(t.recipe.engine===1){assert.equal(v[36],50);assert.equal(v[42],50);}for(let k=0;k<6;k++){const ls=N.planLocks(t,s,k,i);if(!s.complexity){assert.equal(ls.length,0);zero++;}else{assert(ls.every(l=>l.id===74&&[9,10,12,14].includes(i)));for(const l of ls){assert(l.values.every(n=>n.value!==t.cc[16]));lanes++;}}}}
 const r=s.tracks[8].recipe.params;assert.equal(r[97],0);assert.equal(r[43],4);assert.equal(r[47],4);assert.equal(r[55],0);assert.equal(r[44],0);assert.equal(r[48],0);songs++;
}console.log(`${songs} source-first songs; ${drums} drum comparisons (FM offsets excepted); ${zero} zero-complexity track-section checks; ${lanes} sparse cutoff lanes.`);

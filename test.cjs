const assert=require("node:assert/strict");
require("./questions.js");
const {modules,empty,select,stats,xp,validate,info}=require("./app.js");
const bank=globalThis.QUESTIONS;
assert.equal(bank.length,168);
assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
for(let m=1;m<=modules.length;m++)for(let l=1;l<=3;l++)assert.ok(bank.filter(q=>q.module===m&&q.level===l).length>=4);
const sourced=bank.filter(q=>q.source);
assert.equal(sourced.filter(q=>q.source.exam==="ENEM").length,24);
assert.equal(sourced.filter(q=>q.source.exam!=="ENEM").length,12);
assert.equal(new Set(sourced.map(({source:s})=>`${s.exam}/${s.year}/${s.stage}/${s.book}/${s.number}`)).size,sourced.length);
assert.ok(bank.some(q=>q.wrong.length===4));
assert.ok(bank.some(q=>q.table));
assert.ok(bank.some(q=>q.figure));
for(const q of bank){
 assert.ok([3,4].includes(q.wrong.length),q.id);
 assert.equal(new Set([q.answer,...q.wrong].map(s=>s.trim())).size,q.wrong.length+1,q.id);
 assert.ok(q.question.length>15&&q.solution?.length>=2&&q.solution.every(step=>step.trim().length>8),q.id);
 if(q.source){const s=q.source; assert.ok(s.stage&&s.book&&s.year>=2009&&s.number>0&&s.url.startsWith("https://"),q.id)}
 if(q.table){assert.ok(q.table.caption&&q.table.rows.every(r=>r.length===q.table.headers.length),q.id)}
 if(q.figure){assert.ok(q.figure.alt&&require("node:fs").existsSync(q.figure.src),q.id)}
}
for(const count of [10,20,30]){
 for(let i=0;i<20;i++){const qs=select(empty(),{count});assert.equal(qs.length,count);assert.equal(new Set(qs.map(q=>q.id)).size,count);assert.equal(new Set(qs.map(q=>q.level)).size,3);assert.ok(new Set(qs.map(q=>q.module)).size>=3)}
}
for(let mod=1;mod<=11;mod++)for(let level=1;level<=3;level++){const q=select(empty(),{mod,level})[0];assert.equal(q.module,mod);assert.equal(q.level,level)}
const state=empty(),q=bank[0];state.history.push({id:q.id,correct:false,at:Date.now()-2*86400000});
assert.deepEqual(select(state,{mode:"review",count:10}).map(q=>q.id),[q.id]);
assert.equal(stats(state).total,1);assert.equal(stats(state).right,0);assert.equal(xp(state),2);
state.history.push({id:q.id,correct:true,at:Date.now()});assert.equal(info(state,q.id).streak,1);
assert.equal(select(state,{mode:"review"}).length,0);assert.equal(xp(state),12);
assert.deepEqual(validate(JSON.parse(JSON.stringify(state))),state);
assert.throws(()=>validate({version:1,history:[{id:"bad",correct:true,at:0}],goal:5}));
const legacy={version:1,goal:7,history:[{id:"m1-1",correct:false,at:1},{id:"m11-132",correct:true,at:2}]};
assert.deepEqual(validate(legacy),legacy);
console.log("OK: 168 questões, 36 referências, resoluções, sessões, revisão, XP e backup.");

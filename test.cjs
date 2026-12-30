const assert=require("node:assert/strict");
require("./questions.js");
const {modules,empty,select,stats,xp,validate,info}=require("./app.js");
const bank=globalThis.QUESTIONS;
assert.equal(bank.length,132);
assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
for(let m=1;m<=modules.length;m++)for(let l=1;l<=3;l++)assert.equal(bank.filter(q=>q.module===m&&q.level===l).length,4);
for(const q of bank){assert.equal(new Set([q.answer,...q.wrong]).size,4);assert.equal(q.wrong.length,3);assert.ok(q.question.length>15)}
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
console.log("OK: 132 questões, 33 combinações de categoria/nível, sessões, revisão, XP e backup.");

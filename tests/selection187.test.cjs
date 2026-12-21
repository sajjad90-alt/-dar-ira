'use strict';
const assert=require('node:assert/strict'),E=require('../www/engine'),A=require('../www/advisor');
const config={...E.defaults,width:1100,length:1100,garage:true,beds:3,floors:2,stairType:'auto'};
const original=JSON.stringify(config);
const fail=E.generate(config);
assert(!fail.plans.length);
assert(!fail.errors.some(msg=>msg.includes('درجاً من النوع المحدد')));
const choices=A.suggest(config,E);
assert.equal(JSON.stringify(config),original);
assert(choices.some(x=>!x.config.compact&&!x.config.garage&&x.config.beds===1));
for(const choice of choices){
 assert.equal(choice.candidates.length,choice.plans);
 assert(choice.changes.length);
 const state=E.entrances.initial(choice.candidates);
 for(const plan of state.plans){
  assert(E.validate(plan).ok);
  for(const key of ['width','length','floors','beds','garage'])assert.equal(plan.config[key],choice.config[key]);
 }
}
const stub={generate:c=>({plans:c.stairType==='auto'?[{config:c}]:[]})};
const fallback=A.suggest({...config,stairType:'straight'},stub)[0];
assert.deepEqual(fallback.changes.map(x=>x.key),['stairType']);
console.log('Verified selectable 11x11 alternatives and automatic stair fallback');

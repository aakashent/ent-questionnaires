const {test}=require('node:test');
const assert=require('node:assert/strict');
const {definitions,calculate}=require('../scores.js');
test('all scores reject incomplete, out of range and missing arrays',()=>{
 for(const [id,d] of Object.entries(definitions)){
  const a=Array(d.questions.length).fill(d.options[0].value);assert.ok(calculate(id,a));
  a[0]=null;assert.equal(calculate(id,a),null);a[0]=99;assert.equal(calculate(id,a),null);
  assert.equal(calculate(id,a.slice(1)),null);
 }
});
test('NOSE range and thresholds',()=>{
 for(const [a,score,term] of [[0,0,'No reported'],[1,25,'Mild'],[2,50,'Moderate'],[3,75,'Severe'],[4,100,'Extreme']]){
  const r=calculate('nose',Array(5).fill(a));assert.equal(r.score,score+' / 100');assert.ok(r.interpretation.startsWith(term));
 }
});
test('Epworth scale and severity boundaries',()=>{
 for(const [s,term] of [[0,'Within'],[10,'Within'],[11,'Mild'],[12,'Mild'],[13,'Moderate'],[15,'Moderate'],[16,'Severe'],[24,'Severe']]){
  const a=Array.from({length:8},(_,i)=>Math.max(0,Math.min(3,s-i*3)));const r=calculate('epworth',a);assert.equal(r.score,s+' / 24');assert.ok(r.interpretation.startsWith(term));
 }
});
test('STOP-Bang basic and weighted high risk',()=>{
 assert.match(calculate('stopbang',[0,0,0,0,0,0,0,0]).interpretation,/Low/);
 assert.match(calculate('stopbang',[1,0,0,0,0,1,0,1]).interpretation,/Intermediate/);
 for(const i of [4,6,7]){const a=[1,1,0,0,0,0,0,0];a[i]=1;assert.match(calculate('stopbang',a).interpretation,/High/)}
 assert.equal(calculate('stopbang',Array(8).fill(1)).score,'8 / 8');
});
test('ETDQ-7 total mean and threshold',()=>{
 assert.equal(calculate('edtq7',Array(7).fill(1)).score,'7 / 49 · Mean 1.00');
 assert.match(calculate('edtq7',Array(7).fill(2)).interpretation,/Below/);
 assert.match(calculate('edtq7',[3,2,2,2,2,2,2]).interpretation,/Above/);
 assert.equal(calculate('edtq7',Array(7).fill(7)).score,'49 / 49 · Mean 7.00');
});
test('PSQ excludes unknown, uses unrounded strict threshold, and rejects zero denominator',()=>{
 const a=(yes,no)=>[...Array(yes).fill(1),...Array(no).fill(0),...Array(22-yes-no).fill('unknown')];
 assert.equal(calculate('psq',a(0,0)).score,'Not calculable');
 assert.equal(calculate('psq',a(0,22)).score,'0.000 / 1');
 assert.equal(calculate('psq',a(22,0)).score,'1.000 / 1');
 assert.match(calculate('psq',a(7,15)).interpretation,/Below/);
 assert.match(calculate('psq',a(8,14)).interpretation,/Positive/);
 const r=calculate('psq',a(1,2));assert.equal(r.score,'0.333 / 1');assert.match(r.interpretation,/Positive/);assert.match(r.detail,/19 missing/);
});

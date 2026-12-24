import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeExpenses, questionIntent } from '../src/insights.ts';
const today='2026-12-24';
const e=(date,minor=2500,currency='AED',description='Demo subscription',category='Entertainment')=>({date,minor,currency,description,category});
test('separate currencies, month-to-date comparison, budget and recurrence',()=>{
 const rows=[e('2026-10-05'),e('2026-11-05'),e('2026-12-05'),e('2026-11-29',1000,'AED','Demo groceries'),e('2026-12-10',7500,'AED','Demo groceries'),e('2026-12-10',1500,'USD')];
 const result=analyzeExpenses(rows,[{currency:'AED',monthly_minor:12000}],today);
 const a=result.breakdown.find(x=>x.currency==='AED'),u=result.breakdown.find(x=>x.currency==='USD');
 assert.equal(a.current_minor,10000); assert.equal(a.previous_comparable_minor,2500); assert.equal(a.previous_full_minor,3500); assert.equal(a.budget_alert,'near'); assert.equal(a.recurring[0].estimated_monthly_minor,2500); assert.equal(u.current_minor,1500); assert.equal(a.forecast_minor,null);
});
test('forecast and anomaly thresholds require sufficient historical observations',()=>{
 const records=[e('2026-09-05',100),e('2026-10-05',100),e('2026-10-08',100),e('2026-11-05',100),e('2026-11-08',100),e('2026-12-05',300)];
 const a=analyzeExpenses(records,[],today).breakdown[0]; assert.equal(a.forecast_minor,167); assert.equal(a.unusual[0].typical_minor,100);
});
test('filters out future and old records; rejects malformed monetary values',()=>{
 assert.deepEqual(analyzeExpenses([e('2027-01-01'),e('2026-01-01')],[],today).breakdown,[]);
 assert.throws(()=>analyzeExpenses([e(today,-1)],[],today),TypeError);
 assert.throws(()=>analyzeExpenses([],[],'2026-02-30'),TypeError);
 assert.throws(()=>analyzeExpenses(Array.from({length:5001},()=>e(today)),[],today),RangeError);
});
test('English and Arabic read-only intents, unknown intent requires clarification',()=>{
 assert.equal(questionIntent('show subscriptions'),'recurring');
 assert.equal(questionIntent('ما هي ميزانيتي؟'),'budget');
 assert.equal(questionIntent('delete account'),null);
});

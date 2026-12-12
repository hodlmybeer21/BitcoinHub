import test from 'node:test';
import assert from 'node:assert/strict';
import {computeRiskSeries} from '../../../lib/risk/composite';
const dates=['2024-04-19','2024-04-20','2024-04-22'].map(d=>Date.parse(d)/1000);
test('historical risk resets on halving and respects missing dates',()=>{
 const p=computeRiskSeries([100,110,120],true,dates).cyclePos;
 assert.ok(p[0]>.9);assert.equal(p[1],0);assert.equal(p[2],2/1460);
 assert.deepEqual(computeRiskSeries([1,2,3],false,dates).cyclePos,[.5,.5,.5]);
});
test('reject malformed historical series',()=>{
 assert.throws(()=>computeRiskSeries([1],true,dates));
 assert.throws(()=>computeRiskSeries([1],true,[NaN]));
});

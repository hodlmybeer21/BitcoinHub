import test from 'node:test';
import assert from 'node:assert/strict';
import * as desk from './reader';
test('show dates and reject stale, impossible or undated inputs',()=>{
 const now=Date.parse('2026-12-12T17:00Z');
 assert.equal(desk.fresh('2026-12-11',now),true);
 for (const d of [undefined,'','2026-12-13','2026-12-08','invalid','2026-02-31']) assert.equal(desk.fresh(d,now),false);
});
test('unavailable is not a zero risk reading',()=>{
 for (const n of [null,undefined,'',NaN,-1,1.2]) assert.equal(desk.validRisk(n),false);
 for (const n of [0,0.45,1]) assert.equal(desk.validRisk(n),true);
});

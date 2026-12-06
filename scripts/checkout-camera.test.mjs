import assert from 'node:assert/strict';
import test from 'node:test';
import {beats} from '../src/checkout/beats.ts';
import {buildCameraPlan,selectCamera} from '../src/camera/select-shot.mjs';
test('checkout routes by event type without any shot coordinates',()=>{
 const p=buildCameraPlan(beats);
 assert.deepEqual(p.map(x=>x.kind),['establish','hand-action','interaction','evidence-insert','hand-action','payoff']);
 assert.deepEqual(p.map(x=>x.engine),['G','H','G','H','H','G']);
 assert.deepEqual(p.filter(x=>x.dof!=='sharp').map(x=>x.id),['reveal']);
 assert.ok(!p.some(x=>Object.hasOwn(x,'pos')));
});
test('different caption routes to insert or action without editing timeline keys',()=>{
 const row={id:'test',from:3,to:5,caption:'她按下电梯按钮。'};
 assert.equal(selectCamera(row).kind,'hand-action');
 assert.equal(selectCamera({...row,caption:'标签就藏在门后。'}).kind,'evidence-insert');
});

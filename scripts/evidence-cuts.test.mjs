import test from 'node:test';
import assert from 'node:assert/strict';
import {applyEvidenceCuts} from '../src/camera/evidence-cuts.mjs';
const plan=[
 {id:'scan',from:11.85,to:14.2,kind:'hand-action',engine:'H'},
 {id:'punch',from:14.2,to:17.5,kind:'payoff',engine:'G'},
];
const e={label:'ok',visible:true,visibleAt:13.05,visibleUntil:16,reactionAt:13.8,reactionUntil:15.45,minHold:.68,proofTarget:'scanner',reactionTarget:'customer'};
test('camera follows physical event; full frame-held proof before reaction',()=>{
 const p=applyEvidenceCuts(plan,[e],{fps:16});
 assert.deepEqual(p.map(x=>[x.id,x.from,x.to]),[
  ['scan',190/16,209/16],['ok-proof',209/16,221/16],['ok-reaction',221/16,248/16],['punch',248/16,280/16]]);
 assert.equal(p[3].origin,14.2);
 assert.equal(p[1].target,'scanner');assert.equal(p[2].target,'customer');
});
test('failed or insufficient signal uses original shots',()=>{
 for(const v of [{visible:false},{visibleUntil:13.2},{reactionTarget:null}])assert.equal(applyEvidenceCuts(plan,[{...e,...v}],{fps:16}),plan);
});
test('another story reuses event timing and targets without checkout keywords',()=>{
 const p=applyEvidenceCuts([{id:'mechanic',from:0,to:5}],[{...e,label:'pressure-up',proofTarget:'gauge',reactionTarget:'mechanic',visibleAt:1.03,visibleUntil:3.75,reactionAt:1.8,reactionUntil:3.2}],{fps:24});
 assert.equal(p[1].target,'gauge');assert.equal(p[1].from,25/24);
 assert.ok(p[2].from-p[1].from>=.68);
});
test('a prop insert requires visible support for the entire evidence window',()=>{
 const required={...e,requiresSupport:true};
 const never=applyEvidenceCuts(plan,[required],{fps:16});
 assert.equal(never,plan);
 assert.equal(applyEvidenceCuts(plan,[{...required,support:{kind:'surface',verified:true,from:13,to:13.20}}],{fps:16}),plan);
 const grounded=applyEvidenceCuts(plan,[{...required,support:{kind:'surface',verified:true,from:12.98,to:17.5}}],{fps:16});
 assert.equal(grounded[1].kind,'result-evidence');
 assert.equal(grounded[1].from,209/16);
});

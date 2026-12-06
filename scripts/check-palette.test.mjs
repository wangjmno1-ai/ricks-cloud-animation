import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {defaultPlan,planFromFile} from './check-palette.mjs';
import {requirePalettePlan,paletteIssues} from '../src/palette/validate.mjs';
const original=JSON.parse(fs.readFileSync(defaultPlan,'utf8'));
test('actual project plan is valid',()=>assert.equal(planFromFile().shots.length,3));
test('reject scene color without a real object',()=>{
 const p=structuredClone(original);delete p.objects.counter;assert.throws(()=>requirePalettePlan(p),/未绑定实物.*counter/);
});
test('reject a single-color palette even when all role fields exist',()=>{
 const p=structuredClone(original);for(const k of Object.keys(p.swatches))p.swatches[k]='#bfc8b6';assert.throws(()=>requirePalettePlan(p),/主色与辅助色过于接近/);
});
test('reject oversized accents in the plan',()=>{
 const p=structuredClone(original);p.shots[0].accentAreaMax=.45;assert.throws(()=>requirePalettePlan(p),/点色面积/);
});
test('reject missing evidence and a duplicate shot',()=>{
 const p=structuredClone(original);p.references=[];p.shots[2].frame=p.shots[1].frame;
 assert.ok(paletteIssues(p).some(x=>x.includes('原片编号')));
 assert.ok(paletteIssues(p).some(x=>x.includes('唯一帧号')));
});

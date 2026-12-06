import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {validateReferenceStage} from '../src/reference-stage/card.mjs';
const fresh=()=>JSON.parse(fs.readFileSync(new URL('../src/reference-stage/ricks-living-room.json',import.meta.url),'utf8'));
test('distilled card with real timecodes and independent daylight is runnable',()=>{const c=fresh();assert.equal(validateReferenceStage(c).basis.targetSeconds,45);assert.notEqual(c.palette.wall,c.daylight.tint);assert.notEqual(c.palette.wall,c.palette.curtain);});
test('refuses a stage with no source angle or missing original material',()=>{const c=fresh();c.basis.seconds=[45];assert.throws(()=>validateReferenceStage(c),/双机位/);const d=fresh();delete d.palette.wall;assert.throws(()=>validateReferenceStage(d),/本色/);});
test('refuses swapped side furniture or a missing light area',()=>{const c=fresh();c.layout.leftTable[0]=1;assert.throws(()=>validateReferenceStage(c),/家具关系/);const d=fresh();delete d.daylight;assert.throws(()=>validateReferenceStage(d),/局部光区/);});
test('screen tone profiles are bound to the same source frame and include three swatches',()=>{const c=fresh();assert.equal(validateReferenceStage(c).screenTones.curtain.sourceSeconds,45);const d=fresh();delete d.screenTones.sofaSeat.lit;assert.throws(()=>validateReferenceStage(d),/成片色阶/);});

import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {compileStory,atFrame,PIPELINE} from '../src/director-r/rules.mjs';
const input=()=>JSON.parse(readFileSync(new URL('../examples/director-r-workshop.json',import.meta.url)));
test('one entry invokes seven stages and retains distinct hero vs dressing assets',()=>{
 const p=compileStory(input()),s=p.scenes[0];assert.deepEqual(p.invoked,PIPELINE);assert.equal(p.invoked.length,7);
 assert.equal(s.hero.material,'涂漆金属');assert.equal(s.actor.asset,'side-color');
 assert.equal(s.dressed.length,2);assert(!s.dressed.some(o=>o.id===s.hero.id));
 assert(s.dressed[0].at[0]<s.hero.at[0]);assert(s.dressed[1].at[0]>s.hero.at[0]);
});
test('event lights do not recast or recolor; insert is 2.5D and continuity remains pending',()=>{
 const p=compileStory(input()),f=atFrame(p,0),k=atFrame(p,104),next=atFrame(p,152);
 assert.equal(f.key,0);assert(k.key>.95);assert(next.fill>k.fill);
 assert.equal(f.s.palette,next.s.palette);assert.equal(f.s.actor,next.s.actor);assert.equal(f.s.hero,next.s.hero);
 assert.notDeepEqual(atFrame(p,110).focus,f.focus);
 assert.equal(next.s.status.alternateAngle,'pending-visual');
});
test('new scene/hero/actor uses matching assets and fresh palette, not last scene',()=>{
 const s=input();const b=structuredClone(s.scenes[0]);b.id='bread';b.setting='bakery';b.actor='baker';b.hero='breadbox';b.palette.wall='#66447D';b.beats.find(x=>x.action==='reveal').target='breadbox';
 s.scenes.push(b);const p=compileStory(s);
 assert.equal(atFrame(p,204).s.actor.asset,'knot-color');assert.equal(p.scenes[1].dressed[0].asset,'bag');assert.notEqual(p.scenes[0].palette.wall,p.scenes[1].palette.wall);
 assert.equal(p.durationInFrames,408);assert.throws(()=>atFrame(p,408));
});
test('reject bad source rather than silently using an unrelated card',()=>{
 const s=input();s.scenes[0].beats[3].target='bag';assert.throws(()=>compileStory(s),/proof requires/);
 const b=input();b.scenes[0].beats[2].eventAt=100;assert.throws(()=>compileStory(b),/outside beat/);
 const x=input();x.scenes[0].setting='unsupported';assert.throws(()=>compileStory(x),/unsupported scene/);
});

test('cartoon silhouette defaults for foreground and dressing; realistic switches rejected',()=>{
 const s=input();const p=compileStory(s).scenes[0];
 assert.equal(p.hero.propArt.id,'cartoon-silhouette-v1');assert.equal(p.status.propArt,'pending-phone-scale');
 assert(p.dressed.every(x=>x.propArt.pbrGloss===false&&x.propArt.geometryFallback===false));
 for(const key of ['textures','fineGrain','pbrGloss','geometryFallback']){
  s.scenes[0].propArt={id:'cartoon-silhouette-v1',[key]:true};assert.throws(()=>compileStory(s),/仅允许卡通剪影/);
 }
});
test('plain paths allowed; photo embed and procedural realistic effects fail preflight',async()=>{
 const {assertCartoonSvg}=await import('../src/director-r/prop-art.mjs');
 assert.doesNotThrow(()=>assertCartoonSvg('<svg><path d="M0 0L4 6Z"/></svg>','pass'));
 for(const bad of ['<image href="photo.jpg"/>','<feTurbulence/>','<feSpecularLighting/>']){
  assert.throws(()=>assertCartoonSvg('<svg><path/>'+bad+'</svg>','fail'),/退回/);
 }
});

test('director camera follows late prop state and refuses result shots when dispenser is empty',()=>{
 const p=compileStory(JSON.parse(readFileSync(new URL('../examples/director-r-candy.json',import.meta.url))));
 const [normal,late,empty]=p.scenes;
 const a=normal.motion.camera.cuts,b=late.motion.camera.cuts;
 assert.deepEqual(a.map(c=>c.phase),['button','follow-prop','show-result','reaction']);
 assert.deepEqual(a.map(c=>c.phase),b.map(c=>c.phase));
 for(let i=1;i<a.length;i++)assert.equal(b[i].f-a[i].f,21);
 assert.deepEqual(empty.motion.camera.cuts,[{f:0,phase:'button'}]);
 assert.equal(atFrame(p,late.start+b[1].f-1).cue.phase,'button');
 assert.equal(atFrame(p,late.start+b[1].f).cue.phase,'follow-prop');
 assert.equal(b[3].f-b[2].f,16);
});
test('camera evidence reading timer resets if result becomes occluded',async()=>{
 const {actionCamera}=await import('../src/director-r/action-camera.mjs');
 const samples=Array.from({length:60},(_,f)=>({f,departed:f>=2,received:f>=9,ball:{visible:f!==14,x:f,y:f},cup:{visible:f>=9,x:5,y:5}}));
 const c=actionCamera({fps:24,samples});
 assert.equal(c.cuts.at(-1).f,31);
 assert.equal(c.shots[14].readFrames,0);
 assert.notDeepEqual(c.shots[3].target,c.shots[4].target);
});

test('bakery adapter reuses action camera, waits for stop and moves with prop',()=>{
 const s=JSON.parse(readFileSync(new URL('../examples/director-r-bakery-action.json',import.meta.url)));const p=compileStory(s);
 const m=p.scenes[0].motion;
 const [_,follow,show,react]=m.camera.cuts;
 assert(m.samples[follow.f].gate>=.79);assert(m.samples[show.f].received);assert.equal(react.f-show.f,16);
 assert(m.camera.shots[follow.f+10].target.x>m.camera.shots[follow.f].target.x+35);
 const q=structuredClone(s);q.scenes[0].motionSignal.liftFrom+=15;
 assert.equal(compileStory(q).scenes[0].motion.camera.cuts[1].f-follow.f,15);
 q.scenes[0].motionSignal.stocked=false;
 assert.equal(compileStory(q).scenes[0].motion.camera.cuts.length,1);
});

test('night bakery composes action, hero/dressing, shared stage, SVG art, cast and a local practical light',()=>{
 const p=compileStory(JSON.parse(readFileSync(new URL('../examples/director-r-seven-skills.json',import.meta.url))));
 const s=p.scenes[0], f=atFrame(p,75);
 assert.equal(p.invoked.length,7);assert.equal(s.stage.layers.length,4);
 assert.equal(s.hero.asset,'cookie-ramp-ink');assert.deepEqual(s.dressed.map(x=>x.asset),['bag','jug']);
 assert.equal(s.actor.asset,'baker-ink');assert.equal(s.stage.actionArt.length,2);assert.equal(s.hero.propArt.id,'cartoon-silhouette-v1');
 assert.equal(atFrame(p,12).key,0);assert(f.key>.95);assert.equal(f.cue.phase,'follow-prop');
 assert.equal(f.focus[0],f.actionSample.ball.x);assert.notEqual(s.channels.origin[0],f.focus[0]);
});

test('real studio render blocks fixture motion when grip misses and rejects bad blocking ratios',()=>{
 const x=JSON.parse(readFileSync(new URL('../examples/director-r-seven-skills.json',import.meta.url)));
 const p=compileStory(x),s=p.scenes[0],c=s.stage.action;assert.equal(c.ratio.faceShare,.2);
 assert(c.ratio.cartonFaceRatio<1);
 let first=s.motion.samples.find(q=>q.departed);assert(first.gripped&&first.gate>=.79);
 x.scenes[0].motionSignal.missOffset=39;
 const missed=compileStory(x).scenes[0];assert(missed.motion.samples.every(q=>q.gate===0&&!q.departed));assert.equal(missed.motion.camera.cuts.length,1);
 x.scenes[0].blocking={faceShare:.13};
 assert.throws(()=>compileStory(x),/18%–24%/);
});

test('production rejects absent or incomplete scene colors, even for a known bakery',()=>{
 const p=JSON.parse(readFileSync(new URL('../examples/director-r-seven-skills.json',import.meta.url)));
 delete p.scenes[0].palette;assert.throws(()=>compileStory(p),/没有默认值/);
 const s=input();delete s.scenes[0].palette.key;assert.throws(()=>compileStory(s),/没填 key/);
 const t=input();delete t.scenes[0].light.keySource;assert.throws(()=>compileStory(t),/主光、补光来源必填/);
 const y=input();delete y.scenes[0].light.fixture;assert.throws(()=>compileStory(y),/灯具必须显式选择/);
});
test('same location can have different authored hue and source with no fallback',()=>{
 const p=JSON.parse(readFileSync(new URL('../examples/director-r-seven-skills.json',import.meta.url)));
 const q=structuredClone(p.scenes[0]);q.id='same-location-alt-light';q.palette.wall='#23455D';q.palette.key='#D56AC7';q.light.keySource='桃紫橱窗牌';p.scenes.push(q);
 const [a,b]=compileStory(p).scenes;
 assert.equal(a.setting,b.setting);
 assert.equal(a.palette.key,'#80E6C8');assert.equal(b.palette.key,'#D56AC7');
 assert.equal(a.channels.fixture,'mint-task-lamp');assert.equal(b.channels.keySource,'桃紫橱窗牌');
 assert.notEqual(a.palette.wall,b.palette.wall);
});

test('actual world camera projects near, worktop and window at different rates',async()=>{
 const {depthEvidence}=await import('../src/director-r/depth-layout.mjs');
 const [near,mid,far]=depthEvidence(24);
 assert(near>mid*1.19&&mid>far*1.30);
 const p=compileStory(JSON.parse(readFileSync(new URL('../examples/director-r-seven-skills.json',import.meta.url))));
 assert.equal(p.scenes[0].status.renderMode,'world-depth');assert.equal(p.scenes[0].stage.depth,'world');
});

test('after the hand releases, the stop returns gradually to its lower seat without re-releasing the cookie',()=>{
 const p=compileStory(JSON.parse(readFileSync(new URL('../examples/director-r-seven-skills.json',import.meta.url))));
 const t=p.scenes[0].motion.samples;
 assert(t.some(q=>q.gripped&&q.gate>.99));
 const release=t.findIndex((q,i)=>i>80&&t[i-1].gripped&&!q.gripped);
 assert(release>0);assert(t[release+3].gate<t[release].gate);assert.equal(t[release+12].gate,0);
 assert(t.at(-1).seated&&t.at(-1).received);assert.equal(t.filter((q,i)=>i>0&&q.departed&&!t[i-1].departed).length,1);
});

test('the baker tracks the real prop with eyes and head then reacts only after it is settled',async()=>{
 const {actorPerformance}=await import('../src/director-r/baker-performance.mjs');
 const p=compileStory(JSON.parse(readFileSync(new URL('../examples/director-r-seven-skills.json',import.meta.url))));
 const s=p.scenes[0],m=s.motion.samples;
 const start=m.findIndex(q=>q.departed),end=m.findIndex(q=>q.received);
 const a=actorPerformance(m,start+2),b=actorPerformance(m,end-2),c=actorPerformance(m,end);
 assert.equal(a.phase,'track');assert(b.lookTarget[0]>a.lookTarget[0]+.75&&b.lookTarget[1]<a.lookTarget[1]);
 assert(b.eyeX>a.eyeX&&b.eyeY<a.eyeY&&b.headPitch>a.headPitch);
 assert.equal(c.phase,'smile');
 const old=JSON.parse(readFileSync(new URL('../examples/director-r-seven-skills.json',import.meta.url)));
 old.scenes[0].motionSignal.missOffset=39;
 const no=compileStory(old).scenes[0].motion.samples;
 assert(!no.some((_,f)=>actorPerformance(no,f).phase==='smile'));
});

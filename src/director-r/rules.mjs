// Runtime skill adapters; inputs are authored action beats, not guesses from subtitle keywords.
import {resolveSceneColor} from './scene-color.mjs';
import {workSurface} from './work-surface.mjs';
import {actionCamera} from './action-camera.mjs';
import {bakeryAction} from './bakery-action.mjs';
import {candyAction} from './candy-action.mjs';
import {resolvePropArt} from "./prop-art.mjs";
export const PIPELINE = ['action-cut','hero-prop','scene-layout','set-dressing','svg-prop','svg-character','light-color'];
const chars={apprentice:'side-color', supervisor:'inspector-palette-v2', mechanic:'crop-color', baker:'knot-color', guest:'curl-color'};
const props={
 'cookie-ramp':{shape:'斜槽宽面与薄边、两只深色三角支架',material:'卡通涂漆木',base:'#518b94',asset:'cookie-ramp-ink',crop:'0 0 340 270'},
 'candy-machine':{shape:'鼓形糖罐、窄出口、胖底座',material:'卡通塑料',base:'#c74d7c',asset:'candy-machine',crop:'0 0 300 380'},
 vise:{shape:'硬质夹具：主体、固定颚、滑动颚和手柄分面',material:'涂漆金属',base:'#496e86',asset:'vise',crop:'55 66 200 157'},
 roll:{shape:'不规则软形与卷边',material:'帆布',base:'#a5825a',asset:'roll',crop:'24 74 249 129'},
 oilcan:{shape:'非对称壶身、细嘴、短把手',material:'涂漆金属',base:'#c48353',asset:'oilcan',crop:'39 45 235 180'},
 breadbox:{shape:'直边圆盖、前亮侧窄',material:'哑光金属',base:'#649a8b',asset:'breadbox',crop:'39 68 229 149'},
 bag:{shape:'折口和软侧褶',material:'牛皮纸',base:'#c5a375',asset:'bag',crop:'68 50 164 180'},
 display:{shape:'货架先读整体，再读成组商品',material:'纸与木材',base:'#84769c',asset:'display',crop:'16 52 249 166'},
 jug:{shape:'口、腹、底三段',material:'陶瓷',base:'#6a94b6',asset:'jug',crop:'40 35 235 200'},
};
export const SETS={
 workshop:{objects:['roll','oilcan'], slots:[[91,572,98],[410,544,91]], anchor:[256,619],actor:[104,520]},
 bakery:{objects:['bag','jug'],slots:[[86,628,65],[456,621,72]],anchor:[256,619],actor:[104,520]},
 shop:{objects:['display','bag'],slots:[[81,588,105],[411,551,77]],anchor:[256,619],actor:[104,520]},
};
const actions=new Set(['establish','approach','interact','reveal','react','resolve']);
const assert=(b,m)=>{if(!b)throw Error(m)};
export function compileStory(input) {
 assert(input&&Array.isArray(input.scenes)&&input.scenes.length,'at least one scene required');
 assert([24,25,30].includes(input.fps),'FPS must be 24, 25 or 30');
 const fps=input.fps;let start=0;const ids=new Set();
 const scenes=input.scenes.map(s=>{
  assert(typeof s.id==='string'&&!ids.has(s.id),'duplicate/missing scene id');ids.add(s.id);
  const profile=SETS[s.setting];assert(profile,'unsupported scene: '+s.setting);
  assert(chars[s.actor], 'missing SVG casting: '+s.actor);
  assert(props[s.hero], 'unknown key prop: '+s.hero);
  const set=[...new Set(s.dressing??profile.objects)].filter(x=>x!==s.hero);
  assert(set.length<=profile.slots.length&&set.every(x=>props[x]),'dressing has invalid asset or too many objects');
  const propArt=resolvePropArt(s.propArt);
  const action=s.motionSignal?.kind==='cookie-slide'?workSurface(s.blocking):null;
  const cartons={kraft:['carton-back-ink','carton-front-ink'],lilac:['carton-back-lilac','carton-front-lilac']};
  if(action)assert(cartons[s.cartonFinish],'纸盒固有色须显式选择');
  const stage={id:s.setting,depth:s.depthStage??'svg',actionArt:action?cartons[s.cartonFinish]:[],layers:['distant-wall','actor','work-surface','foreground-edge'],action,deskOffset:action?.deskOffset??0};
  if(stage.depth!=='svg')assert(stage.depth==='world'&&action,'world depth requires a registered scene layout');
  if(action)assert(s.setting==='bakery','cookie assembly requires bakery work surface');
  const hero={...props[s.hero],id:s.hero,at:action?.heroAt??[...profile.anchor],width:action?.heroWidth??150,propArt};
  const dressed=set.map((id,i)=>({...props[id],id,at:[profile.slots[i][0],profile.slots[i][1]+(action?.deskOffset??0)],width:profile.slots[i][2],propArt}));
  const {palette,channels,intent}=resolveSceneColor(s);
  let frame=0; let keyOn=null;
  assert(s.beats?.length&&s.beats[0]?.action==='establish','start with an establish beat');
  const beats=s.beats.map((b,i)=>{
   assert(Number.isInteger(b.frames)&&b.frames>=Math.ceil(fps*.4),'too short/invalid beat '+i);
   assert(actions.has(b.action),'unsupported action '+b.action);
   if(b.action==='reveal')assert(b.target===s.hero&&b.frames>=Math.ceil(fps*.65),'proof requires hero target and visible hold');
   if (b.event==='key-on'){
    assert(channels.mode==='practical'&&['interact','reveal'].includes(b.action),'light changes need an action');
    assert(keyOn===null,'duplicate light event');
    assert(Number.isInteger(b.eventAt)&&b.eventAt>=0&&b.eventAt<b.frames,'event outside beat');
    keyOn=frame+b.eventAt;
   } else assert(b.event==null,'unsupported lighting event');
   const framing=b.action==='establish'||b.action==='resolve'?'wide':b.action==='reveal'?'insert':'mid';
   const out={...b,from:frame,to:frame+b.frames,framing,target:b.target??s.actor};frame+=b.frames;return out;
  });
  const hasReframe=new Set(beats.map(b=>b.framing)).size>1;
  const status={blocking:action?'checked-work-surface-medium':'not-requested',propArt:propArt.review,assetPosition:'pass-data',palette:'pass-data',lightWorldOrigin:'pass-data',
    alternateAngle:hasReframe?'pending-visual':'not-requested',renderMode:stage.depth==='world'?'world-depth':'2.5d-reframe'};
  let motion=null;
  if(s.motionSignal){
   const adapters={'candy-dispenser':['candy-machine',candyAction],'cookie-slide':['cookie-ramp',bakeryAction]};
   const a=adapters[s.motionSignal.kind];
   assert(a&&s.hero===a[0],'motion signal needs compatible prop');
   const samples=a[1]({fps,duration:frame,signal:s.motionSignal,layout:action});
   motion={kind:s.motionSignal.kind,samples,camera:actionCamera({fps,samples})};
  }
  const o={id:s.id,label:s.label,motion,stage,setting:s.setting,start,end:start+frame,actor:{asset:action&&s.actor==='baker'?'baker-ink':chars[s.actor],id:s.actor,at:profile.actor},hero,dressed,palette,colorIntent:intent,channels,keyOn,beats,status};
  start+=frame;return o;
 });
 return {fps,durationInFrames:start,scenes,invoked:[...PIPELINE]};
}
const smooth=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function atFrame(plan, globalFrame){
 const s=plan.scenes.find(s=>s.start<=globalFrame&&globalFrame<s.end);
 if(!s)throw Error('frame outside plan');
 const f=globalFrame-s.start, beat=s.beats.find(b=>b.from<=f&&f<b.to);
 const p=smooth((f-beat.from)/Math.max(1,beat.to-beat.from-1));
 const approach=s.beats.find(b=>b.action==='approach');
 const travel=approach?smooth((f-approach.from)/Math.max(1,approach.to-approach.from-1)):0;
 const key=s.keyOn===null?s.channels.key:s.channels.key+(s.channels.keyActive-s.channels.key)*smooth((f-s.keyOn)/(plan.fps*.32));
 const fill=s.keyOn===null?s.channels.fill:s.channels.fill+(s.channels.fillAfterKey-s.channels.fill)*smooth((f-s.keyOn-plan.fps*s.channels.fillDelaySec)/(plan.fps*1.75));
 const baseFocus=beat.framing==='insert'?[270,571,1.67]:beat.framing==='mid'?[257,556,1.24]:[270,480,1.0];
 const cue=s.motion?.camera.shots[f];const useStage=s.motion?.kind==='cookie-slide';
 const focus=useStage&&cue?.phase==='follow-prop'?[cue.target.x,cue.target.y+17,1.70]:
  useStage&&cue?.phase==='show-result'?[cue.target.x,cue.target.y,1.72]:
  useStage&&cue?.phase==='reaction'?[209,484,1.13]:
  useStage?[270,478,1.0]:baseFocus;
 return {s,beat,f,p,travel,key,fill,focus,cue,actionSample:s.motion?.samples[f]};
}

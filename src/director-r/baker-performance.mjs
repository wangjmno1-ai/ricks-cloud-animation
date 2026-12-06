import {projectedAction} from './depth-layout.mjs';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export const BAKER_ORIGIN=Object.freeze([-1.31,1.58,-.63]);
export const BAKER_PARTS=Object.freeze(['baker-rig-body','baker-rig-head','baker-rig-watch','baker-rig-track','baker-rig-smile','baker-rig-blink']);
export function actorPerformance(samples,f){
 const sample=samples[f],ball=sample.ball;
 const t0=samples.findIndex(x=>x.departed),t1=samples.findIndex(x=>x.received);
 const follow=t0>=0&&f>=t0,received=t1>=0&&f>=t1;
 const gaze=ball.visible?projectedAction(ball.x,ball.y,.51):projectedAction(211,485,.51);
 const phase=received?'smile':follow?'track':'watch';
 const dx=gaze[0]-BAKER_ORIGIN[0],dy=gaze[1]-(BAKER_ORIGIN[1]+.69);
 const active=received?1-.43*smooth((f-t1-10)/25):follow?.8+.2*smooth((f-t0)/10):.45+.37*smooth((f-18)/30);
 const lookingDown=clamp(-dy,0,1.18);
 const frameBlink=f>=17&&f<=19||received&&f>=t1+24&&f<=t1+26;
 const glance=received?smooth((f-t1-13)/15)*.34:0;
 return {
  phase:frameBlink?'blink':phase,lookTarget:gaze,
  bodyLean: -.040*active+.022*glance,bodyNod:.024*active+.022*glance,
  headYaw:clamp((dx+.6)*.101,.06,.215)*active,
  headPitch:clamp(lookingDown*.27,0,.245)*active,
  headRoll:-.18*lookingDown*active+.082*glance,
  eyeX:clamp(dx*.025,.009,.041)*(1-glance),
  eyeY:clamp(dy*.049,-.037,.006)*(1-glance),
  focusGain:active
 };
}

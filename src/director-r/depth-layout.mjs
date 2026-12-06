import {PerspectiveCamera,Vector3} from 'three';
export const depthSpec=Object.freeze({
 nearRail:[-.63,.64,2.31],deskMark:[1.25,1.11,.91],windowMark:[-1.18,2.55,-3.05],
 // World surface probes for direct attenuation exposed by the same geometry/lamp.
 tableProbe:[.89,1.10,.22],frontProbe:[.89,.76,.88],wallProbe:[.89,2.1,-3.06],
 keyLamp:[.89,2.40,.19],keyTarget:[.80,1.09,.23]
});
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function projectedAction(x,y,z=.37){return [(x-270)/123,y<=536?1.87-(y-453)*.00425:1.517-(y-536)*.00155,z]}
export function depthCamera(f,fps,cue,ball){
 const t=f/fps;
 if(cue?.phase==='follow-prop'){
  const p=projectedAction(ball.x,ball.y);const u=ease((t-2.4)/1.3);
  // Reframe into the moving prop and keep the slide fluid rather than scaling the wall art in software.
  return {pos:[p[0]+.19,2.68-.22*u,6.05],look:[p[0],p[1]-.14,.18],fov:35.5};
 }
 if(cue?.phase==='show-result') return {pos:[.79,2.43,5.85],look:[.81,1.46,.31],fov:32};
 if(cue?.phase==='reaction') return {pos:[-.05,2.69,7.20],look:[-.21,1.66,.05],fov:39.5};
 const glide=-.44+.86*ease(t/2.35);
 return {pos:[glide,2.76,7.88],look:[glide-.12,1.64,0],fov:42};
}
function camera(c){
 const v=new PerspectiveCamera(c.fov,540/960,.06,40);v.position.set(...c.pos);v.lookAt(...c.look);v.updateProjectionMatrix();v.updateMatrixWorld(true);return v;
}
export function metricAt(f,fps){
 const v=camera(depthCamera(f,fps));return [depthSpec.nearRail,depthSpec.deskMark,depthSpec.windowMark].map(p=>(new Vector3(...p).project(v).x+1)*270);
}
export function depthEvidence(fps){
 const a=metricAt(1,fps),b=metricAt(Math.round(2.20*fps),fps);
 return a.map((x,i)=>Math.abs(b[i]-x));
}

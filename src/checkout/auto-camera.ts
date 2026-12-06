import * as T from 'three';
import {FPS,beats,checkoutProofEvents} from './beats';
import {buildCameraPlan} from '../camera/select-shot.mjs';
import {upstreamDollyPush as H,upstreamGroupPush as G,upstreamCameraKeys as run, type V3} from '../upstream/palace/story';
import {applyEvidenceCuts} from '../camera/evidence-cuts.mjs';
export const autoPlan=buildCameraPlan(beats);
export const evidencePlan=applyEvidenceCuts(autoPlan,checkoutProofEvents,{fps:FPS});
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const asV=(p:T.Vector3)=>[p.x,p.y,p.z] as V3;
const ax=(x:number,z:number)=>[x,z] as [number,number];
// Scene bindings: these are the existing blocking marks, not per-shot camera keys.
const customer:V3=[.27,0,1.34], clerk:V3=[.21,0,-.86], scanner=V(.38,1.11,.21);
const zoneAxis=ax(-1,0);
const candidateAngles=[zoneAxis,ax(-1,.22),ax(-1,-.22),ax(-.86,.48),ax(-.86,-.48),ax(-.6,.8),ax(-.60,-.8)];
const reverseAngles=[ax(-.52,.86),ax(-.3,.96),ax(-.72,.70),...candidateAngles];
const probe=new T.Raycaster(), testCam=new T.PerspectiveCamera(55,9/16,.05,40);
const points={customer:V(...customer).add(V(0,1.60,0)),clerk:V(...clerk).add(V(0,1.37,0)),scanner};
const rank=(camera:{pos:V3;look:V3;fov:number},root:T.Object3D,desired:T.Vector3[])=>{
 testCam.position.set(...camera.pos);testCam.lookAt(...camera.look);testCam.fov=camera.fov;testCam.updateProjectionMatrix();testCam.updateMatrixWorld(true);
 let blocked=0,edge=0;
 for(const p of desired){
   const q=p.clone().project(testCam);edge+=Math.max(0,Math.abs(q.x)-.74)*3+Math.max(0,Math.abs(q.y)-.77)*2;
   const dir=p.clone().sub(testCam.position);probe.far=Math.max(.055,dir.length()-.04);probe.set(testCam.position,dir.normalize());
   if(probe.intersectObject(root,true).some(x=>!(x.object as T.Mesh).material||!( (x.object as T.Mesh).material as T.Material).transparent||x.distance<1.1))blocked++;
 }
 const beyondCheckoutWall=Math.max(0,camera.pos[0]-4.42)+Math.max(0,camera.pos[2]-2.47);
 return blocked*11+edge+beyondCheckoutWall*120;
};
export function autoSelectCamera({t,c,market,onion,cache,evidence=false}:{t:number;c:T.PerspectiveCamera;market:T.Object3D;onion:T.Group;cache:Map<string,number>;evidence?:boolean}){
 const plan=evidence?evidencePlan:autoPlan;
 const shot=plan.find(s=>t<s.to)??plan[plan.length-1];
 const at30=Math.round(t*30),begin=Math.round((shot.origin??shot.from)*30);
 if(shot.kind==='result-evidence'||shot.kind==='event-reaction'){
  const result=shot.kind==='result-evidence';
  const target=result?V(.51,1.052,.25):points.customer.clone().add(V(0,-.06,0));
  const offsets=result?
    [V(.88,.45,.56),V(1.06,.52,-.20),V(.65,.63,.71),V(-.70,.58,.45),V(.32,.77,.80)]:
    [V(1.45,.16,1.02),V(.95,.12,1.32),V(1.5,.20,.25),V(-1.22,.18,1.04),V(.4,.10,1.42)];
  const options=offsets.map(d=>H(asV(target.clone().add(d)),asV(target),result?49:46,begin,.0013));
  let best=cache.get(shot.id);
  if(best===undefined){
    market.updateMatrixWorld(true);
    const landmarks=result?[target,V(.589,1.027,.21),V(.266,1.014,.317)]:
      [points.customer,target,target.clone().add(V(0,-.25,0))];
    best=0;let score=Infinity;
    options.forEach((fn,i)=>{const state=fn(begin+3),n=rank(state,market,landmarks)+i*.2;
      if(n<score){score=n;best=i;}});
    cache.set(shot.id,best);
  }
  const state=run([{f:begin,cut:true,s:options[best]}],at30);
  c.position.set(...state.pos);c.fov=state.fov;c.lookAt(...state.look);c.rotateZ(state.roll);c.updateProjectionMatrix();c.updateMatrixWorld(true);
  return {look:target,shot,dof:0,frame:Math.round(t*FPS)};
 }
 const cut=shot.transition==='cut', isInsert=shot.framing==='insert';
 const active=shot.id==='scan'?points.clerk:points.customer;
 const label=onion.localToWorld(V(-.05,.012,.069)), hero=onion.localToWorld(V(-.05,.00,.018));
 const targets=shot.kind==='establish'?[points.customer,points.clerk,scanner]:shot.kind==='payoff'?[points.customer,points.clerk,scanner]:
   shot.kind==='interaction'?[points.clerk,hero]:isInsert?[label]:[hero,scanner];
 const fns=(planned=false):ReturnType<typeof H>[]=> {
  if(shot.framing==='wide')return candidateAngles.map(dir=>G([customer,clerk],dir,64,begin,.0008,0,.04,1.80,1.06));
  if(shot.kind==='interaction')return reverseAngles.map(dir=>G([clerk,[scanner.x,0,scanner.z]],dir,55,begin,.0008,0,.45,1.92,1.20));
  const target=isInsert?(planned?V(.10,1.18,-.39):label):scanner.clone().lerp(active,.44).lerp(planned?scanner:hero,.14);
  if(isInsert) return [V(.80,.55,.34),V(.82,.54,.52),V(1.04,.65,.18),V(.62,.58,-.54)].map(d=>H(asV(target.clone().add(d)),asV(target),37,begin,.0022));
  const opts=shot.id==='scan'?reverseAngles:candidateAngles;
  return opts.map(([x,z])=>{const radius=3.05,Y=.63;const dir=V(-x,0,-z).normalize().multiplyScalar(radius);dir.y=Y;
    return H(asV(target.clone().add(dir)),asV(target),54,begin,.00165);});
 };
 const candidates=fns();
 let pick=cache.get(shot.id);
 if(pick===undefined){
  // Derive ray visibility from the actual imported shop on each selected shot's first render.
  market.updateMatrixWorld(true);let best=Infinity;pick=0;
  const planningFns=fns(true), fixedTargets=shot.kind==='interaction'?[points.clerk,scanner]:isInsert?[V(.10,1.18,-.39)]:shot.framing==='wide'?targets:[scanner,active];
  for(let i=0;i<candidates.length;i++){
   const state=run([{f:begin,cut,s:planningFns[i]}],begin+4), value=rank(state,market,fixedTargets)+i*.12;
   if(value<best){best=value;pick=i;}
  }
  cache.set(shot.id,pick);
 }
 const state=run([{f:begin,cut,s:candidates[pick]}],at30);
 c.position.set(...state.pos);c.fov=state.fov;c.lookAt(...state.look);c.rotateZ(state.roll);c.updateProjectionMatrix();c.updateMatrixWorld(true);
 return {look:V(...state.look),shot,dof:isInsert?12:0,frame:Math.round(t*FPS)};
}

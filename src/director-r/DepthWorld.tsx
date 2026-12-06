import React,{useLayoutEffect,useMemo,useState,Suspense} from 'react';
import {AbsoluteFill,staticFile,delayRender,continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useLoader,useThree} from '@react-three/fiber';
import * as T from 'three';
import {actorPerformance,BAKER_ORIGIN} from './baker-performance.mjs';
import {LitCardMaterial} from './CardLight';
import {depthSpec,depthCamera,projectedAction} from './depth-layout.mjs';
const V=(a:number[])=>new T.Vector3(...a as [number,number,number]);
const path=(n:string)=>staticFile('director-r/'+n);
function Block({p,s,c,cast=true}:any) {return <mesh position={p} castShadow={cast} receiveShadow>
  <boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.96} metalness={0}/>
 </mesh>;}
function Tube({a,b,colour,r=.042}:any) {
 const x=V(a),y=V(b);const center=x.clone().lerp(y,.5);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),y.clone().sub(x).normalize());
 return <mesh position={center} quaternion={q} castShadow><cylinderGeometry args={[r,r,x.distanceTo(y),9]}/><meshStandardMaterial color={colour} roughness={.97}/></mesh>;
}
function SvgCard({asset,p,s,paint=false,light,angle=0,visible=true}:any){
 const original=useLoader(T.TextureLoader,path(asset));
 const map=useMemo(()=>{const x=original.clone();x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;x.needsUpdate=true;return x},[original]);
 // Characters are drawn cards in space. Background, worktop and rails are actual geometry.
 return <mesh position={p} rotation={[0,0,angle]} visible={visible} castShadow={!paint} receiveShadow={!paint}>
  <planeGeometry args={s}/>
  {light?<LitCardMaterial map={map} light={light}/>:paint?<meshBasicMaterial map={map} alphaTest={.3} side={T.DoubleSide} toneMapped={false}/>:
  <meshStandardMaterial map={map} color="#ffffff" alphaTest={.32} roughness={.96} side={T.DoubleSide}/>}
 </mesh>;
}
function AnimatedBaker({pose,light}:any){
 const w=2.20,h=2.86,pivot=.30;
 return <group position={BAKER_ORIGIN as any}>
  <group position={[0,pose.bodyNod,0]} rotation={[0,0,pose.bodyLean]}>
   <SvgCard asset="characters/baker-rig-body.svg" p={[0,0,0]} s={[w,h]} paint light={light}/>
   <group position={[0,pivot,0]} rotation={[pose.headPitch,pose.headYaw,pose.headRoll]}>
    <SvgCard asset="characters/baker-rig-head.svg" p={[0,-pivot,.012]} s={[w,h]} paint light={light}/>
    {['watch','track','smile','blink'].map(em=><SvgCard key={em}
       asset={'characters/baker-rig-'+em+'.svg'} p={[0,-pivot,.027]} s={[w,h]} paint light={light} visible={pose.phase===em}/>)}
    {pose.phase!=='blink'&&[119,156].map((x,i)=><mesh key={x}
     position={[(x-140)*w/280+pose.eyeX,(182.5-(i?110:111))*h/365-pivot+pose.eyeY,.035]} scale={[.90,1.04,1]}>
     <circleGeometry args={[.031,18]}/><meshBasicMaterial color="#30253e" toneMapped={false}/>
    </mesh>)}
   </group>
  </group>
 </group>;
}
function SoftShadow({p,s,opacity}:any) {
 const texture=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;
 const grad=g.createRadialGradient(64,64,4,64,64,63);grad.addColorStop(0,'#16142c');grad.addColorStop(1,'#16142c00');g.fillStyle=grad;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;},[]);
 return <mesh position={p} rotation={[-Math.PI/2,0,0]}><planeGeometry args={s}/><meshBasicMaterial map={texture} transparent depthWrite={false} opacity={opacity}/></mesh>;
}
function Room({state,fps,ready}:any) {
 const {s,f,cue,actionSample:m,key,fill}=state;const c=s.palette;
 const {camera,advance}=useThree();const cam=camera as T.PerspectiveCamera;
 const data=depthCamera(f,fps,cue,m.ball);
 cam.position.set(...data.pos as [number,number,number]);cam.lookAt(...data.look as [number,number,number]);
 cam.fov=data.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const lightTarget=useMemo(()=>{const t=new T.Object3D();t.position.copy(V(depthSpec.keyTarget));return t},[]);
 const windowTarget=useMemo(()=>{const t=new T.Object3D();t.position.set(-.45,2.43,-3.09);return t},[]);
 const wallBounceTarget=useMemo(()=>{const t=new T.Object3D();t.position.set(.79,1.74,-3.09);return t},[]);
 useLayoutEffect(()=>{const h=delayRender('world-light-deterministic');const id=requestAnimationFrame(()=>{advance(performance.now(),true);continueRender(h);continueRender(ready)});return()=>{cancelAnimationFrame(id);continueRender(h)};},[advance,f]);
 const frameGlass=new T.Color(c.fill).lerp(new T.Color(c.front),.72-.36*fill);
 const [ax,ay]=s.stage.action.arm;const [hx,hy]=m.fingers;const gate=s.stage.action.gate;
 const cookie=projectedAction(m.ball.x,m.ball.y,.472),arm=[-1.08,1.40,-.19],hand=projectedAction(hx,hy,.455);
 const pose=actorPerformance(s.motion.samples,f);
 arm[1]+=pose.bodyNod*.8;
 const fixedCup=projectedAction(s.stage.action.carton[0],s.stage.action.carton[1],.45);
 return <>
 <color attach="background" args={[c.front]}/>
 <hemisphereLight args={['#b8d6ff','#523a70',1.47*s.channels.ambient]}/>
 <directionalLight position={[.8,4.9,4]} color="#d3dcfa" intensity={1.35*s.channels.ambient}/>
 <pointLight position={[-1.18,2.85,-2.76]} color={c.fill} intensity={4.9*fill+.4} distance={6} decay={1.55}/>
 <pointLight position={depthSpec.keyLamp as any} color={c.key} intensity={1.1*key} distance={3.2} decay={1.62}/>
 <pointLight position={[.74,1.28,.16]} color={c.key} intensity={1.10*key} distance={4.7} decay={1.5}/>
 <pointLight position={[.77,.99,1.15]} color={c.key} intensity={.27*key} distance={1.5} decay={1.6}/>
 <primitive object={lightTarget}/>
 <primitive object={windowTarget}/><primitive object={wallBounceTarget}/>
 <spotLight position={[-1.24,3.30,-2.25]} color={c.fill} target={windowTarget} intensity={5.2*fill+.50} distance={3.2} decay={1.8} angle={.80} penumbra={.88}/>
 <spotLight position={[.87,1.85,-.35]} color={c.key} target={wallBounceTarget} intensity={1.40*key} distance={4} decay={1.57} angle={.44} penumbra={.91}/>
 <spotLight position={depthSpec.keyLamp as any} color={c.key} intensity={12.1*key} target={lightTarget} angle={.72} penumbra={.33} distance={5.5} decay={1.58} castShadow shadow-mapSize={[768,768]} shadow-bias={-.001} shadow-normalBias={.016}/>
 {/* Distant room planes, wall trim and inset window. Left opening lets a cool source cross the wall. */}
 <Block p={[0,-.09,-.35]} s={[8,.18,10]} c={c.floor} cast={false}/>
 <Block p={[0,2.12,-3.20]} s={[7.7,4.4,.20]} c={c.wall}/>
 <Block p={[-3.72,2.17,.0]} s={[.20,4.5,6.5]} c={c.far}/>
 <Block p={[3.72,2.17,.0]} s={[.20,4.5,6.5]} c={c.far}/>
 <Block p={[0,4.3,-1.55]} s={[7.6,.16,3.7]} c={c.front}/>
 {[.45,1.20,1.93,2.68,3.42].map(y=><Block key={y} p={[0,y,-3.082]} s={[7.5,.030,.025]} c={c.far} cast={false}/>)}
 {[-2.9,-2.1,-1.33,-.56,.2,.97,1.7,2.45,3.19].map(x=><Block key={x} p={[x,.003,.3]} s={[.014,.008,8]} c={c.front} cast={false}/>)}
 <Block p={[-1.20,2.75,-3.055]} s={[1.59,1.49,.10]} c={c.front}/>
 <mesh position={[-1.20,2.75,-2.985]}><planeGeometry args={[1.38,1.28]}/><meshBasicMaterial color={frameGlass} toneMapped={false}/></mesh>
 <Block p={[-1.20,2.75,-2.968]} s={[.054,1.37,.046]} c={c.work}/>
 <Block p={[-1.20,2.75,-2.968]} s={[1.47,.058,.046]} c={c.work}/>
 <Block p={[-1.20,1.995,-2.945]} s={[1.72,.087,.22]} c={c.edge}/>
 <Block p={[1.45,1.91,-2.85]} s={[1.29,.11,.28]} c={c.work}/>
 <Block p={[1.19,2.15,-2.83]} s={[.22,.36,.22]} c={c.accent}/>
 <Block p={[1.49,2.18,-2.81]} s={[.22,.40,.24]} c={c.edge}/>
 <Block p={[1.78,2.12,-2.86]} s={[.15,.28,.22]} c={c.fill}/>
 {/* Actual cabinet box, its faces and materials, floor contact and raised worktop. */}
 <SoftShadow p={[.08,.012,.25]} s={[3.95,2.65]} opacity={.58}/>
 <Block p={[.06,.51,.17]} s={[3.04,1.00,1.42]} c={c.work}/>
 <Block p={[.06,1.035,.19]} s={[3.32,.15,1.55]} c={c.edge}/>
 <Block p={[.06,.93,.92]} s={[3.16,.09,.046]} c={c.far}/>
 {[.23,.49,.74].map(y=><group key={y}>
  <Block p={[.06,y,.899]} s={[2.82,.19,.055]} c={c.front}/>
  <Block p={[.06,y+.019,.939]} s={[.37,.033,.042]} c={c.accent}/>
 </group>)}
 <Block p={[1.595,.52,.15]} s={[.045,.75,1.22]} c={c.far}/>
 {/* Physical lamp fixed in space. */}
 <mesh position={[.94,1.139,.12]} castShadow receiveShadow><cylinderGeometry args={[.16,.21,.045,20]}/><meshStandardMaterial color={c.work} roughness={1}/></mesh>
 <Tube a={[.94,1.15,.12]} b={[1.04,2.16,.06]} colour={c.accent} r={.025}/>
 <Tube a={[1.04,2.16,.06]} b={[.91,2.42,.17]} colour={c.edge} r={.023}/>
 <mesh position={[.89,2.43,.19]} castShadow><cylinderGeometry args={[.120,.265,.155,12]}/><meshStandardMaterial color={c.key} roughness={1}/></mesh>
 <mesh position={[.89,2.348,.19]}><cylinderGeometry args={[.223,.223,.012,22]}/><meshBasicMaterial color={new T.Color(c.key).multiplyScalar(.33+.67*key)} toneMapped={false}/></mesh>
 {/* All approved SVGs are still drawn on separate, fixed world planes. */}
 <AnimatedBaker pose={pose} light={{keyColor:c.key,fillColor:c.fill,keyWorld:depthSpec.keyLamp,fillWorld:[-1.18,2.85,-2.76],key,fill}}/>
 <SvgCard asset={'props/'+s.hero.asset+'.svg'} p={[.025,1.575,.38]} s={[1.56,.65]}/>
 {s.dressed.map((x:any,i:number)=><SvgCard key={x.id} asset={'props/'+x.asset+'.svg'} p={i?[1.28,1.37,.16]:[-1.25,1.32,.43]} s={i?[.62,.52]:[.58,.48]}/>)}
 <SoftShadow p={[fixedCup[0],1.116,.52]} s={[.78,.52]} opacity={.68}/>
 <SvgCard asset={'props/'+s.stage.actionArt[0]+'.svg'} p={[fixedCup[0],1.44,.495]} s={[.72,.66]}/>
 {m.ball.visible&&<SvgCard asset="props/cookie-ink.svg" p={[cookie[0],cookie[1],m.received?.54:.51]} s={[.30,.30]} angle={m.ball.spin*Math.PI/180}/>}
 <SvgCard asset={'props/'+s.stage.actionArt[1]+'.svg'} p={[fixedCup[0],1.44,.588]} s={[.72,.66]}/>
 {/* A fixed guide seat makes the closed stop read as a mechanical part of the ramp. */}
 <group position={projectedAction(gate[0],gate[1]+22,.401) as [number,number,number]}>
  <Block p={[0,-.012,0]} s={[.22,.047,.147]} c={c.front}/>
  <Block p={[-.086,.027,.026]} s={[.035,.10,.086]} c={c.edge}/>
  <Block p={[.086,.027,.026]} s={[.035,.10,.086]} c={c.edge}/>
 </group>
 <Block p={projectedAction(gate[0],gate[1]-49*m.gate,.425)} s={[.13,.235,.05]} c={c.accent}/>
 <Tube a={arm} b={hand} colour="#ca736a" r={.043}/>
 <mesh position={hand}><sphereGeometry args={[.065,12,10]}/><meshBasicMaterial color="#f6eee9" toneMapped={false}/></mesh>
 {/* One close crate edge makes the horizontal parallax legible without masking the action. */}
 <group position={[-1.01,.30,2.31]} rotation={[0,.13,0]}>
  <Block p={[0,0,0]} s={[.76,.60,.68]} c={c.front}/>
  <Block p={[0,.328,0]} s={[.82,.082,.70]} c={c.far}/>
  <Block p={[0,.19,.349]} s={[.72,.053,.03]} c={c.edge}/>
 </group>
 </>;
}
export function DepthWorld({state,fps}:any){
 const [ready]=useState(()=>delayRender("wait for SVG scene textures"));
 const phase=state.cue?.phase;
 const hint=phase==='show-result'?'饼干落稳在盒里':phase==='follow-prop'?'沿滑槽跟拍':phase==='reaction'?'装盒完成':state.key>.3?'台灯照亮台面':'镜头横移，留意近处柜沿和后窗';
 return <AbsoluteFill style={{background:'#242846'}}>
 <ThreeCanvas width={540} height={960} dpr={1} shadows camera={{near:.06,far:40}} gl={{antialias:true}} onCreated={({gl})=>{
  gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.20;gl.shadowMap.type=T.PCFSoftShadowMap;
 }}>
  <Suspense fallback={null}><Room state={state} fps={fps} ready={ready}/></Suspense>
 </ThreeCanvas>
 <div style={{position:'absolute',bottom:34,left:48,right:48,textAlign:'center',fontFamily:'Noto Sans CJK SC, sans-serif',fontSize:24,color:'#fff6ec',background:'#1a2244',padding:'9px 4px',borderRadius:10}}>{hint}</div>
 </AbsoluteFill>;
}

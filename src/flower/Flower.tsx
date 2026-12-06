import React,{useEffect,useMemo,useLayoutEffect,useRef} from "react";
import * as T from "three";
import {AbsoluteFill,useCurrentFrame,delayRender,continueRender} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree,useFrame} from "@react-three/fiber";
import {EffectComposer} from "@react-three/postprocessing";
import {BloomEffect,ToneMappingEffect,ToneMappingMode} from "postprocessing";
import {Actor,Pool,SU} from "../bridge/cast";
import {Pen,bodySide,bodyFront,Outfit,Expr} from "../bridge/toon";
import {twoTone,TONE,CHAR} from "../bridge/shade";
import {ctex,facade,planks,cobble,rep,rng} from "../bridge/paint";
import {InkPass,noInkFallback} from "../bridge/ink";
import {LensBlur} from "../bridge/lensblur";
import {GradeEffect,GRADE_DAY2} from "../bridge/grade";
const W=720,H=1280;
const flowerer:Outfit={jacket:"#178273",pants:"#45465d",boots:"#4b3036",hat:"bonnet",hair:"#643d3d",head:1,skin:"#f3cda4",sash:"#e4b86b",buttons:"#eadd9f",build:"adult"};
const florist:Outfit={jacket:"#984a51",pants:"#544764",boots:"#453047",hat:"hair",hair:"#783d4b",skin:"#f5d7b7",sash:"#d5b47c",build:"stout",head:0};
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const mod=(x:number,a:number,b:number)=>T.MathUtils.smoothstep(x,a,b);
const mix=T.MathUtils.lerp;
function makeMarket(){
 const root=new T.Group(); const rand=rng(833), materials=new Map<string,T.MeshLambertMaterial>();
 const mat=(c:string)=>{let m=materials.get(c);if(!m){m=twoTone(new T.MeshLambertMaterial({color:c}));materials.set(c,m);}return m;};
 const mapped=(texture:T.Texture,c:string)=>twoTone(new T.MeshLambertMaterial({map:texture,color:c}));
 const add=(g:T.Object3D,geo:T.BufferGeometry,c:string|T.Material,x:number,y:number,z:number,shadow=true)=>{
  const m=new T.Mesh(geo,typeof c==="string"?mat(c):c);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;g.add(m);return m;
 };
 const B=(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:string|T.Material,shadow=true)=>add(g,new T.BoxGeometry(w,h,d),c,x,y,z,shadow);
 const S=(g:T.Object3D,x:number,y:number,z:number,a:number,b:number,d:number,c:string)=>{const m=add(g,new T.IcosahedronGeometry(1,1),c,x,y,z);m.scale.set(a,b,d);return m;};
 function line(g:T.Object3D,a:T.Vector3,b:T.Vector3,w:number,c:string){
  const d=b.clone().sub(a);const m=add(g,new T.CylinderGeometry(w*.75,w,d.length(),6),c,...a.clone().lerp(b,.5).toArray());m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;
 }
 const ground=mapped(rep(cobble(),4,6),"#dcc6a7");
 B(root,0,-.12,-4,18,.20,21,ground,false);
 B(root,-1.92,-.015,-3,1.08,.10,14,"#c7a888");B(root,2.90,-.012,-3,.95,.10,14,"#c6b79a");
 const walls=["#e2b89a","#b2c2b4","#d4b198","#d3c291"];
 for(let i=0;i<7;i++){
  const z=-2.4-i*2.05,h=3.2+(i%3)*.28;
  const left=mapped(facade("flower-l-"+i,2.25,3.7,{wall:walls[i%4],shutter:"#507668",door:true}),"#ece4d1");
  const right=mapped(facade("flower-r-"+i,2.24,3.9,{wall:walls[(i+1)%4],shutter:"#628b91",door:true}),"#f0e7da");
  for(const s of [-1,1]){
   const x=s*(2.78+(i%2)*.10), g=new T.Group();root.add(g);g.position.set(x,0,z);g.rotation.y=s===-1?Math.PI/2:-Math.PI/2;
   B(g,0,h*.5,0,2.02,h,.86,s<0?left:right);
   B(g,0,h+.04,.04,2.12,.16,1.02,i%2?"#846a6f":"#6f7c84");
   if(i<5)B(g,0,.18,.469,1.95,.36,.075,"#8c8c7d");
  }
 }
 const board=mapped(planks(),"#c69867");
 const crate=(g:T.Object3D,x:number,z:number,y:number,w=.68)=>{
  B(g,x,y+.16,z,w,.31,.42,board);
  for(const k of [-1,1])B(g,x+k*w*.42,y+.16,z+.226,.045,.35,.026,"#8b674e");
  for(const k of [1,2])B(g,x,y+k*.107,z+.228,w*.93,.018,.020,"#9d795e");
 };
 function floral(g:T.Object3D,x:number,y:number,z:number,scale:number,c:string,petals:string[]){
  const p=new T.Group();g.add(p);p.position.set(x,y,z);p.scale.setScalar(scale);
  add(p,new T.CylinderGeometry(.17,.108,.24,14),c,0,.12,0);
  add(p,new T.CylinderGeometry(.180,.174,.045,16),c,0,.231,0);
  add(p,new T.CylinderGeometry(.150,.150,.015,16),"#5d463e",0,.256,0);
  for(let k=0;k<5;k++){
   const a=k*2.394, x2=Math.sin(a)*(.085+rand()*.10),z2=Math.cos(a)*.11,y2=.41+rand()*.20;
   line(p,V(0,.25,0),V(x2,y2,z2),.0085,"#56774c");
   const leaf=S(p,x2*.55+.048,y2*.78,z2*.45,.063,.019,.027,k%2?"#84a450":"#698d59");leaf.rotation.z=(k%2?-1:1)*.7;
   for(let j=0;j<5;j++){let q=j/5*Math.PI*2;S(p,x2+Math.cos(q)*.039,y2+Math.sin(q)*.039,z2,.041,.041,.031,petals[k%petals.length]);}
   S(p,x2,y2,z2+.028,.028,.028,.017,"#f0bb5a");
  }
  return p;
 }
 const counter=new T.Group();root.add(counter);
 B(counter,.55,.81,.09,1.78,.106,.63,board);
 B(counter,.55,.656,.388,1.71,.214,.053,"#945d4a");
 for(const s of [-1,1])for(const z of [-.14,.31])B(counter,.55+s*.73,.41,z,.09,.82,.092,"#795344");
 B(counter,.55,.207,.12,1.57,.069,.45,board);
 const poleColor="#527974";
 for(const x of [-.26,1.52])B(counter,x,1.56,-.37,.076,3.15,.075,poleColor);
 for(let i=0;i<8;i++){
  const x=-.22+i*.239;
  const m=B(counter,x,2.61,-.02,.238,.042,.98,i%2?"#f0d8aa":"#bf6e61");m.rotation.x=-.23;
  B(counter,x,2.49,.43,.238,.11,.053,i%2?"#ead0aa":"#b65c59");
 }
 crate(root,1.42,.79,0);crate(root,1.32,-.31,.0,.50);
 for(let i=0;i<3;i++)floral(root,.77+i*.31,.865,.05-i*.017,.70,["#9a6655","#699391","#b18570"][i],i%2?["#d0839e","#ddaba9"]:["#f0bb66","#ce765f"]);
 floral(root,1.36,.31,.83,.82,"#8e746f",["#e7c575","#e59380"]);
 for(let i=0;i<3;i++){crate(root,-1.38,1.37-i*.31,0,.55);floral(root,-1.43,.32,1.39-i*.39,.75,"#826d68",["#d98173","#e29da6"]);}
 for(let i=0;i<3;i++){const z=-2.9-i*1.85;B(root,-1.42,.83,z,.62,.1,.92,"#927164");floral(root,-1.41,.89,z,.86,"#a0745b",["#e5b76a","#bb7f8b"]);}
 const hero=floral(root,.24,.867,.249,1.03,"#b26549",["#e6656a","#f29084","#dd6f83"]);
 const sun=new T.DirectionalLight("#ffe8bc",2.2);sun.position.set(-3.8,5.6,4.2);sun.target.position.set(.25,.0,-.4);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00013;sun.shadow.normalBias=.024;
 Object.assign(sun.shadow.camera,{left:-4.8,right:4.8,top:4.8,bottom:-4.8,near:.1,far:15});root.add(sun,sun.target);
 root.add(new T.HemisphereLight("#d8f0ff","#a9aa87",.56));
 TONE.uLitCol.value.set(1.44,1.32,1.21);TONE.uShadeCol.value.set(.49,.48,.65);TONE.uShadeLift.value.set(.043,.058,.08);TONE.uLambert.value=.31;TONE.uTerm.value=.24;TONE.uSat.value=1.045;
 CHAR.uCharTint.value.set(1.02,.96,.94);CHAR.uCharShade.value=.89;CHAR.uGrad.value=.064;CHAR.uBodyGrad.value=.16;CHAR.uSideTint.value.set(.9,.93,1);
 const one=new Actor(root),two=new Actor(root),pool=new Pool();one.mesh.visible=two.mesh.visible=true;
 const floorBlob=(x:number,z:number)=>{
  const m=new T.Mesh(new T.PlaneGeometry(.76,.48),new T.MeshBasicMaterial({map:ctex("cp-blob",64,64,(g)=>{const a=g.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,"#383049a0");a.addColorStop(1,"#38304900");g.fillStyle=a;g.fillRect(0,0,64,64);}),transparent:true,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,.003,z);root.add(m);
 };
 floorBlob(-.48,.36);floorBlob(.97,-.37);
 return {root,hero,one,two,pool};
}
function pose(w:ReturnType<typeof makeMarket>, t:number,c:T.PerspectiveCamera){
 const tip=mod(t,13,22)-mod(t,29,40),touch=mod(t,13,22),calm=mod(t,30,42);
 w.hero.rotation.z=-.26*tip+Math.sin(t*.85)*.032*tip;
 w.hero.position.x=.24-.072*tip;w.hero.updateMatrixWorld(true);
 w.one.mesh.position.set(-.48,0,.36);w.two.mesh.position.set(.98,0,-.42);
 for(const a of [w.one,w.two])a.mesh.rotation.y=Math.atan2(c.position.x-a.mesh.position.x,c.position.z-a.mesh.position.z);
 w.one.mesh.updateMatrixWorld(true);
 // Project the physical side of the pot onto the 2D card's design coordinates.
 const pot=w.hero.localToWorld(V(-.17,.19,.023));
 const local=w.one.mesh.worldToLocal(pot.clone());
 const hand:[number,number]=[T.MathUtils.clamp(300+local.x/SU,350,590),T.MathUtils.clamp(975-local.y/SU,335,682)];
 const expr:Expr=t<15?"smile":t<35?"shock":"relief";
 w.one.r=w.pool.req("flower-lead-"+t,600,1000,1,p=>bodySide(p,flowerer,{mode:"push",pose:touch*(1-.56*calm),expr,seed:812,light:-Math.PI*.38,hand}));
 w.two.r=w.pool.req("flower-shop-"+t,600,1000,1,p=>bodyFront(p,florist,{mode:"stand",expr:tip>.21?"nervous":"smile",facing:-1,seed:137,light:-Math.PI*.38,blink:t>=37&&t<=39?1:0,headTilt:3.1*Math.sin(t*.11)}));
 w.pool.flush();w.one.bind();w.two.bind();
}
const Frame:React.FC<{motion?:boolean}>=({motion=false})=>{
 const {scene,camera,advance}=useThree(),frame=useCurrentFrame(),f=motion?Math.min(51,frame/1.8):frame,c=camera as T.PerspectiveCamera;
 const sceneData=useMemo(makeMarket,[]);
 const FX=useMemo(()=>{const l=new LensBlur({maxCoC:14,nearScale:1.06});return {ink:new InkPass(scene,c),l,bloom:new BloomEffect({intensity:.16,luminanceThreshold:.82}),tone:new ToneMappingEffect({mode:ToneMappingMode.NEUTRAL}),grade:new GradeEffect(GRADE_DAY2,.78)}},[scene,c]);
 useEffect(()=>()=>{FX.ink.dispose();},[FX]);
 useLayoutEffect(()=>{const h=delayRender("flower scene committed");const id=requestAnimationFrame(()=>{advance(performance.now(),true);continueRender(h);});return ()=>{cancelAnimationFrame(id);continueRender(h);};},[advance,f]);
 const u=mod(f,0,49);c.position.set(mix(-.12,.20,u),mix(1.68,1.79,u),mix(5.96,5.69,u));
 const look=V(mix(.13,.16,u),mix(1.25,1.19,u),-.26);
 if(motion){
  if(f<14){
   // Establish the stall with a lateral dolly: the foreground and alley separate in depth.
   const a=mod(f,0,14);
   c.position.set(mix(-.96,-.21,a),mix(1.83,1.62,a),mix(6.14,5.40,a));
   look.set(mix(.10,.14,a),mix(1.24,1.13,a),-.10);
  }else{
   // Cut on the pot's first movement, then move in toward hand and rim.
   const a=mod(f,14,24), release=mod(f,29,49);
   c.position.set(mix(-.29,.11,a)+.51*release,mix(1.46,1.35,a)+.31*release,mix(3.83,3.37,a)+2.14*release);
   look.set(.12+.06*a-.055*release,1.04-.015*a+.16*release,.20-.28*release);
  }
 }
 c.lookAt(look);c.fov=43;c.updateProjectionMatrix();c.updateMatrixWorld();
 scene.background=new T.Color("#a6d2dd");scene.fog=new T.Fog("#abcdda",8,24);
 pose(sceneData,f,c);noInkFallback(sceneData.root);
 FX.l.focus=c.position.distanceTo(V(.28,1.05,.22));FX.l.cInf=13;
 return <><primitive object={sceneData.root}/><EffectComposer multisampling={4}>
 <primitive object={FX.ink} dispose={null}/><primitive object={FX.l.pre} dispose={null}/><primitive object={FX.l.main} dispose={null}/>
 <primitive object={FX.bloom} dispose={null}/><primitive object={FX.tone} dispose={null}/><primitive object={FX.grade} dispose={null}/>
 </EffectComposer></>;
};
export const Flower:React.FC<{motion?:boolean}>=({motion=false})=> <AbsoluteFill><ThreeCanvas width={W} height={H} dpr={0.85} advanceOnCreated shadows gl={{antialias:false,powerPreference:"high-performance"}} camera={{fov:38,near:.07,far:50}}><Frame motion={motion}/></ThreeCanvas></AbsoluteFill>;
export const FlowerCast:React.FC=()=>{
 const ref=useRef<HTMLCanvasElement>(null);
 useLayoutEffect(()=>{
 const g=ref.current!.getContext("2d")!;g.clearRect(0,0,1200,1000);
 bodySide(new Pen(g),flowerer,{mode:"push",pose:.80,hand:[501,602],expr:"relief",seed:812,light:-Math.PI*.38});
 g.save();g.translate(600,0);bodyFront(new Pen(g),florist,{mode:"stand",expr:"smile",facing:-1,seed:137,light:-Math.PI*.38});g.restore();
 },[]);
 return <AbsoluteFill><canvas width={1200} height={1000} ref={ref}/></AbsoluteFill>;
};

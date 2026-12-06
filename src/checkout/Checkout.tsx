import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import * as T from 'three';
import {AbsoluteFill,useCurrentFrame,delayRender,continueRender,staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer} from '@react-three/postprocessing';
import {ToneMappingEffect,ToneMappingMode,BloomEffect} from 'postprocessing';
import {Actor,Pool,SU} from '../bridge/cast';
import {bodySide,Pen,Outfit,Expr} from '../bridge/toon';
import {twoTone,TONE,CHAR} from '../bridge/shade';
import {ctex,rng,planksHD,beamHD} from '../bridge/paint';
import {LensBlur} from '../bridge/lensblur';
import {InkPass,noInkFallback} from '../bridge/ink';
import {GradeEffect,GRADE_DAY2} from '../bridge/grade';
import {beats,beatAt,FPS,successAt} from './beats';
const W=432,H=768;
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const s=(t:number,a:number,b:number)=>T.MathUtils.smoothstep(t,a,b);
const mix=T.MathUtils.lerp;
import {guy,clerk} from './casting';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {importedStore} from './carrot-store';
import {autoSelectCamera} from './auto-camera';
import {applyBible,findMark,mapMat,dayLaminate,dayPal} from './bible-layout';
import {referencePalette} from './palette-references';
const cp=referencePalette.checkout;
function store(ruleBased=false,propOnly=false,day=false,chroma=false,market?:T.Group,autoCamera=false,evidence=false){
 const root=new T.Group(), material=new Map<string,T.Material>(), rand=rng(919);
 const mat=(c:string)=>{if(!material.has(c))material.set(c,twoTone(new T.MeshLambertMaterial({color:c})));return material.get(c)!;};
 const cube=new T.BoxGeometry(1,1,1), orb=new T.SphereGeometry(1,9,8);
 const box=(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:string|T.Material)=>{
  const m=new T.Mesh(cube,typeof c==='string'?mat(c):c);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
 };
 const ell=(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>{
  const m=new T.Mesh(orb,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
 };
 const template=market?importedStore(market):null;
 if(template)root.add(template.root);
 const setup=ruleBased&&!propOnly&&!market?applyBible(root,day,chroma):null;
 if(!market&&!ruleBased&&!propOnly){
 box(root,0,-.13,-3,15,.23,22,'#b7af96'); box(root,0,2.35,-8.1,13,5,.20,'#7ea6a4');
 box(root,-4.2,2.1,-3,.20,4.4,10,'#acc3b5');box(root,4.2,2.1,-3,.20,4.4,10,'#91aca6');
 const plank=new T.MeshLambertMaterial({map:ctex('shop-floor',256,256,(g)=>{g.fillStyle='#d2c6a8';g.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=['#e7d9bb','#e1d1b2','#d9cbb2'][(i+j*2)%3];g.fillRect(i*64+1,j*64+1,62,62);}})});
 const tx=plank.map!;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(3,4);
 const floor=new T.Mesh(new T.PlaneGeometry(11,15),plank);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.011,-3);root.add(floor);
 // Three rows at distinct world depths, leaving a sightline through the middle.
 const packaging=['#cb826d','#e0b86d','#a2af86','#d9c4a8','#7e9da2','#af8791'];
 for(const [j,x,z] of [[0,1.95,-1.8],[1,-2.45,-3.2],[2,1.35,-5.3],[3,-1.8,-6.7]]){
   box(root,x,1.05,z,1.78,2.1,.14,'#6b8783');
   for(let shelf=0;shelf<3;shelf++){
    const y=.28+shelf*.52;
    box(root,x,y,z+.18,1.89,.07,.59,'#ddd3ad');box(root,x,y-.015,z+.49,1.89,.07,.03,'#73968d');
    for(let k=0;k<6;k++){const h=.16+rand()*.21, px=x-.76+k*.30;box(root,px,y+h*.5+.038,z+.26,.22,h,.21,packaging[(k*3+j+shelf)%6]);
     box(root,px,y+h*.56+.038,z+.369,.167,.043,.008,k%2?'#eee2c1':'#f1d69e');}
   }
   box(root,x,2.15,z+.33,1.89,.24,.17,j%2?'#cf9b63':'#82b2a6');
 }
 for(const z of [-1.1,-3.65,-6.10])for(const x of [-1.55,1.55]){
   box(root,x,3.04,z,1.42,.077,.35,'#94a5a2');
   box(root,x,2.991,z,1.36,.020,.29,new T.MeshBasicMaterial({color:'#fff1cc'}));
 }
 }
 let okay:T.Mesh=new T.Mesh(),beam:T.Mesh=new T.Mesh();
 if(!market){
 // Checkout sculpted in 3D; darker scanner glass is distinct from the display.
 box(root,.37,.445,-.025,1.59,.89,.69,chroma?mapMat(dayLaminate('palette-counter-base','#4d877b'),'#f0f2df'):day?mapMat(dayLaminate('base','#89b0a2'),'#faf2e1'):ruleBased?mapMat(beamHD(),'#49605d'):'#477f7a');
 box(root,.37,.908,-.025,1.66,.10,.77,chroma?mapMat(dayLaminate('palette-countertop','#eaca8e'),'#fff0cf'):day?mapMat(dayLaminate('countertop','#e8d6af'),'#fcf3dc'):ruleBased?mapMat(planksHD(),'#d6b190'):'#e3d1ae');
 box(root,.37,.51,.332,1.42,.45,.039,chroma?mapMat(dayLaminate('palette-panel',cp.counter),'#f2f3e0'):day?mapMat(dayLaminate('panel','#93b8a7'),'#faf1dc'):ruleBased?mapMat(planksHD(),'#667a72'):'#74a097');
 box(root,.44,.973,.203,.49,.043,.29,'#45565a');
 box(root,.44,1.000,.203,.36,.018,.205,'#243f47');
 box(root,.44,1.008,.203,.31,.005,.012,'#be6559');
 box(root,.80,1.12,-.105,.18,.33,.18,'#566f70');
 const screen=new T.Group();screen.position.set(.80,1.38,-.092);screen.rotation.x=-.12;root.add(screen);
 box(screen,0,0,0,.46,.30,.075,chroma?cp.hardware:'#314a51');
 const screenTex=ctex('checkout-display',256,160,(g)=>{g.fillStyle='#bad6c3';g.fillRect(0,0,256,160);g.fillStyle='#86a998';g.fillRect(22,25,212,16);g.fillRect(25,57,102,11);g.fillRect(25,77,137,11);g.fillStyle='#d6b67c';g.fillRect(25,108,94,28);});
 box(screen,0,0,.04,.40,.247,.009,new T.MeshBasicMaterial({map:screenTex}));
 if(chroma){box(screen,-.13,-.133,.046,.12,.020,.007,cp.smallCue);box(root,.37,.879,.367,1.52,.033,.031,cp.checkoutAccent);}
 okay=box(screen,.115,-.058,.049,.123,.104,.004,new T.MeshBasicMaterial({map:ctex('checkout-ok',64,64,(g)=>{g.fillStyle='#46835e';g.fillRect(0,0,64,64);g.strokeStyle='#faffdb';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(16,33);g.lineTo(28,45);g.lineTo(49,19);g.stroke();})}));
 okay.visible=false;
 beam=box(root,.44,1.018,.203,.34,.012,.019,new T.MeshBasicMaterial({color:'#ff8d73'}));
 const basket=new T.Group();basket.position.set(...(ruleBased?findMark('basket').at:[-1.17,.27,1.19] as const));basket.rotation.y=-.26;root.add(basket);
 box(basket,0,0,0,.64,.045,.43,'#527c75');
 for(const x of [-.30,.30])box(basket,x,.13,0,.045,.28,.42,'#5e9487');
 for(const z of [-.21,.21]){box(basket,0,.25,z,.65,.055,.035,'#78a998');for(let i=0;i<7;i++)box(basket,-.30+i*.10,.13,z,.032,.23,.028,'#5e9487');}
 }
 // The paper band is part of the scallion. A separate hinged leaf hides it.
 const onion=new T.Group();root.add(onion);
 ell(onion,-.29,0,0,.19,.061,.054,'#efe5b7');
 ell(onion,-.12,0,0,.21,.054,.05,'#bdca79');
 for(let k=0;k<3;k++){const a=ell(onion,.215,.019+k*.015,-.038+k*.034,.34,.034,.025,['#587d46','#6b9850','#83ac5c'][k]);a.rotation.z=.10+k*.085;}
 const bar=ctex('onion-label',256,128,(g)=>{g.fillStyle='#fff3d5';g.fillRect(0,0,256,128);g.fillStyle='#313538';for(let i=0,x=21;x<238;i++){const w=[6,11,3,8,3,5,12,3][i%8];g.fillRect(x,14,w,76);x+=w+([4,7,4,9][i%4]);}g.font='20px sans-serif';g.fillText(' 8  0  6  2  1  7',46,112);});
 const label=box(onion,-.055,.005,.063,.194,.105,.010,new T.MeshBasicMaterial({map:bar}));
 const leaf=new T.Group();leaf.position.set(.14,.008,.102);onion.add(leaf);
 ell(leaf,-.155,0,0,.242,.066,.021,'#639649');ell(leaf,-.165,.008,.019,.190,.006,.006,'#a4c366');
 if(propOnly){
  root.clear();root.add(onion);
  box(root,0,-.115,0,9,.20,9,'#857d80');
 }
 if(day&&!market){box(root,.37,.058,.333,1.47,.115,.068,dayPal.deep);}
 const light=new T.DirectionalLight(day?'#fff0d3':ruleBased?'#ffddae':'#ffe2b0',day?1.75:ruleBased?1.68:2.12);light.position.set(-3,5,3.3);
 root.add(light,new T.HemisphereLight(day?'#e3f3ff':ruleBased?'#cfdfeb':'#d9f2ff',day?'#d6bd9b':ruleBased?'#7e6b7d':'#aab19b',day?1.28:ruleBased?.62:1.03));
 if(day){const bounce=new T.DirectionalLight('#d9edff',.32);bounce.position.set(2.6,2.0,4.4);root.add(bounce);}
 if(ruleBased){const rim=new T.DirectionalLight('#ccdcff',.55);rim.position.set(3.2,2.8,-3.7);root.add(rim);}
 TONE.uLitCol.value.set(1.26,1.22,1.11);TONE.uShadeCol.value.set(...(day?[.65,.63,.72]:ruleBased?[.42,.36,.53]:[.54,.61,.72]) as [number,number,number]);TONE.uShadeLift.value.set(...(day?[.07,.072,.078]:[.046,.041,.071]) as [number,number,number]);TONE.uLambert.value=.33;TONE.uSat.value=1.035;
 CHAR.uCharTint.value.set(1.02,.97,.93);CHAR.uCharShade.value=.89;CHAR.uGrad.value=.06;CHAR.uBodyGrad.value=.16;
 if(!propOnly)for(const x of [-.64,1.02]){const blob=new T.Mesh(new T.PlaneGeometry(.95,.50),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:ctex('checkout-shadow',64,64,(g)=>{const r=g.createRadialGradient(32,32,3,32,32,31);r.addColorStop(0,'#3f59575f');r.addColorStop(1,'#3f595700');g.fillStyle=r;g.fillRect(0,0,64,64);})}));blob.position.set(x,.002,.35);blob.rotation.x=-Math.PI/2;root.add(blob);}
 const one=new Actor(root),two=new Actor(root),pool=new Pool();one.mesh.visible=two.mesh.visible=!propOnly;
 const scanStatus=template?box(root,.589,1.027,.21,.024,.009,.285,new T.MeshBasicMaterial({color:'#183437'})):null;
 const bulbContact=template?new T.Mesh(new T.PlaneGeometry(.28,.105),new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,opacity:0,color:'#151f21',
  map:ctex('checkout-bulb-contact',96,48,g=>{const r=g.createRadialGradient(48,24,0,48,24,44);
  r.addColorStop(0,'#ffffffd0');r.addColorStop(1,'#ffffff00');g.save();g.translate(0,12);g.scale(1,.5);g.fillStyle=r;g.fillRect(0,-24,96,96);g.restore();})
 })):null;
 if(bulbContact){bulbContact.rotation.set(-Math.PI/2,0,.27);bulbContact.position.set(.266,1.014,.317);root.add(bulbContact);}

 return {root,onion,leaf,okay,beam,scanStatus,one,two,pool,setup,template,bulbContact,autoCamera,evidence,autoCache:new Map<string,number>(),autoBlur:0,autoWide:false};
}
function sceneCamera(r:ReturnType<typeof store>,t:number,c:T.PerspectiveCamera){
 if(r.autoCamera&&r.template){
   const a=autoSelectCamera({t,c,market:r.template.root,onion:r.onion,cache:r.autoCache,evidence:r.evidence});r.autoBlur=a.dof;r.autoWide=a.shot.framing==='wide';return a.look;
 }
 const beat=beatAt(t);
 const shot=beats.indexOf(beat);let aim:T.Vector3, fov=44;
 if(shot<=1){const u=s(t,0,6.96);c.position.set(mix(-.70,-.43,u),mix(1.60,1.55,u),mix(4.88,4.54,u));aim=v(mix(-.02,.035,u),1.11,.12);}
 else if(shot===2){const u=s(t,7,9.3);c.position.set(mix(.05,.33,u),mix(1.70,1.52,u),mix(3.44,3.17,u));aim=v(.40,1.26,.36);}
 else if(shot===3){const u=s(t,9.3,10.05);c.position.set(mix(.18,.22,u),mix(1.30,1.26,u),mix(1.63,1.40,u));aim=r.onion.localToWorld(v(-.045,.003,.08));fov=37;}
 else if(shot===4){const u=s(t,11.85,13.45);c.position.set(mix(.66,.48,u),mix(1.90,1.64,u),mix(2.75,2.23,u));aim=v(.45,1.222,.27);}
 else{const u=s(t,14.2,17.5);c.position.set(mix(.03,.42,u),1.55,mix(3.85,4.37,u));aim=v(.20,1.19,.17);}
 if(r.template){
   if(shot<=1){const u=s(t,0,6.96),est=s(t,0,1.4);c.position.set(mix(3.87,3.46,u),mix(2.12,1.78,est),mix(1.18,.45,est));aim=v(.12,1.00,.19);fov=mix(77,70,est);}
   else if(shot===2){c.position.set(1.45,1.86,-2.28);aim=v(.22,1.18,-.16);fov=53;}
   else if(shot===3){c.position.copy(r.onion.position).add(v(.78,.47,.34));aim=r.onion.localToWorld(v(-.05,.015,.072));fov=35;}
   else if(shot===4){c.position.set(1.49,2.02,-2.38);aim=v(.36,1.17,.15);fov=53;}
   else if(shot===5){c.position.set(3.90,1.91,.24);aim=v(.23,1.02,.15);fov=72;}

 }
 c.fov=fov;c.lookAt(aim);c.updateProjectionMatrix();c.updateMatrixWorld();return aim;
}
function move(r:ReturnType<typeof store>,t:number,c:T.PerspectiveCamera){
 const reveal=s(t,8.90,9.86);
 const first=s(t,.56,1.72)-s(t,2.03,2.87), second=s(t,4.24,5.30)-s(t,5.73,6.58);
 const flip=s(t,3.14,3.95), unfold=s(t,6.45,7.05), flipLift=Math.sin(Math.PI*flip);
 const held=s(t,8.25,8.91), advance=s(t,11.9,successAt), rest=s(t,14.2,16), pass=Math.max(first,second);
 // Retract toward the shopper before flipping. Turning the wrist changes the whole held prop.
 r.onion.position.set(-.08+.27*pass-.074*flipLift+.18*held+.34*advance,
   1.143-.079*pass+.095*flipLift-.077*advance+.095*rest,.43-.10*pass+.055*flipLift-.12*advance+.04*rest);
 if(r.template){
   r.onion.position.z=.87-.55*pass+.10*flipLift-.96*held+.34*advance-.22*rest;
   r.onion.rotation.y=Math.PI*.40;
 }
 r.onion.rotation.set(Math.PI*(flip+unfold),(r.template?1.04:.10)+.18*first-.14*second,.065-.09*pass+.24*flipLift+.18*rest);
 const settle=r.template&&r.evidence?s(t,12.58,12.98):0;
 // Preserve visible support through the cut: ease the bulb onto the existing scanner lip
 // before the beep, keep it there through the reaction, and only then withdraw the hand.
 if(settle>0){
   r.onion.position.lerp(v(.545,1.071,.240),settle);
   r.onion.rotation.y=mix(r.onion.rotation.y,.27,settle);
   r.onion.rotation.z=mix(r.onion.rotation.z,0,settle);
 }
 r.leaf.rotation.z=mix(-1.39*reveal,-.52,settle);
 r.leaf.rotation.y=-.95*settle;
 if(r.bulbContact)r.bulbContact.material.opacity=.72*settle;
 r.onion.updateMatrixWorld(true);
 const aim=sceneCamera(r,t,c);
 r.okay.visible=t>=successAt;r.beam.visible=(t>1.50&&t<1.85)||(t>5.07&&t<5.43)||(t>12.78&&t<13.20);
 if(r.template){const m=r.template.scanner.material as T.MeshStandardMaterial;m.emissive.set(r.okay.visible?'#7be58d':r.beam.visible?'#d85744':'#172433');m.emissiveIntensity=r.beam.visible?0.50:r.okay.visible?.22:.06;}
 if(r.scanStatus){const m=r.scanStatus.material as T.MeshBasicMaterial;m.color.set(r.okay.visible?'#54e67b':r.beam.visible?'#fc8263':'#183437');}
 r.one.mesh.position.set(r.template?.27:-.60,0,r.template?1.34:.46);
 const walk=r.template?1:s(t,6.97,7.96);
 // The attendant is already at the register. Keep the card normally facing the lens:
 // no body yaw, turn-in-place or walking animation in the imported-shop version.
 r.two.mesh.position.set(r.template?.21:mix(1.89,.745,walk),0,r.template?-.86:.463);
 const mainGrip=r.onion.localToWorld(v(-.246,-.015,.035));
 const cup=r.onion.localToWorld(v(.135,-.044,.020));
 const pinch=r.leaf.localToWorld(v(-.16,.025,.023));
 const clerkFlip=true,clerkStride=.56,clerkPhase=walk*1.2;
 if(r.template){
   for(const actor of [r.one,r.two])actor.mesh.rotation.y=Math.atan2(c.position.x-actor.mesh.position.x,c.position.z-actor.mesh.position.z);
 }else {r.one.mesh.rotation.y=-.10;r.two.mesh.rotation.y=.08;}
 r.one.mesh.updateMatrixWorld(true);r.two.mesh.updateMatrixWorld(true);
 const track=(actor:Actor,point:T.Vector3,flipSide:boolean):[number,number]=>{
  let match=point;
  if(r.template){
   const normal=v(0,0,1).transformDirection(actor.mesh.matrixWorld);
   const ray=new T.Ray(c.position.clone(),point.clone().sub(c.position).normalize());
   const plane=new T.Plane().setFromNormalAndCoplanarPoint(normal,actor.mesh.position);
   match=ray.intersectPlane(plane,v(0,0,0))??point;
  }
  const p=actor.mesh.worldToLocal(match.clone());return [T.MathUtils.clamp(300+(flipSide?-1:1)*p.x/SU,235,576),T.MathUtils.clamp(975-p.y/SU,290,768)];
 };
 const approach=(actor:Actor,point:T.Vector3,flipSide:boolean,progress:number,idle:[number,number]):[number,number]=>{
  const dest=track(actor,point,flipSide);return [mix(idle[0],dest[0],progress),mix(idle[1],dest[1],progress)];
 };
 const letGo=s(t,8.74,9.45), support=s(t,r.template?8.55:7.98,8.79)*(r.template&&r.evidence?1-s(t,13.0,13.28):1), pinchReach=s(t,r.template?8.58:8.38,8.91)*(1-s(t,11.49,12.05));
 const mood:Expr=t<1.95?'neutral':t<3.56?'nervous':t<5.5?'stern':t<8.55?'pained':t<successAt?'shock':'relief';
 r.one.r=r.pool.req('cash-shopper'+t,600,1000,1,p=>bodySide(p,guy,{mode:'prop',
  leanDegrees:2.4*pass-2*flipLift,weight:9*pass-9*flipLift,farHand:approach(r.one,mainGrip,false,1-letGo,[324,670]),
  nearHand:[286-14*flipLift,660-31*s(t,2.20,2.65)+31*s(t,4.08,4.46)],farWrist:12-68*flip+68*unfold,
  expr:mood,seed:606,blink:(t>2.77&&t<2.91)||(t>14.85&&t<14.98),light:-1.1}));
 r.two.r=r.pool.req('cash-clerk'+t,600,1000,1,p=>{
   p.g.save();if(clerkFlip){p.g.translate(600,0);p.g.scale(-1,1);}
   bodySide(p,clerk,{mode:walk<1?'march':'prop',phase:clerkPhase,stride:clerkStride,
     leanDegrees:r.template?0:reveal*1.5,nearHand:approach(r.two,cup,clerkFlip,support,[301,656]),nearWrist:-7,
     farHand:approach(r.two,pinch,clerkFlip,pinchReach,[306,635]),farWrist:42-63*reveal,
     expr:t<7.10?'neutral':t<7.83?'aha':'smile',blink:t>=7.81&&t<7.94,seed:704,light:-1.1});
   p.g.restore();
 });
 r.pool.flush();r.one.bind();r.two.bind();
 return aim;
}
const World:React.FC<{ruleBased?:boolean;propOnly?:boolean;day?:boolean;chroma?:boolean;market?:T.Group;autoCamera?:boolean;evidence?:boolean}>=({ruleBased=false,propOnly=false,day=false,chroma=false,market,autoCamera=false,evidence=false})=>{
 const {scene,camera,advance}=useThree(),frame=useCurrentFrame(), c=camera as T.PerspectiveCamera;
 const r=useMemo(()=>store(ruleBased,propOnly,day,chroma,market,autoCamera,evidence),[ruleBased,propOnly,day,chroma,market,autoCamera,evidence]),fx=useMemo(()=>{const lens=new LensBlur({maxCoC:9,nearScale:1.12});return {ink:new InkPass(scene,c),lens,bloom:new BloomEffect({intensity:.08,luminanceThreshold:.86}),tone:new ToneMappingEffect({mode:ToneMappingMode.NEUTRAL}),grade:new GradeEffect(GRADE_DAY2,.45)}},[scene,c]);
 scene.background=new T.Color(chroma?'#e5e5d3':day?'#d4e6dd':ruleBased?'#677681':'#a1bdb7');
 scene.fog=new T.Fog(chroma?cp.fog:day?dayPal.fog:ruleBased?'#77828b':'#b9c9b7',market?5.5:chroma?5.0:ruleBased?3.7:4.3,market?16:ruleBased?10.6:12);
 let aim:T.Vector3;
 if(propOnly){
  const angle=Math.min(5,frame), pos=[[0.0,.68,1.62],[-1.12,.86,1.40],[1.08,.83,1.40],[1.72,.66,.27],[.09,2.22,.10],[.22,.68,.83]][angle];
  r.onion.position.set(0,.43,0);r.leaf.rotation.z=angle>=4?-1.35:0;
  c.position.set(...pos as [number,number,number]);aim=v(-.02,.46,0);c.fov=angle===5?40:46;c.lookAt(aim);c.updateProjectionMatrix();c.updateMatrixWorld();
 }else{
  const t=frame/FPS;aim=move(r,t,c);
  r.setup?.motes.children.forEach((m,i)=>{m.position.y=m.userData.h+Math.sin(t*.8+i*.91)*.10;});
 }
 noInkFallback(r.root);
 if(autoCamera&&r.autoWide)scene.fog=new T.Fog(dayPal.fog,18,36); // upstream: establishing/wide stay sharp
 fx.lens.focus=c.position.distanceTo(aim);fx.lens.cInf=autoCamera?r.autoBlur:propOnly?1:ruleBased?12:8;
 useLayoutEffect(()=>{const h=delayRender('checkout frame');const id=requestAnimationFrame(()=>{advance(performance.now(),true);continueRender(h)});return ()=>{cancelAnimationFrame(id);continueRender(h)};},[advance,frame]);
 return <><primitive object={r.root}/><EffectComposer multisampling={4}>{!market&&<primitive object={fx.ink} dispose={null}/>}<primitive object={fx.lens.pre} dispose={null}/><primitive object={fx.lens.main} dispose={null}/><primitive object={fx.bloom} dispose={null}/><primitive object={fx.tone} dispose={null}/><primitive object={fx.grade} dispose={null}/></EffectComposer></>;
};
export const Checkout:React.FC<{ruleBased?:boolean;propOnly?:boolean;day?:boolean;chroma?:boolean}>=({ruleBased=false,propOnly=false,day=false,chroma=false})=> <AbsoluteFill><ThreeCanvas width={W} height={H} dpr={.75} advanceOnCreated gl={{antialias:false,powerPreference:'high-performance'}} camera={{near:.06,far:30}}><World ruleBased={ruleBased} propOnly={propOnly} day={day} chroma={chroma}/></ThreeCanvas></AbsoluteFill>;

export const CheckoutCast:React.FC=()=>{
 const ref=useRef<HTMLCanvasElement>(null);
 useLayoutEffect(()=>{
  const g=ref.current!.getContext('2d')!;
  g.clearRect(0,0,1200,1040);
  const place=(outfit:Outfit,x:number,seed:number,flip:boolean)=>{
    g.save();g.translate(x+ (flip?600:0),13); if(flip)g.scale(-1,1);
    bodySide(new Pen(g),outfit,{mode:'stand',expr:flip?'smile':'nervous',seed,light:-1.1});g.restore();
  };
  place(guy,0,606,false);place(clerk,600,704,true);
 },[]);
 return <AbsoluteFill><canvas width={1200} height={1040} ref={ref}/></AbsoluteFill>;
}

export const CarrotCheckout:React.FC<{autoCamera?:boolean;evidence?:boolean}>=({autoCamera=false,evidence=false})=>{
 const [market,setMarket]=useState<T.Group|null>(null);
 const [hold]=useState(()=>delayRender('load licensed assembled shop'));
 useEffect(()=>{new GLTFLoader().loadAsync(staticFile('carrot-sample.glb')).then(g=>{setMarket(g.scene);continueRender(hold)},e=>{continueRender(hold);throw e});},[hold]);
 if(!market)return null;
 return <AbsoluteFill><ThreeCanvas width={W} height={H} dpr={.75} advanceOnCreated gl={{antialias:false,powerPreference:'high-performance'}} camera={{near:.055,far:38}}><World ruleBased day market={market} autoCamera={autoCamera} evidence={evidence}/></ThreeCanvas></AbsoluteFill>;
};

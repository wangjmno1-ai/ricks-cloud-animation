import rawCard from './ricks-living-room.json';
import {validateReferenceStage} from './card.mjs';
const card=validateReferenceStage(rawCard);
import React,{useMemo,useLayoutEffect} from 'react';
import * as T from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,Composition,registerRoot,delayRender,continueRender} from 'remotion';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

function Block({p,s,c='#ddd2bb',r=.035,angle=0,emit=0}:any){
 const g=useMemo(()=>r?new RoundedBoxGeometry(s[0],s[1],s[2],2,r):new T.BoxGeometry(...s),s);
 return <mesh position={p} rotation={[0,angle,0]} geometry={g}><meshStandardMaterial color={c} roughness={.65} metalness={.03} emissive={c} emissiveIntensity={emit}/></mesh>;
}
function drawable(draw:(g:CanvasRenderingContext2D)=>void,w=512,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function Label({p,s,pattern}:any){return <mesh position={p}><planeGeometry args={s}/><meshBasicMaterial map={pattern} transparent toneMapped={false} depthWrite={false}/></mesh>}
// Screen colors are measured at one reference time; use them as a local NPR
// material, not as a guess at author albedo. The rest of the room remains lit.
function CurtainPanel({x,y,z,mirror,tone}:any){
 const g=useMemo(()=>{
  const pos:number[]=[], colors:number[]=[], index:number[]=[];
  const knots=[[0,-.008,tone.shade],[.06,0,tone.mid],[.20,.009,tone.lit],[.45,.012,tone.mid],[.82,.004,tone.mid],[.94,-.004,tone.shade],[1,-.008,tone.shade]] as const;
  for(let fold=0;fold<7;fold++){
   for(let k=0;k<knots.length;k++){
    if(fold>0&&k===0)continue;
    const [f,depth,hex]=knots[k], xx=-.220+(fold+f)*.063;
    const c=new T.Color(hex);
    pos.push(xx,-.818+Math.sin((fold+f)*2.2)*.005,depth,xx,.818,depth);
    colors.push(c.r,c.g,c.b,c.r,c.g,c.b);
    const i=pos.length/3-2;
    if(i>0)index.push(i-2,i,i+1,i-2,i+1,i-1);
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(index);geo.computeVertexNormals();return geo;
 },[tone]);
 return <mesh position={[x,y,z]} scale={[mirror,1,1]} geometry={g}><meshBasicMaterial vertexColors toneMapped={false} side={T.DoubleSide}/></mesh>
}
function Upholstery({p,s,r,tone,trim,kind}:any){
 const g=useMemo(()=>{
  const geo=new RoundedBoxGeometry(s[0],s[1],s[2],4,r), normal=geo.getAttribute('normal'), xyz=geo.getAttribute('position');
  const c0=new T.Color(tone.mid), c1=new T.Color(tone.lit), c2=new T.Color(tone.shade), ed=new T.Color(trim.mid), dark=new T.Color(trim.shade), colors:number[]=[];
  for(let i=0;i<normal.count;i++){
   const nx=Math.abs(normal.getX(i)), ny=normal.getY(i), nz=normal.getZ(i), y=xyz.getY(i), z=xyz.getZ(i);
   let col=c0.clone();
   if(kind==='seat'){
    if(ny>.78)col.lerp(c1,.16+.12*(z/s[2]+.5));
    else if(ny>0) col.lerp(ed,.83*(1-ny));
    else col.copy(ed).lerp(dark,Math.max(.15,-ny*.7));
   }else if(kind==='back'){
    if(ny>.82)col.lerp(c1,.78);
    else if(ny>.05)col.lerp(c1,ny*.69);
    else if(nx>.2||nz<.6)col.lerp(c2,.74);
    if(y<(-s[1]/2+r*.75))col.lerp(ed,.75);
   }else{
    if(ny>.82)col.lerp(c1,.29);
    else if(nx>.6||nz>.5)col.lerp(c2,.32);
    if(ny<-.13)col.lerp(dark,Math.min(.8,-ny*.65));
   }
   colors.push(col.r,col.g,col.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));return geo;
 },[s,r,tone,trim,kind]);
 return <mesh position={p} geometry={g}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>;
}
function Setting(){
 const L=card.layout, P=card.palette, K=card.screenTones;
 const frame=useMemo(()=>drawable(g=>{
  g.fillStyle='#90bbee';g.fillRect(0,0,768,512);
  edge(g,'M-80 53L221 -50L567 -12L697 69L697 114L-80 114Z','#9c6346','',0);
  g.fillStyle='#ecd3a3';g.fillRect(0,69,632,235);
  g.strokeStyle='#f8e6ba';g.lineWidth=3;for(let y=78;y<304;y+=13){g.beginPath();g.moveTo(0,y);g.lineTo(632,y);g.stroke()}
  g.fillStyle='#78a8d6';g.fillRect(102,101,91,124);g.fillRect(448,110,91,121);g.fillStyle='#fdf5e0';
  for(const x of [102,448]){g.fillRect(x-8,99,7,130);g.fillRect(x+91,99,7,130);g.fillRect(x,159,91,5);g.fillRect(x+43,100,5,123)}
  g.fillStyle='#2874c3';g.fillRect(278,148,59,146);
  g.fillStyle='#63b56c';g.fillRect(0,291,768,31);g.fillStyle='#efebdc';g.fillRect(0,320,768,20);
  g.fillStyle='#616f89';g.fillRect(0,344,768,168);g.fillStyle='#e9d9a0';
  for(let x=6;x<768;x+=119)g.fillRect(x,419,66,4);
  g.fillStyle='#fbd965';g.fillRect(696,278,43,15);
 },768,512),[]);
 const wall=useMemo(()=>drawable(g=>{
  g.fillStyle=P.wall;g.fillRect(0,0,1024,512);for(let x=0;x<1024;x+=15){
   g.fillStyle=x%30?'#f2e2d6':'#e7d7c8';g.fillRect(x,0,7,512);g.fillStyle='#d9c4b7';g.fillRect(x,0,1.3,512);
   for(let i=0;i<11;i++){let y=(i*47+x*11)%512;g.globalAlpha=.31;g.fillRect(x+3+i%5,y,1,5+i%4);g.globalAlpha=1;}
  }
 },1024,512),[]);
 const rug=useMemo(()=>drawable(g=>{
  const data=g.createImageData(512,512);let seed=907;const base=new T.Color(P.rugBase).getHex(T.SRGBColorSpace);for(let i=0;i<data.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=(seed>>>27)-15;data.data[i]=((base>>16)&255)+n;data.data[i+1]=((base>>8)&255)+n;data.data[i+2]=(base&255)+n;data.data[i+3]=255;}g.putImageData(data,0,0);
  g.strokeStyle=P.rugBorder;g.lineWidth=5;g.strokeRect(23,22,466,468);
 }),[]);
 const art=useMemo(()=>['#4078a6','#ba6857','#93b39d','#5788ac','#eac181'].map((color,i)=>drawable(g=>{
  g.fillStyle='#ede4cf';g.fillRect(0,0,512,512);g.fillStyle=color;g.fillRect(29,30,453,450);
  E(g,155+(i*61)%243,143+i%2*34,64,64,'#efdecd');
  edge(g,'M35 367 Q112 194 236 348 Q289 267 479 411 L479 480 L35 480Z',i%2?'#725164':'#39677f','',0);
 })),[]);
 const sx=L.sofa[0], wz=L.window[2], wx=L.window[0], ty=L.leftTable[0],tz=L.leftTable[2], px=L.plant[0],pz=L.plant[2];
 return <>
 <Block p={[0,-.081,.15]} s={[8,.14,7.2]} c={P.floor} r={0}/>
 {Array.from({length:21},(_,i)=>[-1,0,1].map(k=><Block key={i+','+k} p={[(i-10)*.315,-.015,k*2.74+(i%3)*.37-.36]} s={[.308,.029,2.73]} c={['#996c52','#a67957','#b28361','#a07155','#ad7c56'][(i+k+5)%5]} r={0}/>))}
 <Block p={[0,1.62,-2.27]} s={[7.5,3.31,.138]} c="#ded2c5" r={0}/>
 <Label p={[0,1.62,-2.197]} s={[7.49,3.29]} pattern={wall}/>
 <Block p={[0,.086,-2.15]} s={[7.48,.146,.10]} c="#ece6e1" r={.01}/>
 <Block p={[-3.23,1.61,.16]} s={[.12,3.23,5.8]} c="#e4d7d4" r={0}/>
 <Block p={[wx,2.03,wz-.056]} s={[2.48,1.58,.14]} c="#ccc3be" r={.017}/>
 <Label p={[wx,2.026,wz+.019]} s={[2.36,1.46]} pattern={frame}/>
 {[-1.19,0,1.19].map(d=><Block key={d} p={[wx+d,2.03,wz+.062]} s={[.041,1.52,.058]} c="#e6e7ec" r={.006}/>)}
 {[1.295,2.72].map(y=><Block key={y} p={[wx,y,wz+.067]} s={[2.44,.055,.079]} c="#e6e7ec" r={.009}/>)}
 <Block p={[wx,1.249,wz+.102]} s={[2.55,.071,.213]} c="#f4ede8" r={.011}/>
 <mesh position={[wx,2.836,wz+.211]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.018,.018,2.74,12]}/><meshStandardMaterial color="#957236"/></mesh>
 {[-1,1].map(d=><CurtainPanel key={d} x={wx+d*1.195} y={1.997} z={wz+.186} mirror={d} tone={K.curtain}/>)}
 <group position={[wx+.65,1.356,wz+.105]}>
 {[-.049,0,.049].map((x,i)=><mesh key={i} position={[x,0,0]} scale={[.073,.095,.066]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={i===1?'#e9a52c':'#ca8428'} roughness={.64}/></mesh>)}
 <mesh position={[.005,.101,0]} rotation={[0,0,.25]}><cylinderGeometry args={[.014,.020,.043,9]}/><meshStandardMaterial color="#79633c"/></mesh>
 </group>
 {([[-1.96,2.06,.28,.41],[-1.61,2.26,.24,.28],[-1.28,2.10,.27,.39],[-1.58,1.89,.24,.28],[-1.18,1.80,.33,.255]]).map(([x,y,w,h],i)=><group key={i}>
 <Block p={[x,y,-2.134]} s={[w,h,.038]} c={['#3f486b','#965745','#a37b6b','#917a54','#805444'][i]} r={.007}/>
 <Label p={[x,y,-2.110]} s={[w-.033,h-.032]} pattern={art[i]}/>
 </group>)}
 <Block p={[L.rug[0],.014,L.rug[2]]} s={[3.50,.036,2.71]} c="#d4c7ca" r={.011}/>
 <mesh position={[L.rug[0],.034,L.rug[2]]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[3.50,2.71]}/><meshBasicMaterial map={rug}/></mesh>
 {Array.from({length:19},(_,i)=><mesh key={'marker-'+i} position={[-.45+i*.104,.043,-.533+i*.009]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[i%4?.013:.019,12]}/><meshBasicMaterial color={i%4?'#85653f':'#a67d45'} transparent opacity={.72}/></mesh>)}
 <group position={[sx,0,0]} scale={[L.sofaWidthScale,1,1]}>
 <Upholstery p={[0,.283,-1.21]} s={[2.92,.32,.92]} r={.043} tone={K.sofaEdge} trim={K.sofaEdge} kind="body"/>
 <Block p={[0,.206,-.751]} s={[2.66,.045,.028]} c="#64253a" r={.009}/>
 <Upholstery p={[0,.844,-1.54]} s={[2.85,.765,.34]} r={.060} tone={K.sofaBack} trim={K.sofaEdge} kind="body"/>
 {[-.67,.67].map((x,i)=><group key={x}>
  <Upholstery p={[x,.477,-1.198]} s={[1.304,.162,.79]} r={.030} tone={K.sofaSeat} trim={K.sofaEdge} kind="seat"/>
  <Block p={[x,.428,-.798]} s={[1.20,.019,.020]} c="#722c37" r={.006}/>
  <Upholstery p={[x,.872,-1.361]} s={[1.302,.641,.25]} r={.048} tone={K.sofaBack} trim={K.sofaEdge} kind="back"/>
  <Block p={[x,1.092,-1.259]} s={[1.115,.019,.018]} c={K.sofaBack.mid} r={.007}/>
 </group>)}
 {[-1.45,1.45].map(x=><group key={x}><Upholstery p={[x,.570,-1.173]} s={[.31,.534,.934]} r={.040} tone={K.sofaBack} trim={K.sofaEdge} kind="body"/><Block p={[x,.142,-.882]} s={[.103,.186,.126]} c="#533443" r={.026}/></group>)}
 </group>
 <group position={[ty,0,tz]}>
  <Block p={[0,.675,0]} s={[.582,.057,.505]} c="#92664c" r={.021}/>
  <Block p={[0,.365,0]} s={[.501,.045,.43]} c="#8c5e44" r={.011}/>
  {[-1,1].flatMap(x=>[-1,1].map(z=><Block key={x+','+z} p={[x*.215,.30,z*.178]} s={[.06,.64,.056]} c="#5f4844" r={.011}/>))}
  <mesh position={[.095,.783,-.044]}><latheGeometry args={[[[.082,0],[.095,.06],[.074,.12],[.055,.164],[.038,.219]].map(([x,y])=>new T.Vector2(x,y)),28]}/><meshStandardMaterial color="#3373a6" roughness={.4}/></mesh>
  <mesh position={[.095,1.09,-.044]}><cylinderGeometry args={[.103,.18,.196,48]}/><meshStandardMaterial color="#817f9b" roughness={.86}/></mesh>
  <Block p={[-.143,.766,.101]} s={[.162,.153,.025]} c="#534545" r={.012} angle={-.11}/><Label p={[-.142,.769,.119]} s={[.131,.116]} pattern={art[4]}/>
 </group>
 <group position={[px,0,pz]}>
  <mesh position={[0,.257,0]}><cylinderGeometry args={[.19,.144,.498,28]}/><meshStandardMaterial color="#b67356"/></mesh>
  <mesh position={[0,.491,0]}><cylinderGeometry args={[.202,.202,.046,28]}/><meshStandardMaterial color="#9d573f"/></mesh>
  {[[-.21,.95],[.21,1.06],[.06,1.28],[-.10,1.41]].map(([x,y],i)=><group key={i}>
   <mesh position={[x*.49,(.50+y)/2,0]} rotation={[0,0,-x*.81]}><cylinderGeometry args={[.011,.012,y-.44,8]}/><meshStandardMaterial color="#5b694e"/></mesh>
   <mesh position={[x,y,0]} rotation={[0,.18,-x]} scale={[.15,.185,.049]}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={i%2?'#4d8766':'#5c9d63'} roughness={.83}/></mesh>
  </group>)}
 </group>
 <group position={L.rightCorner}>
  <Block p={[0,.493,0]} s={[.68,.83,.49]} c="#795439" r={.019}/>
  <Block p={[0,.934,0]} s={[.73,.065,.52]} c="#a3754d" r={.027}/>
  {[-.139,.118].map((x,i)=><group key={i}><Block p={[x,.519,.256]} s={[.234,.562,.068]} c="#9f734e" r={.014}/><Block p={[x+.065,.591,.298]} s={[.030,.074,.021]} c="#60483a" r={.006}/></group>)}
  <mesh position={[-.085,1.003,-.026]}><cylinderGeometry args={[.107,.111,.070,24]}/><meshStandardMaterial color="#a8957c"/></mesh>
  <mesh position={[-.085,1.196,-.026]}><cylinderGeometry args={[.014,.016,.391,18]}/><meshStandardMaterial color="#927556"/></mesh>
  <mesh position={[-.085,1.429,-.026]}><cylinderGeometry args={[.116,.197,.194,34]}/><meshStandardMaterial color="#ded5c7"/></mesh>
 </group>

 </>
}
function WindowLight(){
 const p=card.daylight;const light=useMemo(()=>drawable(g=>{
   const mark=new Path2D('M88 19L452 24L474 440L33 466Z');g.fillStyle=p.tint;g.shadowColor=p.tint;g.shadowBlur=30;g.fill(mark);
   g.globalCompositeOperation='destination-out';g.shadowBlur=4;g.strokeStyle='#000';g.lineWidth=12;g.beginPath();g.moveTo(246,-10);g.lineTo(211,515);g.stroke();g.beginPath();g.moveTo(32,203);g.lineTo(499,206);g.stroke();
 }),[]);
 return <mesh position={p.patchCenter} rotation={[-Math.PI/2,0,p.patchRotation]}><planeGeometry args={p.patchSize}/><meshBasicMaterial map={light} color="#fff1cf" transparent opacity={p.patchOpacity} depthWrite={false} toneMapped={false}/></mesh>
}
function edge(g:any,d:string,fill:string,stroke='#292735',w=7){const p=new Path2D(d);g.lineJoin='round';g.lineCap='round';if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}}
function E(g:any,x:number,y:number,rx:number,ry:number,c:string,o='',w=5){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=c;g.fill();if(o){g.strokeStyle=o;g.lineWidth=w;g.stroke()}}
function Figure(){
 const face=useMemo(()=>drawable(g=>{
  const p=(d:string,fill:string,line?:string,w?:number)=>edge(g,d,fill,line,w);
  p('M222 418Q214 445 216 477L208 549 M277 422Q282 465 274 496L269 559','','#282433',11);
  p('M186 551Q204 539 216 550L214 563L188 564Z M251 557Q264 547 278 558L279 569L252 567Z','#3e3031');
  p('M194 277Q205 255 226 264L278 273Q297 286 316 349L297 433Q250 455 195 422L182 323Z','#288f94');
  p('M208 281Q214 305 216 337 M283 281Q289 310 286 347','','#155963',8);
  E(g,247,203,100,91,'#fbf5f2','#2b2335',12);
  p('M149 182Q153 110 214 107Q248 107 265 87L280 106Q320 101 348 160Q301 161 266 130Q215 129 149 182Z','#5d3d2b','#2b2335',11);
  p('M181 134Q233 104 272 113 M219 129Q267 109 309 141','','#95724f',7);
  p('M191 183Q207 167 226 179 M259 174Q281 162 299 174','','#45323b',6);
  E(g,209,210,24,22,'#fff9e9','#342d3a',6); E(g,280,208,23,23,'#fff9e9','#342d3a',6);p('M234 210Q247 201 255 208','','#372e39',6);
  E(g,211,212,7,8,'#262535');E(g,281,211,7,8,'#262535');
  p('M231 244Q244 248 255 239','','#544352',5);
  p('M185 304Q175 333 180 355L202 375 M302 302Q314 324 311 356L294 371','','#272734',11);
  p('M200 356L293 354L294 419L201 422Z','#dcb17a','#78583e',7);p('M200 355L222 340L316 340L293 354Z','#f1c895','#8a6344',6);p('M291 355L314 341L316 403L292 419Z','#af8158','#775740',6);
  E(g,201,376,9,10,'#332a35');E(g,302,370,9,10,'#332a35');
 },512,640),[]);
 return <group position={[.015,.79,-.727]} rotation={[0,.27,0]}>
 <Label p={[0,0,0]} s={[1.60,1.86]} pattern={face}/>
 </group>
}
function Shot(){
 const {camera, advance,scene}=useThree();const c=camera as T.PerspectiveCamera;
 const stage=card.camera;c.position.set(...stage.pos);c.fov=stage.fov;c.lookAt(...stage.look);c.rotateZ(stage.rollDegrees*Math.PI/180);c.updateProjectionMatrix();c.updateMatrixWorld();
 scene.background=new T.Color('#d9d8eb');
 useLayoutEffect(()=>{const h=delayRender('reference-stage');const i=requestAnimationFrame(()=>{advance(performance.now(),true);continueRender(h)});return()=>{cancelAnimationFrame(i);continueRender(h)};},[advance]);
 return <>
 <hemisphereLight args={['#fff6ef','#aaa1bc',1.15]}/>
 <directionalLight position={[1.23,3.90,-.75]} color="#fff2d3" intensity={1.25}/>
 <directionalLight position={[3,2.9,2]} color="#edf2ff" intensity={1.91}/>
 <pointLight position={[.55,2.51,-1.70]} color="#ffe8a6" intensity={3.3} distance={6} decay={2}/>
 <Setting/><WindowLight/><Figure/>
 </>
}
function Film(){return <AbsoluteFill><ThreeCanvas width={540} height={960} dpr={1} camera={{near:.04,far:30}} gl={{antialias:true}} onCreated={({gl})=>{gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=.93}}><Shot/></ThreeCanvas></AbsoluteFill>}
registerRoot(()=> <Composition id="RicksReferenceStage" component={Film} width={540} height={960} fps={24} durationInFrames={1}/>);

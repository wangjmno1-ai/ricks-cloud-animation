import * as T from 'three';
import {ctex,rep,stoneHD,planksHD,beamHD,rng} from '../bridge/paint';
import {twoTone} from '../bridge/shade';
import {referencePalette} from './palette-references';
const cp=referencePalette.checkout;
// Upstream: cartoon-3d-short/bible/environment.md, Build Order 1–7.
// Grocery layout is an adaptation, not an upstream supermarket template.
type Mark={id:string,type:string,layer:'foreground'|'action'|'distance',at:[number,number,number],yaw?:number};
export const marks:readonly Mark[]=[
 {id:'bag',type:'paper bag',layer:'foreground',at:[-.99,.02,1.41],yaw:-.19},
 {id:'produce',type:'produce crate',layer:'foreground',at:[1.45,.04,1.68],yaw:.115},
 {id:'basket',type:'checkout basket',layer:'foreground',at:[-1.34,.18,1.31]},
 {id:'counter',type:'checkout counter',layer:'action',at:[.37,.91,0]},
 {id:'scanner',type:'scanner',layer:'action',at:[.44,1.01,.20]},
 {id:'monitor',type:'register monitor',layer:'action',at:[.8,1.38,-.09]},
 {id:'onion',type:'scallion',layer:'action',at:[.01,1.15,.43]},
 {id:'receipt',type:'receipt roll',layer:'action',at:[1.08,.97,-.02],yaw:.15},
 {id:'divider',type:'checkout divider',layer:'action',at:[1.10,.97,.18],yaw:-.18},
 {id:'a',type:'stock rack',layer:'distance',at:[-1.55,0,-2.35],yaw:.17},
 {id:'b',type:'stock rack',layer:'distance',at:[1.23,0,-3.52],yaw:-.14},
 {id:'c',type:'stock rack',layer:'distance',at:[-1.24,0,-4.89],yaw:.10},
 {id:'d',type:'stock rack',layer:'distance',at:[1.33,0,-6.10],yaw:-.12},
 {id:'cooler',type:'cooler',layer:'distance',at:[.32,0,-7.49],yaw:.035},
 {id:'badge',type:'aisle sign',layer:'distance',at:[-.90,2.08,-3.9],yaw:.10},
 {id:'mat',type:'entry mat',layer:'distance',at:[.27,.009,-3.71],yaw:.13},
 {id:'key-lamp',type:'warm practical',layer:'action',at:[.12,2.66,-.45],yaw:.17},
 {id:'rear-lamp',type:'warm practical',layer:'distance',at:[-.35,2.79,-3.35],yaw:-.18},
];
export const findMark=(id:string)=>{const m=marks.find(m=>m.id===id);if(!m)throw Error(id);return m;};
export const manifest={rules:'bible/environment.md', palette:{shadow:'#2a1a2e',background:'#586b76',warm:'#ffe0aa'},
  painted:['stoneHD','planksHD','beamHD','ctex'], floors:'warm muted stone', geometryGoal:{layers:3,stylePropTypes:12,wides:20,warmPracticals:2}, custom:'modern checkout assets; no supermarket template in upstream'};
const pal=['#537278','#975e51','#a38e62','#788a6d','#a58a7a','#7a7481'];
export const mapMat=(map:T.Texture,color:string)=>twoTone(new T.MeshLambertMaterial({map,color}));
const B=new T.BoxGeometry(1,1,1),C=new T.CylinderGeometry(.5,.5,1,11),S=new T.SphereGeometry(.5,10,7);
export const dayPal={wall:'#eee0be',fog:'#d0e0da',shelf:'#829c91',ceiling:'#dedfce',trim:'#85715d',floor:'#e6d7bd',deep:'#382b3b',front:'#78a395'} as const;
// White paint, small tone variation and edge wear; not an exposure boost.
export const dayLaminate=(key:string,base:string)=>ctex('checkout-day-lam-'+key,512,256,(g,r)=>{
 g.fillStyle=base;g.fillRect(0,0,512,256);
 for(let i=0;i<2050;i++){
  g.globalAlpha=.018+r()*.06;g.fillStyle=i%3?'#ffffff':'#877960';
  g.fillRect(r()*512,r()*256,1+r()*5,1+r()*4);
 }
 g.globalAlpha=.16;g.fillStyle='#fff7dd';g.fillRect(3,0,505,3);
 g.globalAlpha=.13;g.fillStyle='#6b5b61';g.fillRect(0,253,512,3);
 g.globalAlpha=1;
});
export function applyBible(root:T.Group,day=false,chroma=false){
 const mats=new Map<string,T.Material>(), rnd=rng(592);
 const mat=(color:string)=>{if(!mats.has(color))mats.set(color,twoTone(new T.MeshLambertMaterial({color})));return mats.get(color)!;};
 const add=(g:T.Object3D,geo:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,color:string|T.Material)=>{
   const m=new T.Mesh(geo,typeof color==='string'?mat(color):color);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
 };
 const b=(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:string|T.Material)=>add(g,B,x,y,z,w,h,d,color);
 const cy=(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:string|T.Material)=>add(g,C,x,y,z,w,h,d,color);
 const e=(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:string|T.Material)=>add(g,S,x,y,z,w,h,d,color);
 const wall=mapMat(rep(ctex(chroma?'market-palette-plaster':day?'market-day-plaster':'market-rule-plaster',512,512,(g,r)=>{
  g.fillStyle=chroma?cp.room:day?dayPal.wall:'#9b9b92';g.fillRect(0,0,512,512);
  for(let i=0;i<3300;i++){const x=r()*512,y=r()*512;g.fillStyle=i%3?'#d7cdb7':'#5a5960';g.globalAlpha=.03+r()*.11;g.fillRect(x,y,2+r()*23,1+r()*4);}
  g.globalAlpha=1;
 }),2,1),chroma?'#fff0ce':day?'#f7ebd2':'#8d9b9d');
 const floor=mapMat(rep(stoneHD(chroma?'checkout-palette-tiles':day?'checkout-day-tiles':'checkout-rule-tiles',chroma?[cp.floor,'#98b4ce','#829db6','#9eb5c9']:day?['#ded3bf','#e7dbc6','#d7c9b2','#cfc0a9']:['#bbaa9a','#bfae9f','#c1ac96','#a39484'],chroma?'#788a9b':day?'#aaa698':'#82766e'),2,3),chroma?'#eef5ff':day?'#f7ecda':'#e4dacc');
 // Wall, warm grey-beige tiled floor and intervening beam frame the recess.
 b(root,0,-.075,-2.6,12,.14,14,floor);
 b(root,0,1.7,-8.12,10,3.55,.2,wall);b(root,-3.38,1.7,-3.05,.17,3.55,10,wall);b(root,3.38,1.7,-3.05,.17,3.55,10,wall);
 const trim=day?mapMat(rep(dayLaminate('beam',dayPal.trim),1,2),'#f4e7d5'):mapMat(rep(beamHD(),1,2),'#78636d'), rack=chroma?mapMat(dayLaminate('palette-rack',cp.rack),'#e1edf0'):day?mapMat(dayLaminate('rack',dayPal.shelf),'#f5f1de'):mapMat(planksHD(),'#9a8a7a');
 b(root,-1.39,1.49,-.27,.15,3.10,.25,trim).rotation.z=-.027;
 b(root,1.05,3.02,-.33,5.1,.18,.31,trim).rotation.z=.025;
 const used:Record<string,number>={};
 const tally=(kind:string)=>used[kind]=(used[kind]??0)+1;
 for(const m of marks){
   if(['basket','counter','scanner','monitor','onion'].includes(m.id)){tally(m.type);continue;}
   const g=new T.Group();g.position.set(...m.at);g.rotation.y=m.yaw??0;root.add(g);tally(m.type);
   if(m.type==='stock rack'){
    b(g,0,.95,0,1.49,1.9,.12,chroma?mapMat(dayLaminate('palette-rackback','#97b0bc'),'#f1f4ef'):day?mapMat(dayLaminate('rackback','#aab7a6'),'#faf4dc'):wall);
    for(const x of [-.73,.73])b(g,x,.96,.06,.054,1.93,.40,chroma?cp.hardware:day?'#726e6c':'#5a4a57').rotation.z=x*.02;
    for(let shelf=0;shelf<4;shelf++){
     const y=.23+shelf*.40;
     b(g,0,y,.18,1.54,.06,.49,rack);
     b(g,.02,y,.438,1.51,.039,.014,day?'#747a71':'#67565b');
     for(let i=0;i<6;i++){
      const x=-.62+i*.237+(rnd()-.5)*.045,h=.15+rnd()*.14,z=.19+rnd()*.073,k=(shelf*7+i)%4,col=(day?['#829991','#bd8a77','#cab079','#a8b391','#c0a98c','#9c939c']:pal)[(shelf*3+i+m.id.charCodeAt(0))%pal.length];
      if(k===0){b(g,x,y+h/2+.034,z,.17,h,.13,col).rotation.z=(rnd()-.5)*.12;b(g,x,y+h*.6+.034,z+.068,.12,.038,.008,'#b6a68f');tally('carton');}
      else if(k===1){cy(g,x,y+h*.43+.034,z,.115,h*.86,.115,col);cy(g,x,y+h*.93+.034,z,.048,h*.20,.048,'#aaa19c');tally('bottle');}
      else if(k===2){cy(g,x,y+h*.35+.034,z,.148,h*.7,.148,col);cy(g,x,y+h*.70+.034,z,.151,.018,.151,'#a79b89');tally('tin');}
      else {const a=e(g,x,y+h*.45+.034,z,.158,h*.9,.127,col);a.rotation.z=(rnd()-.5)*.20;tally('packet');}
     }
     for(const x of [-.49,.49]){b(g,x,y-.014,.449,.105,.031,.012,'#bdaa91');tally('price ticket');}
    }
   }else if(m.type==='warm practical'){
    cy(g,0,.19,0,.026,.40,.026,'#5b4754');
    const sh=new T.Mesh(new T.CylinderGeometry(.105,.27,.16,15,1,true),mat(chroma?cp.practical:day?'#b88968':'#80666a'));sh.rotation.z=.055;g.add(sh);
    e(g,0,-.079,0,.26,.065,.26,new T.MeshBasicMaterial({color:'#ffe3a9'}));
    const lamp=new T.SpotLight(chroma?'#ffd794':'#ffe0aa',chroma?17:14,6.2,.68,.68,1.6);lamp.position.set(0,-.09,0);lamp.target.position.set(m.id==='key-lamp'?.23:0,-1.65,.64);g.add(lamp,lamp.target);
   }else if(m.type==='paper bag'){
    const a=b(g,0,.15,0,.233,.30,.19,mapMat(planksHD(),'#bda482'));a.rotation.z=-.045;
    b(g,0,.31,0,.24,.041,.196,'#ab8a6d');b(g,0,.334,0,.195,.006,.145,'#483846');
   }else if(m.type==='produce crate'){
    b(g,0,.093,0,.72,.18,.50,chroma?mapMat(dayLaminate('produce-terracotta','#c57d54'),'#eeddc6'):rack);for(let i=0;i<10;i++){e(g,-.28+(i%5)*.133,.215+(.032*rnd()),-.19+Math.floor(i/5)*.20,.124,.102,.122,pal[i%3]);tally('produce');}
   }else if(m.type==='receipt roll'){const a=cy(g,0,.057,0,.09,.099,.09,'#d7c8ae');a.rotation.z=Math.PI/2;}
   else if(m.type==='checkout divider'){b(g,0,.028,0,.26,.054,.052,'#827781');}
   else if(m.type==='cooler'){
    b(g,0,1.10,0,1.35,2.2,.40,trim);for(const x of [-.32,.32]){b(g,x,1.19,.238,.55,1.64,.052,day?'#91b6b7':'#6c8991');b(g,x+.18,1.24,.271,.025,.29,.019,'#9d9b94');}b(g,0,2.11,.24,1.21,.13,.077,'#9b8872');
   }else if(m.type==='entry mat')b(g,0,0,0,.94,.015,.59,trim);
   else if(m.type==='aisle sign'){b(g,0,0,0,.82,.26,.063,chroma?cp.checkoutAccent:'#81747b').rotation.z=.05;b(g,0,0,.035,.46,.05,.01,'#b9ad99');}
 }
 const motes=new T.Group();motes.position.set(.18,1.79,-.65);root.add(motes);
 for(let k=0;k<19;k++){const a=rnd()*Math.PI*2,r=.13+rnd()*.57;const m=e(motes,Math.cos(a)*r,rnd()*.62-.31,Math.sin(a)*r,.005,.005,.005,new T.MeshBasicMaterial({color:'#f5dbac',transparent:true,opacity:.48,depthWrite:false}));m.userData.h=m.position.y;}
 if(Object.keys(used).length<12||Object.values(used).reduce((a,b)=>a+b,0)<20||used['warm practical']!==2||new Set(marks.map(m=>m.layer)).size!==3)throw Error('Layout bible inventory gate');
 return {motes,used};
}

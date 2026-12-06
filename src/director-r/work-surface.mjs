// Screen-space blocking for the medium/establish work-surface view only.
// Face dimensions under viewBox 280x365, measured from the existing SVG head group.
const BAKER_HEAD={x:77.47,y:47.02,w:133.14,h:120.11};
const W=540;
export function workSurface({faceShare=.20,cartonScale=.94}={}) {
 if(!Number.isFinite(faceShare)||faceShare<.18||faceShare>.24)throw Error('工作台中景人物脸宽比例必须为 18%–24%');
 if(!Number.isFinite(cartonScale)||cartonScale<.75||cartonScale>1.05)throw Error('关键纸盒宽度须在 0.75–1.05 个脸宽');
 const faceWidth=W*faceShare;
 const scale=faceWidth/BAKER_HEAD.w;
 const cast={x:30,y:340,width:280*scale,height:365*scale};
 const shoulder=[cast.x+166*scale,cast.y+174*scale];
 const deskOffset=27;
 const carton=[385,604],gate=[211,495];
 const fingers=[gate[0],gate[1]-9];
 const reach=faceWidth*1.03;
 const gap=Math.hypot(fingers[0]-shoulder[0],fingers[1]-49-shoulder[1]);
 if(gap>reach)throw Error('按人物比例，手够不到挡片顶端');
 return {
   gate,arm:shoulder,fingers,reach,carton,cartonScale:(faceWidth*cartonScale)/100,
   path:{start:[188,480],rampEnd:[336,563],rest:[385,613]},
   heroAt:[273.5,607],heroWidth:191,deskOffset,cast,
   ratio:{faceWidth,faceShare,cartonWidth:faceWidth*cartonScale,cartonFaceRatio:cartonScale,reachLimit:reach}
 };
}

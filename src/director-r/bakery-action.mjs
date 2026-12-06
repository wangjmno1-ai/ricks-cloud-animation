const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function bakeryAction({fps,duration,signal,layout}){
 if(!Number.isInteger(signal.liftFrom)||signal.liftFrom<0||signal.liftFrom+35>=duration||
    typeof signal.stocked!=='boolean'||(signal.missOffset!=null&&(!Number.isFinite(signal.missOffset)||Math.abs(signal.missOffset)>85)))throw Error('invalid cookie tray state');
 const {start,rampEnd,rest}=layout.path;
 const step=fps/24, aim=[layout.fingers[0]+(signal.missOffset??0),layout.fingers[1]];
 let release=null,settle=null,gripped=false,gate=0,returnFrom=null,returnHeight=0;
 return Array.from({length:duration},(_,f)=>{
  const reach=smooth((f-(signal.liftFrom-17*step))/(17*step));
  const lift=smooth((f-signal.liftFrom)/(13*step));
  const withdraw=smooth((f-signal.liftFrom-57*step)/(12*step));
  const fingers=[layout.arm[0]+(aim[0]-layout.arm[0])*reach,layout.arm[1]+(aim[1]-layout.arm[1])*reach+21*Math.sin(Math.PI*reach)-49*lift];
  if(withdraw===0&&lift<.11&&Math.hypot(fingers[0]-layout.fingers[0],fingers[1]-layout.fingers[1])<=5)gripped=true;
  if(withdraw>0&&returnFrom===null){returnFrom=f;returnHeight=gate;gripped=false;}
  if(gripped)gate=Math.min(1,Math.max(0,(layout.fingers[1]-fingers[1])/49));
  if(withdraw>0){
   gate=returnHeight*(1-smooth((f-returnFrom)/(12*step)));
   fingers[0]+=(layout.arm[0]-fingers[0])*withdraw;
   fingers[1]+=(layout.arm[1]-fingers[1])*withdraw;
  }
  // Only actual grip can lift the stop. Once released, its hinge returns it to its seat.
  if(release===null&&signal.stocked&&gripped&&gate>=.79)release=f;
  const time=release===null?0:(f-release)/fps;
  const sm=.68, free=Math.max(0,time-sm);
  const a=Math.min(1,(time/sm)**1.35), b=Math.min(1,free/.37);
  const x=start[0]+(rampEnd[0]-start[0])*a+(rest[0]-rampEnd[0])*(1-(1-b)**2),y=start[1]+(rampEnd[1]-start[1])*a+(rest[1]-rampEnd[1])*b*b;
  const land=release!==null&&free>=.37;
  if(land&&settle===null)settle=f;
  const age=settle===null?0:(f-settle)/fps;
  const bounce=land&&age<.18?9*Math.abs(Math.sin(Math.PI*age/.18))*(1-age/.18):0;
  return {f,gate,seated:gate<.001,gripped,fingers,departed:release!==null,received:land&&age>=.18,
   ball:{x,y:y-bounce,visible:signal.stocked,spin:360*a+84*b},
   cup:{x:layout.carton[0],y:layout.carton[1],visible:true},settleFrame:settle};
 });
}

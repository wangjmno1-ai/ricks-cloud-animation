const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export const CANDY_TARGETS=Object.freeze({button:[200,509],outlet:[274,508],cup:[289,662]});
export function candyAction({fps,duration,signal}){
 if(!signal||signal.kind!=='candy-dispenser'||!Number.isInteger(signal.pressFrom)||signal.pressFrom<0||
   signal.pressFrom+7>=duration||!Number.isInteger(signal.feedDelay)||signal.feedDelay<0||
   typeof signal.loaded!=='boolean')throw Error('invalid candy action configuration');
 let armed=null;
 const samples=Array.from({length:duration},(_,f)=>{
  const compression=smooth((f-signal.pressFrom)/7)*(1-smooth((f-signal.pressFrom-9)/10));
  if(armed===null&&compression>.95)armed=f;
  const tau=armed===null?-1:(f-armed-signal.feedDelay)/fps;
  const departed=signal.loaded&&tau>=0;
  const t=Math.max(0,tau);
  // One deterministic prop path; the cup collision clips the ball to the receiving height.
  const y=Math.min(662,508+850*t*t);
  const x=274+(289-274)*(y-508)/154;
  const received=departed&&y>=662;
  return {f,stocked:signal.loaded,compression,departed,received,ball:{x,y,visible:departed},cup:{x:289,y:663,visible:true}};
 });
 return samples;
}

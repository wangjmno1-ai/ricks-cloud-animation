/** Action sample -> camera. Input is observed animation state, never its title or timestamp. */
export function actionCamera({fps,samples,readSeconds=.65}){
 if(!Number.isInteger(fps)||fps<12||!Array.isArray(samples))throw Error('invalid action camera input');
 const readFrames=Math.ceil(fps*readSeconds);
 if(readFrames<1)throw Error('visible result hold required');
 let phase='button',visibleRun=0;
 const shots=samples.map((state,f)=>{
  let target=null;
  if(state.f!==f)throw Error('need a contiguous frame trace');
  if(phase==='button'&&state.departed&&state.ball?.visible)phase='follow-prop';
  if(phase==='follow-prop'&&state.received&&state.cup?.visible&&state.ball?.visible)phase='show-result';
  if(phase==='show-result'){
   visibleRun=state.cup?.visible&&state.ball?.visible&&state.received?visibleRun+1:0;
   if(visibleRun>readFrames)phase='reaction';
  }
  if(phase==='follow-prop'&&state.ball?.visible) target={x:state.ball.x,y:state.ball.y};
  if(phase==='show-result')target={x:state.cup.x,y:state.cup.y};
  return {f,phase,target,readFrames:phase==='reaction'?readFrames:visibleRun};
 });
 return {readFrames,shots,cuts:shots.filter((s,i)=>i===0||s.phase!==shots[i-1].phase).map(({f,phase})=>({f,phase}))};
}

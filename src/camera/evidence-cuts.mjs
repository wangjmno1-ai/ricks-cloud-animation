// Adds an evidence and reaction beat around a verified event, never guesses from a caption.
export function applyEvidenceCuts(plan, events, {fps}){
 if(!Number.isInteger(fps)||fps<=0)throw Error('positive integer fps required');
 const frame=(s)=>Math.ceil(s*fps-1e-8);
 const patches=[];
 for(const e of events){
  if(!e.label||e.visible!==true||!e.proofTarget||!e.reactionTarget)continue;
  if(![e.visibleAt,e.visibleUntil,e.reactionAt,e.reactionUntil].every(Number.isFinite))continue;
  // An insert of a manipulated object needs a registered visible support window.
  // A color change alone is not enough if framing hides the physical cause.
  const k=e.support;
  if(e.requiresSupport&&(!k?.verified||!['grip','surface'].includes(k.kind)||![k.from,k.to].every(Number.isFinite)||k.to<=k.from))continue;
  const proof=frame(e.requiresSupport?Math.max(e.visibleAt,k.from):e.visibleAt);
  const endVisible=frame(e.requiresSupport?Math.min(e.visibleUntil,k.to):e.visibleUntil);
  const reaction=Math.max(proof+Math.ceil((e.minHold??.65)*fps),frame(e.reactionAt));
  const end=frame(e.reactionUntil);
  if(reaction>endVisible||end<=reaction||end>frame(plan.at(-1).to)||proof<frame(plan[0].from))continue;
  if(patches.some(p=>proof<p.end&&end>p.proof))throw Error('overlapping evidence events');
  patches.push({...e,proof,reaction,end});
 }
 if(!patches.length)return plan;
 const byFrame=new Set([...plan.flatMap(p=>[frame(p.from),frame(p.to)]),...patches.flatMap(p=>[p.proof,p.reaction,p.end])]);
 const boundaries=[...byFrame].sort((a,b)=>a-b);
 const out=[];
 for(let i=0;i<boundaries.length-1;i++){
  const f=boundaries[i],to=boundaries[i+1]/fps;
  const original=plan.find(p=>frame(p.from)<=f&&f<frame(p.to));
  if(!original)throw Error('camera plan gap');
  const p=patches.find(p=>p.proof<=f&&f<p.end);
  const shot=!p?{...original,origin:original.origin??original.from}:f<p.reaction?
   {id:p.label+'-proof',kind:'result-evidence',target:p.proofTarget,engine:'H',framing:'insert',transition:'cut',dof:'sharp',origin:p.proof/fps}:
   {id:p.label+'-reaction',kind:'event-reaction',target:p.reactionTarget,engine:'H',framing:'close',transition:'cut',dof:'sharp',origin:p.reaction/fps};
  const prev=out.at(-1);
  if(prev?.id===shot.id)prev.to=to; else out.push({...shot,from:f/fps,to});
 }
 return out;
}

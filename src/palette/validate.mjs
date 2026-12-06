// A lightweight planning gate. This does not grade the rendered art.
export const REQUIRED_ROLES = ['base','secondary','accent','shadow'];
const hex=/^#[0-9a-f]{6}$/i, yt=/^[\w-]{11}$/;
export function deltaE(a,b) {
 const lab = color=>{
  const n = color.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const [r,g,b]=n;
  const f=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;
  const X=f((.4124*r+.3576*g+.1805*b)/.95047),Y=f(.2126*r+.7152*g+.0722*b),Z=f((.0193*r+.1192*g+.9505*b)/1.08883);
  return [116*Y-16,500*(X-Y),200*(Y-Z)];
 };
 const x=lab(a),y=lab(b);return Math.hypot(...x.map((v,i)=>v-y[i]));
}
export function paletteIssues(plan) {
 const issues=[];
 if(!plan||typeof plan!=='object')return ['缺少配色计划'];
 if(plan.version!==1||!plan.look?.trim?.())issues.push('缺少规则版本或场景配色意图');
 if(!Array.isArray(plan.references)||plan.references.length<1||plan.references.some(r=>!yt.test(r?.id??'')||!Number.isFinite(r?.seconds)||r.seconds<0||!r?.observation?.trim?.()))issues.push('参考需包含原片编号、时间和当帧观察');
 const swatches=plan.swatches??{}, objects=plan.objects??{}, roles=plan.roles??{}, keyRoles=new Map();
 for(const role of REQUIRED_ROLES){
  const block=roles[role];
  if(!Array.isArray(block?.keys)||!block.keys.length||!block.purpose?.trim?.()){issues.push('缺少配色用途：'+role);continue;}
  for(const k of block.keys){
   if(keyRoles.has(k))issues.push('同一色卡不能同时承担多个类别：'+k);
   keyRoles.set(k,role);
   if(!hex.test(swatches[k]??''))issues.push('色值缺失或无效：'+k);
   const o=objects[k];
   if(!o?.object?.trim?.()||!['foreground','action','background'].includes(o.layer)||o.role!==role)issues.push('色卡未绑定实物、空间层或类别不一致：'+k);
  }
 }
 for(const k of Object.keys(swatches))if(!keyRoles.has(k))issues.push('无视觉用途的色卡：'+k);
 if(!Array.isArray(plan.shots)||plan.shots.length<2)issues.push('至少登记一个宽景和一个动作/道具镜头');
 else {
  const seen=new Set();
  for(const shot of plan.shots){
   const frame=shot?.frame;
   if(!Number.isInteger(frame)||frame<0||seen.has(frame)||!shot.focus?.trim?.()||!Array.isArray(shot.visible)||!shot.visible.length){issues.push('镜头缺少唯一帧号、内容焦点或可见色卡');continue;}
   seen.add(frame);
   if(!shot.visible.includes(shot.background)||shot.visible.some(k=>!keyRoles.has(k)))issues.push('登记未分配的颜色或未登记可见背景：'+frame);
   if(!Number.isFinite(shot.accentAreaMax)||shot.accentAreaMax<=0||shot.accentAreaMax>.20)issues.push('点色面积上限需 ≤20%（计划值）：'+frame);
  }
  const wide=plan.shots.find(x=>x?.frame===plan.shots[0]?.frame);
  if(wide&&Array.isArray(wide.visible)){
   const base=wide.visible.filter(k=>keyRoles.get(k)==='base'&&hex.test(swatches[k]));
   const supporting=wide.visible.filter(k=>keyRoles.get(k)==='secondary'&&hex.test(swatches[k]));
   if(!base.some(a=>supporting.some(b=>deltaE(swatches[a],swatches[b])>=18)))issues.push('宽景主色与辅助色过于接近，先拆开大色块，不要只加亮');
   if(!wide.visible.some(k=>keyRoles.get(k)==='accent'))issues.push('宽景缺少定位视线的小点色');
  }
 }
 return issues;
}
export function requirePalettePlan(plan) {
 const issues=paletteIssues(plan);
 if(issues.length)throw Error('PALETTE_GATE\n'+issues.map(x=>'- '+x).join('\n'));
 return plan;
}

// Color arrives on the scene sheet. Location names and lighting modes must never provide a fallback hue.
const roles=['wall','far','floor','front','work','edge','accent','shade','key','fill'];
const HEX=/^#[0-9a-f]{6}$/i;
const unit=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1;
const xy=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n));
const text=x=>typeof x==='string'&&x.trim().length>=2;
const knownFixtures=new Set(['junction-lamp','mint-task-lamp']);
export function resolveSceneColor(scene){
 const pal=scene.palette,l=scene.light,label=scene.id;
 if(!pal||!text(scene.colorIntent))throw Error(label+'：必须写独立色卡和配色依据；没有默认值');
 for(const k of roles)if(!HEX.test(pal[k]??''))throw Error(label+'：色卡没填 '+k+'；没有默认值');
 if(new Set(roles.slice(0,8).map(k=>pal[k].toLowerCase())).size<3)throw Error(label+'：环境必须可区分主、次、影');
 if(!l||!['day','practical'].includes(l.mode)||!text(l.keySource)||!text(l.fillSource))throw Error(label+'：主光、补光来源必填');
 if(![l.ambient,l.keyInitial,l.keyActive,l.fillInitial,l.fillAfterKey].every(unit)||!xy(l.keyOrigin)||!xy(l.fillOrigin)||!xy(l.poolCenter))throw Error(label+'：光强和落点必须显式填写');
 if(!Number.isFinite(l.fillDelaySec)||l.fillDelaySec<0||l.fillDelaySec>6)throw Error(label+'：补光状态延迟必填');
 if(l.mode==='practical'&&!knownFixtures.has(l.fixture))throw Error(label+'：实景灯具必须显式选择');
 if(l.mode==='day'&&l.fixture!=null)throw Error(label+'：日光模式不挂自动台灯');
 return {palette:Object.fromEntries(roles.map(k=>[k,pal[k]])),intent:scene.colorIntent,channels:{
  mode:l.mode,ambient:l.ambient,key:l.keyInitial,keyActive:l.keyActive,fill:l.fillInitial,
  fillAfterKey:l.fillAfterKey,fillDelaySec:l.fillDelaySec,origin:[...l.keyOrigin],fillOrigin:[...l.fillOrigin],
  poolCenter:[...l.poolCenter],fixture:l.fixture??null,keySource:l.keySource,fillSource:l.fillSource
 }};
}

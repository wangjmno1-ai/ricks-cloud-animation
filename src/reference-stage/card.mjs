export function validateReferenceStage(card){
 const has=(x,len)=>Array.isArray(x)&&x.length===len&&x.every(Number.isFinite);
 if(!card?.basis?.videoId || card.basis.seconds.length < 2 ||
    !card.basis.seconds.includes(card.basis.targetSeconds))throw Error('来源和双机位必填');
 for(const p of ['window','sofa','plant','leftTable','rightCorner','rug'])if(!has(card.layout?.[p],3))throw Error('缺站位: '+p);
 if(!(card.layout.sofaWidthScale>0)||card.layout.rightCorner[0]<=card.layout.sofa[0]||card.layout.leftTable[0]>=card.layout.sofa[0])throw Error('无效家具关系');
 for(const p of ['wall','curtain','sofaBack','sofaSeat','sofaBase','rugBase','rugBorder','floor'])if(!/^#[0-9a-f]{6}$/i.test(card.palette?.[p]))throw Error('缺独立本色: '+p);
 if(card.screenTones)for(const p of ['curtain','sofaSeat','sofaBack','sofaEdge']){
  const sw=card.screenTones[p];
  if(!sw||sw.sourceSeconds!==card.basis.targetSeconds||!has(sw.roi,4)||sw.roi[0]>=sw.roi[2]||sw.roi[1]>=sw.roi[3]||
   !['mid','shade','lit'].every(n=>/^#[0-9a-f]{6}$/i.test(sw[n])))throw Error('无效成片色阶: '+p);
 }
 const q=card.daylight;
 if(!q||!has(q.patchCenter,3)||!has(q.patchSize,2)||q.patchOpacity<0||q.patchOpacity>1||!/^#[0-9a-f]{6}$/i.test(q.tint))throw Error('需提供局部光区');
 const c=card.camera;
 if(!c||!has(c.pos,3)||!has(c.look,3)||c.pos[1]<=c.look[1]||!(c.fov>15&&c.fov<100))throw Error('无效参考机位');
 return card;
}

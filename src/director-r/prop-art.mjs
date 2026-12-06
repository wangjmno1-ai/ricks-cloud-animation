export const PROP_ART=Object.freeze({
 id:'cartoon-silhouette-v1', shape:'识别结构可夸张，不描写实轮廓', tones:'2–4 块主要色面，薄边少量',
 textures:false, fineGrain:false, pbrGloss:false, geometryFallback:false, review:'pending-phone-scale'
});
export function resolvePropArt(input){
 if(input===undefined||input===PROP_ART.id)return PROP_ART;
 if(input?.id===PROP_ART.id&&Object.keys(input).every(key=>key==='id'||['textures','fineGrain','pbrGloss','geometryFallback'].includes(key)&&input[key]===false))return PROP_ART;
 throw Error('道具仅允许卡通剪影：不能启用写实纹理、细颗粒、写实金属高光或几何占位');
}
// Reject readily detectable violations. Artistic readability remains a manual frame check.
export function assertCartoonSvg(xml,id){
 if(!/<svg\b/i.test(xml)||!/<(?:path|polygon|rect|circle|ellipse)\b/i.test(xml)
    ||/<(?:image|feTurbulence|feSpecularLighting|feDiffuseLighting|foreignObject)\b/i.test(xml)){
  throw Error('道具不是合格的矢量卡通资产（照片或写实滤镜退回）：'+id);
 }
}

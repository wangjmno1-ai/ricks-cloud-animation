// Story events drive both cuts and visible/audio feedback. Failed scans never beep.
export const FPS=16, seconds=17.5, successAt=13.05;
export const beats=[
 {id:'first-pass',from:0,to:3.6,caption:'我在自助结账机上扫了一根葱。\n没响。'},
 {id:'second-pass',from:3.6,to:7,caption:'翻了个面，又扫了一遍。\n还是没响。'},
 {id:'find',from:7,to:9.3,caption:'店员看了一眼，掀开了卷起的葱叶。'},
 {id:'reveal',from:9.3,to:11.85,caption:'条码就藏在底下。'},
 {id:'scan',from:11.85,to:14.2,caption:'她往前一递。滴！'},
 {id:'punch',from:14.2,to:17.5,caption:'买根葱，还得给它亮身份证。'},
] as const;
export const beatAt=(t:number)=>beats.find(x=>t<x.to)??beats[beats.length-1];

// Test-verified on-screen feedback and reaction marks, in seconds.
export const checkoutProofEvents=[{label:'scan-success',visible:true,visibleAt:successAt,visibleUntil:seconds,
 reactionAt:successAt,reactionUntil:15.45,minHold:.75,proofTarget:'scanner',reactionTarget:'customer',
 requiresSupport:true,support:{kind:'surface',verified:true,from:12.98,to:seconds}}] as const;

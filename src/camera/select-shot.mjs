// Thin local adapter. It selects the painted-mode upstream functions from semantic beats;
// no Minecraft camera recipes or scene-specific keyframes are used.
export function selectCamera(beat,{first=false,last=false}={}){
 const line=beat.caption??'';
 const proof=/(条码|标签|字样|证据|标记|细节).{0,7}(藏|露|显|写|就在|特写)|(?:藏|露出|显示).{0,6}(条码|标签|字样|证据|标记)/u.test(line);
 const handoff=/(店员|两人|工作人员|交给|递给).{0,20}(掀|拿|接|递|托|给)/u.test(line);
 const action=/(扫|翻|往前一递|拿起|碰到|按下|放上|拧|按住)/u.test(line);
 const kind=first?'establish':proof?'evidence-insert':last?'payoff':handoff?'interaction':action?'hand-action':'hold';
 const engine=['establish','payoff','interaction'].includes(kind)?'G':'H';
 const framing=kind==='establish'||kind==='payoff'?'wide':kind==='evidence-insert'?'insert':'medium';
 return {id:beat.id,from:beat.from,to:beat.to,kind,engine,framing,
   transition:first?'start':'cut',dof:framing==='insert'?'thin-lens-12':'sharp'};
}
export function buildCameraPlan(beats){return beats.map((b,i)=>selectCamera(b,{first:i===0,last:i===beats.length-1}));}

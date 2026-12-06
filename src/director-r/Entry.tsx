import React,{useMemo} from 'react';
import {DepthWorld} from './DepthWorld';
import {BakeryPropAction} from './BakeryMotion';
import {Composition,staticFile,useCurrentFrame} from 'remotion';
import {compileStory,atFrame} from './rules.mjs';
import defaultStory from '../../examples/director-r-seven-skills.json';
const W=540,H=960;
type Props={story:typeof defaultStory};
function Asset({item,bright=1}:any){
 const [x,y]=item.at;const seg=item.crop.split(' ').map(Number);const h=item.width*seg[3]/seg[2];
 return <svg x={x-item.width/2} y={y-h} width={item.width} height={h} viewBox={item.crop} style={{filter:'brightness('+bright+')'}}>
  <image href={staticFile('director-r/props/'+item.asset+'.svg')} width="300" height="250"/>
 </svg>;
}
function CandyMotion({state}:any){
 const {s,actionSample:m,cue}=state;const c=s.palette;
 const [cx,cy,z]=cue.phase==='follow-prop'?[m.ball.x,m.ball.y,1.94]
  :cue.phase==='show-result'?[m.cup.x,648,1.96]
  :cue.phase==='reaction'?[192,482,1.20]:[265,473,1.05];
 const labels:any={button:'等出糖', 'follow-prop':'跟着糖果', 'show-result':'确认落进杯里',reaction:'切回人物'};
 return <svg width={W} height={H} viewBox="0 0 540 960" xmlns="http://www.w3.org/2000/svg">
 <rect width={W} height={H} fill={c.far}/>
 <g transform={`translate(270 480) scale(${z}) translate(${-cx} ${-cy})`}>
 <path d="M0 0H540V683H0Z" fill={c.wall}/>
 <path d="M0 0H540V122L0 145Z" fill={c.front}/>
 <path d="M0 163L540 137V158L0 182Z M0 233L540 205V226L0 253Z M0 298L540 269V288L0 318Z M0 370L540 342V363L0 390Z M0 441L540 408V428L0 458Z" fill={c.far} opacity=".24"/>
 <path d="M358 184L499 170V331L358 352Z" fill={c.front}/>
 <path d="M372 197L487 183V318L372 335Z" fill="#86c7df"/>
 <path d="M371 266L489 247 M430 189V329" stroke="#487ba1" strokeWidth="7"/>
 <path d="M32 567H499L540 743V960H0V736Z" fill={c.floor}/>
 <path d="M25 628L499 593 569 700 0 740Z" fill={c.edge} stroke={c.front} strokeWidth="5"/>
 <path d="M0 739 569 700V960H0Z" fill={c.work} stroke={c.front} strokeWidth="5"/>
 <path d="M16 778 524 747 M16 877 526 838" stroke={c.front} strokeOpacity=".60" strokeWidth="7"/>
 <path d="M0 940L540 907V960H0Z" fill={c.front}/>
 <image href={staticFile('director-r/characters/'+s.actor.asset+'.svg')} x="40" y="378" width="183" height="228"/>
 <path d="M310 343l75-14 11 12v155l-13 16-72 7z" fill="#4a4869" stroke="#313155" strokeWidth="5"/>
 <path d="M370 344l19-3v158l-18 8z" fill="#767397"/>
 <image href={staticFile('director-r/props/candy-machine.svg')} x="171" y="285" width="224" height="235"/>
 {m.stocked&&<g fill="#eea571" stroke="#694264" strokeWidth="2">
  <circle cx="265" cy="356" r="10"/><circle cx="287" cy="373" r="10"/><circle cx="306" cy="351" r="10"/><circle cx="321" cy="376" r="9"/>
 </g>}
 <ellipse cx="285" cy="660" rx="43" ry="20" fill="#6f526e" opacity=".44"/>
 <path d="M253 612Q290 627 325 611L314 681Q286 695 263 684Z" fill="#9ccccd" stroke="#3f5f7b" strokeWidth="4"/>
 <ellipse cx="289" cy="612" rx="37" ry="13" fill="#79aeb9" stroke="#4a6983" strokeWidth="4"/>
 <path d="M270 628 279 679" fill="none" stroke="#dfebe5" strokeWidth="4" strokeLinecap="round"/>
 <path d="M245 500Q272 518 301 501L300 515Q271 535 246 517Z" fill="#573855"/>
 <ellipse cx="200" cy="509" rx="14" ry="9" fill="#643d66"/>
 <ellipse cx="200" cy={503+6*m.compression} rx="12" ry="7" fill="#ffb479"/>
 <path d={`M151 520 Q156 544 ${184+12*m.compression} ${511-4*m.compression}`} stroke="#513752" strokeWidth="15" fill="none" strokeLinecap="round"/>
 <path d={`M151 520 Q156 544 ${184+12*m.compression} ${511-4*m.compression}`} stroke="#887bb0" strokeWidth="11" fill="none" strokeLinecap="round"/>
 <circle cx={185+12*m.compression} cy={511-4*m.compression} r="7" fill="#efcfb2" stroke="#715065" strokeWidth="2"/>
 {s.dressed.map((p:any)=><Asset key={p.id} item={{...p,at:[420,632],width:91}}/>)}
 {m.ball.visible&&<circle cx={m.ball.x} cy={m.ball.y} r="11" fill="#ffab57" stroke="#7e3c53" strokeWidth="3"/>}
 </g>
 <rect x="22" y="24" width="172" height="49" rx="10" fill="#24294d"/>
 <text x="34" y="56" fill="#fff5ed" fontSize="22" fontFamily="sans-serif">{s.label}</text>
 <rect x="156" y="883" width="228" height="48" rx="11" fill="#24294d"/>
 <text x="270" y="914" textAnchor="middle" fill="#fff5ed" fontFamily="sans-serif" fontSize="24">{labels[cue.phase]}</text>
 </svg>;
}
function Film({story}:Props){
 const plan=useMemo(()=>compileStory(story),[story]);
 const state=atFrame(plan,useCurrentFrame());
 if(state.s.stage.depth==='world')return <DepthWorld state={state} fps={plan.fps}/>;
 if(state.s.motion?.kind==='candy-dispenser')return <CandyMotion state={state}/>;
 const {s,beat,focus,p,travel,key,fill,cue,actionSample}=state;
 const isBakery=s.motion?.kind==='cookie-slide';
 const caption=isBakery?(cue?.phase==='follow-prop'?'跟着饼干沿滑槽下来':cue?.phase==='show-result'?'饼干落稳在盒里':cue?.phase==='reaction'?'装好，可以封盒了':key>.4?'店员抬起挡片':'夜班面包坊，准备装盒'):beat.caption;
 const widthShift=isBakery?(focus[0]-270)*.14:0;
 const c=s.palette;const a=s.channels.ambient;const [cx,cy,z]=focus;const zoom=z+.035*p;
 const actor=[s.actor.at[0]+79*travel,s.actor.at[1]+50*travel];
 const isDay=s.channels.mode==='day';
 const faceBrightness=isDay?1:.62+.38*key;
 const cast=s.stage.action?.cast??{x:actor[0]-91,y:actor[1]-125+Math.sin(travel*11)*3*(beat.action==='approach'?1:0),width:182,height:232};
 const dy=s.stage.deskOffset;
 return <div data-workflow="seven-skill-shared-stage" style={{background:c.shade,width:W,height:H,fontFamily:'sans-serif'}}>
 <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
 <defs>
  <radialGradient id="key-pool"><stop stopColor={c.key} stopOpacity=".58"/><stop offset=".58" stopColor={c.key} stopOpacity=".24"/><stop offset="1" stopColor={c.key} stopOpacity="0"/></radialGradient>
  <radialGradient id="cold"><stop stopColor={c.fill} stopOpacity=".48"/><stop offset="1" stopColor={c.fill} stopOpacity="0"/></radialGradient>
  <clipPath id="work"><path transform={`translate(0 ${dy})`} d="M30 544 464 523 527 603 519 734 483 851 58 858 28 669Z"/></clipPath>
 </defs>
 <g transform={`translate(270 480) scale(${zoom}) translate(${-cx} ${-cy})`}>
  <rect x="-60" y="-70" width="660" height="1100" fill={c.far}/>
  <g data-stage="background-space" transform={`translate(${widthShift} 0)`} style={{filter:`brightness(${a+.17*key})`}}>
   <path d="M46 144 493 170 495 612 46 698Z" fill={c.wall}/>
   <path d="M0 4 540 0 541 135 492 172 44 145 0 105Z" fill={c.front}/>
   <path d="M47 692 496 610 574 746 579 1030 -38 1030 -12 787Z" fill={c.floor}/>
   {Array.from({length:9},(_,i)=><path key={i} d={`M48 ${210+47*i} 494 ${224+38*i}`} stroke={c.far} strokeWidth="4"/>)}
   {Array.from({length:9},(_,i)=><path key={i} d={`M${i*49+57} ${691-i*8} ${i*78-67} 1030`} stroke={c.front} strokeWidth="3"/>)}
   <path d="M52 143 68 146 67 697 51 701Z M476 168 493 168 494 612 475 615Z" fill={c.front}/>
   <path d="M57 427 207 415 221 434 61 453Z" fill={c.work} stroke={c.front} strokeWidth="5"/>
   <path d="M71 455 83 449 79 486 72 491Z M175 439 187 439 184 477 176 480Z" fill={c.front}/>
   <rect x="385" y="265" width="72" height="285" rx="22" fill={c.far} stroke={c.accent} strokeWidth="3"/>
   <path d="M399 421H415 M404 266V251H452" fill="none" stroke={c.accent} strokeWidth="4"/>
   <path d="M220 319 298 312V415L221 425Z" fill={c.front}/>
   <path d="M228 329 291 321V406L228 416Z" fill={c.accent}/>
   <path d="M238 394 252 385 263 385 281 347" stroke={c.far} fill="none" strokeWidth="3"/>
  </g>
  <g data-stage="cold-window" transform={`translate(${widthShift} 0)`}>
  <ellipse cx={s.channels.fillOrigin[0]} cy={s.channels.fillOrigin[1]} rx="173" ry="237" fill="url(#cold)" opacity={fill}/>
  {s.setting==='workshop'?<>
   <circle cx="107" cy="301" r="51" fill={c.front} stroke={c.accent} strokeWidth="5" opacity=".77"/>
   <circle cx="107" cy="301" r="43" fill={c.shade} />
   <circle cx="107" cy="301" r="41" fill={c.fill} opacity={fill*.90}/>
   <path d="M69 312Q104 307 146 313M78 325Q106 320 137 325" stroke={c.accent} opacity={fill} fill="none" strokeWidth="2"/>
  </>:<>
   <rect x="61" y="237" width="127" height="125" rx="6" fill={c.front} stroke={c.accent} strokeWidth="5"/>
   <rect x="69" y="245" width="111" height="110" rx="3" fill={c.fill} opacity={isDay?.94:fill}/>
   <path d="M70 309H184M124 243V358" stroke={c.wall} strokeWidth="7"/>
   <path d="M54 366 191 361 199 373 53 379Z" fill={c.work}/>
  </>}
  <circle cx="423" cy="337" r="15" fill={c.fill} opacity={fill*.56}/></g>
  <ellipse cx={actor[0]} cy={actor[1]+102} rx="63" ry="11" fill={c.front} opacity=".54"/>
  <image data-stage="svg-character" x={cast.x} y={cast.y}
    width={cast.width} height={cast.height} href={staticFile('director-r/characters/'+s.actor.asset+'.svg')}
    style={{filter:`brightness(${faceBrightness})`}}/>
  <g data-stage="work-surface" transform={`translate(0 ${dy})`} style={{filter:`brightness(${a+.59*key})`}}>
   <path d="M39 556 468 523 528 618 517 762 495 805 52 879 43 790Z" fill={c.work} stroke={c.front} strokeWidth="5"/>
   <path d="M39 556 468 523 528 618 60 687Z" fill={c.edge} stroke={c.front} strokeWidth="5"/>
   <path d="M59 688 528 622 523 643 61 713Z" fill={c.work} stroke={c.front} strokeWidth="4"/>
   {isBakery?<><path d="M62 686 529 618 521 630 64 700Z" fill={c.edge}/>
    <path d="M510 650 523 642 516 759l-21 46-18 4z" fill={c.front} opacity=".72"/>
    <path d="M69 718l447-63-5 10-440 64z" fill={c.edge} opacity=".55"/></>:null}
   <path d="M63 718 519 653 513 769 494 802 69 871Z" fill={c.far} opacity=".60"/>
   <path d="M75 776 507 708 M75 824 507 752" stroke={c.front} strokeWidth="4"/>
   <path d="M241 746 295 738 M241 792 295 784" stroke={c.edge} strokeWidth="5"/>
  </g>
  <ellipse data-stage="key-pool" cx={s.channels.poolCenter[0]} cy={s.channels.poolCenter[1]+dy} rx="208" ry="137" fill="url(#key-pool)" opacity={isDay?.43:key} clipPath="url(#work)"/>
  {isBakery?<g fill={c.front} opacity={.20+.16*key}>
    <ellipse cx={s.stage.action.carton[0]+7} cy={s.stage.action.carton[1]+61} rx="51" ry="9"/>
    <ellipse cx="315" cy={dy+555} rx="20" ry="6"/><ellipse cx="229" cy={dy+538} rx="20" ry="5"/>
    {s.dressed.map((item:any)=><ellipse key={item.id} cx={item.at[0]+3} cy={item.at[1]-1} rx={item.width*.25} ry="5"/>)}
  </g>:null}
  <g data-stage="environment-props">{s.dressed.map((item:any)=><Asset key={item.id} item={item} bright={a+.48*key}/>)}</g>
  <g data-stage="story-prop-svg"><Asset item={s.hero} bright={a+.56*key}/></g>
  {isBakery&&actionSample?<BakeryPropAction state={state} faceBrightness={faceBrightness} propBrightness={a+.56*key}/>:null}
  {!isDay?<image x={s.channels.origin[0]-24} y={s.channels.origin[1]+18+dy} width="90" height="124" href={staticFile('director-r/props/'+s.channels.fixture+'.svg')} style={{filter:`brightness(${.48+.52*key})`}}/>:null}
  <path d="M-40 792 45 842 88 1025 -41 1025Z" fill={c.front}/>
  <path d="M-12 818 42 850 80 1025" fill="none" stroke={c.accent} strokeOpacity=".34" strokeWidth="4"/>
 </g>
 {caption?<g><rect x="32" y="874" width="476" height="49" rx="10" fill="#182040" opacity=".92"/>
 <text x="270" y="905" fill="#fff5e9" fontSize="26" textAnchor="middle">{caption}</text></g>:null}
 </svg></div>;
}
const def=compileStory(defaultStory);
export const DirectorRoot=()=> <Composition id="RicksDirector" component={Film} width={W} height={H} fps={def.fps} durationInFrames={def.durationInFrames}
 defaultProps={{story:defaultStory}} calculateMetadata={({props})=>{const p=compileStory(props.story);return {fps:p.fps,durationInFrames:p.durationInFrames};}} />;

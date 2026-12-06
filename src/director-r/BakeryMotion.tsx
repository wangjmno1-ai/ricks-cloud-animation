import React from 'react';
import {staticFile} from 'remotion';
// Only action layers go here; no camera, room, scenery, casting, or light definitions.
export function BakeryPropAction({state,faceBrightness,propBrightness}:any){
 const {actionSample:m,cue,s,f}=state;
 const {carton,gate,arm}=s.stage.action;const [cx,cy]=carton;
 const gateY=gate[1]-49*m.gate;
 const [fingerX,fingerY]=m.fingers;
 const boxTransform=`translate(${cx} ${cy}) scale(${s.stage.action.cartonScale}) translate(-389 -610)`;
 const fruit=m.ball;
 return <g data-stage="proof-action">
 <g transform={boxTransform} style={{filter:`brightness(${propBrightness})`}}>
  <image x="338" y="545" width="112" height="142" href={staticFile('director-r/props/'+s.stage.actionArt[0]+'.svg')}/>
 </g>
 <path d={`M${gate[0]-6} ${gateY-8}l17 5v28l-17-5Z`} style={{filter:`brightness(${propBrightness})`}} fill="#d96d77" stroke="#584567" strokeWidth="3"/>
 <g style={{filter:`brightness(${faceBrightness})`}}>
  <path d={`M${arm[0]} ${arm[1]} Q${arm[0]+12} ${arm[1]+11} ${fingerX} ${fingerY}`} stroke="#282341" strokeWidth="19" fill="none" strokeLinecap="round"/>
  <path d={`M${arm[0]} ${arm[1]} Q${arm[0]+12} ${arm[1]+11} ${fingerX} ${fingerY}`} stroke="#de765e" strokeWidth="12" fill="none" strokeLinecap="round"/>
  <circle cx={fingerX} cy={fingerY} r="7.5" fill="#f7f1ec" stroke="#282341" strokeWidth="3"/>
 </g>
 {fruit.visible&&<g transform={`translate(${fruit.x} ${fruit.y}) rotate(${fruit.spin})`} style={{filter:`brightness(${propBrightness})`}}>
  <path d="M2-20Q14-21 20-9L20 9Q15 20 3 20L-10 18Q-22 10-20-4l6-13z" fill="#b36d4d" stroke="#714b61" strokeWidth="3"/>
  <path d="M1-18Q14-18 16-6L15 4Q13 14 0 15L-8 14Q-17 9-17-4l6-11z" fill="#eda663"/>
  <g fill="#8f594d"><circle cx="-7" cy="-8" r="3.2"/><circle cx="7" cy="-4" r="3.7"/><circle cx="3" cy="7" r="3"/><circle cx="-10" cy="4" r="2"/></g>
 </g>}
 <g transform={boxTransform} style={{filter:`brightness(${propBrightness})`}}>
  <image x="338" y="545" width="112" height="142" href={staticFile('director-r/props/'+s.stage.actionArt[1]+'.svg')}/>
 </g>
 </g>;
}

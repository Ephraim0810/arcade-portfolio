import React from 'react'

// All props share the 24-unit coordinate system of the original portrait.
export function Wearable({page}){
 switch(page){
 case 1:return <g className="helmet">
  <path d="M2 6H3V4H4V3H5V2H7V1H10V0H14V1H17V2H19V3H20V4H21V6H22V8H2Z"/>
  <path fill="#ef6018" d="M4 6V4H5V3H7V2H17V3H19V4H20V6Z"/>
  <path fill="#ff9f36" d="M5 6V4H6V3H8V2H16V3H18V6Z"/>
  <path fill="#ffd184" d="M6 4H8V3H10V4H8V5H6ZM11 1H13V6H11Z"/>
  <path fill="#aa3714" d="M10 2H11V6H10ZM13 2H14V6H13Z"/>
  <path fill="#ffb146" d="M3 6H21V7H3Z"/>
  <path className="shine" fill="#fff3cc" d="M4 6H7V7H4Z"/>
 </g>
 case 2:return <g className="visor">
  <path d="M5 8.5H19V12H18V12.5H6V12H5Z"/>
  <path fill="#433340" d="M6 9H18V12H6Z"/>
  <path fill="#1e1722" d="M6 9.5H18V12H6Z"/>
  <path className="code" fill="none" stroke="#ffad59" strokeWidth=".55" d="M10 9.6L8.5 10.6 10 11.6M12.5 9.4L11.5 11.8M14 9.6L15.5 10.6 14 11.6"/>
  <path className="scan" fill="#fff1da" d="M6 9H6.5V12H6Z"/>
 </g>
 case 3:return <g className="phones">
  <path fill="none" stroke="#140e16" strokeWidth="1.8" d="M3 11V5H4V3H6V2H8V1H16V2H18V3H20V5H21V11"/>
  <path fill="none" stroke="#ff9241" strokeWidth=".7" d="M3 11V5H4V3H6V2H8V1H16V2H18V3H20V5H21V11"/>
  {[0,1].map(i=><g key={i} transform={i?'translate(24 0) scale(-1 1)':undefined}>
   <path d="M2 8H6V14H2V13H1V9H2Z"/>
   <path fill="#e4561c" d="M2 9H4V13H2Z"/>
   <path fill="#ffbb6a" d="M2 9H3V12H2Z"/>
  </g>)}
 </g>
 default:return null
 }
}
export function Gesture({page}){
 switch(page){
 case 0:return <g className="wave">
  <path d="M19 21V17H18V15H17V12H19V9H24V10H25V16H24V21Z"/>
  <path fill="#db895c" d="M20 17V16H19V14H18V13H19V14H20V10H24V15H23V17Z"/>
  <path fill="#ffb777" d="M20 10H21V14H20ZM21.5 10H22V13H21.5ZM23 10H24V13H23ZM20 14H23V15H20Z"/>
  <path fill="#534857" d="M20 18H23V21H20Z"/>
  <path fill="#ff9241" d="M20 18H23V18.5H20Z"/>
 </g>
 case 3:return <g className="heart">
  <path fill="#ff8239" d="M18 16H19V15H20V16H21V15H22V16H23V18H22V19H21V20H20V19H19V18H18Z"/>
  <path fill="#ffe0ab" d="M19 16H20V17H19Z"/>
 </g>
 case 4:return <g className="mail">
  <path d="M12 14H24V22H12Z"/>
  <path fill="#ff8f37" d="M12.5 14.5H23.5V21H12.5Z"/>
  <path fill="#fff1da" d="M13 15H23V15.5H22V16H21V16.5H20V17H19V17.5H17V17H16V16.5H15V16H14V15.5H13Z"/>
  <path fill="#ab421d" d="M13 19H14V18.5H15V18H16V18.5H15V19H14V19.5H13ZM23 19H22V18.5H21V18H20V18.5H21V19H22V19.5H23Z"/>
  <path fill="#ecac7b" d="M20 20V18H21V17H23V20Z"/>
 </g>
 default:return null
 }
}

// Tween plain values in viewBox units. The page zoom changes CSS pixel size
// during entry, so no pivot or translation is derived from a DOM rectangle.
export function reactToSection(tl,page,root){
 function track(selector,cx=0,cy=0,initial={}){
  const node=root.querySelector(selector)
  const pose={x:0,y:0,turn:0,s:1,w:1,alpha:1,...initial}
  function draw(){
   const {x,y,turn,s,w,alpha}=pose
   node.setAttribute('transform','translate('+(cx+x)+' '+(cy+y)+') rotate('+turn+') scale('+(s*w)+' '+s+') translate('+(-cx)+' '+(-cy)+')')
   node.setAttribute('opacity',alpha)
  }
  draw()
  return (vars,at)=>tl.to(pose,{...vars,onUpdate:draw},at)
 }
 const head=track('.pose',12,15)
 const settle=()=>head({turn:0,y:0,duration:.36,ease:'power2.inOut'})
 switch(page){
 case 0:{
  const hand=track('.wave',21,20,{y:14,turn:20})
  hand({y:0,turn:0,duration:.34,ease:'back.out(1.25)'})
  hand({turn:-10,duration:.2,yoyo:true,repeat:3,ease:'sine.inOut'})
  hand({y:14,duration:.34,ease:'power2.in'})
  head({turn:-5,y:-.25,duration:.3},.08)
  head({turn:0,y:0,duration:.36},1.06)
  break
 }
 case 1:
  track('.helmet',0,0,{y:-3,alpha:0})({y:0,alpha:1,duration:.32,ease:'power2.in'})
  head({y:.75,duration:.11});settle()
  track('.shine')({x:13,alpha:0,duration:.54,ease:'steps(13)'},.52)
  break
 case 2:
  track('.visor',12,10,{w:.1,alpha:0})({w:1,alpha:1,duration:.26})
  track('.code',0,0,{alpha:0})({alpha:1,duration:.25,ease:'steps(2)'})
  track('.scan')({x:11.5,alpha:0,duration:.66,ease:'steps(23)'},.22)
  head({turn:3,duration:.3},.2);settle()
  break
 case 3:{
  track('.phones',0,0,{y:-2,alpha:0})({y:0,alpha:1,duration:.22})
  head({turn:-5,y:.35,duration:.24});head({turn:4,y:-.25,duration:.24})
  head({turn:-4,y:.3,duration:.24});settle()
  const heart=track('.heart',20.5,17.5,{s:.2,alpha:0})
  heart({s:1,alpha:1,duration:.22},.23)
  heart({s:1.2,y:-.5,duration:.21,yoyo:true,repeat:3},.45)
  break
 }
 case 4:
  head({turn:5,y:.45,duration:.24})
  track('.mail',21,19,{x:5,y:9,turn:16})({x:0,y:0,turn:0,duration:.54,ease:'back.out(1.25)'},.1)
  settle()
  break
 case 5:
  head({y:-.5,duration:.18});head({y:.55,duration:.17});settle()
  track('.glint')({x:1,duration:.22,yoyo:true,repeat:1},.42)
  break
 }
}

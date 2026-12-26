import {Wearable,Gesture,reactToSection} from './Reactions'
import React,{useEffect,useRef,useLayoutEffect} from 'react'
import gsap from 'gsap'

export default function Player({open,page,replies,take}){
 const face=useRef(),eyes=useRef(),button=useRef()
 const chatting=page===5
 useLayoutEffect(()=>{
  button.current.querySelectorAll(".pose,.glint").forEach(node=>node.removeAttribute("transform"))
  if(page<0)return
  const mm=gsap.matchMedia()
  mm.add('(prefers-reduced-motion:no-preference)',()=>{
   const timeline=gsap.timeline({delay:.17})
   reactToSection(timeline,page,button.current)
  },button)
  return ()=>mm.revert()
 },[page,take])
 useLayoutEffect(()=>{
  if(!chatting||replies<2||matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const ctx=gsap.context(()=>{
   gsap.fromTo('.smile',{scaleY:1},{scaleY:2.15,svgOrigin:'12 13',duration:.095,ease:'steps(2)',repeat:7,yoyo:true})
  },button)
  return ()=>ctx.revert()
 },[replies])
 useEffect(()=>{
  const mm=gsap.matchMedia()
  mm.add('(prefers-reduced-motion:no-preference) and (pointer:fine)',()=>{
   const x=gsap.quickTo(face.current,'x',{duration:.32}),y=gsap.quickTo(face.current,'y',{duration:.32})
   function move(e){
    const dx=e.clientX/innerWidth*2-1,dy=e.clientY/innerHeight*2-1
    x(dx*.68); y(dy*.42)
    eyes.current.setAttribute('transform','translate('+dx*.55+' '+dy*.35+')')
   }
   window.addEventListener('pointermove',move)
   return ()=>window.removeEventListener('pointermove',move)
  })
  return ()=>mm.revert()
 },[])
 return <button ref={button} className="player" data-pose={page} onClick={open} aria-label="Talk to my digital twin">
 <svg viewBox="0 0 24 36" shapeRendering="crispEdges" aria-hidden="true">
 <g fill="#110f19">
 <path d="M6 22h12v5H6z"/>
 {[0,1].map(side=><g key={side} transform={side?'translate(24 0) scale(-1 1)':undefined}>
  <g className={side?'leg right':'leg left'}>
   <path d="M6 23h5v13H3v-3h3z"/>
   <path fill="#373444" d="M7 23h3v8H7z"/>
   <path fill="#575162" d="M7 24h1v5H7z"/>
   <path fill="#ff722b" d="M6 32h4v2H4v-1h2z"/>
   <path fill="#ffe6be" d="M4 34h6v1H4zm3-2h2v1H7z"/>
  </g>
 </g>)}
 <g className="torso"> <path d="M5 13h14v2h2v2h1v9h-5v-2H7v2H2v-9h1v-2h2z"/>
  <path fill="#272534" d="M6 14h12v2h2v2h1v5h-3v-3h-1v3H7v-3H6v3H3v-5h1v-2h2z"/>
 <path fill="#484454" d="M6 15h3v2h1v5H7v-6H6v5H3v-3h1v-2h2zm9 0h3v1h-1v6h-3v-5h1zm3 1h1v2h1v3h-2z"/>
 <path fill="#ff9740" d="M4 16h2v1H5v2H4zm-1 3h1v2H3zm4-3h1v5H7z"/>
 <path fill="#fff1d9" d="M10 15h4v8h-4zm4 4h2v2h-2z"/>
 <path fill="#ff7823" d="M14.5 19.5h1v1h-1z"/>
 <path fill="#ac8063" d="M10 16h.5v1H10zm.5 1h1v.5h-1zm1 .5h1v1h-1zm1-.5h1v.5h-1zm1-1h.5v1h-.5z"/>
 <path fill="#d28a60" d="M3 23h3v2H3zm15 0h3v2h-3z"/>
 <g ref={face}><g className="pose">
 <Face eyes={eyes}/>
 <g className={chatting?'shades on':'shades'}>
 <path d="M5 9h14v1h-1v1h-1v1h-4v-1h-.5v-1h-1v1H11v1H7v-1H6v-1H5z"/>
 <path fill="#443a48" d="M7 9.5h4v1h-1v1H8v-1H7zm6 0h4v1h-1v1h-2v-1h-1z"/>
 <path className="glint" fill="#ffc080" d="M8 9.5h1v.5H8zm-.5.5h.5v.5h-.5zm7-.5h1v.5h-1zm-.5.5h.5v.5H14z"/>
 </g>
 <Wearable page={page}/></g></g><Gesture page={page}/></g></g></svg></button>
}

export function Face({eyes}){return <>
 <path d="M3 5h1V3h2V2h2V1h4v1h2V1h3v1h2v2h1v1h1v4h-1v4h-2v1h-2v1h-1v1H9v-1H8v-1H6v-1H4V9H3z"/>
 <path fill="#a65b41" d="M5 10h14v2h-2v1h-1v1h-1v1H9v-1H8v-1H7v-1H5z"/>
 <path fill="#d98d60" d="M7 8h10v5h-1v1H8v-1H7zM5 10h1v1H5zm13 0h1v1h-1z"/>
 <path fill="#eda675" d="M7 8h3V7h2V6h2v1h1v1h1v5H7z"/>
 <path fill="#28222c" d="M4 5h1V4h1V3h2V2h4v1h-2v1H9v2H8v1H6v1H4zM10 5h1V4h2V3h2V2h2v1h1v1h-3v1h-3v1h-1v1H9V6h1zM15 5h3V4h1v2h1v2h-2V7h-2V6h-1z"/>
 <path fill="#61403c" d="M5 4h2V3h3v1H8v1H6v1H5zm6 0h2v1h-2zm4-2h2v1h-2z"/>
 <path fill="#ff994f" d="M3 6h1v2H3zm1-2h1v2H4zm1-1h2v1H5zm2-1h2v1H7z"/>
 <path d="M7.5 9V8.5h1V8h2.5v1zm5.5 0V8h2.5v.5h1V9z"/>
 <g className="blink">
 <path fill="#fff3d9" d="M8 9.5h3v2H8zm5 0h3v2h-3z"/>
 <path ref={eyes} d="M9 9.5h1.5v2H9zm5 0h1.5v2H14z"/>
 </g>
 <path className="smile" fill="#592a27" d="M9.5 12.5h1v.5h3v-.5h1v.75h-1v.5h-3v-.5h-1z"/>
</>}

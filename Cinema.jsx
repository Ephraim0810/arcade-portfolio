import React,{useState,useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'
import {ArrowLeft,ArrowRight,ArrowUpRight} from '@phosphor-icons/react'
import {Modal} from './Gallery'

export default function Cinema({entry}){
 const films=entry.films,n=films.length
 const [selected,select]=useState(0),[view,show]=useState(false)
 const stage=useRef(),motor=useRef(),drag=useRef(null),ignore=useRef(false)
 const active=films[selected%n]
 useLayoutEffect(()=>{
  if(!stage.current)return
  const el=stage.current,posters=[...el.children],state={angle:0}
  let target=0,last=0,delta=0,fired=false,lastStep=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const mod=v=>((v%n)+n)%n
  function draw(){
   posters.forEach((poster,i)=>{
    const d=mod(i-state.angle+n/2)-n/2
    const rad=d*Math.PI/2,depth=Math.cos(rad)
    const offset=Math.sin(rad)*116
    poster.style.transform='translate(-50%,-50%) translateX('+offset+'%) translateZ('+((depth-1)*115)+'px) rotateY('+(-d*48)+'deg)'
    poster.style.zIndex=String(10+Math.round(depth*9))
    poster.style.opacity=Math.max(0,Math.min(1,(depth+.85)*1.18))
    poster.style.filter='brightness('+(.59+.41*depth)+')'
    poster.style.pointerEvents=depth<-.35?'none':'auto'
   })
  }
  function go(pos){
   target=Math.round(pos)
   select(mod(target))
   if(el.contains(document.activeElement))posters[mod(target)].focus({preventScroll:true})
   gsap.to(state,{angle:target,ease:'power3.out',duration:reduced.matches?0:.55,overwrite:true,onUpdate:draw})
  }
  function wheel(e){
   if(e.ctrlKey||e.metaKey)return
   const diff=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
   if(!diff)return
   e.preventDefault();e.stopPropagation()
   const now=performance.now()
   if(now-last>145||Math.sign(delta)!==Math.sign(diff)){delta=0;fired=false}
   last=now;delta+=diff*(e.deltaMode?32:1)
   if(fired&&now-lastStep>340&&Math.abs(diff)>=8){delta=diff;fired=false}
   if(Math.abs(delta)>=24&&!fired){fired=true;lastStep=now;go(target+Math.sign(delta))}
  }
  motor.current={step:d=>go(target+d),jump:i=>go(target+mod(i-target+n/2)-n/2),
   start:()=>{gsap.killTweensOf(state);return state.angle},
   move:v=>{state.angle=v;draw()},go}
  draw()
  el.addEventListener('wheel',wheel,{passive:false})
  return ()=>{gsap.killTweensOf(state);el.removeEventListener('wheel',wheel)}
 },[n])
 function down(e){
  if(!e.isPrimary||e.button!==0)return
  ignore.current=false
  drag.current={id:e.pointerId,x:e.clientX,from:motor.current.start(),unit:stage.current.clientWidth*.37}
 }
 function move(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  const dx=d.x-e.clientX
  if(!ignore.current&&Math.abs(dx)<5)return
  if(!ignore.current)stage.current.setPointerCapture(e.pointerId)
  ignore.current=true
  d.distance=dx/d.unit
  motor.current.move(d.from+d.distance)
 }
 function up(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  drag.current=null
  motor.current.go(d.from+(d.distance||0)*1.25)
 }
 if(!active)return <p>{entry.text}</p>
 return <>
 <p>{entry.text}</p>
 <div className="reel" role="region" aria-label="Film picks" aria-roledescription="carousel" onKeyDown={e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();e.stopPropagation();motor.current.step(e.key==='ArrowRight'?1:-1)
 }}>
 <div ref={stage} className="cylinder" data-lenis-prevent onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
 {films.map((f,i)=><button key={f.title} tabIndex={selected===i?0:-1} aria-label={f.title} aria-current={selected===i?'true':undefined} onClick={e=>{
  if(ignore.current&&e.detail)return
  if(i===selected)show(true)
  else motor.current.jump(i)
 }}><img draggable="false" src={f.poster} alt="" width="240" height="356"/></button>)}
 </div>
 <div className="reel-control">
 <button aria-label="Previous film" onClick={()=>motor.current.step(-1)}><ArrowLeft/></button>
 <button className="film-name" aria-live="polite" onClick={()=>show(true)}>{active.title}<span>{active.director} · {active.year}</span></button>
 <button aria-label="Next film" onClick={()=>motor.current.step(1)}><ArrowRight/></button>
 </div>
 </div>
 {view&&<Modal close={()=>show(false)}><div className="film-detail">
 <img src={active.poster} alt={active.title+' poster'}/>
 <div><small>{active.year}</small><h3 id="dialog-title">{active.title}</h3>
 <p>Directed by {active.director}</p>
 <a href={active.source} target="_blank" rel="noreferrer">Film details <ArrowUpRight/></a></div>
 </div></Modal>}
 </>
}

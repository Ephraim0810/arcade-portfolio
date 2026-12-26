import Chapter from './Chapter'
import Lenis from 'lenis'

import React,{useState,useEffect,useRef,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'

import {CornersOut,ArrowLeft} from '@phosphor-icons/react'
import '@fontsource/press-start-2p/latin.css'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/space-mono/latin-700.css'

import './style.css'
import './showcase.css'
import './profile.css'
import './layout.css'
import Gallery from './Gallery'
import Chat,{useConversation} from './Chat'
import Player from './Player'

const options=['About me','Projects','Skills','Interests','Contact','Chat with me']
const shapes=[
'M5 1h6v6H5zM3 9h10v2h2v4H1v-4h2z',
'M1 2h6v2h8v2H3v1h12v7H1z',
'M10 1h4v4h-2v2h-2v2H8v2h2v2H8v-1H6v2H4v2H1v-3h2v-2h2V9H3V7h2v2h2V7h2V5h1z',
'M2 3h5v2h2V3h5v2h2v5h-2v2h-2v2h-2v2H6v-2H4v-2H2v-2H0V5h2z',
'M0 3h16v11H0zM2 5v1h2v2h2v2h4V8h2V6h2V5h-3v2H9v1H7V7H5V5z',
'M1 2h14v10H7v2H5v2H3v-4H1zM4 6v2h2V6zm3 0v2h2V6zm3 0v2h2V6z',
'M3 1h2v2H3zm8 0h2v2h-2zM5 3h6v2h3v2h2v6h-2V9h-1v4h-2v-2H5v2H3V9H2v4H0V7h2V5h3zM4 7v2h2V7zm6 0v2h2V7zM3 13v2H1v-2zm10 0h2v2h-2z']
function Icon({i}){return <svg viewBox="0 0 16 16" width="22" height="22" aria-hidden="true"><path fillRule="evenodd" fill="currentColor" d={shapes[i]}/></svg>}
function Mouse(){return <span className="mouse" aria-hidden="true"/>}
const panelEase=gsap.parseEase("sine.inOut")
const motion=()=>!matchMedia('(prefers-reduced-motion:reduce)').matches
function App(){
 const [index,select]=useState(0),[page,setPage]=useState(-1),[data,load]=useState(null)
 const conversation=useConversation()
 const {messages}=conversation
 const panel=useRef(),previous=useRef(-1),art=useRef()

 const requested=useRef(new URLSearchParams(location.search).get('project'))
 useEffect(()=>{
  if(requested.current&&data?.Projects?.items.some(p=>p.slug===requested.current)){
   requested.current=null
   go.current(1)
  }
 },[data])
 const portrait=data?.['About me']?.photo
 useEffect(()=>{if(portrait){const photo=new Image();photo.src=portrait}},[portrait])
 const inside=page>=0
 const [take,replay]=useState(0)
 const again=()=>replay(n=>n+1)
 function navigate(step){

  const next=(index+step+6)%6
  panel.current.querySelectorAll(".choice")[next].focus({preventScroll:true})
 }
 const current=useRef(-1),go=useRef(null),position=useRef(0)
 function open(i){
  if(i===page){again();return}
  go.current(i)
 }
 function highlight(i){select(i)}
 function reveal(i,pos){
  const distance=Math.abs(pos-(i+1))
  const opacity=motion()?1-panelEase(Math.min(1,distance*2)):1
  panel.current.style.opacity=opacity
  panel.current.style.translate='0 '+(motion()?(i+1-pos)*92:0)+'px'
 }
 useLayoutEffect(()=>{
  const controller=new AbortController()
  let pending=false
  async function refresh(){
   if(pending||document.hidden)return
   pending=true
   try{
    const response=await fetch('/api/profile',{signal:controller.signal,cache:'no-store'})
    if(!response.ok)throw Error()
    const next=await response.json()
    load(prev=>JSON.stringify(prev)===JSON.stringify(next)?prev:next)
    document.title=next.identity.name+' | Portfolio'
   }catch{if(!controller.signal.aborted)load(prev=>prev||{})}
   finally{pending=false}
  }
  refresh()
  const timer=setInterval(refresh,5000)
  document.addEventListener('visibilitychange',refresh)
  const root=art.current.closest('main')
  const sprite=art.current.firstElementChild
  const home=root.querySelector('.home-pose'),bust=root.querySelector('.bust-pose')
  const heading=root.querySelector('.heading')
  // Keep both endpoints measurable even while React changes the section.
  let poses,shortcut,destination=null
  const lenis=new Lenis({autoRaf:false,smoothWheel:false,virtualScroll:()=>false})
  const tick=t=>lenis.raf(t*1000)
  gsap.ticker.add(tick)
  function measure(){
   const a=home.getBoundingClientRect(),b=bust.getBoundingClientRect()
   const w=root.clientWidth,h=root.clientHeight,compact=w<=760,short=h<=540
   const pose=(width,left=.5,offset=0)=>({width,height:width*5/6,left:left*w,top:h-width*5/6-offset})
   const full=pose(b.width,matchMedia("(max-width:760px) and (orientation:portrait)").matches ? .5 : .73)
   poses=[{width:a.width,height:a.height,top:a.top,left:w/2},full,
    short?pose(60,.05,48):compact?pose(70):pose(90,.5,-6),
    full,full,full,short?pose(w*.1,.06):matchMedia("(max-width:620px)").matches?pose(Math.min(w*.32,h*.14)):pose(Math.min(w*.39,h*.66),.24)]
  }
  function at(pos){
   const base=Math.floor(pos),a=poses[base],b=poses[base+1]||a
   return mix(a,b,pos-base)
  }
  function mix(a,b,t){
   const frame={}
   for(const prop of ['top','left','width','height'])frame[prop]=a[prop]+(b[prop]-a[prop])*t
   return frame
  }
  function place(frame,depth){
   const {width,height,top,left}=frame
   Object.assign(sprite.style,{width:width+'px',height:height+'px',top:top+'px',left:left+'px'})
   sprite.style.setProperty('--shadow',Math.max(0,1-depth*6))
   heading.style.opacity=Math.max(0,1-depth*2.2)
   heading.style.transform='translateY('+(-32*depth)+'px)'
  }
  function render(pos,forced,frame,depth){
   pos=gsap.utils.clamp(0,options.length,pos)
   position.current=pos
   const i=forced??Math.round(pos)-1
   place(frame??at(motion()?pos:i+1),depth??Math.min(1,pos))
   if(i!==current.current){
    current.current=i
    if(i>=0)select(i)
    setPage(i)
   }
   reveal(i,pos)
  }
  function sync(){
   if(!shortcut)render(scrollY/innerHeight)
  }
  function finish(){
   destination=null
   document.documentElement.classList.remove('gliding')
  }
  function travel(i){
   const target=i+1
   const from=position.current
   const initial=Object.fromEntries(['width','height','top','left'].map(k=>[k,parseFloat(sprite.style[k])]))
   shortcut?.kill()
   shortcut=null
   destination=target
   document.documentElement.classList.add('gliding')
   if(!motion()||Math.abs(from-target)<.001){
    lenis.scrollTo(target*innerHeight,{immediate:true})
    render(target);finish();return
   }
   if(Math.abs(from-target)<=1.01){
    lenis.scrollTo(target*innerHeight,{
     duration:Math.min(from,target)<1 ? .84 : (from===2||target===2) ? .74 : .6,
     easing:gsap.parseEase('power1.inOut'),
     onComplete:()=>{render(target);finish()}
    })
    return
   }
   // Direct shortcuts skip intervening sections while using the same zoom.
   const start=current.current
   const state={p:0}
   shortcut=gsap.to(state,{p:1,duration:(target===0||start===-1) ? .78 : .62,ease:'sine.inOut',
    onUpdate:()=>{
     const p=state.p
     const i=p<.5?start:target-1
     const local=p<.5?from+p*(target>from?1:-1):target+(1-p)*(target>from?-1:1)
     render(local,i,mix(initial,poses[target],p),target===0?1-p:start===-1?p:1)
    },
    onComplete:()=>{shortcut=null;render(target);finish()}
   })

   lenis.scrollTo(target*innerHeight,{immediate:true})
  }
  go.current=travel
  function resize(){
   const target=destination??current.current+1
   shortcut?.kill();shortcut=null
   lenis.resize()
   lenis.scrollTo(target*innerHeight,{immediate:true})
   measure();render(target);finish()
  }
  let last=0,total=0,direction=0,locked=false,lastStep=0
  function wheel(e){
   if(document.querySelector('dialog[open]')||e.target.closest('.conversation'))return
   if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return
   const step=Math.sign(e.deltaY)
   if(destination!==null){e.preventDefault();last=performance.now();return}
   for(const box of [e.target.closest('.log,[data-scroll]'),e.target.closest('.detail, .actions')]){
    if(box&&(step>0?box.scrollTop+box.clientHeight<box.scrollHeight-1:box.scrollTop>1))return
   }
   e.preventDefault()
   const now=performance.now()
   if(now-last>135||direction!==step||(now-lastStep>810&&Math.abs(e.deltaY)>24)){locked=false;total=0}
   direction=step;last=now
   total+=Math.abs(e.deltaY)*(e.deltaMode?40:1)
   if(locked||total<28||shortcut||destination!==null)return
   locked=true;lastStep=now
   const next=(destination??current.current+1)+step
   if(next>=0&&next<=options.length)travel(next-1)
  }
  const layoutObserver=new ResizeObserver(()=>{measure();render(position.current,current.current)})
  layoutObserver.observe(heading)
  measure();sync()
  window.addEventListener('wheel',wheel,{passive:false})
  window.addEventListener('scroll',sync)
  window.addEventListener('resize',resize)
  document.fonts.ready.then(()=>{if(root.isConnected){measure();render(position.current,current.current)}})
  return ()=>{
   window.removeEventListener('wheel',wheel)
   window.removeEventListener('scroll',sync)
   window.removeEventListener('resize',resize)
   layoutObserver.disconnect();clearInterval(timer);controller.abort();document.removeEventListener("visibilitychange",refresh)
   gsap.ticker.remove(tick)
   lenis.destroy();shortcut?.kill();finish()
  }
 },[])
 useLayoutEffect(()=>{
  reveal(page,position.current)
  if(page>=0)panel.current.querySelector('.back').focus({preventScroll:true})
  else if(previous.current>=0)panel.current.querySelectorAll('.choice')[index].focus({preventScroll:true})
  previous.current=page
 },[page])
 useEffect(()=>{
  function key(e){
   if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='SELECT')return
   if(e.key==='Escape'&&page>=0)open(-1)
   if(page>=0){
    if(!e.target.matches('input,textarea')&&['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault()
     open(Math.min(5,page+(e.key==='ArrowRight'?1:-1)))
    }
    return
   }
   if(['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault()
    navigate(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)

   }
   if(e.key==='Enter'&&(e.target===document.body||e.target.closest('.choice'))){e.preventDefault();open(index)}
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 })
 function discuss(p){conversation.stop();open(5);conversation.ask('How does '+p.title+' work?')}
 const entry=data?.[options[page]]
 const identity=data?.identity
 return <><div className="steps" aria-hidden="true">{[-1,...options].map(item=><div key={item}/>)}</div><main className={inside?(page===5?"inside chat":page===1?"inside gallery":"inside chapter"):""}>
 <header><div className="brand"><Icon i={6}/>{identity?.name.toUpperCase()}</div>
 {inside&&<div className="chapters" role="navigation" aria-label="Sections">
 {options.map((name,i)=><button key={name} aria-label={name} title={name} aria-current={page===i?'page':undefined} onClick={()=>open(i)}><Icon i={i}/></button>)}
 </div>}
 <div className="hearts" aria-hidden="true">{[1,2,3].map(n=><Icon i={3} key={n}/>)}</div>
 {document.fullscreenEnabled&&<button aria-label="Toggle fullscreen" onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}><CornersOut/></button>}</header>
 <section className="stage"> <div className="heading"><h1>{identity?.name}</h1><div className="role">{identity?.role}</div></div>
 <div className="universe">
 <div className="home-pose"/><div className="bust-pose"/><div className="art" ref={art}><Player page={page} take={take} replies={1+messages.filter(m=>!m.user).length} open={()=>open(5)}/></div>
 <div className="panel" ref={panel}>
 {page<0?<nav aria-label="Portfolio"> {options.map((label,i)=><button key={label} className={'choice '+(index===i?'active':'')} onMouseMove={()=>{if(i!==index)highlight(i)}} onFocus={()=>highlight(i)} onClick={()=>open(i)}><Icon i={i}/>{i===5?'AI chat':label}</button>)}</nav>:
 <article key={page}><button className="back" onClick={()=>open(-1)}><ArrowLeft/> Main menu</button>
 {page!==1&&page!==5&&<h2 aria-live="polite" aria-label={options[page]}>
 <svg viewBox="0 0 520 134" aria-hidden="true">
  <path id="headline" fill="none" d="M10 130 Q260 -32 510 130"/>
  <text fill="currentColor" textAnchor="middle" fontSize={page===5?35:41}>
   <textPath href="#headline" startOffset="50%">{options[page].toUpperCase()}</textPath>
  </text>
 </svg>
</h2>}
 {page===5&&identity?<Chat {...{conversation,data}} jump={name=>open(options.indexOf(name))}/>:page===1&&entry?<Gallery records={data.records} items={entry.items} replay={again} ask={discuss}/>:entry?<Chapter ask={discuss} {...{data,page,entry,options,open}} replay={again}/>:data?'Profile unavailable.':'Loading…'}</article>}
 </div></div></section>
 <footer>{inside&&<div><kbd>Esc</kbd> Back</div>}{!inside&&<button className="next" aria-label="Scroll to explore" title="Scroll to explore" onClick={()=>open(0)}><Mouse/></button>}
{page===5&&<button className="to-top" aria-label="Back to top" onClick={()=>open(-1)}><Mouse/></button>}
</footer>
 </main></>
}
function Launch({slug}){
 const [item,setItem]=useState(null),[failed,fail]=useState(false)
 useEffect(()=>{
  const ctrl=new AbortController()
  async function start(){
   const response=await fetch('/api/profile',{signal:ctrl.signal})
   const item=(await response.json()).Projects.items.find(p=>p.slug===slug&&p.demo)
   if(!item){location.replace('/');return}
   setItem(item)
   document.title=item.title+' | Ephraim'
   const check=await fetch('/api/ready/'+slug,{signal:ctrl.signal})
   if((await check.json()).ready)location.replace(item.demo)
   else fail(true)
  }
  start().catch(()=>{if(!ctrl.signal.aborted)fail(true)})
  return ()=>ctrl.abort()
 },[slug])
 return <div className="launch">
 <div><small>{failed?'Service unavailable':'Starting the app…'}</small>
 <h1>{item?.title}</h1>
 <p>{failed?'The server didn’t respond. You can retry or read the project walkthrough.':'The server can take about a minute to wake up. The app opens automatically when it’s ready.'}</p>
 {failed&&<button onClick={()=>location.reload()}>Try again</button>}
 {item&&<><a href={'/?project='+slug}>Project details</a><a href={item.demo}>Open directly ↗</a></>}
 </div></div>
}
const launch=new URLSearchParams(location.search).get('launch')
createRoot(document.getElementById('root')).render(['ryde','accelera'].includes(launch)?<Launch slug={launch}/>:<App/>)



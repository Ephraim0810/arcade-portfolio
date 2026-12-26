import {Resume} from './Profile'
import React,{useState,useRef,useEffect} from 'react'
import {ArrowUp,Stop,ArrowCounterClockwise} from '@phosphor-icons/react'
import {Face} from './Player'
import {Study,demoLink} from './Gallery'

export function useConversation(){
 const [messages,set]=useState([]),[busy,setBusy]=useState(false)
 const request=useRef()
 function stop(){
  request.current?.abort();request.current=null;setBusy(false)
  set(old=>old.at(-1)?.user?old.slice(0,-1):old)
 }
 async function ask(message){
  if(!message.trim()||request.current)return
  const controller=new AbortController()
  request.current=controller
  const last=messages.at(-1)
  const previous=last?.projects?{projects:last.projects,question:messages.at(-2)?.text}:null
  setBusy(true);set(old=>[...old,{user:true,text:message,time:Date.now()}])
  try{
   const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,previous}),signal:controller.signal})
   if(!r.ok)throw Error()
   const {answer,...meta}=await r.json()
   if(!controller.signal.aborted)set(old=>[...old,{text:answer,time:Date.now(),...meta}])
  }catch{
   if(!controller.signal.aborted)set(old=>[...old,{time:Date.now(),text:'Connection lost.',retry:message}])
  }finally{if(request.current===controller){setBusy(false);request.current=null}}
 }
 return {messages,busy,ask,stop,clear:()=>{stop();set([])}}
}

export default function Chat({conversation,data,jump}){
 const {messages,busy,ask,stop,clear}=conversation
 const log=useRef(),[selected,choose]=useState('')
 const items=data.Projects.items,find=s=>items.find(p=>p.slug===s)
 const item=find(selected),previous=messages.at(-1)?.projects?.map(find).filter(Boolean)||[]
 useEffect(()=>{const el=log.current;el.scrollTo({top:el.scrollHeight,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})},[messages,busy])
 const prompts=previous.length?[[ 'Tools used','What tools did you use for '+previous[0].title+'?'],previous.length>1?['Compare','Compare '+previous[0].title+' and '+previous[1].title]:['Live demos','Show me live demos'],['Contact','How do I reach you?']]:[['About','Who are you?'],['AI work','Show me your AI projects'],['Demos','Which projects are live?'],['Interests','What do you do outside school?']]
 const start=useRef(Date.now())
 const clock=t=>new Date(t).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})
 const [draft,type]=useState('')
 const input=useRef()
 function send(){
  if(busy||!draft.trim())return
  ask(draft);type('');input.current.focus()
 }
 return <div className="conversation">
 <div className="chat-head">
  <svg viewBox="1 -2 22 22" fill="#110f19" shapeRendering="crispEdges" aria-hidden="true"><Face/></svg>
  <div><h2>{data.identity.name}</h2><span>{busy?'Typing…':'AI twin'}</span></div>
  <button onClick={()=>{clear();type('');start.current=Date.now()}} disabled={!messages.length&&!draft} aria-label="Reset" title="New conversation"><ArrowCounterClockwise size={21}/></button>
 </div>
 <div className="log" role="log" ref={log} data-lenis-prevent>
 <div className="stamp">Today {clock(messages[0]?.time||start.current)}</div>
 <div className="incoming"><p>{data.identity.intro}</p></div>
 {messages.map((m,i)=><div className={m.user?'outgoing':'incoming'} key={i}>
 <p>{m.text}</p>
 <div className="sources">
 {m.projects?.map(find).filter(Boolean).map(p=>{
  const url=m.links==='demo'?demoLink(p):m.links&&p[m.links]
  const preview=<><img src={p.cover} alt=""/><span>{p.title}<em>{url?(m.links==='repo'?'View code':p.demoType||'Live demo'):'View project'} ↗</em></span></>
  return url?<a key={p.slug} className="attachment" href={url} target="_blank" rel="noreferrer">{preview}</a>:<button key={p.slug} className="attachment" onClick={()=>choose(p.slug)}>{preview}</button>
 })}
 {m.section&&<button onClick={()=>jump(m.section)}>{m.section} ↗</button>}
 {m.section==='Contact'&&<Resume/>}
 {m.section==='Contact'&&data.Contact.links.map(l=><a key={l.label} href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
 {m.retry&&<button onClick={()=>ask(m.retry)}>Retry</button>}
 </div>
 <div className="receipt">{m.user?'':m.mode==='local'?'Local AI · ':m.retry?'Offline · ':'Portfolio · '}{clock(m.time)}</div>
 </div>)}
 {busy&&<div className="incoming"><p className="typing" role="status" aria-label="Typing"><i/><i/><i/></p></div>}
 </div>
 <div className="suggest" data-lenis-prevent>{!busy&&prompts.map(([label,q])=><button key={q} title={q} onClick={()=>ask(q)}>{label}</button>)}</div>
 <form onSubmit={e=>{e.preventDefault();send()}}>
 <textarea rows="1" ref={input} name="question" aria-label="Question" value={draft} onChange={e=>type(e.target.value)}
 onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}}
 maxLength={400} placeholder={'Message '+data.identity.name} data-lenis-prevent/>
 {busy?<button type="button" key="stop" onClick={stop} aria-label="Stop"><Stop weight="fill"/></button>:<button key="send" disabled={!draft.trim()} aria-label="Send"><ArrowUp weight="bold"/></button>}
 </form>
 {item&&<Study item={item} close={()=>choose('')} ask={p=>{choose('');ask('How does '+p.title+' work?')}}/>}
 </div>
}

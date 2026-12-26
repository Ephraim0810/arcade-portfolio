import React,{useState,useEffect} from 'react'
import {ArrowUpRight,PaperPlaneTilt,FilePdf} from '@phosphor-icons/react'
import {Modal} from './Gallery'

export function Resume(){
 return null
}
export function RecordList({rows}){
 return <div className="history">{rows.map(r=><div key={r.id}>
 <small>{r.dates||r.kind}</small><h4>{r.place}</h4><strong>{r.role}</strong><p>{r.detail}</p></div>)}</div>
}
export function Profile({data}){
 const [tab,set]=useState('')
 const kinds=[...new Set(data.records.map(r=>r.kind))]
 return <><div className="profile-links">{kinds.map(k=><button key={k} onClick={()=>set(k)}>{k} <ArrowUpRight/></button>)}<Resume/></div>
 {tab&&<Modal close={()=>set('')}><div className="copy dossier">
 <small>{data.identity.fullName}</small><h3 id="dialog-title">{tab}</h3>
 <div className="profile-links">{kinds.map(k=><button key={k} aria-pressed={tab===k} onClick={()=>set(k)}>{k}</button>)}</div>
 <RecordList rows={data.records.filter(r=>r.kind===tab)}/><Resume/>
 </div></Modal>}</>
}
export function Contact({data}){
 const [show,open]=useState(false),[state,status]=useState(''),[now,tick]=useState(new Date())
 useEffect(()=>{const t=setInterval(()=>tick(new Date()),30000);return ()=>clearInterval(t)},[])
 async function save(e){
  e.preventDefault()
  if(state==='saving')return
  const body=JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))
  status('saving')
  try{
   const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body})
   if(!res.ok)throw Error()
   status('saved')
  }catch{status('error')}
 }
 return <>
 <div className="location">{data.identity.location} · {now.toLocaleTimeString('en-SG',{timeZone:'Asia/Singapore',hour:'2-digit',minute:'2-digit'})} SGT</div>
 <div className="profile-links"><Resume/><button onClick={()=>{status('');open(true)}}><PaperPlaneTilt size={16}/> Try a demo message</button></div>
 {show&&<Modal close={()=>open(false)}><div className="copy dossier">
 <small>{data.identity.fullName}</small><h3 id="dialog-title">Get in touch</h3>
 {state==='saved'?<p role="status">Demo only. Your message was discarded.</p>:
 <form className="letter" onSubmit={save}>
 <label>Name<input name="name" autoComplete="name" required maxLength={180}/></label>
 <label>Email<input name="email" autoComplete="email" type="email" required maxLength={180}/></label>
 <label>Organisation (optional)<input name="organisation" maxLength={180}/></label>
 <label>Subject (optional)<input name="subject" maxLength={180}/></label>
 <label>Message<textarea name="message" required maxLength={2000} rows="4"/></label>
 <p>Messages are saved in my portfolio inbox. For direct email, use the email link on Contact.</p>
 {state==='error'&&<p role="alert">Couldn’t save your message. Check your details and try again.</p>}
 <button disabled={state==='saving'}>{state==='saving'?'Saving…':'Send message'} <PaperPlaneTilt/></button></form>}
 </div></Modal>}</>
}

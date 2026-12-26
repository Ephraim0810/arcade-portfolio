import React,{useState} from 'react'
import {Study} from './Gallery'
import {Resume} from './Profile'

export default function Toolkit({entry,data,replay,ask}){
 const [group,filter]=useState('Code'),[selected,choose]=useState(''),[slug,inspect]=useState('')
 const [expanded,expand]=useState(false)
 const categories=[...new Set(entry.items.map(s=>s.discipline))]
 const skills=entry.items.filter(s=>s.discipline===group)
 const current=skills.find(s=>s.name===selected)??skills[0]
 const projects=data.Projects.items.filter(p=>current?.examples.includes(p.slug))
 const item=projects.find(p=>p.slug===slug)
 return <>
 <div className="disciplines" aria-label="Skill categories">{categories.map(name=><button key={name} aria-pressed={group===name} onClick={()=>{filter(name);choose('');expand(false)}}>{name}</button>)}</div>
 <div className="tools" aria-label="Skills">{skills.map(s=><button key={s.name} aria-pressed={current===s} onClick={()=>{choose(s.name);expand(false);replay()}}>{s.name}</button>)}</div>
 <p aria-live="polite">{current?.description}</p>
 <div className="profile-links examples">
 {projects.length?projects.slice(0,expanded?undefined:2).map(p=><button key={p.slug} onClick={()=>inspect(p.slug)}>{p.title} ↗</button>):<Resume/>}
 {projects.length>2&&<button onClick={()=>expand(v=>!v)} aria-expanded={expanded}>{expanded?'Show less':'+'+(projects.length-2)+' more'}</button>}
 </div>
 {item&&<Study item={item} ask={ask} close={()=>inspect('')}/>}
 </>
}


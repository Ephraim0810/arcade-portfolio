import Cinema from './Cinema'
import Toolkit from './Toolkit'
import {Profile,Contact} from './Profile'
import React,{useState} from 'react'
import {ArrowDown,ArrowUpRight} from '@phosphor-icons/react'

function External({url,children}){
 return <a href={url} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight/></a>
}

export default function Chapter({data,entry,page,options,open,replay,ask}){
 const [portrait,show]=useState(false)
 return <>
  {portrait&&<dialog className="portrait-view" ref={el=>{if(el&&!el.open)el.showModal()}} aria-label="Portrait" onCancel={()=>show(false)} onClick={()=>show(false)} data-lenis-prevent>
   <img src={entry.photo} alt="Ephraim outdoors at night"/><button className="dismiss" aria-label="Close portrait">×</button>
  </dialog>}
  <div className="reading" data-scroll data-lenis-prevent>
  <div className="detail">
  {entry.photo&&<button className="photo" aria-label="View portrait" onClick={()=>show(true)}><img src={entry.photo} alt="Ephraim outdoors at night"/></button>}

   {entry.note&&<small>{entry.note}</small>}
   <h3>{entry.title}</h3>
   {page===2?<Toolkit {...{entry,data,replay,ask}}/>:page===3?<Cinema entry={entry}/>:<p>{entry.text}</p>}
   {page===0&&<Profile data={data}/>}
   {page===4&&<div className="resources contact-links">{entry.links.map(l=><External key={l.label} url={l.url}>{l.url.startsWith('mailto:')?l.url.slice(7):l.label}</External>)}</div>}
   {page===4&&<Contact data={data}/>}
  </div>
  <div className="actions">
   <button className="continue" onClick={()=>open(page+1)}>{page===4?'Try AI chat':options[page+1]} <ArrowDown/></button>
  </div>
  </div>
 </>
}

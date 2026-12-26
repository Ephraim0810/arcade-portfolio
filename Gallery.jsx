import {RecordList,Resume} from './Profile'
import React,{useState,useEffect,useRef} from 'react'
import {SquaresFour,List,MagnifyingGlass,ArrowUpRight,X,ArrowLeft,ArrowRight,ChatDots} from '@phosphor-icons/react'

export function Modal({close,children}){
 const ref=useRef()
 useEffect(()=>{const el=ref.current;el.showModal();return ()=>el.close()},[])
 return <dialog ref={ref} aria-labelledby="dialog-title" data-lenis-prevent onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
 <div className="sheet"><button className="dismiss" aria-label="Close" onClick={close}><X/></button>{children}</div></dialog>
}
function Report({slides}){
 const [index,set]=useState(0)
 const rail=useRef(),strip=useRef(),gesture=useRef({last:0,delta:0,until:0})
 useEffect(()=>{
  const row=strip.current,tab=row.children[index]
  row.scrollLeft=tab.offsetLeft-(row.clientWidth-tab.offsetWidth)/2
  if(rail.current.contains(document.activeElement))rail.current.children[index].focus({preventScroll:true})
 },[index])
 function step(by){
  const el=rail.current
  const next=Math.max(0,Math.min(slides.length-1,index+by))
  el.scrollTo({left:next*el.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 useEffect(()=>{
  const el=rail.current
  const scroll=gesture.current
  function wheel(e){
   if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
   const dir=Math.sign(e.deltaY),now=performance.now()
   const delta=e.deltaY*(e.deltaMode?30:1)
   if(now-scroll.last>180||Math.sign(scroll.delta)!==dir){scroll.delta=0;scroll.until=0}
   scroll.last=now
   if(now<scroll.until){e.preventDefault();return}
   if(index+dir<0||index+dir>=slides.length)return
   e.preventDefault()
   scroll.delta+=delta
   if(Math.abs(scroll.delta)>=26){
    scroll.until=now+390
    scroll.delta=dir
    step(dir)
   }
  }
  el.addEventListener('wheel',wheel,{passive:false})
  return ()=>el.removeEventListener('wheel',wheel)
 },[index])
 const active=slides[index]
 return <section className="report" aria-label="Project figures" aria-roledescription="carousel" onKeyDown={e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();e.stopPropagation();step(e.key==='ArrowLeft'?-1:1)
 }}>
 <div className="report-rail" ref={rail} data-lenis-prevent onScroll={e=>{
 const el=e.currentTarget
 set(Math.min(slides.length-1,Math.max(0,Math.round(el.scrollLeft/el.clientWidth))))
 }}>
 {slides.map((slide,i)=><a key={slide.src} tabIndex={index===i?0:-1} href={slide.src} target="_blank" rel="noreferrer" aria-label={'Open full size · '+slide.title}><img src={slide.src} alt={slide.title}/></a>)}
 </div>
 <div className="filmstrip" ref={strip} aria-label="Choose a figure">
 {slides.map((slide,i)=><button key={slide.src} aria-label={'Show '+slide.title} aria-current={index===i?'true':undefined} onClick={()=>step(i-index)}><img src={slide.src} alt=""/></button>)}
 </div>
 <div className="report-nav">
 <button aria-label="Previous figure" disabled={!index} onClick={()=>step(-1)}><ArrowLeft/></button>
 <div aria-live="polite"><small>{active.source}</small><h4>{active.title}</h4></div>
 <button aria-label="Next figure" disabled={index===slides.length-1} onClick={()=>step(1)}><ArrowRight/></button>
 </div>
 <p>{active.caption} <a href={active.src} target="_blank" rel="noreferrer">Full size ↗</a></p>
 </section>
}
export const demoLink=item=>item.demo&&['ryde','accelera'].includes(item.slug)?'/?launch='+item.slug:item.demo
export function Study({item,close,step,ask}){
 useEffect(()=>{
  const url=new URL(location.href)
  url.searchParams.set('project',item.slug)
  history.replaceState(null,'',url)
  return ()=>{url.searchParams.delete('project');history.replaceState(null,'',url)}
 },[item.slug])
 const figures=item.figures||[]
 return <Modal close={close}>
 {!figures.length&&<img className="hero-image" src={item.image||item.cover} alt={item.image?item.title+' output':''}/>}
 <div className="copy study-intro">
 <small>{item.context}</small>
 <h3 id="dialog-title">{item.title}</h3>
 <p>{item.summary}</p>
 <strong>{item.stack}</strong>
 </div>
 {figures.length>0&&<Report key={item.slug} slides={figures}/>}
 <div className="copy study-body">
 <div className="links">
 {[[demoLink(item),item.demoType || 'Live demo'],[item.preview,'Site preview'],[item.repo,'Code'],[!figures.length&&item.image,'Full image']].map(([url,name])=>url&&<a key={name} href={url} target="_blank" rel="noreferrer">{name} <ArrowUpRight/></a>)}
 <button className="primary" onClick={()=>ask(item)}><ChatDots/> Ask about this</button>
 </div>
 {item.approach&&<div className="study-notes"><h4>How it works</h4><p>{item.approach}</p><h4>Results</h4><p>{item.evidence}</p></div>}
 {step&&<div className="stepper"><button onClick={()=>step(-1)}><ArrowLeft/> Previous</button><button onClick={()=>step(1)} aria-label="Next project">Next <ArrowRight/></button></div>}
 </div></Modal>
}
const words=s=>s.toLowerCase().replaceAll('c++','cplusplus').replaceAll('c#','csharp').match(/[a-z0-9]+(?:[.][a-z]+)?/g)||[]
function Fit({items,close,choose,job,edit}){
 const required=words(job)
 const terms=[...new Set(items.flatMap(p=>p.stack.split(' · ')).concat(['SQL','AWS','Node','Dash','Java','Kubernetes','Azure','C++','Go','Rust','Tableau','Excel','GCP','Redis','GraphQL','PostgreSQL','C#']))]
 const match=(term,text)=>(' '+words(text).join(' ')+' ').includes(' '+words(term).join(' ')+' ')
 const results=terms.filter(t=>words(t).join('').length>1&&match(t,job)&&!(t==='Node'&&required.includes('node.js'))).map(term=>[term,items.filter(p=>match(term,p.stack)||term==='SQL'&&/MySQL|SQLite|SQL/.test(p.stack)||term==='Node'&&p.stack.includes('Node.js'))])
 return <Modal close={close}><div className="copy fit">
 <h3 id="dialog-title">Match a role</h3>
 <p>Paste a job description to check for tools in my project stacks. This text stays in your browser.</p>
 <textarea value={job} onChange={e=>edit(e.target.value)} aria-label="Job description" placeholder="Python, SQL, React…" maxLength={12000}/>
 <div className="links">{['Python, SQL, Power BI','React, Docker, Node.js','PyTorch, TensorFlow'].map(s=><button key={s} onClick={()=>edit(s)}>{s}</button>)}</div>
 {results.map(([term,found])=><div key={term} className="match"><strong>{term}</strong>{found.length?found.map(p=><button key={p.slug} onClick={()=>choose(p.slug)}>{p.title} ↗</button>):'No stack evidence'}</div>)}
 {job&&!results.length&&<p>No recognised tools. Try a specific framework or language.</p>}
 <p>Only recognised terms appear. Matches show tool use, not proficiency or years of experience.</p>
 </div></Modal>
}
export default function Gallery({items,ask,replay,records}){
 const [filter,setFilter]=useState('All'),[search,query]=useState(''),[list,toggle]=useState(false),[slug,choose]=useState(()=>new URLSearchParams(location.search).get('project')||''),[fit,match]=useState(false)
 const grid=useRef(),[job,edit]=useState('')
 const jobs=records.filter(r=>r.kind==='Jobs'&&words(search).every(t=>Object.values(r).join(' ').toLowerCase().includes(t)))
 const categories=['All','Live',...new Set(items.map(p=>p.category)),'Jobs']
 const hits=items.filter(p=>words(search).every(t=>[p.title,p.slug,p.stack,p.context,p.summary,p.category].join(' ').toLowerCase().includes(t)))
 const group=c=>c==='Jobs'?jobs:hits.filter(p=>c==='All'||(c==='Live'?p.demo:p.category===c))
 const visible=group(filter),item=items.find(p=>p.slug===slug)
 useEffect(()=>{grid.current.scrollTop=0},[search,filter,list])
 function select(s){choose(s);replay()}
 return <div className="library-screen">
 <div className="toolbar">
 <h2>Projects</h2>
 <button className="fit-trigger" onClick={()=>match(true)}>Match a role <ArrowUpRight/></button>
 <Resume/>
 <label><MagnifyingGlass/><input type="search" aria-label="Search projects" placeholder="Search work" value={search} onChange={e=>query(e.target.value)}/></label>
 <div className="view">{[SquaresFour,List].map((Icon,i)=><button key={i} aria-label={i?'List':'Grid'} disabled={filter==='Jobs'} aria-pressed={list===!!i} onClick={()=>toggle(!!i)}><Icon size={21} weight="bold"/></button>)}</div>
 </div>
 <div className="filters">{categories.map(c=><button key={c} aria-pressed={filter===c} onClick={()=>setFilter(c)}>{c}<sup>{group(c).length}</sup></button>)}</div>
 <div ref={grid} data-scroll data-lenis-prevent className={'collection '+(list?'rows':'')}>
 {filter==='Jobs'?<RecordList rows={visible}/>:visible.map(p=><button key={p.slug} className="game" onClick={()=>select(p.slug)}>
 <div className="cover"><img src={p.cover||p.image} alt=""/>{p.demo&&<span>LIVE</span>}</div>
 <div className="caption"><small>{p.category}</small><h3>{p.title}</h3><p>{p.headline||p.summary}</p></div><ArrowUpRight className="corner"/></button>)}
 {!visible.length&&<button onClick={()=>{setFilter('All');query('')}}>No matches · Clear filters</button>}
 </div>
 {fit&&!item&&<Fit job={job} edit={edit} items={items} close={()=>match(false)} choose={select}/>}
 {item&&<Study key={slug} item={item} close={()=>choose('')} ask={ask} step={!fit&&visible.length>1?d=>select(visible[(visible.indexOf(item)+d+visible.length)%visible.length].slug):null}/>}
 </div>
}



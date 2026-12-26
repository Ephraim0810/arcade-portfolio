import {profile,aliases} from './database.mjs'
import {fileURLToPath} from 'node:url'
let loading,occupied=false
async function start(){
 const {getLlama,LlamaChatSession}=await import('node-llama-cpp')
 const llama=await getLlama({gpu:false,build:'never'})
 const model=await llama.loadModel({modelPath:process.env.LOCAL_MODEL})
 const context=await model.createContext({contextSize:3072,threads:5})
 return {context,LlamaChatSession,model}
}
const norm=s=>' '+s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' '
const has=(s,k)=>norm(k).length>2&&s.includes(norm(k))
const hiring=/\b(?:hire (?:you|him|ephraim)|hiring|candidate|qualif\w* for|fit for|good fit|good hire|good addition|suitable|why (?:you|ephraim)|bring to|(?:role|job|position|internship) (?:at|with|for)|work (?:for|at) [a-z]+ as|consider (?:you|him)|job description|match (?:this|our|the) role|join (?:our|my) team|why should (?:i|we) (?:pick|choose)|(?:experience|background) (?:with|in) (?:data|machine learning|analytics|software|manufacturing))\b/
const requirements=/\b(?:role|requires?|looking for|need|analyst|engineer|scientist|python|sql|analytics|power bi|machine learning|developer|intern)\b/
const firstSentence=text=>text.split(/(?<=[.!?])\s+/)[0]
function hiringAnswer(q,data){
 const projects=data.Projects.items
 const skills=[...new Set(projects.flatMap(p=>p.stack.split(' · ')).concat(data.Skills.items.map(s=>s.name)))]
 const matched=skills.filter(t=>t.length>=2&&has(q,t)&&!/[+#]/.test(t))
 const domains=[
  [/\b(manufacturing|faults?|equipment|machine learning|forecasting|data scientist)\b/,['ml','deep-learning']],
  [/\b(data analys\w*|analytics|dashboards?|analyst|reporting|business intelligence)\b/,['dashboard','jobs']],
  [/\b(data engineering|databases?|sql)\b/,['warehouse','wellness']],
  [/\b(frontend|front end|web|developer|software engineer)\b/,['arcade','wellness']],
  [/\b(ai|llm|nlp|prompting)\b/,['rooms','transformer']]
 ].filter(([re])=>re.test(q)).flatMap(([,ids])=>ids)
 const ranked=projects.map(p=>{
  const stack=norm(p.stack)
  const relevant=matched.filter(t=>has(stack,t)||(t==='SQL'&&/mysql|sqlite|libsql/i.test(p.stack)))
  const i=domains.indexOf(p.slug)
  return {p,score:relevant.length*10+(i<0?0:6-i/2),relevant}
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score)
 const intro='I’m '+data.identity.name+'. '+firstSentence(data['About me'].text)
 if(!ranked.length)return {facts:intro+' '+data.Skills.text+' Which role are you hiring for? Share the main requirements and I’ll match them to work I’ve done.',projects:[],record:true}
 const chosen=ranked.slice(0,1)
 const extra=ranked.slice(1).find(row=>row.relevant.some(t=>!chosen[0].relevant.includes(t)))
 if(extra)chosen.push(extra)
 const examples=chosen.map(({p,relevant})=>{
  const example=p.slug==='warehouse'?firstSentence(p.evidence):firstSentence(p.summary)
  const result=p.slug==='dashboard'?' '+p.evidence:''
  return p.title+(relevant.length?' ('+relevant.join(', ')+')':'')+' — '+example+result
 })
 return {facts:'I’d point to '+(chosen.length===1?'this project':'these projects')+'.\n\n'+examples.join('\n\n')+'\n\n'+(matched.length?'What else does the role require?':'Which tools or responsibilities matter most for this role?'),projects:chosen.map(x=>x.p.slug),record:true}
}
export function retrieve(question,last=[],earlier=''){
 const data=profile(),items=data.Projects.items,keys=aliases()
 const q=norm(question),tokens=q.trim().split(' ').filter(t=>t.length>2&&!has(' the this that your you what why are how which did and was for some can using from tell about have with would project projects show could built build does used work more compare ',t))
 if(/resume|résumé|\bcv\b/.test(question.toLowerCase()))return {facts:'Here’s my résumé with my education, part-time jobs and selected projects.',section:'Contact',projects:[]}
 if(hiring.test(q)||hiring.test(norm(earlier))&&requirements.test(q)&&!/(contact|email|your projects|tools did|github)/.test(q))
  return hiringAnswer(q,data)
 if(/\b(who (are you|is ephraim)|your name|introduce yourself|about (you|yourself|ephraim)|fictional|real person|are you real)\b/.test(q))
  return {facts:'I’m '+data.identity.fullName+'. '+data['About me'].text,section:'About me',projects:[],record:true}
 if(/\b(did you work at|have you (?:ever )?worked (?:at|for)|did ephraim work at)\b/.test(q)&&!data.records.some(r=>r.kind==='Jobs'&&has(q,r.place)))
  return {facts:'I can’t confirm that employer from my work history. Would you like to see the jobs I’ve listed?',section:'About me',projects:[],record:true}
 const films=data.Interests.films
 const film=films.find(f=>has(q,f.title))||(/inglorious|bastards/.test(q)&&films.find(f=>f.title.startsWith('Inglourious')))
 const cinema='My favourite directors are '+data.Interests.directors.join(' and ')+'.'
 const picksText=films.map(f=>f.title+' ('+f.year+')').join(', ')
 if(film||/movies?|cinema|directors?|scorse|ritchie|johnnie to|favourite films|favorite films/.test(q)||q.trim()==='films'){
  const facts=film?film.title+' ('+film.year+') is one of my picks. '+film.director+' directed it.':cinema+' My movie picks include '+picksText+'.'
  return {facts,projects:[],section:'Interests',record:true}
 }
 if(/your interests|your hobbies|outside school|after class|free time/.test(q))return {facts:data.Interests.text,projects:[],section:'Interests',record:true}
 const specific=data.records.filter(r=>has(q,r.place)||['shopee','ych','sinda','cisco','sentinel','apple','marina bay','banquet'].some(w=>has(q,w)&&has(norm(r.place+' '+r.role),w)))
 const kind=/jobs? (have|did)|part time|employment|work experience|where (do|have|did)|worked at|career history|previous jobs|your jobs|work history/.test(q)?'Jobs':/award|certificate|recognition|programme/.test(q)?'Recognition':/leadership|volunteer|clubs/.test(q)?'Leadership':/education|studying|graduate|diploma/.test(q)?'Education':''
 if(specific.length||kind){
  const rows=specific.length?specific:data.records.filter(r=>r.kind===kind)
  return {facts:rows.map(r=>r.place+' · '+r.role+(r.dates?' ('+r.dates+')':'')+'\n'+r.detail).join('\n\n'),record:true,section:'About me',projects:[]}
 }
 const ranked=items.map(p=>{
  const named=[p.title,...keys[p.slug]].some(k=>has(q,k))
  const corpus=norm([p.title,p.context,p.summary,p.stack,p.category].join(' '))
  let score=tokens.reduce((n,t)=>n+(has(norm(p.stack),t)?5:has(corpus,t)?1:0),0)
  if(/hackathon/.test(q)&&p.category==='Hackathons'||/machine learning|\b(ai|ml)\b/.test(q)&&p.category==='AI'||/live|deployed|demo/.test(q)&&p.demo)score+=20
  return {p,named,score}
 }).sort((a,b)=>b.score-a.score)
 let picks=ranked.filter(r=>r.named).map(r=>r.p)
 if(!picks.length&&/projects are live|live projects|live demos|projects.*deployed|which.*live/.test(q)){
  const demos=items.filter(p=>p.demo)
  return {projects:demos.slice(0,3).map(p=>p.slug),links:'demo',facts:'I have '+demos.length+' projects with public demos. These include working apps and saved results. Open Projects and select Live for the full list.'}
 }
 const prior=last.map(s=>items.find(p=>p.slug===s)).filter(Boolean)
 const follow=/\b(it|its|there|that|those|these|they|them|one|second|first|more|both|stack|results|accuracy|tools|technologies|challenges|made|built with|why|how so|what else|expand|explain|go on|link|demo|code|performance)\b/.test(q)
 if(picks.length&&prior.length&&/compare|versus|vs |differ/.test(q)&&picks.length===1&&!picks.includes(prior[0]))picks.push(prior[0])
 if(!picks.length&&prior.length&&follow&&!/other projects|more projects|about you|your skills|live demos|projects are live|which projects|how do i reach|about yourself/.test(q))picks=/second/.test(q)?prior.slice(1,2):/first/.test(q)?prior.slice(0,1):prior
 const skill=data.Skills.items.find(s=>s.name==='C++'?question.toLowerCase().includes('c++'):has(q,s.name))
 if(!picks.length&&skill&&!/project|compare|which|where/.test(q))return {facts:skill.description,section:'Skills',projects:skill.examples.slice(0,3),record:true}
 const topic=/contact|email|linkedin|reach|hire|github|internship|available/.test(q)?'Contact':
 /interest|hobb|free time|fun|muay|volunteer|after class|outside|sinda|sport/.test(q)?'Interests':
 /skills|toolkit|languages|your stack/.test(q)?'Skills':
 /who are|who is|about you|school|college|university|study|studies|education|hello|^ hi |your name|introduce/.test(q)?'About me':null
 if(!picks.length&&topic&&!/projects? (did|have|do|are|using)|school projects/.test(q))return {facts:data[topic].text,section:topic,projects:[]}
 if(!picks.length&&/\b(sql|databases?)\b/.test(q))picks=items.filter(p=>/SQL|RDS/.test(p.stack))
 if(!picks.length)picks=ranked.filter(r=>r.score>=Math.min(5,ranked[0].score)&&r.score>0).map(r=>r.p)
 if(!picks.length&&/project|built|build|portfolio|work|create/.test(q))picks=items
 if(!picks.length)return {facts:'I don’t have that detail in my portfolio. Ask me about my projects, studies or interests.',projects:[]}
 picks=picks.slice(0,3)
 if(/\b(live|demo|demos|deployed|published|links?|repo|github|source code)\b/.test(q)){
  const repo=/repo|github|source code/.test(q)
  return {projects:picks.map(p=>p.slug),links:repo?'repo':'demo',facts:picks.length>1&&picks.every(p=>p[repo?'repo':'demo'])?(repo?'Here’s the code for these projects.':'You can try these projects in your browser.'):picks.map(p=>p[repo?'repo':'demo']?p.title+(repo?' has a public code link.':' has a live demo.'):'I haven’t listed a '+(repo?'repository':'demo')+' for '+p.title+'.').join(' ')}
 }
 const projects=picks.map(p=>p.slug)
 const field=/\b(tools?|stack|technologies|frameworks?|languages?)\b/.test(q)?'stack':/\b(results?|outcomes?|metrics?|accuracy|performance)\b/.test(q)?'evidence':/\b(how|method|approach|techniques?)\b/.test(q)?'approach':null
 const facts=picks.map(p=>p.title+' — '+(p[field]||p.summary)).join('\n\n')
 return {projects,facts,options:!field&&picks.length===1?[picks[0].summary,picks[0].approach,picks[0].evidence].filter(Boolean):null}
}
export async function respond(message,previous,signal){
 const {facts,options,...refs}=retrieve(message,previous?.projects,previous?.question)
 const direct=(mode)=>({...refs,answer:facts,mode})
 if(!options?.length || !process.env.LOCAL_MODEL)return direct('portfolio')
 if(occupied)return direct('portfolio')
 occupied=true
 let session
 try{
  const {context,LlamaChatSession}=await (loading??=start())
  signal.throwIfAborted()
  session=new LlamaChatSession({contextSequence:context.getSequence(),autoDisposeSequence:true,systemPrompt:
   'Select the passage that best answers the question. Reply with its number only. Use 0 if none applies.\n'+options.map((s,i)=>(i+1)+'. '+s).join('\n')})
  const choice=(await session.prompt(message,{maxTokens:4,temperature:0,signal})).trim()
  // Model output is a selection only. No generated prose reaches the visitor.
  if(choice==='0')return {...refs,mode:'portfolio',answer:'I haven’t documented that detail. I can explain the method or show the results.'}
  if(!/^[1-3]$/.test(choice)||!options[Number(choice)-1])return direct('portfolio')
  return {...refs,mode:'local',answer:options[Number(choice)-1]}
 }catch(error){
  if(!signal.aborted)console.warn('Local inference unavailable',error.message)
  return direct('portfolio')
 }finally{session?.dispose();occupied=false}
}




import {createServer,preview} from "vite"
import {profile,enquiry,originalResume} from './database.mjs'
import {respond} from './assistant.mjs'
import {ready} from './services.mjs'
function api(server){
  server.middlewares.use("/api", async (req,res)=>{
    function send(data,status=200){
      res.writeHead(status,{"Cache-Control":"no-store","Content-Type":"application/json"})
      res.end(JSON.stringify(data))
    }
    if(req.method==='GET'&&req.url.startsWith('/ready/'))return send({ready:await ready(req.url.slice(7))})
    if(req.url==="/profile" && req.method==="GET") return send(profile())
    if(req.url==='/resume'&&req.method==='GET'){
      const file=originalResume()
      if(!file)return send({},404)
      res.writeHead(200,{'Content-Type':'application/pdf','Content-Disposition':'inline; filename="' + file.filename + '"','Cache-Control':'no-store'})
      return res.end(file.content)
    }
    if(!['/chat','/contact'].includes(req.url) || req.method!=="POST") return send({},404)
    try {
      let body=""
      req.setEncoding("utf8")
      for await(const chunk of req){
        body+=chunk
        if(body.length>8192) return send({},413)
      }
      if(req.url==='/contact'){
       if(!req.headers['content-type']?.startsWith('application/json'))return send({},415)
       return enquiry(JSON.parse(body))?send({saved:true},201):send({},400)
      }
      const {message:q,previous}=JSON.parse(body)
      if(typeof q!=="string" || !q.trim() || q.length>400) return send({},400)
      const ctrl=new AbortController()
      res.on('close',()=>ctrl.abort())
      const safe=Array.isArray(previous?.projects)&&typeof previous.question==='string'?{projects:previous.projects.filter(x=>typeof x==='string').slice(0,3),question:previous.question}:null
      const result=await respond(q,safe,AbortSignal.any([ctrl.signal,AbortSignal.timeout(35000)]))
      if(!res.destroyed)send(result)
    }catch{send({},400)}
  })
}
const prod=process.argv.includes("--prod")
const config={host:"127.0.0.1",port:5184,strictPort:true}
const options={server:{...config,fs:{deny:[".env",".env.*","**/.git/**","**/.bootstrap/**","**/data/**","**/models/**","**/*.sqlite*","**/*.sql"]}},preview:config,plugins:[{name:"portfolio-api",configureServer:api,configurePreviewServer:api}]}
const server=await (prod?preview:createServer)(options)
if(!prod) await server.listen()
server.printUrls()




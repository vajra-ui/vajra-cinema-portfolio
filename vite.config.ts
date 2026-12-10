import {defineConfig} from 'vite'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {contact} from './server/contact.mjs'
export default defineConfig({
 plugins:[{name:'contact-preview',configureServer(server){
  const db=new DatabaseSync('.preview-inbox.sqlite');
  db.exec(readFileSync('drizzle/0000_contact.sql','utf8').replace('CREATE TABLE ','CREATE TABLE IF NOT EXISTS '));
  const binding={prepare:(sql:string)=>({bind:(...params:any[])=>({run:()=>db.prepare(sql).run(...params)})})};
  server.middlewares.use('/api/contact',async(req,res)=>{try{let body='';for await(const chunk of req){body+=chunk;if(body.length>10000){res.statusCode=413;res.end();return}}
   const url=(req.headers.origin||'http://localhost')+'/api/contact';const r=await contact(new Request(url,{method:req.method,headers:{'content-type':req.headers['content-type']||''},...(req.method==='POST'?{body}:{})}),binding);
   res.statusCode=r.status;res.setHeader('content-type','application/json');res.end(await r.text())}catch{res.statusCode=500;res.end()}})
 }}],build:{outDir:'dist/client',chunkSizeWarningLimit:950},esbuild:{jsx:'automatic'}
})

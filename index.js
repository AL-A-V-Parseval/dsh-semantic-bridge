import {candidate, rewrite} from './rewrite.js'
import {createRequire} from 'node:module'
import {join} from 'node:path'
export {Config} from './settings.js'
export const inject=['llm','webServer','storageDomain']

const require=createRequire(process.versions.electron
  ? join(process.resourcesPath,'app.asar','package.json')
  : import.meta.url)
const {z}=require('zod')
export const replyDomain={name:'semantic_bridge',version:1,layout:'per-record',tables:{replies:{valueSchema:z.string()}}}

export function apply(ctx, config) {
  const pending=new WeakMap(), cards=new Map(), lifetime=new AbortController()
  const opened=ctx.storageDomain.open(replyDomain)
  ctx.effect(()=>()=>{lifetime.abort();cards.clear();return opened.then(domain=>domain.close())})
  ctx.on('session/event',(session,event)=>{
    if(session.header.origin==='subagent' || session.header.origin==='side' || session.header.delegationDepth>0) return
    if(event.type==='turn/start' || event.type==='step/start') pending.delete(session)
    if(event.type==='assistant/message') pending.set(session,event)
    if(event.type!=='turn/end') return
    const last=pending.get(session)
    pending.delete(session)
    if(!last || last.data.turn!==event.data.turn || event.data.reason.kind!=='completed') return
    const item=candidate(last.data,config.targets.get(),config.fullMode.get())
    if(!item) return
    const key=`${session.id}:${last.seq}`
    const storageKey=key.replace(':','-')
    if(cards.has(key)) return
    const signal=AbortSignal.any([lifetime.signal,AbortSignal.timeout(60_000)])
    const job=opened.then(async domain=>{
      const table=domain.table('replies')
      const stored=table.get(storageKey)
      if(stored) return {text:stored}
      const text=await rewrite(ctx.llm,item,signal,config.translator.get())
      if(!text) return null
      await table.put(storageKey,text)
      return {text}
    }).catch(error=>{
      ctx.logger('semantic-bridge').warn('Rewrite or persistence failed (%s): %s',last.data.message.source.model,error.code ?? error.name)
      return {error:true}
    })
    cards.set(key,job)
    if(cards.size>128) cards.delete(cards.keys().next().value)
  },{global:true})
  ctx.effect(()=>ctx.webServer.register({kind:'exact',path:'/semantic-bridge/view',auth:'required',
    async resource(request,peer){
      if(peer?.principal.kind!=='owner') return new Response(null,{status:403})
       const query=new URL(request.url).searchParams
       const key=query.get('key')
       const storageKey=key.replace(':','-')
       const job=cards.get(key)
       const headers={'Cache-Control':'no-store'}
       const domain=await opened
       const record=domain.table('replies').get(storageKey)
       const stored=record === undefined ? null : {text:record}
       if(!job && !stored) return new Response(null,{status:204,headers})
       if(query.has('check')) return Response.json(true,{headers})
       if(!job) return Response.json(stored,{headers})
       const result=await job
      return cards.get(key)===job ? Response.json(result,{headers}) : new Response(null,{status:204,headers})
    }
  }))
}

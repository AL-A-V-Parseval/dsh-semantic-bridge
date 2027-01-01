import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,replyDomain} from './index.js'

function harness(records=new Map()) {
  const calls=[], events=new Map(), disposers=[]
  const ctx={
    storageDomain:{open:async spec=>{
      assert.equal(spec.name,'semantic_bridge')
      assert.equal(spec.layout,'per-record')
      return {table:name=>{
        assert.equal(name,'replies')
        return {get:key=>records.get(key),put:async(key,value)=>records.set(key,value)}
      },close:async()=>calls.push('close')}
    }},
    llm:{stream:async function*(){calls.push('rewrite');yield {type:'block-end',block:{type:'text',text:'精简后的结果'}};yield {type:'finish',reason:{kind:'stop'}}}},
    webServer:{register:handler=>handler},
    logger:()=>({warn:(...args)=>calls.push(args)}),
    effect:register=>disposers.push(register()),
    on:(event,fn)=>events.set(event,fn),
  }
  const config={targets:{get:()=>['codex/gpt-6-luna']},fullMode:{get:()=>true},translator:{get:()=> 'local/test'}}
  apply(ctx,config)
  return {calls,records,events,disposers}
}

const session={id:'session-1',header:{origin:'user',delegationDepth:0,createdAt:100}}
const message={type:'assistant/message',seq:7,data:{turn:2,message:{source:{provider:'codex',model:'gpt-6-luna'},content:[{type:'text',text:'需要特别说明的是，结果已验证。'}]}}}
const end={type:'turn/end',data:{turn:2,reason:{kind:'completed'}}}

test('declares one per-record reply table validated as strings',()=>{
  assert.equal(replyDomain.name,'semantic_bridge')
  assert.equal(replyDomain.version,1)
  assert.equal(replyDomain.layout,'per-record')
  assert.deepEqual(Object.keys(replyDomain.tables),['replies'])
  assert.equal(replyDomain.tables.replies.valueSchema.safeParse('reply').success,true)
  assert.equal(replyDomain.tables.replies.valueSchema.safeParse({text:'reply'}).success,false)
})

test('persists one rewrite and serves it after plugin remount without another model call',async()=>{
  const first=harness()
  first.events.get('session/event')(session,message)
  first.events.get('session/event')(session,end)
  const handler=first.disposers[1]
  const request=(url)=>handler.resource(new Request(`http://localhost${url}`),{principal:{kind:'owner'}})
  assert.equal((await request('/semantic-bridge/view?key=session-1%3A7&check')).status,200)
  assert.deepEqual(await (await request('/semantic-bridge/view?key=session-1%3A7')).json(),{text:'精简后的结果'})
  assert.equal(first.records.get('session-1-7'),'精简后的结果')
  assert.equal(first.calls.filter(call=>call==='rewrite').length,1)

  const second=harness(first.records)
  const response=await second.disposers[1].resource(new Request('http://localhost/semantic-bridge/view?key=session-1%3A7'),{principal:{kind:'owner'}})
  assert.deepEqual(await response.json(),{text:'精简后的结果'})
  assert.equal(second.calls.filter(call=>call==='rewrite').length,0)
})

test('refuses non-owner access and closes the opened domain on disposal',async()=>{
  const state=harness(), handler=state.disposers[1]
  const response=await handler.resource(new Request('http://localhost/semantic-bridge/view?key=session-1%3A7'),{principal:{kind:'guest'}})
  assert.equal(response.status,403)
  await state.disposers[0]()
  assert.deepEqual(state.calls,['close'])
})

test('does not expose a reply for another session with the same sequence',async()=>{
  const state=harness(new Map([['session-1-7','first session text']]))
  const handler=state.disposers[1]
  const response=await handler.resource(new Request('http://localhost/semantic-bridge/view?key=session-2%3A7'),{principal:{kind:'owner'}})
  assert.equal(response.status,204)
})

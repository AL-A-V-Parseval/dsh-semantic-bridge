window.__ModuleLoader__.load({id:'@local/semantic-bridge',factory(require){
  const React=require('react'), h=React.createElement, {MarkdownText}=require('@deepseek-ai/dsh-client-ui-primitives/client')
  function markdownLabels(t){return{code:{copyLabel:t('copy'),copiedLabel:t('copied'),toolbarLabels:{codeLabel:t('code'),wrapLabel:t('wrap'),unwrapLabel:t('unwrap')}},footnotes:t('footnotes')}}
  const replyCss=`
    .semantic-bridge-reply { color:var(--dsw-alias-label-primary,inherit); font-size:var(--dsh-content-font-size,14px); line-height:calc(24px + var(--dsh-content-font-delta,0px)); min-inline-size:0; }
    .semantic-bridge-reply-text { color:inherit; font:inherit; min-inline-size:0; }
    .semantic-bridge-reply-label { color:var(--dsw-alias-label-secondary,currentColor); font-size:var(--dsh-content-font-size-secondary,12px); line-height:1.4; margin-block-end:2px; }
    .semantic-bridge-original { margin-block-start:8px; padding:8px 10px; border-inline-start:2px solid var(--dsw-alias-border-l2); border-radius:0 6px 6px 0; background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 55%,transparent); }
    .semantic-bridge-reply-status { display:inline-flex; align-items:center; gap:6px; color:var(--dsw-alias-label-secondary,currentColor); font:inherit; font-size:var(--dsh-content-font-size-secondary,12px); line-height:1.4; }
    .semantic-bridge-reply-status[data-state=error] { color:var(--dsw-alias-state-error-primary,currentColor); }
    .semantic-bridge-reply-indicator { box-sizing:border-box; inline-size:10px; block-size:10px; border:1.5px solid currentColor; border-inline-end-color:transparent; border-radius:50%; animation:semantic-bridge-turn .8s linear infinite; }
    @keyframes semantic-bridge-turn { to { transform:rotate(360deg); } }
    @media (prefers-reduced-motion:reduce) { .semantic-bridge-reply-indicator { animation:none; border-inline-end-color:currentColor; opacity:.65; } }
    .semantic-bridge-original-toggle { appearance:none; border:0; padding:3px 0; margin-block:4px 0; background:transparent; color:var(--dsw-alias-label-secondary,currentColor); font:inherit; font-size:var(--dsh-content-font-size-secondary,12px); line-height:1.4; cursor:pointer; }
    .semantic-bridge-original-toggle:hover { color:var(--dsw-alias-label-primary,currentColor); }
    .semantic-bridge-original-toggle:focus-visible { outline:2px solid var(--dsw-alias-brand-primary,currentColor); outline-offset:2px; border-radius:3px; }
  `
  return {inject:['slots','locale','configForms','remote','remote.models'],apply(ctx){
    const ns='local.semanticBridge'
    ctx.locale.register(ns,'zh',{show:'展开原文',hide:'收起原文',translation:'译文',original:'原文',copy:'复制',copied:'已复制',code:'代码',wrap:'换行',unwrap:'取消换行',footnotes:'脚注',fullMode:'全量接管',modeHelp:'开启后，所选模型的普通文字回答无需命中关键词就会调用翻译模型，调用次数会增加。关闭后按关键词筛选。',busy:'正在精简回答…',failed:'未生成精简版，请看上方原文',modelSettings:'模型配置',notListed:'目录中不可用',catalogLoading:'正在读取模型目录…',catalogEmpty:'目录中暂无可用模型。',catalogError:'无法读取最新的模型目录。',catalogPartial:'部分提供商的模型目录读取失败。',unsaved:'有未保存的更改。',targets:'接管模型',targetHelp:'可选择多个模型；全部取消则不接管任何回答。',translator:'翻译模型',privacy:'若选择云端模型，命中的回答正文会发送给所选提供商。',loading:'正在读取设置…',unavailable:'无法读取语义桥设置。',readOnly:'当前连接无法保存设置。',save:'保存',saving:'正在保存…',saved:'已保存。',refused:'保存未成功。请重新打开设置后再试。'})
    ctx.locale.register(ns,'en',{show:'Show original reply',hide:'Hide original reply',translation:'Translation',original:'Original',copy:'Copy',copied:'Copied',code:'Code',wrap:'Wrap',unwrap:'Unwrap',footnotes:'Footnotes',fullMode:'Full mode',modeHelp:'Send eligible replies from selected models to the translator even without keywords. This increases model calls. Turn off for keyword filtering.',busy:'Simplifying reply…',failed:'Rewrite failed. See the original above.',modelSettings:'Model configuration',notListed:'Unavailable in catalog',catalogLoading:'Loading model catalog…',catalogEmpty:'No callable models in the catalog.',catalogError:'Could not read the latest model catalog.',catalogPartial:'Some providers’ model catalogs could not be loaded.',unsaved:'Unsaved changes.',targets:'Models to rewrite',targetHelp:'Select any number of models, or clear all to disable rewriting.',translator:'Translation model',privacy:'If you choose a cloud model, the body of each matching reply will be sent to the selected provider.',loading:'Loading settings…',unavailable:'Semantic bridge settings are unavailable.',readOnly:'Settings cannot be saved from this connection.',save:'Save',saving:'Saving…',saved:'Saved.',refused:'Settings were not saved. Reopen the page and try again.'})
    const t=ctx.locale.bind(ns)
    function Card({sessionId,seq,turn,useChat}){
      const key=`${sessionId}:${seq}`
      const [state,set]=React.useState(null)
      const [expanded,setExpanded]=React.useState(false)
      const control=React.useId()
       const original=useChat(snapshot=>snapshot.locations.getTurn(turn.turn).find(nodeKey=>{
         const node=snapshot.nodes.get(nodeKey)
         return node?.kind==='assistant-step' && node.data.finalNode?.seq===seq
       }))
       const originalBlocks=useChat(snapshot=>{
         if(original===undefined) return []
         const node=snapshot.nodes.get(original)
         return node?.kind==='assistant-step' ? node.data.blocks.filter(block=>block.kind==='text') : []
       })
      React.useEffect(()=>{
        const controller=new AbortController(), signal=controller.signal
        const path='/semantic-bridge/view?key='+encodeURIComponent(key)
        async function load(){
          const check=await fetch(path+'&check',{signal})
          if(check.status===204 || check.status===401 || check.status===403) return
          if(!check.ok) throw Error(String(check.status))
          set({key,busy:true})
          const res=await fetch(path,{signal})
          if(!res.ok) throw Error(String(res.status))
          const data=res.status===204 ? null : await res.json()
          if(!signal.aborted) set(data && {key,...data})
        }
        load().catch(()=>{if(!signal.aborted) set({key,error:true})})
        return ()=>controller.abort()
      },[key])
      if(state?.key!==key) return null
      // Scope to this chat pane and closing node. Keep DSH's native Markdown
      // mounted, and leave its reasoning, tools, and message actions alone.
       const originalStyle = original!==undefined
         ? `[data-chat-flow]:has([data-semantic-bridge="${CSS.escape(control)}"]) [data-chat-flow-kind="assistant-step"][data-chat-node-key="${CSS.escape(original)}"]:not([data-chat-group-part="reasoning"]) [data-text-interaction-source]:not([data-variant="think"] *) { display:none; }`
         : null
       return h(React.Fragment,null,
          h('style',null,replyCss),
          originalStyle && h('style',null,originalStyle),
         state.busy && h('div',{className:'semantic-bridge-reply-status','data-state':'busy',role:'status','aria-live':'polite'},
           h('span',{className:'semantic-bridge-reply-indicator','aria-hidden':true}),h('span',null,t('busy'))),
         state.error && h('div',{className:'semantic-bridge-reply-status','data-state':'error',role:'status','aria-live':'polite'},t('failed')),
            !state.busy && !state.error && h('div',{className:'semantic-bridge-reply','data-semantic-bridge':control},[
             h('div',{key:'translation-label',className:'semantic-bridge-reply-label'},t('translation')),
             h('div',{key:'translation-text',className:'semantic-bridge-reply-text'},h(MarkdownText,{text:state.text,labels:markdownLabels(t),omitHtml:true})),
             original!==undefined && h(React.Fragment,{key:'original'},[
               h('button',{key:'toggle',type:'button',className:'semantic-bridge-original-toggle','aria-expanded':expanded,'aria-controls':control+'-original',onClick:()=>setExpanded(value=>!value)},t(expanded?'hide':'show')),
                expanded && h('section',{key:'panel',id:control+'-original',className:'semantic-bridge-original','aria-label':t('original')},[
                  h('div',{key:'label',className:'semantic-bridge-reply-label'},t('original')),
                  ...originalBlocks.map((block,index)=>h(MarkdownText,{key:index,text:block.text,labels:markdownLabels(t),omitHtml:true}))])
              ])]))
    }
    const name='conversation.chat.turnTail'
    ctx.slots.inject(name,()=>ctx.slots.register({name,id:'local-semantic-bridge',order:10},props=>h(Card,{...props,key:`${props.sessionId}:${props.seq}`})))

    const remote=ctx.remote
    function useModelCatalog(){
      const [catalog,setCatalog]=React.useState({groups:null,status:'loading'})
      React.useEffect(()=>{
        let generation=0
        async function refresh(clear=false){
          const request=++generation
          setCatalog(previous=>({groups:clear ? null : previous.groups,status:'loading'}))
          try {
            const result=await remote.models.catalog()
            if(request!==generation) return
            if(result.ok) setCatalog({groups:result.value.groups,status:result.value.failures.length ? 'partial' : 'ready'})
            else setCatalog(previous=>({...previous,status:'error'}))
          } catch {
            if(request===generation) setCatalog(previous=>({...previous,status:'error'}))
          }
        }
        const disposers=['llm/adapters-updated','llm/models-updated','settings/document-updated',
          'credentials/record-updated','credentials/reference-updated'].map(event=>remote.$on(event,()=>{void refresh()}))
        disposers.push(ctx.on('connection/reset',()=>{void refresh(true)}))
        void refresh()
        return ()=>{generation++;for(const dispose of disposers) dispose()}
      },[])
      return catalog
    }
    const css=`
      .semantic-bridge-settings { color:var(--dsw-alias-label-primary); display:grid; gap:16px; min-inline-size:0; }
      .semantic-bridge-settings h2 { font-size:16px; font-weight:600; margin:0; }
      .semantic-bridge-panel { border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-layer-1); min-inline-size:0; }
      .semantic-bridge-panel fieldset { padding:0; border:0; margin:0; min-inline-size:0; }
      .semantic-bridge-panel legend, .semantic-bridge-translator > label { padding:14px 16px 0; font-weight:600; }
      .semantic-bridge-help { color:var(--dsw-alias-label-secondary); margin:5px 16px 10px; font-size:13px; line-height:1.45; }
      .semantic-bridge-row { display:grid; grid-template-columns:auto minmax(0,1fr) minmax(0,auto); gap:10px; align-items:center; min-block-size:42px; margin-inline:8px; padding:6px 8px; border-block-start:1px solid var(--dsw-alias-border-l1); cursor:pointer; overflow-wrap:anywhere; }
      .semantic-bridge-row:hover, .semantic-bridge-row:focus-within { background:var(--dsw-alias-bg-layer-2); }
      .semantic-bridge-row small { color:var(--dsw-alias-label-secondary); text-align:end; }
      .semantic-bridge-row input { inline-size:16px; block-size:16px; margin:0; accent-color:var(--dsw-alias-brand-primary); }
      .semantic-bridge-translator { display:grid; border-block-start:1px solid var(--dsw-alias-border-l1); }
      .semantic-bridge-translator select { margin:8px 16px 2px; font:inherit; color:inherit; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l2); border-radius:8px; min-inline-size:0; min-block-size:40px; padding:6px 10px; }
      .semantic-bridge-actions { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; padding:12px 16px; border-block-start:1px solid var(--dsw-alias-border-l1); }
      .semantic-bridge-actions button { color:var(--dsw-alias-label-primary); background:color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,var(--dsw-alias-bg-layer-1)); border:1px solid var(--dsw-alias-border-l2); border-radius:8px; padding:8px 15px; font:inherit; font-weight:600; cursor:pointer; }
      .semantic-bridge-actions button:disabled { opacity:.6; cursor:default; }
      .semantic-bridge-settings :focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
      .semantic-bridge-status { font-size:13px; color:var(--dsw-alias-label-secondary); }
      .semantic-bridge-status[data-state=saved] { color:var(--dsw-alias-state-success-primary); }
      .semantic-bridge-status[data-state=refused] { color:var(--dsw-alias-state-error-primary); }
    `
    function Settings({form}){
      const [draft,setDraft]=React.useState(null)
      const [status,setStatus]=React.useState(null)
      const catalog=useModelCatalog()
      const id=React.useId(), translatorId=id+'-translator', privacyId=id+'-privacy'
      const state=React.useSyncExternalStore(listener=>form.subscribe(listener),()=>form.getSnapshot())
      const section=body=>h('section',{className:'semantic-bridge-settings','aria-labelledby':id},
        h('style',null,css),h('h2',{id},t('modelSettings')),body)
      if(state.status!=='ready') return section(h('p',{role:'status'},t(state.status==='unavailable' ? 'unavailable' : 'loading')))
      const {value,revision,writable}=state
      const {targets,translator,fullMode}=draft ?? value
      const models=new Map()
      for(const group of catalog.groups ?? []){
        const provider=group.name===group.id ? group.name : `${group.name} (${group.id})`
        for(const model of group.models) models.set(`${group.id}/${model.id}`, [model.name,provider])
      }
      const targetOptions=[...new Set([...models.keys(),...targets])]
      const translatorOptions=[...new Set([...models.keys(),translator])]
      const display=route=>models.get(route) ?? [route,t('notListed')]
      const disabled=!writable || status==='saving'
      function change(next){
        setDraft({targets,translator,fullMode,revision:draft ? draft.revision : revision,...next})
        setStatus(null)
      }
      async function save(event){
        event.preventDefault()
        if(!draft || disabled) return
        setStatus('saving')
        try {
          const accepted=await form.mutate([
            {op:'set',path:['fullMode'],value:fullMode},
            {op:'set',path:['targets'],value:targets},
            {op:'set',path:['translator'],value:translator},
          ],draft.revision)
          if(accepted) setDraft(null)
          setStatus(accepted ? 'saved' : 'refused')
        } catch {
          setStatus('refused')
        }
      }
      return section(h('form',{onSubmit:save,className:'semantic-bridge-panel','aria-busy':status==='saving'},
        catalog.status!=='ready' && h('p',{className:'semantic-bridge-help',role:'status'},t(catalog.status==='error' ? 'catalogError' : catalog.status==='partial' ? 'catalogPartial' : 'catalogLoading')),
        catalog.status==='ready' && !models.size && h('p',{className:'semantic-bridge-help',role:'status'},t('catalogEmpty')),
        h('label',{className:'semantic-bridge-row'},
          h('input',{type:'checkbox',disabled,checked:fullMode,onChange:event=>change({fullMode:event.target.checked})}),
          h('span',null,t('fullMode'))),
        h('p',{className:'semantic-bridge-help'},t('modeHelp')),
        h('fieldset',{disabled,'aria-describedby':id+'-targets'},h('legend',null,t('targets')),h('p',{className:'semantic-bridge-help',id:id+'-targets'},t('targetHelp')),
          targetOptions.map(route=>{
            const [model,provider]=display(route)
            return h('label',{key:route,className:'semantic-bridge-row',title:route},
              h('input',{type:'checkbox',checked:targets.includes(route),onChange:event=>change({targets:event.target.checked ? [...targets,route] : targets.filter(selected=>selected!==route)})}),
              h('span',null,model),h('small',null,provider))
          })),
        h('div',{className:'semantic-bridge-translator'},h('label',{htmlFor:translatorId},t('translator')),
          h('select',{id:translatorId,disabled,value:translator,'aria-describedby':privacyId,onChange:event=>change({translator:event.target.value})},
            translatorOptions.map(route=>h('option',{key:route,value:route,disabled:!models.has(route)},display(route).join(' · ')))),
          h('p',{className:'semantic-bridge-help',id:privacyId},t('privacy'))),
        h('div',{className:'semantic-bridge-actions'},h('button',{type:'submit',disabled:disabled || !draft},t(status==='saving' ? 'saving' : 'save')),
          h('span',{role:'status',className:'semantic-bridge-status','data-state':status},!writable ? t('readOnly') : status && status!=='saving' ? t(status) : draft && status!=='saving' ? t('unsaved') : null))))
    }
    const form=ctx.configForms.get('semantic-bridge')
    const configSlot='plugins.bundle.config'
    ctx.slots.inject(configSlot,()=>ctx.slots.register({name:configSlot,key:'@local/semantic-bridge'},()=>h(Settings,{form})))
  }}
}})

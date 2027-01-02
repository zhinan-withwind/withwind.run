const $=id=>document.getElementById(id)
const main=$('main'), modal=$('dialog'), STORAGE='founderway.coach.toolbox.1'
let state={drafts:{},records:[]}, tool, step, d, category='全部', scope='all', timer
function localOnly(){
 $('storage').textContent='瀏覽器存儲不可用，離開前請下載報告'
}
try{state=JSON.parse(localStorage.getItem(STORAGE))||state}catch{localOnly()}
function save(){
 try{localStorage.setItem(STORAGE,JSON.stringify(state));return true}
 catch{localOnly();return false}
}
function tip(message){
 $('notice').textContent=message
 clearTimeout(timer)
 timer=setTimeout(()=>$('notice').textContent='',3200)
}
function popup(title,content,confirm='',cb){
 modal.innerHTML=`<h2 id="modalTitle">${title}</h2>${content}<div class="buttons"><button class="quiet" id="close">${confirm?'取消':'知道了'}</button>${confirm?`<button class="primary" id="ok">${confirm}</button>`:''}</div>`
 $('close').onclick=()=>modal.close()
 if(cb)$('ok').onclick=()=>{modal.close();cb()}
 modal.showModal()
}
$('help').onclick=()=>popup('怎樣使用工具箱',`<p>選一個工具，帶著一件具體的事開始練習。也可以點擊「填入示例」，改動答案後查看結果。</p>
<p>填寫中會自動保存草稿。完成時點擊「生成報告」，可在「我的記錄」裡回看、複製練習或刪除，也可以下載長圖、列印或另存 PDF。</p>
<p>練習只保存在這台設備的當前瀏覽器中。請勿填寫真實姓名、聯繫方式或企業機密。私密瀏覽或清除網站數據可能丟失記錄。分享前請檢查報告中的個人和團隊信息。</p>
<p class="hint">建道課堂體驗版，練習參考 Asia Coaching《CEO高管教練®》及《商務教練》。行動記錄參考《商務教練》第 107、109–110 頁。5R 與雙輪矩陣等練習由 Paul Jeong 署名，授課使用須遵循相應許可。自評供學習與討論。</p>`)
function showPage(html){
 main.innerHTML=html
 window.scrollTo(0,0)
 main.focus({preventScroll:true})
}
const find=k=>meta.find(t=>t.key===k)
const at=ts=>new Date(ts).toLocaleString('zh-Hant',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})
function go(hash){if(location.hash==='#'+hash)route();else location.hash=hash}
function home(){
 showPage(`<section class="hero"><div class="intro"><div class="eyebrow"><i></i> COACHING TOOLKIT</div><h1>建道教練工具箱</h1>
 <p>帶著一個真實的問題，<span>找到下一步行動。</span></p></div>${landscape}</section>
 <div class="collection"><h2>選擇練習</h2><div class="tabs">${['全部','自我探索','目標行動','團隊溝通'].map(t=>`<button data-cat="${t}" aria-pressed="${t===category}">${t}</button>`).join('')}</div></div>
 <div class="grid">${meta.map(t=>`<a class="tile" href="#${t.key}" data-group="${t.group}" ${category!=='全部'&&t.group!==category?'hidden':''}><div class="tileHead">${illustration(t.i)}<span class="time">${state.drafts[t.key]?'繼續填寫':clockIcon+' '+t.minutes+' 分鐘'}</span></div><h3>${t.title}${arrow}</h3><p>${t.desc}</p></a>`).join('')}</div>`)
 main.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{
  category=b.dataset.cat
  main.querySelectorAll('[data-cat]').forEach(el=>el.setAttribute('aria-pressed',el===b))
  main.querySelectorAll('.tile').forEach(a=>a.hidden=category!=='全部'&&a.dataset.group!==category)
 })
}
function field(id,label,placeholder='',required=true,type='text',limit=180){
 const attrs=`name="${id}" id="${id}" maxlength="${limit}" placeholder="${esc(placeholder)}" ${required?'required':''}`
 return `<div class="field"><label for="${id}">${label}${required?'':'<small>選填</small>'}</label>${type==='area'?`<textarea rows="3" ${attrs}>${esc(d[id])}</textarea>`:`<input type="${type}" ${attrs} value="${esc(d[id])}">`}</div>`
}
function scale(id,name,hint,start,ends){
 return `<fieldset class="scale"><legend>${name}</legend><p class="hint">${hint}</p><div class="options">${Array.from({length:11-start},(_,i)=>`<label><input type="radio" name="${id}" value="${i+start}" ${d[id]===String(i+start)?'checked':''} required><span>${i+start}</span></label>`).join('')}</div><div class="endpoints"><span>${ends[0]}</span><span>${ends[1]}</span></div></fieldset>`
}
function numbers(id,label,min,max){
 return `<input type="number" name="${id}" value="${esc(d[id])}" min="${min}" max="${max}" step="1" required inputmode="numeric" aria-label="${label}" placeholder="—">`
}
const actionForm=()=>`<h3>${tool.key==='talk'?'你準備怎樣兌現承諾？':'接下來，你願意做什麼？'}</h3>
 ${field('reflection','我的思考',tool.q2,false,'area')}
 ${field('action','下一步行動','寫下一件可觀察、能做到的事',true,'area')}
 ${field('support','誰能支持你？怎樣跟進？','同伴、教練或自己，約定一種跟進方式',tool.key==='talk')}
 ${field('date','復盤日期','',tool.key==='talk','date')}
 ${field('evidence','如何確認結果？','復盤時，帶來什麼事實或記錄？',false)}`
function formContent(k,last){
 if(last)return (k==='talk'?`<div class="choice">已選方案　${esc(d['o'+d.pick])}</div>`:'')+actionForm()
 if(k==='needs'){
  const j=Math.max(0,step-1)
  return `${step===0?`<label class="checkbox"><input name="team" type="checkbox" ${d.team?'checked':''}>同時評估目前團隊和未來團隊</label>`:''}
  <p class="hint">${j?j===1?'從你的視角，評估團隊目前各項需求的滿足程度。':'設想未來的團隊，你希望各項需求滿足到什麼程度？':'此刻，這些需求得到了多大程度的滿足？'} 0 分代表尚未滿足，10 分代表充分滿足。</p>
  ${needs.map((t,i)=>j||Math.floor(i/4)===step?scale('n'+j+i,t,j?'':needHints[i],0,['尚未滿足','充分滿足']):'').join('')}`
 }
 if(k==='cup')return field('goal','你想實現什麼目標？','寫明期待的結果和時間，例如月底前完成項目交接',true,'area')+cupNames.map((name,i)=>scale('c'+i,'CUP'[i]+'　'+name,['對實現這個目標，你有多大把握？','這件事需要多快付諸行動？','你對下一步的做法、時間和分工有多清楚？'][i],1,[['沒有把握','非常確定'],['可以稍等','十分緊急'],['還沒計劃','十分清晰']][i])).join('')
 if(k==='lead')return `<p class="hint">想象兩次帶隊經歷。可以修改情境名稱，再為四種帶隊方式分配百分比，每列合計 100%。沒有使用的方式請填 0。</p>
 <div class="matrix"><span>帶隊方式</span>${[0,1].map(j=>`<input required maxlength="12" aria-label="情境${j+1}名稱" name="col${j}" value="${esc(d['col'+j])}">`).join('')}
 ${styles.map((name,i)=>`<div><b>${name}</b><small>${leads[i]}</small></div>${[0,1].map(j=>numbers('l'+j+i,name+' 情境'+(j+1)+' 百分比',0,100)).join('')}`).join('')}
 <b>合計</b><output id="sum0"></output><output id="sum1"></output></div>`
 if(k==='values')return !step?timelines.map((t,i)=>field('t'+i,t+'　'+['哪一次選擇讓你至今感到自豪？','現在，你最不願意妥協的是什麼？','你希望別人如何描述你的做事方式？'][i],['回想當時你做了什麼','想想最近的一次取捨','寫下希望保留下來的品質'][i],true,'area')).join(''):
 `<p class="hint">回看三個時間點。哪一個詞能貫穿它們？可以點選一個提示詞，或直接輸入自己的答案。</p>
 <div class="tags">${['坦誠','責任','成長','自由','信任','創造','關愛','勇氣'].map(t=>`<button type="button" data-value="${t}">${t}</button>`).join('')}</div>${field('core','我最看重的價值','寫下一個關鍵詞',true,'text',24)}${field('choice','這個價值如何影響你的決定？','舉一次你為了它而放棄其他選項的例子',true,'area')}`
 if(k==='talk'){
  if(step===0)return field('mood','今天感覺怎麼樣？','留一點時間，聽聽當下真實的感受。',true,'area')
  if(step===1)return field('goal','今天最想談什麼？','談話結束時，你希望帶走什麼結果？',true,'area')
  if(step===2)return field('fact','最近發生了什麼？','描述事實和遇到的困難',true,'area')+field('why','你認為是什麼阻礙了進展？','分開記錄觀察和推測',true,'area')
  return `<p class="hint">先寫下三種可行的做法，選擇最願意嘗試的一種。</p>${[0,1,2].map(i=>`<div class="option">${field('o'+i,'方案 '+(i+1),['最容易開始的做法','換一個角度呢？','如果有人支持你呢？'][i])}<label class="checkbox"><input type="radio" required name="pick" value="${i}" ${d.pick===String(i)?'checked':''}>選定此項</label></div>`).join('')}`
 }
 return `<p class="hint">用兩輪記錄時間和精力的投入程度。可修改八個維度，按本次練習約定的 0–10 分填寫，0 代表沒有投入，10 代表充分投入。</p>
 <div class="matrix weekly"><span>維度 · 可改名</span><span>本週回顧</span><span>下週計劃</span>
 ${themes.map((_,i)=>`<input name="key${i}" value="${esc(d['key'+i])}" required maxlength="7" aria-label="維度${i+1}">${numbers('w'+i,'本週第'+(i+1)+'項',0,10)}${numbers('z'+i,'下週第'+(i+1)+'項',0,10)}`).join('')}</div>`
}
function refreshPreview(){
 const k=tool.key,last=step===stages(k,d).length-1
 if(k==='lead'&&!last)for(let j=0;j<2;j++){
  const t=total(d,j)
  $('sum'+j).textContent=t+'%'+(t===100?' ✓':(t<100?' 余 ':' 超 ')+Math.abs(t-100))
 }
 let body=chartFor(k,d)
 if(k==='values'||k==='talk'){
  const pairs=k==='values'?timelines.map((t,i)=>[t,d['t'+i]]).concat([['核心價值',d.core],['我的取捨',d.choice]]):phases.map((t,i)=>[t,[d.mood,d.goal,d.fact,d['o'+d.pick],d.action][i]])
  body=`<div class="timeline">${pairs.map(([t,v],i)=>`<div class="${filled(v)?'done':''}"><b>${t}</b><p>${esc(v||'…')}</p></div>`).join('')}</div>`
 }
 const before={cup:'三項分數相乘，再除以 1000，顯示為百分比。僅作自評。',needs:'填完一組八項，圖中的點會連成一圈。',lead:'兩種情境分別計算，沒有標準配比。',week:'上輪回看本週，下輪安排下週。'}
 $('preview').innerHTML=body+(last?`<p class="insight">${esc(summary(k,d))}</p>`:before[k]?`<p class="hint">${before[k]}</p>`:'')
}
function remember(){
 state.drafts[tool.key]={step,d,ts:Date.now()}
 const saved=save()
 if($('draft'))$('draft').textContent=saved?'草稿已保存':'僅本次頁面有效'
}
function checkForm(form){
 const fields=[...form.elements].filter(f=>f.name)
 function fail(f,msg){
  $('error').textContent=msg
  f.focus();(f.closest('fieldset')||f).scrollIntoView({block:'center'})
  return false
 }
 for(const f of fields){
  if(f.type==='radio'&&!filled(d[f.name]))return fail(f,'請完成「'+(f.closest('fieldset')?.querySelector('legend').textContent||'選擇一項方案')+'」。')
  if((f.required&&!filled(f.value))||!f.validity.valid)return fail(f,f.type==='number'?'請填寫 '+f.min+' 到 '+f.max+' 之間的整數，未使用可填 0。':'請完整填寫這一項。')
 }
 if(step===0&&tool.key==='lead'){
  for(let j=0;j<2;j++)if(total(d,j)!==100)return fail(form.elements['l'+j+'0'],'「'+d['col'+j]+'」合計為 '+total(d,j)+'%，請調整為 100%。')
 }
 return true
}
function edit(){
 const k=tool.key,steps=stages(k,d),last=step===steps.length-1
 showPage(`<div class="crumb"><a href="#home">← 全部工具</a><span id="draft">${state.drafts[k]?'草稿已保存':''}</span></div>
 <div class="formHead">${illustration(tool.i)}<h1>${tool.title}</h1><div class="formActions"><button class="ghost" id="example">填入示例</button><button class="subtle" id="reset">重填</button></div></div>
 <div class="work ${last?'last':''}"><form id="exercise" novalidate><div class="progress">${steps.map((_,i)=>`<i class="${i<=step?'passed':''}"></i>`).join('')}</div>
 <div class="stage"><h2>${steps[step]}</h2><span>${step+1} / ${steps.length}</span></div>
 ${formContent(k,last)}
 <p id="error" role="alert"></p>
 <div class="buttons">${step?'<button type="button" class="quiet" id="back">上一步</button>':''}<button class="primary" type="submit">${last?'生成報告':step+2===steps.length&&k!=='talk'?'查看結果':'下一步'}${arrow}</button></div>
 </form><aside><div class="visual"><h3>${k==='values'?'我的價值線索':k==='talk'?'會談紀要':last?'本次發現':'實時預覽'}</h3><div id="preview"></div></div>
 <div class="question"><small>建道提問</small><p>${last?tool.q:tool.q2}</p></div>
 <p class="cite">《CEO高管教練》建道課堂版 · 第 ${tool.pages} 頁</p></aside></div>`)
 const form=$('exercise')
 form.oninput=e=>{
  const f=e.target
  if(!f.name)return
  d[f.name]=f.type==='checkbox'?f.checked:f.value
  $('error').textContent=''
  if(f.name==='team'){
   $('main').querySelector('.stage span').textContent='1 / '+stages(k,d).length
   main.querySelector('.progress').innerHTML=stages(k,d).map((_,i)=>`<i class="${i?'':'passed'}"></i>`).join('')
  }
  remember();refreshPreview()
 }
 form.querySelectorAll('[data-value]').forEach(b=>b.onclick=()=>{$('core').value=b.dataset.value;$('core').dispatchEvent(new Event('input',{bubbles:true}))})
 form.onsubmit=e=>{
  e.preventDefault()
  if(!checkForm(form))return
  if(!last){step++;remember();edit();return}
  const record={k,ts:Date.now(),d}
  state.records.unshift(record);delete state.drafts[k]
  const saved=save();scope='all'
  go('report/'+record.ts);tip(saved?'報告已保存到我的記錄':'本次未能保存，請先下載報告')
 }
 if(step)$('back').onclick=()=>{step--;remember();edit()}
 function replaceDraft(title,fn){
  if(state.drafts[k])popup(title,'<p>當前工具的未完成內容會被替換，已生成的報告會保留。</p>','繼續',fn)
  else fn()
 }
 $('reset').onclick=()=>replaceDraft('清空這次填寫？',()=>{delete state.drafts[k];save();step=0;d=defaultData(k);edit()})
 $('example').onclick=()=>replaceDraft('填入示例？',()=>{
  d=example(k)
  let date=new Date();date.setDate(date.getDate()+7);date.setMinutes(date.getMinutes()-date.getTimezoneOffset())
  d.date=date.toISOString().slice(0,10)
  step=0;remember();edit();$('draft').textContent='已填入示例，可直接修改'
 })
 refreshPreview()
}
function historyView(){
 const entries=state.records.filter(r=>scope==='all'||r.k===scope)
 const drafts=meta.filter(t=>state.drafts[t.key]&&(scope==='all'||t.key===scope))
 showPage(`<div class="historyTitle"><h1>我的記錄</h1><select aria-label="按工具篩選" id="scope">${[['all','全部工具'],...meta.map(t=>[t.key,t.title])].map(([k,t])=>`<option value="${k}" ${scope===k?'selected':''}>${t}</option>`).join('')}</select></div>
 <p class="hint">練習按時間排列，只在當前瀏覽器可見。需要長期留存時，請下載報告。</p>
 ${drafts.length?'<h2 class="sectionTitle">繼續填寫</h2>':''}
 ${drafts.map(t=>`<div class="row"><a href="#${t.key}">${illustration(t.i)}<div><h3>${t.title}</h3><p>${at(state.drafts[t.key].ts)}　·　草稿</p></div>${arrow}</a><button data-drop="${t.key}">刪除</button></div>`).join('')}
 ${entries.length?'<h2 class="sectionTitle">練習報告</h2>':''}
 ${entries.map(r=>`<div class="row"><a href="#report/${r.ts}">${illustration(find(r.k).i)}<div><h3>${find(r.k).title}</h3><p>${at(r.ts)}　·　${esc(r.d.goal||r.d.action)}</p></div>${arrow}</a><button data-drop="${r.ts}">刪除</button></div>`).join('')}
 ${!drafts.length&&!entries.length?`<div class="empty">${illustration(3)}<h2>${scope==='all'?'還沒有練習記錄':'暫無這項練習的記錄'}</h2><a class="primary" href="#${scope==='all'?'home':scope}">開始練習 ${arrow}</a></div>`:''}`)
 $('scope').onchange=()=>{scope=$('scope').value;historyView()}
 main.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>popup('刪除這條記錄？','<p>刪除後將無法恢復，其他記錄會保留。</p>','確認刪除',()=>{
  const id=b.dataset.drop
  if(find(id))delete state.drafts[id]
  else state.records=state.records.filter(r=>String(r.ts)!==id)
  if(!save())tip('瀏覽器存儲不可用，刪除暫未寫入')
  historyView()
 }))
}
function comparison(r){
 const {d,k}=r
 const older=state.records.find(x=>x.ts<r.ts&&x.k===k&&(k!=='cup'||d.goal===x.d.goal))
 if(!older)return ''
 let diff=''
 const compare=(names,p)=>names.map((t,i)=>t+' '+signed(d[p+i]-older.d[p+i])).join('　')
 if(k==='cup')diff=compare(cupNames,'c')
 if(k==='needs')diff=compare(needs,'n0')
 if(k==='week'&&dimensions(d).every((t,i)=>t===dimensions(older.d)[i]))diff='本週投入　'+compare(dimensions(d),'w')
 if(k==='lead'&&d.col0===older.d.col0&&d.col1===older.d.col1)diff=d.col0+'（百分點）　'+compare(styles,'l0')+'\n'+d.col1+'（百分點）　'+compare(styles,'l1')
 return `<div class="compare"><a href="#report/${older.ts}">上一次練習 · ${at(older.ts)} ↗</a><p>${diff?'與上次相比　'+esc(diff):'上次的行動　'+esc(older.d.action)}</p></div>`
}
function report(r){
 const t=find(r.k),data=r.d,chart=chartFor(t.key,data),rows=rowsFor(t.key,data)
 const file=`建道-${t.title}-${r.ts}.png`
 showPage(`<div class="crumb"><a href="#history">← 我的記錄</a><a href="#home">全部工具 →</a></div>
 <article class="report report-${t.key}"><div class="reportTop"><div><p class="eyebrow">練習報告　/　${at(r.ts)}</p><h1>${t.title}</h1></div>${illustration(t.i)}</div>
 <div class="actions"><button class="primary" id="png">下載長圖</button><button class="ghost" id="print">列印 / PDF</button><button id="copy" class="quiet">複製為新練習</button></div>
 <div class="results ${chart?'':'plain'}">${chart?`<div class="outputChart">${chart}</div>`:''}<div class="answers">${rows.map(([title,value])=>`<section class="${title==='建道提問'?'question':''}"><h3>${esc(title)}</h3><p>${esc(value)}</p></section>`).join('')}</div></div>
 ${comparison(r)}
 <p class="cite">建道(國際)教練學院　·　個人練習記錄　/　供學習與討論</p></article>`)
 $('print').onclick=()=>window.print()
 $('png').onclick=async function(){
  this.disabled=true;this.textContent='正在生成…'
  try{
   const blob=await window.reportPNG({title:t.title,number:t.no,date:'練習報告　'+at(r.ts),chart,rows,logo:$('logo')})
   if(matchMedia('(pointer: coarse)').matches){
    const reader=new FileReader()
    reader.onload=()=>{
     if(!this.isConnected)return
     popup('保存練習長圖','<p class="hint">長按圖片保存，或點擊下方下載。分享前請檢查個人信息。</p><img class="poster" id="poster" alt="練習報告長圖">')
     $('poster').src=reader.result
     const a=document.createElement('a')
     a.href=reader.result;a.className='primary';a.download=file;a.textContent='下載圖片'
     modal.querySelector('.buttons').append(a)
     modal.scrollTop=0
    }
    reader.readAsDataURL(blob)
   }else{
    const url=URL.createObjectURL(blob)
    const a=document.createElement('a');a.download=file;a.href=url
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
    tip('長圖已生成，分享前請檢查個人信息')
   }
  }catch{tip('長圖生成失敗，請嘗試列印或另存 PDF')}
  finally{this.disabled=false;this.textContent='下載長圖'}
 }
 $('copy').onclick=()=>{
  const copy=()=>{state.drafts[t.key]={step:0,d:{...data},ts:Date.now()};save();go(t.key)}
  if(state.drafts[t.key])popup('替換已有草稿？','<p>此工具有未完成的練習。複製後會替換草稿，已有報告會保留。</p>','替換草稿',copy)
  else copy()
 }
}
function route(){
 if(modal.open)modal.close()
 const [key,id]=location.hash.slice(1).split('/')
 tool=find(key)
 const inHistory=key==='history'||key==='report'
 $('nav-home').classList.toggle('active',!inHistory)
 $('nav-history').classList.toggle('active',inHistory)
 document.title=(tool?.title|| (inHistory?'我的記錄':'全部工具'))+' · 建道教練工具箱'
 if(key==='history')return historyView()
 if(key==='report'){
  const record=state.records.find(r=>String(r.ts)===id)
  if(!record)return go('history')
  document.title=`${find(record.k).title} · 練習報告`
  return report(record)
 }
 if(!tool)return home()
 const draft=state.drafts[key]
 d=draft?.d||defaultData(key)
 step=draft?.step||0
 edit()
}
// 切換瀏覽器標籤時，不用舊的記錄列表覆蓋其他工具剛保存的報告。
window.addEventListener('storage',e=>{
 if(e.key!==STORAGE)return
 state=e.newValue?JSON.parse(e.newValue):{drafts:{},records:[]}
 if(!tool&&!location.hash.startsWith('#report'))route()
})
window.addEventListener('hashchange',route)
route()

const meta=[
 ['needs','8N 需求矩陣','從八項需求中找到優先改善項。','自我探索',3,'114、115、119、133、134','把眼下最迫切的需求標出來。它影響了哪個決定？','寫完後，哪一項和你最初的判斷不同？'],
 ['cup','CUP 目標檢驗','看看實現目標還缺哪些條件。','目標行動',2,'66、67','你對目標、時間和計劃的把握，哪一項最需要再談？','哪一個分數最難給？你還缺什麼信息？'],
 ['lead','領導力風格','對比不同情境中的帶隊方式。','團隊溝通',3,'30、31','什麼情境最容易讓你改變帶隊方式？','哪項決定你願意交還給同事？你會怎樣說明邊界？'],
 ['values','核心價值觀探索','回看選擇，找出最看重的價值。','自我探索',5,'12、137','選出一項最看重的價值觀，舉出你為它放棄過的一個選擇。','上一次在利潤和承諾之間做選擇時，你們守住了什麼？'],
 ['talk','5R 教練對話','用五個步驟把困惑變成行動。','團隊溝通',10,'85–89、129','你希望這次談話結束時，雙方能約定什麼？','如果只剩三分鐘，哪一個問題能幫助對方定下行動？'],
 ['week','雙輪成長復盤','回看本週，安排下週的投入。','目標行動',5,'41、44、69、125','下次跟進時，你會怎樣問起雙方約定的行動？','下一次會面時，對方希望你怎樣協助他檢查進展？']
].map(([key,title,desc,group,minutes,pages,q,q2],i)=>({key,title,desc,group,minutes,pages,q,q2,i,no:'0'+(i+1)}))
const needs=['生存','關係','學習','提升','成功','尊重','解決','貢獻']
const needHints=['基本保障和休息充足嗎？','能與重要的人保持連接嗎？','有機會學習新的東西嗎？','能承擔更有挑戰的任務嗎？','能看到自己努力的成果嗎？','想法和付出受到重視嗎？','能把遇到的問題處理好嗎？','能為他人帶來實際幫助嗎？']
const cupNames=['確定性','緊急度','行動計劃']
const styles=['指揮官型','英雄型','教師型','教練型']
const leads=['直接指明任務和要求','親自示範，帶頭完成','講解方法，傳授經驗','提出問題，支持自主決定']
const themes=['工作成果','團隊協作','學習','健康','家庭','休息','關係','自我成長']
const phases=['關係','重新聚焦','現實','資源','責任']
const timelines=['過去','現在','將來']
const filled=v=>v!==null&&v!==undefined&&String(v).trim()!==''
const series=(d,p,n=8)=>Array.from({length:n},(_,i)=>d[p+i])
const block=(p,a)=>Object.fromEntries(a.map((v,i)=>[p+i,String(v)]))
const total=(d,j)=>Number(series(d,'l'+j,4).reduce((a,v)=>a+Number(v||0),0).toFixed(5))
const dimensions=d=>themes.map((t,i)=>d['key'+i]?.trim()||t)
const perspectives=d=>d.team?['個人','目前團隊','未來團隊']:['個人']
const keysOf=(ks,vs,fn)=>ks.filter((k,i)=>vs[i]===fn(...vs)).join('、')
const smallest=(ks,vs)=>keysOf(ks,vs,Math.min)
const largest=(ks,vs)=>keysOf(ks,vs,Math.max)
const signed=n=>n>0?'+'+n:String(n)
const defaultData=k=>k==='lead'?{col0:'日常帶隊',col1:'緊急交付'}:k==='week'?block('key',themes):{}
function example(k){
 const common={action:'週三的例會上，讓項目負責人先說方案，我只提問題。',support:'請搭檔記錄我主動給出答案的次數。',evidence:'下次例會前，一起看記錄和最終由誰做出的決定。'}
 const samples={
  needs:{...block('n0',[8,6,5,4,7,6,8,9]),reflection:'我一直以為缺時間，其實更想有機會接手新項目。',action:'週五前和主管討論下一階段可以獨立承擔的項目。',support:'請主管幫我明確哪些決定可以由我負責。',evidence:'寫下一份雙方認可的項目職責清單。'},
  cup:{goal:'本月結束前，由兩位組長獨立主持項目例會。',...block('c',[8,9,6]),reflection:'還沒有明確交接步驟。'},
  lead:{...block('l0',[20,15,30,35]),...block('l1',[55,25,15,5]),reflection:'時間一緊，我就習慣自己拍板。'},
  values:{t0:'第一次帶項目時，團隊主動告訴我交付有風險。',t1:'這週有人主動指出計劃不切實際，我們一起調整了範圍。',t2:'我希望即使意見不一致，每個人也敢說真話。',core:'坦誠',choice:'即使要重新排期，我也願意讓風險盡早被看見。',action:'週四項目會上，邀請每人說出一個還沒有解決的風險。',support:'請項目負責人先說自己遇到的困難。',evidence:'將新增風險和處理安排寫入會議紀要。'},
  talk:{mood:'我有點累，擔心總是要自己收尾。',goal:'找到一個能放心交給同事的決定。',fact:'過去三次例會，所有排期都是我最後決定的。',why:'我怕進度失控，沒說清哪些決定可以交出去。',o0:'讓組長先給出排期方案。',o1:'把例會交給組長主持。',o2:'先一起約定需要升級的問題。',pick:'1',support:'項目組長',action:'週三例會由組長主持，我負責記錄。',evidence:'散會後和組長一起復盤，用會議紀要核實決定由誰作出。'},
  week:{...block('w',[8,6,4,5,7,3,6,5]),...block('z',[7,8,5,7,7,6,6,6]),reflection:'把兩次臨時討論合併，為自己留出一個完整晚上的休息時間。',action:'週一把週四晚上的時間留給自己，提前和同事約好交接。',support:'與搭檔商量好交接時間。',evidence:'週末回看日程，確認那一晚是否留給了自己。'}
 }
 return {...defaultData(k),...common,...samples[k]}
}
function stages(k,d){
 switch(k){
  case 'needs':return ['我的需求 · 前四項','我的需求 · 後四項',...(d.team?['目前的團隊','未來的團隊']:[]),'選擇行動']
  case 'cup':return ['目標與評分','選擇行動']
  case 'lead':return ['兩種帶隊情境','選擇行動']
  case 'values':return ['三個時間點','我的核心價值','選擇行動']
  case 'talk':return phases
  case 'week':return ['本週與下週','選擇行動']
 }
}
function chartFor(k,d){
 if(k==='needs')return wheel(needs,perspectives(d).map((t,j)=>[t,series(d,'n'+j)]))
 if(k==='cup')return cupChart(series(d,'c',3))
 if(k==='lead')return barChart(d)
 if(k==='week'){
  const plots=['本週回顧','下週計劃'].map((t,j)=>wheel(dimensions(d),[[t,series(d,j?'z':'w')]]))
  return graphic(376,636,'本週與下週雙輪圖',plots.map((v,j)=>v.replace('<svg ',`<svg width="376" height="318" y="${j*318}" `)).join(''))
 }
 return ''
}
function summary(k,d){
 if(k==='needs'){
  const v=series(d,'n0').map(Number)
  let s=Math.max(...v)===Math.min(...v)?'八項評分相同。哪一項對你當下的決定最重要？':`個人評分最低的是${smallest(needs,v)}（${Math.min(...v)} 分）。先想一個最近發生的例子，再決定是否優先改善。`
  if(d.team){
   const delta=needs.map((_,i)=>d['n2'+i]-d['n1'+i])
   s+=Math.max(...delta)>0?`你希望團隊優先提升的是${largest(needs,delta)}，相差 ${Math.max(...delta)} 分。`:'未來團隊沒有高於目前團隊的項目，可以討論哪些方面希望維持現狀。'
  }
  return s
 }
 if(k==='cup'){
  const v=series(d,'c',3).map(Number)
  return `${v.join(' × ')} ÷ 1000 ＝ ${(v[0]*v[1]*v[2]/10).toFixed(1)}%。`+(Math.min(...v)===Math.max(...v)?'三項相同，想一想誰能幫你核實今天的判斷。':`先討論${smallest(cupNames,v)}，哪些條件會讓這項評分提高一分？`)+'該百分比僅反映本次自評，不能預測實際成功率。'
 }
 if(k==='lead'){
  const a=series(d,'l0',4).map(Number),b=series(d,'l1',4).map(Number),diff=a.map((x,i)=>Math.abs(b[i]-x))
  return (Math.max(...diff)===0?'兩種情境中的分配一致。':`變化最大的是${largest(styles,diff)}，相差 ${Math.max(...diff)} 個百分點。`)+'回想當時的任務和夥伴需要什麼支持。各項佔比沒有優劣之分。'
 }
 if(k==='values')return `你選擇了「${d.core}」。下次面對取捨時，哪一個具體做法能讓別人看到這項價值？`
 if(k==='talk')return `你選定了第 ${Number(d.pick)+1} 種做法。下一次對話可以從行動結果開始。`
 const delta=themes.map((_,i)=>d['z'+i]-d['w'+i])
 return (Math.max(...delta)>0?`下週最想增加投入的方面是${largest(dimensions(d),delta)}（+${Math.max(...delta)} 分）。你準備從哪裡騰出時間？`:'下週沒有增加投入的項目。想想哪些時間可以留白，哪些約定需要繼續堅持。')+'兩輪使用自定的投入刻度。'
}
function rowsFor(k,d){
 const rows=[['本次發現',summary(k,d)]]
 const add=(t,v)=>{if(filled(v))rows.push([t,String(v)])}
 if(k==='needs'){
  const names=perspectives(d)
  add(names.join(' / ')+(d.team?' · 差值為未來減目前':' · 滿分 10 分'),needs.map((name,i)=>name+'　'+names.map((_,j)=>d['n'+j+i]).join(' / ')+(d.team?'　('+signed(d['n2'+i]-d['n1'+i])+')':'')).join('\n'))
  if(d.team)add('團隊視角','三列均為你個人的判斷。')
 }
 if(k==='cup'){add('目標',d.goal);add('三項自評',cupNames.map((t,i)=>t+'　'+d['c'+i]+' / 10').join('\n'))}
 if(k==='lead')add(d.col0+' → '+d.col1,styles.map((t,i)=>`${t}　${d['l0'+i]}% → ${d['l1'+i]}%（${signed(d['l1'+i]-d['l0'+i])} 個百分點）`).join('\n'))
 if(k==='values'){
  timelines.forEach((t,i)=>add(t,d['t'+i]));add('核心價值觀',d.core);add('我的取捨',d.choice)
 }
 if(k==='talk'){
  add('關係 · 當下感受',d.mood);add('重新聚焦 · 會談目標',d.goal);add('現實 · 發生的事',d.fact);add('可能的原因',d.why)
  add('資源 · 可選方案',series(d,'o',3).map((v,i)=>(i+1)+'　'+v+(String(i)===d.pick?'（已選）':'')).join('\n'))
 }
 if(k==='week')add('本週 → 下週 · 投入對照',dimensions(d).map((t,i)=>`${t}　${d['w'+i]} → ${d['z'+i]}（${signed(d['z'+i]-d['w'+i])}）`).join('\n'))
 add('建道提問',meta.find(t=>t.key===k).q)
 add('我的思考',d.reflection)
 add(k==='talk'?'責任 · 行動承諾':'下一步行動',d.action)
 add('支持與跟進',d.support);add('復盤日期',d.date);add('如何確認結果',d.evidence)
 return rows
}

// 學院色卡。圖表使用內聯顏色，供頁面與長圖共用。
const jade='#00665B', sea='#228D7C', mint='#9ED8BF', amber='#E6A448', light='#F8D599', ochre='#956021', rule='#D6E0DE', ink='#233C42', white='#FFFFFF'
const arrow='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const clockIcon='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="10" cy="10" r="7.7"/><path d="M10 5v5l3 2"/></svg>'
const art=[
  `<circle cx="57" cy="49" r="37" fill="${mint}"/><circle cx="57" cy="49" r="28" fill="white"/>
  <path d="M57 12v74M20 49h74M31 23l52 52M31 75l52-52" stroke-width="1"/>
  <path d="M57 49V12l26 11-26 26" fill="${amber}"/><path d="M57 49 31 75 20 49zM57 49v37l26-11z" fill="${sea}"/>
  <circle cx="57" cy="49" r="9" fill="white"/><circle cx="57" cy="49" r="4" fill="${amber}"/>
  <path d="M99 26h10m-5-5v10M13 64H4m4-4v8" stroke="${ochre}"/>`,
  `<circle cx="51" cy="56" r="33" fill="${mint}"/><circle cx="51" cy="56" r="25" fill="white"/><circle cx="51" cy="56" r="17" fill="${sea}"/><circle cx="51" cy="56" r="9" fill="${light}"/>
  <path d="M51 56 94 15M49 52l1 5 6 1" stroke-width="2.6"/><path d="M78 31V19L94 5v11l12 1-16 14z" fill="${amber}"/><path d="M78 31 94 16M10 29h9m-4-4v8M95 68h9m-4-4v8"/>`,
  `<path fill="${mint}" d="M18 47h19l-3 6q0 18 8 23H13q8-8 8-23z"/><circle cx="27" cy="38" r="10" fill="${mint}"/><rect x="10" y="76" width="34" height="7" rx="3" fill="${sea}"/>
  <circle cx="90" cy="32" r="11" fill="${mint}"/><path d="M80 43h20l-4 6q-1 21 9 27H75q9-10 9-27z" fill="${mint}"/><rect x="72" y="76" width="36" height="7" rx="3" fill="${sea}"/>
  <path d="M58 6v14m-6-8h12M39 21h38l-9 16H48z" fill="${light}" stroke-width="2.2"/>
  <path d="M49 38h18q0 26 10 37H39q10-11 10-37" fill="${light}"/><rect x="44" y="36" width="28" height="6" rx="3" fill="${amber}"/><path d="M36 75H80v7H36z" fill="white"/><rect x="33" y="81" width="50" height="7" rx="3" fill="${amber}"/>`,
  `<circle cx="57" cy="12" r="8" fill="none"/><circle cx="57" cy="54" r="36" fill="${mint}"/><circle cx="57" cy="54" r="29" fill="white"/>
  ${Array.from({length:16},(_,i)=>`<path d="M57 25v${i%4?3:6}" transform="rotate(${i*22.5} 57 54)"/>`).join('')}
  <path d="M77 33 64 61 50 47Z" fill="${amber}"/><path d="M50 47 36 75 64 61Z" fill="${sea}"/><circle cx="57" cy="54" r="4" fill="white"/><path d="M13 34H3m5-5v10m89 25h11m-5-5v10" stroke="${ochre}"/>`,
  `<path d="M32 59Q32 36 68 36t36 23q0 14-13 20l2 12-16-8Q32 86 32 59Z" fill="${light}"/>
  <path d="M9 37Q9 12 43 12t34 25-34 25h-8L18 73l3-16Q9 51 9 37Z" fill="${mint}"/>
  <path d="M36 32q0-7 8-7c10 0 9 10 4 12q-5 2-5 6M43 49v1" fill="none" stroke-width="3.4"/>
  <path d="M65 65l5 5 14-15" fill="none" stroke-width="2.8"/><path d="M88 20h10m-5-5v10M85 13l-4-4"/>`,
  `<circle cx="37" cy="61" r="26" fill="${mint}"/><path d="M37 61V35A26 26 0 0 0 11 61Z" fill="white"/><circle cx="77" cy="36" r="26" fill="${light}"/><path d="M77 36h26A26 26 0 0 0 77 10Z" fill="white"/>
  <path d="M37 35v52M11 61h52M77 10v52M51 36h52M19 43l36 36M19 79l36-36M59 18l36 36M59 54l36-36" stroke-width="1.05"/>
  <circle cx="37" cy="61" r="5" fill="white"/><circle cx="77" cy="36" r="5" fill="white"/>
  <path d="M16 27q10-15 28-15l-7-6m7 6-6 7M99 69Q87 86 68 86l7-7m-7 7 7 5" fill="none" stroke-width="2"/>`
]
const illustration=i=>`<svg aria-hidden="true" class="art" viewBox="0 0 114 98" stroke="${jade}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none">${art[i]}</svg>`
const landscape=`<div class="pond" aria-hidden="true"><img alt="" src="tools/dragonfly.webp">
<svg viewBox="0 0 510 214" fill="none" stroke="${mint}" stroke-width="1.1">
<path d="M97 174c-42 3-51 12-17 16 52 7 204 6 274-2 42-5 36-11 6-13M115 198c107 10 321-2 321-17 0-5-20-8-32-9M54 168c-52 6-76 18-6 27M353 169c-49-5-133-6-204-3M197 176c-40 2-36 8 10 8 44 1 112-3 97-8-6-2-28-2-41-2"/>
<path d="M440 179q-3-60 27-132m-41 119q3-33-5-68m-6 75q-24-57-61-73" stroke="${jade}"/>
<path d="M441 181q15-81 69-105-40 33-69 105M425 170q-39-37-98-30 48-13 98 30M416 172q-49-16-104-6 29-18 104 6M451 189q3-29 45-53-27 9-45 53" fill="${mint}" stroke="${sea}"/>
<path d="M452 155q19-44 47-70M419 163q-30-23-65-24M469 144l-24 37" stroke="${jade}"/>
<path d="M467 47q6-21 15-30-3 18-15 30M464 56q14-22 25-23-12 14-25 23M454 83q-5-27 1-41 4 16-1 41M421 98q-10-17-9-30 9 14 9 30" fill="${light}" stroke="${ochre}"/>
<path d="M357 91h12m-6-6v12M86 138h12m-6-6v12" stroke="${ochre}"/><circle cx="388" cy="65" r="4" fill="${amber}" stroke="none"/></svg></div>`
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function graphic(w,h,label,inner){
 return `<svg role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="PingFang SC, Noto Sans CJK SC, sans-serif" fill="${ink}">${inner}</svg>`
}
function label(x,y,title,c=ink,size=14,align='middle'){
 return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${align}" fill="${c}">${esc(title)}</text>`
}
function wheel(keys,series){
 const point=(i,r)=>[188+9.8*r*Math.sin(i*Math.PI/4),143-9.8*r*Math.cos(i*Math.PI/4)]
 const polygon=r=>keys.map((_,i)=>point(i,r)).join(' ')
 const colors=[jade,ochre,sea]
 let svg=[2,4,6,8,10].map(r=>`<polygon points="${polygon(r)}" stroke="${rule}" fill="none"/>`).join('')
 keys.forEach((key,i)=>{
  const [x,y]=point(i,10),[tx,ty]=point(i,12.6)
  svg+=`<path d="M188 143L${x} ${y}" stroke="${rule}"/>`
  const score=series.length===1?series[0][1][i]:null
  svg+=label(tx,ty+4,key+(filled(score)&&[...key].length<=4?' '+score:''),ink,14)
 })
 series.forEach(([name,values],j)=>{
  const color=colors[j], coords=values.map((v,i)=>point(i,Math.max(0,Math.min(10,Number(v)||0))))
  if(values.every(filled))svg+=`<polygon points="${coords.join(' ')}" stroke="${color}" stroke-width="2.4" fill="${series.length===1?mint:'none'}" stroke-dasharray="${['none','6 3','2 3'][j]}" />`
  coords.forEach(([x,y],i)=>{if(filled(values[i]))svg+=`<circle cx="${x}" cy="${y}" r="3.6" fill="${color}" stroke="white"/>`})
  const x=188+(j-(series.length-1)/2)*118
  svg+=`<path d="M${x-43} 298h22" stroke="${color}" stroke-width="2.8" stroke-dasharray="${['none','6 3','2 3'][j]}"/>`+label(x+16,303,name,color===sea?jade:color)
 })
 return graphic(376,318,'八維對照圖',svg)
}
function cupChart(vals){
 let pct=vals.every(filled)?(vals.reduce((p,v)=>p*v,1)/10).toFixed(1)+'%':'—'
 let s=label(184,48,pct,jade,42)+label(184,73,'C × U × P ÷ 1000',ink,15)
 vals.forEach((v,i)=>{
  let y=106+i*38
  s+=label(12,y+4,['確定性','緊急度','行動計劃'][i],ink,15,'start')
  for(let j=0;j<10;j++)s+=`<rect x="${88+j*23}" y="${y-9}" width="19" height="16" rx="2" fill="${j<v?[jade,amber,sea][i]:rule}"/>`
  s+=label(354,y+4,filled(v)?v:'—',ink,16,'end')
 })
 return graphic(368,206,'CUP 自評 '+pct,s)
}
function barChart(d){
 let s='',colors=[jade,mint,amber,sea]
 for(let j=0;j<2;j++){
  let x=14,y=34+j*69
  s+=label(x,y-9,d['col'+j],ink,14,'start')+label(356,y-9,total(d,j)+'%',ink,15,'end')
  s+=`<rect x="14" y="${y}" width="342" height="24" fill="${rule}"/>`
  styles.forEach((name,i)=>{
   const w=Math.max(0,Math.min(356-x,Number(d['l'+j+i]||0)*3.42))
   s+=`<rect x="${x}" y="${y}" width="${w}" height="24" fill="${colors[i]}"/>`
   if(w>=34)s+=label(x+w/2,y+17,d['l'+j+i],i===0?white:ink,13)
   x+=w
  })
 }
 styles.forEach((name,i)=>{s+=`<rect x="14" y="${157+29*i}" width="12" height="12" rx="2" fill="${colors[i]}"/>`+label(34,168+i*29,name,ink,15,'start')+label(356,168+i*29,[0,1].map(j=>filled(d['l'+j+i])?d['l'+j+i]+'%':'—').join('   /   '),ink,15,'end')})
 return graphic(370,272,'領導力風格佔比對照',s)
}

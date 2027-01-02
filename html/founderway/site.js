const menu = document.querySelector('#menu');
const nav = document.querySelector('#navigation');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}

document.addEventListener('click', event => {
  const open = menu.contains(event.target) && !nav.classList.contains('open');
  setMenu(open);
  if (open) nav.querySelector('a').focus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.masthead')) setMenu(false);
});

const hero = document.querySelector('.hero');
if (hero) {
  const slides = hero.querySelectorAll('.slide');
  const tabs = hero.querySelectorAll('.track button');
  let current = 0;
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      tabs[i].setAttribute('aria-pressed', i === current);
    });
  }
  hero.querySelector('.previous').onclick = () => show(current - 1);
  hero.querySelector('.next').onclick = () => show(current + 1);
  tabs.forEach((tab, i) => tab.onclick = () => show(i));
  hero.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    tabs[current].focus({ preventScroll: true });
  });
  let start;
  hero.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  hero.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY) * 1.5)) {
      show(current + (dx > 0 ? -1 : 1));
    }
    start = null;
  });
}

// 舊版搜尋字形的 Unicode 碼位與本站用字對照。只轉換查詢，顯示與標記一律取自繁體原文。
const searchForms = {
  19982:'與', 19987:'專', 19994:'業', 19996:'東', 20004:'兩', 20005:'嚴', 20010:'個', 20020:'臨', 20026:'為',
  20030:'舉', 20040:'麼', 20041:'義', 20064:'習', 20070:'書', 20080:'買', 20081:'亂', 20110:'於', 20135:'產',
  20146:'親', 20165:'僅', 20174:'從', 20179:'倉', 20204:'們', 20215:'價', 20247:'眾', 20249:'夥', 20250:'會',
  20254:'傘', 20256:'傳', 20307:'體', 20313:'餘', 20384:'俠', 20391:'側', 20542:'傾', 20799:'兒', 20817:'兌',
  20851:'關', 20852:'興', 20869:'內', 20876:'冊', 20889:'寫', 20915:'決', 20928:'淨', 20934:'準', 20943:'減',
  20945:'湊', 20960:'幾', 21010:'劃', 21017:'則', 21018:'剛', 21019:'創', 21024:'刪', 21035:'別', 21150:'辦',
  21153:'務', 21160:'動', 21327:'協', 21333:'單', 21334:'賣', 21364:'卻', 21378:'廠', 21382:'歷', 21416:'廚',
  21452:'雙', 21457:'發', 21464:'變', 21488:'臺', 21495:'號', 21518:'後', 21527:'嗎', 21548:'聽', 21592:'員',
  21608:'週', 21709:'響', 22242:'團', 22260:'圍', 22269:'國', 22270:'圖', 22278:'圓', 22330:'場', 22351:'壞',
  22359:'塊', 22363:'壇', 22443:'墊', 22768:'聲', 22788:'處', 22791:'備', 22797:'復', 22815:'夠', 22836:'頭',
  22840:'誇', 22870:'獎', 23398:'學', 23454:'實', 23457:'審', 23545:'對', 23548:'導', 23572:'爾', 23581:'嘗',
  23613:'盡', 23618:'層', 23703:'崗', 24069:'帥', 24072:'師', 24102:'帶', 24110:'幫', 24178:'幹', 24182:'並',
  24191:'廣', 24211:'庫', 24212:'應', 24320:'開', 24352:'張', 24403:'當', 24405:'錄', 24518:'憶', 24635:'總',
  24815:'慣', 24895:'願', 25103:'戲', 25112:'戰', 25143:'戶', 25166:'紮', 25176:'託', 25191:'執', 25253:'報',
  25285:'擔', 25311:'擬', 25321:'擇', 25346:'掛', 25377:'擋', 25442:'換', 25454:'據', 25601:'擱', 25670:'擺',
  25674:'攤', 25745:'撐', 25968:'數', 26029:'斷', 26087:'舊', 26102:'時', 26174:'顯', 26242:'暫', 26426:'機',
  26435:'權', 26465:'條', 26469:'來', 26500:'構', 26588:'櫃', 26631:'標', 26639:'欄', 26679:'樣', 26723:'檔',
  26816:'檢', 27004:'樓', 27178:'橫', 27280:'簷', 27426:'歡', 27719:'彙', 27807:'溝', 27809:'沒', 27979:'測',
  27983:'瀏', 28216:'遊', 28287:'濕', 28857:'點', 28909:'熱', 29233:'愛', 29420:'獨', 29615:'環', 29616:'現',
  30005:'電', 30011:'畫', 30021:'暢', 30424:'盤', 30528:'著', 30721:'碼', 30784:'礎', 30830:'確', 31163:'離',
  31181:'種', 31246:'稅', 31508:'筆', 31548:'籠', 31609:'籌', 31614:'簽', 31867:'類', 32039:'緊', 32422:'約',
  32423:'級', 32434:'綱', 32440:'紙', 32447:'線', 32451:'練', 32452:'組', 32454:'細', 32455:'織', 32456:'終',
  32461:'紹', 32463:'經', 32467:'結', 32469:'繞', 32473:'給', 32479:'統', 32490:'緒', 32493:'續', 32534:'編',
  32536:'緣', 32852:'聯', 33041:'腦', 33050:'腳', 33150:'騰', 33293:'捨', 33402:'藝', 33410:'節', 33539:'範',
  33633:'蕩', 33719:'獲', 33829:'營', 34385:'慮', 34394:'虛', 34593:'蠟', 34917:'補', 35013:'裝', 35044:'褲',
  35265:'見', 35266:'觀', 35270:'視', 35272:'覽', 35273:'覺', 35745:'計', 35746:'訂', 35748:'認', 35752:'討',
  35753:'讓', 35757:'訓', 35758:'議', 35760:'記', 35762:'講', 35768:'許', 35770:'論', 35774:'設', 35775:'訪',
  35777:'證', 35782:'識', 35785:'訴', 35789:'詞', 35797:'試', 35802:'誠', 35805:'話', 35813:'該', 35823:'誤',
  35828:'說', 35831:'請', 35834:'諾', 35835:'讀', 35838:'課', 35841:'誰', 35843:'調', 35848:'談', 36127:'負',
  36130:'財', 36131:'責', 36134:'賬', 36135:'貨', 36141:'購', 36148:'貼', 36153:'費', 36164:'資', 36214:'趕',
  36710:'車', 36716:'轉', 36718:'輪', 36733:'載', 36742:'輛', 36755:'輸', 36793:'邊', 36807:'過', 36816:'運',
  36824:'還', 36825:'這', 36827:'進', 36828:'遠', 36830:'連', 36831:'遲', 36866:'適', 36873:'選', 36882:'遞',
  37324:'裡', 38047:'鐘', 38065:'錢', 38138:'鋪', 38144:'銷', 38149:'鍋', 38169:'錯', 38271:'長', 38376:'門',
  38382:'問', 38386:'閒', 38388:'間', 38431:'隊', 38454:'階', 38469:'際', 38472:'陳', 38543:'隨', 38590:'難',
  38745:'靜', 39029:'頁', 39030:'頂', 39033:'項', 39034:'順', 39038:'顧', 39039:'頓', 39044:'預', 39064:'題',
  39069:'額', 39277:'飯', 39302:'館', 39304:'饋', 39564:'驗', 39588:'驟', 40092:'鮮', 40784:'齊',
  39046:'領', 39118:'風', 38453:'陣'
};
function queryText(value) {
  return Array.from(value.trim().toLowerCase(), ch => searchForms[ch.codePointAt(0)] || ch).join('');
}

// 從搜尋結果進入時，直接顯示含關鍵詞的班次、象限或文化條目。
const term = queryText(new URLSearchParams(location.search).get('q') || '');
const containsTerm = node => term && node.textContent.toLowerCase().includes(term);
for (const item of document.querySelectorAll('.folds details')) {
  if (containsTerm(item)) item.open = true;
}
document.querySelectorAll('[data-switch]').forEach(group => {
  const choices = group.querySelectorAll('[data-choice]');
  const panels = group.querySelectorAll('[data-panel]');
  function select(id) {
    for (const button of choices) button.setAttribute('aria-pressed', button.dataset.choice === id);
    for (const panel of panels) panel.hidden = panel.id !== id;
  }
  for (const button of choices) button.onclick = () => {
    select(button.dataset.choice);
    if (group.id === 'angles' && matchMedia('(max-width: 740px)').matches) {
      document.getElementById(button.dataset.choice).scrollIntoView({ block: 'nearest' });
    }
  };
  select([...panels].find(containsTerm)?.id || choices[0].dataset.choice);
});

const prose = document.querySelector('.prose');
const sizes = document.querySelectorAll('[data-size]');
for (const button of sizes) {
  button.onclick = () => {
    const size = parseFloat(getComputedStyle(prose).fontSize) + Number(button.dataset.size);
    prose.style.fontSize = size + 'px';
    sizes[0].disabled = size <= 16;
    sizes[1].disabled = size >= 24;
  };
}

const practice = document.querySelector('#practice');
if (practice) {
  const fields = [...practice.querySelectorAll('textarea')];
  const notice = document.querySelector('#notice');
  const labels = [...practice.querySelectorAll('label span')].map(label => label.lastChild.textContent);
  const hasAnswer = () => fields.some(field => field.value.trim());
  practice.oninput = () => notice.textContent = '';
  document.querySelector('#save-note').onclick = () => {
    if (!hasAnswer()) {
      notice.textContent = '請至少寫下一條想法，再下載筆記。';
      fields[0].focus();
      return;
    }
    const answers = fields.map((field, i) => labels[i] + '\n' + field.value.trim());
    const content = ['建道(國際)教練學院 · 團隊授權三問', ...answers].join('\n\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/plain;charset=utf-8' }));
    link.download = '團隊授權-行動筆記.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
  document.querySelector('#clear-note').onclick = () => {
    if (hasAnswer() && !confirm('清空本頁的回答？此操作無法撤銷。')) return;
    for (const field of fields) field.value = '';
    notice.textContent = '本頁回答已清空。';
    fields[0].focus();
  };
}

const hits = document.querySelector('#hits');
if (hits) {
  const input = document.querySelector('.finder input');
  const count = document.querySelector('#count');
  function search() {
    const query = queryText(input.value);
    const matches = query ? articles.filter(([, title, desc, text]) =>
      [title, desc, text].some(s => s.toLowerCase().includes(query))
    ) : articles.filter(([href]) => ['delegate.html','meeting.html','customer.html'].includes(href));
    hits.replaceChildren();
    count.textContent = !query ? '推薦閱讀' : matches.length ? '找到 ' + matches.length + ' 個結果' : '沒有找到相關內容';
    if (!matches.length) hits.textContent = '換個短一些的關鍵詞試試，或從上面的主題開始。';
    for (const [url, title, description, text] of matches) {
      const pos = text.toLowerCase().indexOf(query);
      const result = document.createElement('a');
      result.href = query && ['courses.html','about.html','model.html'].includes(url)
        ? url + '?q=' + encodeURIComponent(query) : url;
      const heading = document.createElement('h3');
      heading.textContent = title;
      const snippet = document.createElement('p');
      if (!query || pos < 0) {
        snippet.textContent = description;
      } else {
        const start = Math.max(0, pos - 22);
        const end = pos + query.length;
        const mark = document.createElement('mark');
        mark.textContent = text.slice(pos, end);
        snippet.append((start ? '…' : '') + text.slice(start, pos), mark,
          text.slice(end, end + 48) + (text.length > end + 48 ? '…' : ''));
      }
      result.append(heading, snippet);
      hits.append(result);
    }
  }
  input.value = term;
  input.addEventListener('input', search);
  window.addEventListener('pageshow', search);
  search();
  if (!input.value) input.focus({ preventScroll: true });
}

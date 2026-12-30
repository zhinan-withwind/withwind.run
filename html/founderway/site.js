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

// 从搜索结果进入时，直接显示含关键词的班次、象限或文化条目。
const term = new URLSearchParams(location.search).get('q') || '';
const containsTerm = node => term && node.textContent.toLowerCase().includes(term.toLowerCase());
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
  for (const button of choices) button.onclick = () => select(button.dataset.choice);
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
      notice.textContent = '请至少写下一条想法，再下载笔记。';
      fields[0].focus();
      return;
    }
    const answers = fields.map((field, i) => labels[i] + '\n' + field.value.trim());
    const content = ['建道国际教练学院 · 团队授权三问', ...answers].join('\n\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/plain;charset=utf-8' }));
    link.download = '团队授权-行动笔记.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
  document.querySelector('#clear-note').onclick = () => {
    if (hasAnswer() && !confirm('清空本页的回答？此操作无法撤销。')) return;
    for (const field of fields) field.value = '';
    notice.textContent = '本页回答已清空。';
    fields[0].focus();
  };
}

const hits = document.querySelector('#hits');
if (hits) {
  const input = document.querySelector('.finder input');
  const count = document.querySelector('#count');
  function search() {
    const query = input.value.trim().toLowerCase();
    const matches = query ? articles.filter(([, title, desc, text]) =>
      [title, desc, text].some(s => s.toLowerCase().includes(query))
    ) : articles.filter(([href]) => ['delegate.html','meeting.html','customer.html'].includes(href));
    hits.replaceChildren();
    count.textContent = !query ? '推荐阅读' : matches.length ? '找到 ' + matches.length + ' 个结果' : '没有找到相关内容';
    if (!matches.length) hits.textContent = '换个短一些的关键词试试，或从上面的主题开始。';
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

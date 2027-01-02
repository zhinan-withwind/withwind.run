// 所有记录已在 HTML 中，筛选无需请求数据。
const form = document.querySelector('.filters');
const params = new URLSearchParams(location.search);
for (const field of form.querySelectorAll('select')) {
    field.value = params.get(field.name) || '';
    if (field.selectedIndex < 0) field.selectedIndex = 0;
}
const month = form.elements.month.value;
const tag = form.elements.tag.value;
form.hidden = false;
form.querySelector('a').hidden = !month && !tag;
const rows = document.querySelectorAll('.listing .journal-row');
let shown = 0;
for (const row of rows) {
    const date = row.querySelector('time').dateTime;
    const tags = [...row.querySelectorAll('.tag')].map(t => t.textContent);
    row.hidden = !date.startsWith(month) || !!tag && !tags.includes(tag);
    if (!row.hidden) shown++;
}
if (!shown && rows.length) document.querySelector('.listing').textContent = '这个月份和主题下还没有公开记录。';
form.onsubmit = event => {
    event.preventDefault();
    location.search = new URLSearchParams(new FormData(form));
};

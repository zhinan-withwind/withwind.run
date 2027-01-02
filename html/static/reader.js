const copy = document.querySelector('#copy');
const introduction = document.querySelector('.reader article');
copy.hidden = false;
copy.onclick = async () => {
    try {
        await navigator.clipboard.writeText(introduction.innerText);
        copy.textContent = '已复制';
    } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(introduction);
        copy.textContent = '请手动复制';
    }
    setTimeout(() => { copy.textContent = '复制简介'; }, 2400);
};

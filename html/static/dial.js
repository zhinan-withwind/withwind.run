const dial = document.querySelector('.compass');
const symbols = dial.querySelectorAll('.trigram');
const caption = dial.querySelector('figcaption');
for (const symbol of symbols) {
    symbol.setAttribute('role', 'button');
    symbol.setAttribute('tabindex', '0');
    function select() {
        if (symbol.getAttribute('aria-pressed') === 'true') return;
        for (const item of symbols) item.setAttribute('aria-pressed', String(item === symbol));
        caption.firstElementChild.textContent = symbol.dataset.number.padStart(2, '0');
        caption.lastChild.textContent = symbol.dataset.name;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            dial.querySelector('.core').animate([{ transform: 'rotate(4deg)' }, { transform: 'rotate(24deg)' }],
                { duration: 680, easing: 'cubic-bezier(.16,1,.3,1)' });
        }
    }
    symbol.onclick = select;
    symbol.onkeydown = event => {
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            select();
        }
    };
}

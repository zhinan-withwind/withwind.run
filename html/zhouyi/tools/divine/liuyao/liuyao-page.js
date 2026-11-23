"use strict";

const form = document.getElementById('cast-form');
const questionInput = document.getElementById('question');
const error = document.getElementById('cast-error');
const image = document.getElementById('chart-image');
const manualTime = document.getElementById('manual-time');
const castButton = document.getElementById('cast-submit');
const autoButton = document.getElementById('auto-roll');
const coinStage = document.getElementById('coin-stage');
const coinStatus = document.getElementById('coin-status');
const coins = Array.from(coinStage.querySelectorAll('.coin'));
const coinRecord = document.getElementById('coin-record');
const coinRows = POSITIONS.map(position => {
    const row = document.createElement('li');
    const label = document.createElement('span');
    const line = document.createElement('span');
    const result = document.createElement('span');
    const faces = document.createElement('span');
    label.className = 'coin-position';
    label.textContent = position;
    line.className = 'coin-line';
    line.setAttribute('aria-hidden', 'true');
    result.className = 'coin-result';
    faces.className = 'coin-faces';
    row.append(label, line, result, faces);
    coinRecord.prepend(row);
    return { row, result, faces };
});
const beijingClock = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function beijingTime(date) {
    return beijingClock.format(date).replace(' ', 'T');
}

const manualFields = POSITIONS.map((name, index) => {
    const label = document.createElement('label');
    const select = document.createElement('select');
    select.name = 'line-' + (index + 1);
    select.add(new Option('请选择', ''));
    for (const [value, label] of Object.entries(LINE_NAMES)) {
        select.add(new Option(`${value} · ${label}`, value));
    }
    label.append(name, select);
    document.getElementById('manual-lines').append(label);
    return select;
});

let chartUrl;
let coinCast;
let coinAudio;
let coinClick;

function enableCoinAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
        coinAudio ??= new Audio();
        if (coinAudio.state !== 'running') coinAudio.resume().catch(() => {});
    } catch {
        // Keep the toss usable when audio is unavailable.
    }
}

function playCoinClick(strength, coinIndex) {
    if (coinAudio?.state !== 'running') return;
    if (!coinClick) {
        const rate = coinAudio.sampleRate;
        coinClick = coinAudio.createBuffer(1, Math.round(rate * .095), rate);
        const samples = coinClick.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
            const time = i / rate;
            const ring = Math.sin(2 * Math.PI * 2420 * time) * Math.exp(-64 * time);
            const overtone = Math.sin(2 * Math.PI * 3890 * time) * Math.exp(-115 * time);
            const tap = Math.sin(2 * Math.PI * 840 * time) * Math.exp(-330 * time);
            samples[i] = (.50 * ring + .28 * overtone + .22 * tap) * Math.min(1, time / .001);
        }
    }
    const source = coinAudio.createBufferSource();
    const volume = coinAudio.createGain();
    source.buffer = coinClick;
    source.playbackRate.value = [1, 1.12, .94][coinIndex];
    volume.gain.value = .065 * strength;
    source.connect(volume).connect(coinAudio.destination);
    source.onended = () => {
        source.disconnect();
        volume.disconnect();
    };
    source.start();
}

function followCoinImpacts(motion) {
    if (!coinAudio || !motion.length) return;
    // Match the four tabletop contacts in the coin-fall keyframes.
    const contacts = [[.36, 1], [.61, .46], [.77, .24], [.94, .10]];
    const flights = motion.map((animation, index) => {
        const { delay, duration } = animation.effect.getTiming();
        return { animation, index, delay, duration, nextContact: 0 };
    });

    function update() {
        let active = false;
        for (const flight of flights) {
            const { animation, index, delay, duration } = flight;
            if (animation.playState !== 'running' || flight.nextContact === contacts.length) continue;
            const elapsed = animation.currentTime - delay;
            while (flight.nextContact < contacts.length) {
                const [progress, strength] = contacts[flight.nextContact];
                const lateness = elapsed - progress * duration;
                if (lateness < 0) break;
                if (lateness < 55) playCoinClick(strength, index);
                flight.nextContact++;
            }
            if (flight.nextContact < contacts.length) active = true;
        }
        if (active) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

function syncCastButtons() {
    const usingCoins = form.elements.method.value === 'coins';
    const count = coinCast?.lines.length ?? 0;
    autoButton.hidden = !usingCoins;
    castButton.textContent = !usingCoins ? '起卦' : count === 6 ? '重新摇初爻' : `摇${POSITIONS[count]}`;
    autoButton.textContent = count > 0 && count < 6 ? '自动摇剩余爻' : '自动摇六爻';
}

function resetCoinRoll() {
    coinCast = undefined;
    coinStage.hidden = true;
    coinStage.classList.remove('is-rolling');
    castButton.disabled = false;
    autoButton.disabled = false;
    syncCastButtons();
}

function showError(message) {
    error.textContent = message;
    error.hidden = false;
}

function readQuestion() {
    const question = questionInput.value.trim();
    if (!question) {
        showError('请填写占问事项。');
        questionInput.focus();
    }
    return question;
}

function renderResult(cast) {
    const { lines, civilTime, question } = cast;
    try {
        const svg = LiuYaoCore.renderNajiaSvg(cast);
        const nextUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        image.onload = () => {
            if (chartUrl !== nextUrl) return;
            image.scrollIntoView({ block: 'nearest' });
        };
        image.src = nextUrl;
        if (chartUrl) URL.revokeObjectURL(chartUrl);
        chartUrl = nextUrl;
        manualTime.value = civilTime;
        Array.from(lines).forEach((value, index) => {
            manualFields[index].value = value;
        });
        image.hidden = false;
        error.hidden = true;
        history.replaceState({ ...history.state, question, cast }, '');
    } catch (failure) {
        showError(failure.message);
    }
}

async function rollCoinCast(question, automatic) {
    if (!coinCast || coinCast.lines.length === 6) {
        coinCast = { lines: [], civilTime: beijingTime(new Date()), question };
        for (const { row, result, faces } of coinRows) {
            delete row.dataset.line;
            result.textContent = '待摇';
            faces.textContent = '';
        }
        image.hidden = true;
        history.replaceState({ ...history.state, question, cast: null }, '');
    }
    const current = coinCast;
    castButton.disabled = true;
    autoButton.disabled = true;
    coinStage.hidden = false;
    error.hidden = true;

    try {
        do {
            const position = POSITIONS[current.lines.length];
            const toss = rollCoins(drawRandom);
            coins.forEach((coin, index) => { coin.dataset.face = toss.coins[index]; });
            coinStatus.textContent = `${position}摇动中…`;
            coinStage.classList.add('is-rolling');
            const motion = coinStage.getAnimations({ subtree: true });
            followCoinImpacts(motion.filter(animation => animation.animationName === 'coin-fall'));
            await Promise.allSettled(motion.map(animation => animation.finished));
            if (coinCast !== current) return;

            coinStage.classList.remove('is-rolling');
            const { row, result, faces } = coinRows[current.lines.length];
            row.dataset.line = toss.value;
            result.textContent = `${LINE_NAMES[toss.value]} ${toss.value}`;
            faces.textContent = toss.coins.join(' ');
            current.lines.push(toss.value);
            coinStatus.textContent = `已摇 ${current.lines.length} / 6 爻`;
            if (automatic && current.lines.length < 6) {
                await new Promise(resolve => setTimeout(resolve, 260));
                if (coinCast !== current) return;
            }
        } while (automatic && current.lines.length < 6);

        if (current.lines.length === 6) renderResult({ ...current, lines: current.lines.join('') });
    } catch (failure) {
        showError(failure.message);
    } finally {
        if (coinCast === current) {
            coinStage.classList.remove('is-rolling');
            castButton.disabled = false;
            autoButton.disabled = false;
            syncCastButtons();
        }
    }
}

questionInput.addEventListener('input', () => {
    error.hidden = true;
    if (coinCast) resetCoinRoll();
});
form.querySelector('.cast-method').addEventListener('change', resetCoinRoll);
form.addEventListener('submit', event => {
    event.preventDefault();
    if (castButton.disabled) return;
    const question = readQuestion();
    if (!question) return;

    const method = new FormData(form).get('method');
    if (method === 'dayan') {
        history.replaceState({ ...history.state, question }, '');
        const next = new URL('dayan.html', location.href);
        next.hash = new URLSearchParams({ question }).toString();
        location.assign(next.href);
        return;
    }

    enableCoinAudio();
    rollCoinCast(question, event.submitter === autoButton);
});

document.getElementById('manual-chart').addEventListener('click', () => {
    const question = readQuestion();
    if (!question) return;
    const lines = manualFields.map(select => select.value).join('');
    if (lines.length !== 6 || !manualTime.value) {
        showError('请选择起卦时间并填齐六爻。');
        return;
    }
    resetCoinRoll();
    renderResult({ lines, civilTime: manualTime.value, question });
});

const fragment = new URLSearchParams(location.hash.slice(1));
const search = new URLSearchParams(location.search);
const incoming = fragment.has('dayan') ? fragment : search;
const returnedLines = incoming.get('dayan') ?? '';
const returnedTime = incoming.get('castTime') ?? '';
const restoredQuestion = fragment.get('question') ?? history.state?.question ?? '';
questionInput.value = restoredQuestion.slice(0, 1000);
manualTime.value = beijingTime(new Date());

if (/^[6-9]{6}$/.test(returnedLines) && /^\d{13}$/.test(returnedTime)) {
    if (fragment.has('dayan')) history.replaceState(history.state, '', location.pathname + location.search);
    form.elements.method.value = 'dayan';
    renderResult({
        lines: returnedLines, civilTime: beijingTime(new Date(Number(returnedTime))),
        question: questionInput.value.trim() || '未填写',
    });
} else if (history.state?.cast) {
    renderResult(history.state.cast);
}
syncCastButtons();

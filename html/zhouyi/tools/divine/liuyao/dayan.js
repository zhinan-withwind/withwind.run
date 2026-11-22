"use strict";

const STALKS = Array.from({ length: 50 }, (_, index) => index);
const TAIJI = STALKS[49];

function countFours(pile) {
    // 整除时将最后一组四根作为余数。
    const remainder = pile.length % 4 || 4;
    return { grouped: pile.slice(0, -remainder), odd: pile.slice(-remainder) };
}

function change(input, random) {
    // 左堆至少一根，右堆挂一后也至少留一根。
    const split = 1 + Math.floor(random() * (input.length - 2));
    const left = input.slice(0, split);
    const hung = input[split];
    const right = input.slice(split + 1);
    const leftCount = countFours(left);
    const rightCount = countFours(right);
    const removed = [...leftCount.odd, hung, ...rightCount.odd];
    const remaining = [...leftCount.grouped, ...rightCount.grouped];
    return { input, left, right, hung, leftCount, rightCount, removed, remaining };
}

function cast(random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) {
    const active = STALKS.slice(0, -1);
    const rounds = [];
    const values = [];
    const frames = [{ phase: "ready" }, { phase: "reserve" }];

    for (let line = 0; line < 6; line++) {
        let input = active;
        let filed = [];
        for (let turn = 0; turn < 3; turn++) {
            const round = { ...change(input, random), line, turn, filed, index: rounds.length };
            rounds.push(round);
            if (round.index > 0) frames.push({ phase: "merge", round });
            for (const phase of ["split", "hang", "left", "right", "return"]) {
                frames.push({ phase, round });
            }
            input = round.remaining;
            filed = [...filed, round.removed];
        }
        const value = input.length / 4;
        values.push(value);
        frames.push({ phase: "line", round: rounds.at(-1), value });
    }
    return { frames, rounds, values };
}

const FRAME_DURATION = { ready: 420, reserve: 560, merge: 320, left: 530, right: 530, line: 740 };

function describe(frame) {
    const { phase, round, value } = frame;
    if (phase === "ready") {
        return ["静心待筮", "在心里默念所问之事，准备好后点击「起卦」。", ""];
    }
    if (phase === "reserve") {
        return ["取一不用", "将一根蓍草置于太极位，余下四十九根用来起卦。", "50 − 1 = 49"];
    }

    const { input, left, right, leftCount, rightCount, removed, remaining, turn, line } = round;
    switch (phase) {
        case "merge":
            return [
                turn === 0 ? "取回四十九蓍" : "合拢左右留存的蓍草",
                turn === 0 ? "取回上一爻三变归奇的蓍草，起下一爻。" : "已归奇的蓍草仍放在一旁，用留存的蓍草继续下一变。",
                String(input.length) + " 根"
            ];
        case "split":
            return ["分而为二", `把 ${input.length} 根蓍草随机分成左、右两堆，象征天地。`, `${left.length} + ${right.length + 1} = ${input.length}`];
        case "hang":
            return ["从右堆挂一", "从右堆取出一根，移到挂一位，象征天地人三才。", `${right.length + 1} − 1 = ${right.length}`];
        case "left":
        case "right": {
            const side = phase === "left" ? "左" : "右";
            const counted = phase === "left" ? leftCount : rightCount;
            const groups = counted.grouped.length / 4;
            return [
                `揲四 · ${side}堆`,
                `每四根数作一组，${side}堆得 ${groups} 组，余下 ${counted.odd.length} 根。`,
                `${groups} × 4 + ${counted.odd.length} = ${counted.grouped.length + counted.odd.length}`
            ];
        }
        case "return":
            return [
                "归奇 · 合放挂一与余数",
                `把左余、挂一和右余合放一旁，共 ${removed.length} 根。本变留存 ${remaining.length} 根。`,
                `${leftCount.odd.length} + 1 + ${rightCount.odd.length} = ${removed.length}`
            ];
        case "line":
            return [
                `${POSITIONS[line]}得 ${value} · ${LINE_NAMES[value]}`,
                line === 5 ? "十八变已毕。六爻自下而上排成本卦，老阴与老阳翻转后得到变卦。" :
                    `三变已毕，把所得的${LINE_NAMES[value]}记入${POSITIONS[line]}。`,
                `${remaining.length} ÷ 4 = ${value}`
            ];
    }
}

const elements = Object.fromEntries(Array.from(document.querySelectorAll("[id]"), element => [element.id, element]));
const board = document.querySelector(".board");
const steps = Array.from(document.querySelectorAll(".steps li"));
const stalkNodes = STALKS.map(() => {
    const stalk = document.createElement("span");
    stalk.className = "stalk";
    elements.stalks.append(stalk);
    return stalk;
});

function place(id, x, y, kind = "", delay = 0, angle = (id % 7 - 3) * 1.7) {
    const stalk = stalkNodes[id];
    stalk.style.left = x + "%";
    stalk.style.top = y + "%";
    stalk.style.setProperty("--angle", angle + "deg");
    stalk.style.setProperty("--delay", delay + "ms");
    stalk.dataset.kind = kind;
}

function spread(pile, center, columns, spacing, middleY) {
    for (let offset = 0; offset < pile.length; offset += columns) {
        const row = pile.slice(offset, offset + columns);
        const rows = Math.ceil(pile.length / columns);
        const y = middleY + (offset / columns - (rows - 1) / 2) * 15;
        row.forEach((id, index) => place(id, center + (index - (row.length - 1) / 2) * spacing, y));
    }
}

function showCount(counted, center, showOdd, stagger) {
    const { grouped, odd } = counted;
    const groups = grouped.length / 4;
    for (let group = 0; group < groups; group++) {
        const column = group % 4;
        const columns = Math.min(4, groups - (group - column));
        const x = center + (column - (columns - 1) / 2) * 9;
        const y = 24 + Math.floor(group / 4) * 14;
        grouped.slice(group * 4, group * 4 + 4).forEach((id, index) => {
            place(id, x + (index - 1.5) * 1.55, y, "", stagger ? group * 19 : 0);
        });
    }
    if (showOdd) {
        odd.forEach((id, index) => place(id, center + (index - (odd.length - 1) / 2) * 1.65, 62, "odd"));
    }
}

function drawBoard({ phase, round }) {
    const bundled = ["ready", "reserve", "merge"].includes(phase);
    const settling = phase === "return" || phase === "line";
    const hung = !bundled && phase !== "split" && !settling;
    const filed = round ? round.filed.concat(settling ? [round.removed] : []) : [];
    board.toggleAttribute("data-bundle", bundled);
    elements["middle-label"].textContent = bundled ? `蓍草 · ${round?.input.length ?? (phase === "ready" ? 50 : 49)} 根` : "";
    elements["taiji-label"].textContent = phase === "ready" ? "太极" : "太极 · 1";
    elements["hung-label"].textContent = hung ? "挂一 · 1" : "挂一";
    elements["remainder-label"].textContent = filed.length ? "归奇 · " + filed.map(pile => pile.length).join(" + ") : "归奇";

    if (phase !== "ready") place(TAIJI, 19, 78, "taiji", 0, 65);
    filed.forEach((pile, turn) => {
        pile.forEach((id, index) => {
            const row = Math.floor(index / 5);
            const columns = Math.min(5, pile.length - row * 5);
            const x = 73 + turn * 8 + (index % 5 - (columns - 1) / 2) * 1.2;
            place(id, x, 75 + row * 7, "filed");
        });
    });

    if (bundled) {
        spread(round?.input ?? (phase === "ready" ? STALKS : STALKS.slice(0, -1)), 50, 25, 1.5, 40);
        elements["left-label"].textContent = "";
        elements["right-label"].textContent = "";
        return;
    }

    const leftGrouped = ["left", "right", "return", "line"].includes(phase);
    const rightGrouped = ["right", "return", "line"].includes(phase);
    const rightPile = phase === "split" ? [round.hung, ...round.right] : round.right;
    if (hung) place(round.hung, 50, 78, "hung", 0, 65);
    for (const [side, pile, counted, grouped, center] of [
        ["left", round.left, round.leftCount, leftGrouped, 26],
        ["right", rightPile, round.rightCount, rightGrouped, 74]
    ]) {
        const name = side === "left" ? "左" : "右";
        let label = `${name}堆 · ${pile.length} 根`;
        if (grouped) {
            showCount(counted, center, !settling, phase === side);
            label = settling ? `${name}留 ${counted.grouped.length} 根` :
                `${name} ${counted.grouped.length / 4} 组 + 余 ${counted.odd.length}`;
        } else {
            spread(pile, center, 24, 1.38, 39);
        }
        elements[side + "-label"].textContent = label;
    }
}

function drawLine(value, changed) {
    if (value === undefined) return '<span class="yao-mark empty" role="img" aria-label="待起爻"></span>';
    const moving = isMoving(value);
    const yang = isYang(value, changed);
    const label = changed ? (yang ? "阳爻" : "阴爻") : LINE_NAMES[value] + (moving ? "，动爻" : "");
    return `<span class="yao-mark ${yang ? "" : "yin"} ${moving ? "moving" : ""}" role="img" aria-label="${label}"></span>` +
        (changed ? "" : `<span class="yao-value ${moving ? "moving" : ""}">${value}${moving ? (value === 6 ? " ×" : " ○") : ""}</span>`);
}

function drawRecord(values, active) {
    elements["line-count"].textContent = values.length;
    elements.lines.innerHTML = POSITIONS.map((name, index) => `
        <li class="line-row ${index === active ? "current" : ""}">
            <span class="line-position">${name}</span>
            <span class="line-cell">${drawLine(values[index], false)}</span>
            <span class="line-cell">${drawLine(values[index], true)}</span>
        </li>`).reverse().join("");

    const complete = values.length === 6;
    elements.hexagrams.hidden = !complete;
    const moving = values.flatMap((value, index) => isMoving(value) ? [POSITIONS[index]] : []);
    elements["record-note"].textContent = complete ?
        (moving.length ? "起卦完成。动爻为" + moving.join("、") + "。" : "起卦完成。六爻皆静，变卦同本卦。") :
        (values.length ? `已成 ${values.length} 爻。` : "从初爻开始，自下而上记录。");
    elements.hexagrams.innerHTML = complete ? [false, true].map(changed => {
        const { name, number } = getHexagram(values, changed);
        return `<a href="../../../hexagrams/${number}.html" aria-label="查看${name}卦的卦辞和爻辞">
            <small>${changed ? "变卦" : "本卦"} · 第 ${Number(number)} 卦</small>
            <strong>${name}卦</strong>
            <small>卦辞、爻辞 ↗</small>
        </a>`;
    }).join("") : "";
}

function drawHistory(rounds, visibleLines) {
    elements["history-count"].textContent = rounds.length + " / 18";
    elements["history-empty"].hidden = rounds.length > 0;
    elements["history-table"].hidden = rounds.length === 0;
    elements["history-rows"].innerHTML = rounds.map(round => {
        const value = round.turn === 2 ? visibleLines[round.line] : undefined;
        return `<tr>
            <th scope="row">${POSITIONS[round.line]}</th><td>${round.turn + 1}</td><td>${round.input.length}</td>
            <td>${round.left.length} / ${round.right.length + 1}</td>
            <td>${round.leftCount.odd.length} + 1 + ${round.rightCount.odd.length} = ${round.removed.length}</td>
            <td>${round.remaining.length}</td>
            <td>${value ? value + " " + LINE_NAMES[value] : "—"}</td>
        </tr>`;
    }).join("");
}

function render(frame, session) {
    const { phase, round } = frame;
    const completed = round ? round.index + Number(phase === "return" || phase === "line") : 0;
    const step = ({ split: 1, hang: 2, left: 3, right: 3, return: 4, line: 4 })[phase] ?? 0;
    const [title, copy, equation] = describe(frame);

    elements.progress.textContent = completed + " / 18 变";
    elements["phase-context"].textContent = round ?
        `${POSITIONS[round.line]} · 第 ${round.turn + 1} 变` : "准备";
    elements["phase-title"].textContent = title;
    elements["phase-copy"].textContent = copy;
    elements.equation.textContent = equation;
    elements.equation.hidden = !equation;
    steps.forEach((item, index) => {
        if (step === index + 1 && phase !== "line") item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
    });

    drawBoard(frame);
    const values = session.values.slice(0, (round?.line ?? 0) + Number(phase === "line"));
    if (phase === "ready" || phase === "line" || (phase === "split" && round.turn === 0)) {
        drawRecord(values, phase === "line" ? -1 : round?.line ?? 0);
    }
    if (["ready", "return", "line"].includes(phase)) {
        drawHistory(session.rounds.slice(0, completed), values);
    }
}

async function startCast() {
    const castTime = Date.now();
    elements.start.disabled = true;
    elements.start.textContent = "起卦中…";

    const session = cast();
    for (const frame of session.frames) {
        render(frame, session);
        if (frame !== session.frames.at(-1)) {
            await new Promise(resolve => setTimeout(resolve, FRAME_DURATION[frame.phase] ?? 355));
        }
    }

    const returnUrl = new URL("index.html", window.location.href);
    returnUrl.searchParams.set("dayan", session.values.join(""));
    returnUrl.searchParams.set("castTime", String(castTime));
    elements["return-link"].href = returnUrl.href;
    elements.start.textContent = "起卦完成，正在返回…";
    const title = elements["record-title"];
    title.focus({ preventScroll: true });
    const record = title.closest(".record");
    const bounds = record.getBoundingClientRect();
    if (bounds.bottom > window.innerHeight || bounds.top < 0) {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        record.scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" });
    }
    setTimeout(() => window.location.replace(returnUrl.href), 2400);
}

elements.start.addEventListener("click", startCast);
elements["record-title"].tabIndex = -1;
render({ phase: "ready" }, { values: [], rounds: [] });

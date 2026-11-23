"use strict";

const POSITIONS = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];
const LINE_NAMES = { 6: "老阴", 7: "少阳", 8: "少阴", 9: "老阳" };

const { rollCoins, castDayan, identifyLiuYaoHexagram, isMoving } = LiuYaoCore;
const drawRandom = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

function isYang(value, changed = false) {
    return changed && isMoving(value) ? value === 6 : value % 2 === 1;
}

function getHexagram(values, changed) {
    const lines = changed ? values.map(value => value === 6 ? 7 : value === 9 ? 8 : value) : values;
    const { name, number } = identifyLiuYaoHexagram(lines);
    return { name, number: String(number).padStart(2, "0") };
}

'use strict';
// 寵物空間：把寵物畫成會動的 SVG 小動物，可以點牠、叫牠過來、看牠吃飯和玩球。
// 只改畫面，不改存檔規則：餵食、親密度、成長天數都照 academy-pet.js 原本的算法。

const PET_ROOM_LINES = {
  deer: { hi: ['呦～', '牠用鼻子輕輕碰你的手。', '牠的尾巴搖成一朵小雲。'], trick: '鹿角開出月光花！', name: '月角鹿' },
  dragon: { hi: ['咕嚕～', '牠用頭蹭蹭你。', '牠把尾巴捲成一個圈。'], trick: '呼～吐出紫色符文煙！', name: '墨焰小龍' },
  griffin: { hi: ['啾！', '牠歪著頭看你。', '牠把羽毛蓬起來。'], trick: '叮鈴～小鐘亮起來！', name: '星鐘獅鷲' },
};
const PET_ROOM_EGG_LINES = ['蛋輕輕晃了一下。', '裡面好像有東西在動！', '蛋殼暖暖的。', '叩叩，牠在回應你。'];
const petRoomState = {};
const petRoomReduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let petRoomQueued = null;
let petRoomLoop = 0;
let petRoomLast = 0;

function petRoomFlower(x, y, r, cls = '') {
  const petals = [0, 72, 144, 216, 288].map(a => {
    const rad = a * Math.PI / 180;
    return '<circle cx="' + (x + Math.sin(rad) * r).toFixed(1) + '" cy="' + (y - Math.cos(rad) * r).toFixed(1) + '" r="' + (r * .85).toFixed(1) + '"/>';
  }).join('');
  return '<g class="pp-flower ' + cls + '" fill="#fffaf3">' + petals + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * .7).toFixed(1) + '" fill="#f7b8cf"/></g>';
}

function petRoomEye(cx, cy, rx, ry, iris) {
  return '<g class="pp-eye"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + iris + '"/>' +
    '<circle cx="' + (cx + rx * .35) + '" cy="' + (cy - ry * .4) + '" r="' + (rx * .42) + '" fill="#fff"/>' +
    '<circle cx="' + (cx - rx * .35) + '" cy="' + (cy + ry * .45) + '" r="' + (rx * .18) + '" fill="#fff" opacity=".8"/></g>' +
    '<path class="pp-eye-happy" d="M' + (cx - rx) + ' ' + (cy + 1) + ' q' + rx + ' -' + (ry * 1.1) + ' ' + rx * 2 + ' 0" fill="none" stroke="' + iris + '" stroke-width="2" stroke-linecap="round"/>';
}

function petRoomLeg(cls, x, y, w, h, fill, foot) {
  return '<g class="pp-leg ' + cls + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (w / 2) + '" fill="' + fill + '"/>' +
    '<rect x="' + (x - .6) + '" y="' + (y + h - 5) + '" width="' + (w + 1.2) + '" height="5.5" rx="2.2" fill="' + foot + '"/></g>';
}

function petRoomDeer() {
  return '<g class="pp-legs-far">' + petRoomLeg('pp-l1', 45, 80, 7, 30, '#c9d1e8', '#4b4563') + petRoomLeg('pp-l3', 81, 80, 7, 30, '#c9d1e8', '#4b4563') + '</g>' +
    '<g class="pp-tail"><circle cx="37" cy="66" r="6.5" fill="#fff"/><circle cx="33" cy="60" r="5" fill="#fff"/><circle cx="36" cy="56" r="3.6" fill="#f2f5ff"/></g>' +
    '<ellipse cx="64" cy="76" rx="28" ry="16.5" fill="#eef1fb"/>' +
    '<g fill="#c6d5f3"><circle cx="52" cy="68" r="2.4"/><circle cx="60" cy="65" r="1.9"/><circle cx="68" cy="68" r="2.2"/><circle cx="56" cy="74" r="1.6"/><circle cx="46" cy="74" r="1.7"/></g>' +
    '<ellipse cx="84" cy="77" rx="10" ry="12" fill="#ffffff"/>' +
    petRoomLeg('pp-l2', 53, 82, 7.5, 28, '#eef1fb', '#3f3a55') + petRoomLeg('pp-l4', 89, 82, 7.5, 28, '#eef1fb', '#3f3a55') +
    '<path d="M77 72 L85 50 L99 55 L93 77 Z" fill="#eef1fb"/>' +
    '<g class="pp-head">' +
    '<g class="pp-antler" fill="none" stroke="#e3e6f2" stroke-width="3" stroke-linecap="round">' +
    '<path class="pp-f1only" d="M90 33 q-2 -6 0 -10 M96 32 q1 -6 4 -9"/>' +
    '<path class="pp-f2" d="M89 33 C86 24 86 18 89 12 M88 22 C84 20 81 16 81 12 M96 32 C97 23 101 16 107 12 M99 22 C103 21 107 22 109 19"/>' +
    '<path class="pp-f3" d="M89 12 C88 7 90 3 93 1 M107 12 C110 8 114 7 117 8 M81 12 C79 8 80 4 82 2"/></g>' +
    petRoomFlower(91, 21, 2.6, 'pp-f1only') + petRoomFlower(81, 12, 3, 'pp-f2') + petRoomFlower(107, 12, 3.2, 'pp-f2') +
    petRoomFlower(93, 2, 3.2, 'pp-f3') + petRoomFlower(117, 8, 3, 'pp-f3') + petRoomFlower(109, 19, 2.4, 'pp-f3') +
    '<g class="pp-fx pp-fx-bloom">' + petRoomFlower(86, 6, 4.5) + petRoomFlower(112, 2, 4) + petRoomFlower(100, -6, 3.5) + '</g>' +
    '<path d="M86 41 C75 35 70 30 71 27 C80 26 87 32 89 37 Z" fill="#e7ebf8"/><path d="M84 38 C78 34 75 31 75 29 C80 29 85 33 86 36 Z" fill="#f6b9cb"/>' +
    '<ellipse cx="96" cy="44" rx="15.5" ry="13.5" fill="#f4f6fd"/>' +
    '<ellipse cx="108" cy="50.5" rx="8.5" ry="6.6" fill="#fbfcff"/>' +
    '<ellipse cx="115.6" cy="48.6" rx="2.5" ry="2" fill="#4a4560"/>' +
    '<path d="M110 54.5 q2.5 1.6 5 0" fill="none" stroke="#9a92b5" stroke-width="1.2" stroke-linecap="round"/>' +
    petRoomEye(100, 43, 3.7, 4.7, '#2f2849') +
    '<ellipse class="pp-blush" cx="103" cy="51" rx="3.6" ry="2" fill="#f7a8c4" opacity=".6"/>' +
    '<circle cx="90" cy="38" r="1.3" fill="#c6d5f3"/><circle cx="93" cy="34" r="1" fill="#c6d5f3"/></g>';
}

function petRoomDragon() {
  return '<g class="pp-wing"><g class="pp-wing-in"><path d="M62 72 C55 50 42 42 30 44 C35 49 37 53 36 57 C42 56 45 59 45 63 C50 62 53 66 54 71 Z" fill="#9a77d8" stroke="#5d4597" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M60 70 L36 46 M56 70 L37 57 M56 70 L45 63" stroke="#6b52a8" stroke-width="1.2" fill="none"/></g></g>' +
    '<g class="pp-legs-far">' + petRoomLeg('pp-l1', 46, 92, 9, 18, '#3e3062', '#c7b4ef') + petRoomLeg('pp-l3', 79, 92, 9, 18, '#3e3062', '#c7b4ef') + '</g>' +
    '<g class="pp-tail"><path d="M42 84 C30 90 18 88 14 78 C12 72 16 67 21 69 C19 76 27 81 41 77 Z" fill="#4b3b75"/><path d="M21 69 L10 62 L15 74 L9 76 Z" fill="#b69ae9"/></g>' +
    '<g fill="#b69ae9"><path d="M44 70 l4 -7 l3 7z"/><path d="M53 67 l4 -8 l4 8z"/><path d="M63 67 l4 -7 l3 7z"/></g>' +
    '<ellipse cx="62" cy="84" rx="26" ry="17.5" fill="#4b3b75"/>' +
    '<ellipse cx="73" cy="90" rx="15" ry="11" fill="#c7b4ef"/>' +
    '<path d="M62 86 h20 M63 91 h19 M66 96 h13" stroke="#a48bd6" stroke-width="1.2"/>' +
    petRoomLeg('pp-l2', 54, 93, 10, 18, '#57468a', '#d8c9f7') + petRoomLeg('pp-l4', 87, 93, 10, 18, '#57468a', '#d8c9f7') +
    '<g class="pp-head">' +
    '<path d="M84 46 C78 36 79 28 86 24 C85 31 88 38 92 43 Z" fill="#cdb9f6"/>' +
    '<path class="pp-f2" d="M80 50 C72 44 70 36 74 30 C76 38 80 43 86 47 Z" fill="#b9a2ee"/>' +
    '<path d="M83 52 C76 51 72 47 72 43 C77 45 81 46 85 47 Z" fill="#7d63bd"/>' +
    '<circle cx="94" cy="57" r="17" fill="#55447f"/>' +
    '<ellipse cx="108" cy="63" rx="9.5" ry="7.5" fill="#5d4c8c"/>' +
    '<circle cx="113" cy="60" r="1.2" fill="#2a1f45"/><circle cx="116" cy="61.5" r="1.1" fill="#2a1f45"/>' +
    '<path d="M103 67 q5 3.5 11 0" fill="none" stroke="#2a1f45" stroke-width="1.4" stroke-linecap="round"/>' +
    '<g class="pp-eye"><ellipse cx="99" cy="55" rx="5" ry="5.8" fill="#f7f1ff"/><ellipse cx="100" cy="55.5" rx="3.7" ry="4.6" fill="#9d6dff"/>' +
    '<ellipse cx="100.4" cy="55.8" rx="1.5" ry="3.2" fill="#24183d"/><circle cx="101.6" cy="53.3" r="1.4" fill="#fff"/></g>' +
    '<path class="pp-eye-happy" d="M94.5 56 q4.5 -5 9 0" fill="none" stroke="#e4d6ff" stroke-width="2" stroke-linecap="round"/>' +
    '<ellipse class="pp-blush" cx="103" cy="64" rx="3.4" ry="1.9" fill="#ff9fd0" opacity=".45"/>' +
    '<g class="pp-fx pp-fx-smoke"><circle cx="124" cy="60" r="4" fill="#b99cff"/><circle cx="131" cy="55" r="5.5" fill="#cbb5ff"/><circle cx="139" cy="49" r="6.5" fill="#e0d3ff"/>' +
    '<path d="M131 55 m-3 0 a3 3 0 1 1 3 3" fill="none" stroke="#7d5fd0" stroke-width="1.2"/></g></g>';
}

function petRoomGriffin() {
  return '<g class="pp-legs-far">' + petRoomLeg('pp-l1', 45, 84, 8, 26, '#b9853c', '#8a5d29') + petRoomLeg('pp-l3', 81, 84, 7, 26, '#e4c98f', '#e08f34') + '</g>' +
    '<g class="pp-tail"><path d="M40 78 C28 76 24 66 28 56" fill="none" stroke="#d29d50" stroke-width="4" stroke-linecap="round"/><ellipse cx="28" cy="53" rx="4.5" ry="6" fill="#fbf1da"/></g>' +
    '<ellipse cx="64" cy="80" rx="27" ry="16" fill="#dba55a"/>' +
    '<g class="pp-wing"><g class="pp-wing-in"><path d="M70 70 C60 46 44 38 30 41 C35 45 37 49 34 53 C41 53 43 57 40 61 C47 61 49 65 47 69 C55 68 60 70 62 74 Z" fill="#f6e2ac" stroke="#c4934a" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M64 70 L37 47 M62 71 L40 58 M62 72 L46 66" stroke="#d9b06a" stroke-width="1.1" fill="none"/></g></g>' +
    '<ellipse cx="85" cy="75" rx="12" ry="14" fill="#fbf1da"/>' +
    petRoomLeg('pp-l2', 53, 86, 8.5, 24, '#dba55a', '#a87332') + petRoomLeg('pp-l4', 89, 86, 7.5, 24, '#f6e6bf', '#e8963a') +
    '<g class="pp-head">' +
    '<path d="M84 40 C80 30 84 24 90 22 C89 28 91 32 94 35 Z" fill="#fbf1da"/><path d="M88 36 C86 27 90 22 96 21 C94 26 96 30 98 33 Z" fill="#f4d58e"/>' +
    '<path class="pp-f2" d="M80 46 C72 42 70 34 74 30 C76 36 80 40 86 42 Z" fill="#f4d58e"/>' +
    '<circle cx="96" cy="48" r="15.5" fill="#fdf6e6"/>' +
    '<path d="M108 44 C118 43 122 50 116 58 C114 54 110 53 107 53 Z" fill="#f0a63c"/><path d="M107 53 C110 53 113 54 115 57 C111 58 108 57 106 55 Z" fill="#d2852a"/>' +
    petRoomEye(101, 46, 3.8, 4.6, '#5a3a1e') +
    '<path d="M97 39.5 q4 -2.5 8 0" fill="none" stroke="#d8b678" stroke-width="1.4" stroke-linecap="round"/>' +
    '<ellipse class="pp-blush" cx="103" cy="54" rx="3.2" ry="1.8" fill="#f7a39a" opacity=".5"/>' +
    '<path d="M84 60 q10 7 20 0" fill="none" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="pp-bell"><circle cx="94" cy="67.5" r="4.6" fill="#f3c64a" stroke="#b9862b" stroke-width="1"/><path d="M91 68.5 h6" stroke="#8a5a2b" stroke-width="1.1"/><circle cx="94" cy="70.5" r="1" fill="#8a5a2b"/></g>' +
    '<g class="pp-fx pp-fx-ring" fill="#ffe7a1"><path d="M84 70 l1.5 -4 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5z"/><path d="M104 72 l1 -3 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1z"/><path d="M96 80 l1 -3 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1z"/></g></g>';
}

function petRoomEgg(kind, phase) {
  const tone = { griffin: ['#ffe9b8', '#e5b469', '#4a4f86'], dragon: ['#e8d4ff', '#aa78ce', '#3b2b55'], deer: ['#ffffff', '#bedcf2', '#5b84a2'] }[kind] || ['#fff6d3', '#afc8de', '#414a79'];
  const id = 'ppEgg-' + (kind || 'none');
  const mark = { griffin: '<path d="M30 70 C34 50 46 34 56 28 C50 44 44 58 32 72 Z" fill="#fff4cf" opacity=".75"/>',
    dragon: '<path d="M18 52 q8 -8 16 0 q8 8 16 0 q6 -5 12 -1" fill="none" stroke="#d7c0ff" stroke-width="2.4" stroke-linecap="round"/><path d="M48 24 l-6 14 l6 2 l-8 16" fill="none" stroke="#e8d9ff" stroke-width="1.6"/>',
    deer: '<path d="M26 82 C34 66 40 56 52 44" fill="none" stroke="#9fb5c9" stroke-width="2"/>' + petRoomFlower(52, 44, 3) + petRoomFlower(38, 60, 2.6) }[kind] || '';
  return '<svg class="pp-svg pp-egg-svg" viewBox="0 0 80 100" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="35%" cy="28%" r="80%">' +
    '<stop offset="0" stop-color="' + tone[0] + '"/><stop offset=".35" stop-color="' + tone[1] + '"/><stop offset="1" stop-color="' + tone[2] + '"/></radialGradient></defs>' +
    '<ellipse class="pp-sh" cx="40" cy="96" rx="26" ry="4" fill="#000" opacity=".28"/>' +
    '<g class="pp-egg"><path d="M40 6 C60 6 74 40 74 62 C74 84 58 95 40 95 C22 95 6 84 6 62 C6 40 20 6 40 6 Z" fill="url(#' + id + ')"/>' + mark +
    (phase >= 2 ? '<path d="M14 56 l10 6 l8 -8 l9 10 l9 -9 l8 7 l10 -6" fill="none" stroke="#fff6d6" stroke-width="2" stroke-linejoin="round"/>' : '') +
    (phase >= 3 ? '<path d="M41 62 l-3 9 l5 5" fill="none" stroke="#fff6d6" stroke-width="1.6"/><g class="pp-egg-peek"><circle cx="33" cy="48" r="2.4" fill="#2b2440"/><circle cx="47" cy="48" r="2.4" fill="#2b2440"/></g>' : '') +
    '</g></svg>';
}

function petRoomSvg(kind, stage) {
  const body = { deer: petRoomDeer, dragon: petRoomDragon, griffin: petRoomGriffin }[kind];
  if (!body) return '';
  return '<svg class="pp-svg pp-' + kind + ' pp-s' + stage + '" viewBox="0 -10 150 130" aria-hidden="true">' +
    '<ellipse class="pp-sh" cx="68" cy="113" rx="36" ry="5" fill="#000" opacity=".28"/><g class="pp-bob">' + body() + '</g></svg>';
}

// 小屋整理畫面也改用新畫風（不再載入大張寵物圖）。
academyPetArt = function (pet, stage, eggPhase, motion = '') {
  return '<span class="pp-mini' + motion + '" aria-hidden="true">' + (stage ? petRoomSvg(pet.kind, stage) : petRoomEgg(pet?.kind, eggPhase)) + '</span>';
};

function petRoomTimeClass() {
  const h = new Date().getHours();
  return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night';
}

function petRoomMarkup(subject, pet, stage) {
  const egg = !stage;
  const name = egg ? '魔法蛋' : ACADEMY_PETS[pet.kind].name;
  const art = egg ? petRoomEgg(pet.kind, academyPetEggPhase(pet.days.length)) : petRoomSvg(pet.kind, stage);
  return '<div class="pet-room pet-room--' + petRoomTimeClass() + (egg ? ' pet-room--egg' : '') + '" data-pet-room="' + subject + '">' +
    '<div class="pet-room-sky" aria-hidden="true"><span class="pet-room-orb"></span><span class="pet-room-star"></span><span class="pet-room-star"></span><span class="pet-room-star"></span></div>' +
    '<div class="pet-room-hills" aria-hidden="true"></div>' +
    '<div class="pet-room-house" aria-hidden="true"><span class="pet-room-roof"></span><span class="pet-room-door"></span><span class="pet-room-window"></span></div>' +
    '<div class="pet-room-lamp" aria-hidden="true"></div>' +
    '<div class="pet-room-ground" aria-hidden="true"></div>' +
    '<div class="pet-room-flies" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="pet-room-items" aria-hidden="true"></div>' +
    '<button type="button" class="pet-actor pet-actor--s' + stage + '" aria-label="' + (egg ? '摸摸魔法蛋' : '摸摸' + name) + '">' +
    '<span class="pet-actor-flip">' + art + '</span><span class="pet-bubble" aria-hidden="true"></span></button>' +
    '<p class="pet-room-hint">' + (egg ? '點蛋聽聽裡面的聲音' : '點牠互動・點草地叫牠過來') + '</p>' +
    '<p class="pet-room-live" role="status"></p></div>';
}

const petRoomPanelBase = academyPetPanel;
academyPetPanel = function (subject) {
  const html = petRoomPanelBase(subject);
  const pet = S.academyPets?.[subject];
  if (!pet || !ACADEMY_PETS[pet.kind]) return html;
  const cleaning = careRound?.subject === subject && careRound.mode === 'clean';
  const art = /<span class="pp-mini[^"]*" aria-hidden="true">[\s\S]*?<\/svg><\/span>/;
  let out = html;
  if (!cleaning) out = out.replace(art, '').replace('<div class="academy-pet-copy">', petRoomMarkup(subject, pet, academyPetStage(pet)) + '<div class="academy-pet-copy">');
  return out.replace('class="panel academy-pet', 'class="panel academy-pet academy-pet--room');
};

// ---- 行為與動畫 ----
function petRoomGet(subject) {
  return petRoomState[subject] ??= { x: 42 + Math.random() * 16, tx: null, face: 1, act: 'idle', until: 0, think: 0, say: '', sayUntil: 0, items: [], then: null, taps: [], lastTouch: performance.now() };
}

function petRoomSay(st, text, ms = 2200) {
  st.say = text;
  st.sayUntil = performance.now() + ms;
  st.announce = text;
}

function petRoomDo(st, act, ms, then = null) {
  st.act = act;
  st.until = performance.now() + ms;
  st.then = then;
  st.tx = null;
}

function petRoomWalk(st, x, then = null) {
  st.tx = Math.max(10, Math.min(90, x));
  st.act = 'walk';
  st.until = 0;
  st.then = then;
  if (petRoomReduce()) { st.x = st.tx; }
}

function petRoomBurst(room, x, y, kind, n = 5) {
  if (!room || petRoomReduce()) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span');
    p.className = 'pet-burst pet-burst--' + kind;
    p.style.left = 'calc(' + x + '% + ' + Math.round((Math.random() - .5) * 46) + 'px)';
    p.style.bottom = y + '%';
    p.style.animationDelay = (i * 90) + 'ms';
    p.addEventListener('animationend', () => p.remove());
    room.appendChild(p);
  }
}

function petRoomInfo(subject) {
  const pet = S.academyPets?.[subject];
  if (!pet || !ACADEMY_PETS[pet.kind]) return null;
  return { pet, kind: pet.kind, stage: academyPetStage(pet) };
}

function petRoomReact(subject, action) {
  const info = petRoomInfo(subject);
  if (!info) return;
  const st = petRoomGet(subject), room = document.querySelector('[data-pet-room="' + subject + '"]');
  st.lastTouch = performance.now();
  st.items = st.items.filter(i => i.type !== 'ball');
  if (!info.stage) {
    petRoomDo(st, 'wobble', 900);
    petRoomSay(st, PET_ROOM_EGG_LINES[Math.floor(Math.random() * PET_ROOM_EGG_LINES.length)]);
    petRoomBurst(room, st.x, 40, 'spark', 4);
    return;
  }
  const lines = PET_ROOM_LINES[info.kind];
  if (action === 'feed') {
    const bx = st.x > 50 ? st.x - 22 : st.x + 22;
    st.items = [{ type: 'bowl', x: bx, full: true }];
    petRoomSay(st, '有好吃的！', 1400);
    petRoomWalk(st, bx + (bx > st.x ? -9 : 9), () => {
      st.face = bx > st.x ? 1 : -1;
      petRoomDo(st, 'eat', 2600, () => {
        st.items.forEach(i => { if (i.type === 'bowl') i.full = false; });
        petRoomSay(st, '吃飽了，好滿足～');
        petRoomBurst(document.querySelector('[data-pet-room="' + subject + '"]'), st.x, 45, 'heart', 4);
        petRoomDo(st, 'happy', 1600, () => { setTimeout(() => { st.items = st.items.filter(i => i.type !== 'bowl'); }, 2500); });
      });
    });
  } else if (action === 'play') {
    petRoomPlayBall(subject, 3);
  } else if (action === 'trick') {
    petRoomDo(st, 'trick', 1700);
    petRoomSay(st, lines.trick);
    petRoomBurst(room, st.x, 55, 'spark', 6);
  } else {
    petRoomDo(st, 'happy', 1700);
    petRoomSay(st, lines.hi[Math.floor(Math.random() * lines.hi.length)]);
    petRoomBurst(room, st.x, 50, 'heart', 5);
  }
}

function petRoomPlayBall(subject, rounds) {
  const st = petRoomGet(subject);
  const info = petRoomInfo(subject);
  if (!info?.stage) return;
  if (rounds <= 0) {
    st.items = st.items.filter(i => i.type !== 'ball');
    petRoomReact(subject, 'trick');
    return;
  }
  let ball = st.items.find(i => i.type === 'ball');
  const far = st.x < 50 ? 62 + Math.random() * 24 : 14 + Math.random() * 24;
  if (!ball) { ball = { type: 'ball', x: st.x, bounce: 0 }; st.items.push(ball); }
  ball.x = far;
  ball.bounce++;
  if (rounds === 3) petRoomSay(st, '球來了！', 1200);
  setTimeout(() => {
    if (st.act === 'nap') return;
    petRoomWalk(st, far + (far > st.x ? -8 : 8), () => {
      st.face = far > st.x ? 1 : -1;
      petRoomDo(st, 'pounce', 650, () => petRoomPlayBall(subject, rounds - 1));
    });
  }, 450);
}

function petRoomThink(subject, st, info, now) {
  if (!info.stage) {
    if (Math.random() < .5) petRoomDo(st, 'wobble', 900);
    st.think = now + 3500 + Math.random() * 4000;
    return;
  }
  const idleFor = now - st.lastTouch;
  const r = Math.random();
  if (idleFor > 45000 && r < .35) {
    petRoomDo(st, 'nap', 12000 + Math.random() * 8000);
    petRoomSay(st, 'Zzz…', 2500);
  } else if (r < .45) petRoomWalk(st, 12 + Math.random() * 76);
  else if (r < .62) petRoomDo(st, 'sniff', 1800);
  else if (r < .78) petRoomDo(st, 'look', 1600);
  else if (r < .88) { st.face = -st.face; petRoomDo(st, 'idle', 900); }
  else petRoomDo(st, 'trick', 1700);
  st.think = now + 2600 + Math.random() * 3800;
}

function petRoomTick(now) {
  const dt = Math.min(.1, (now - (petRoomLast || now)) / 1000);
  petRoomLast = now;
  const rooms = document.querySelectorAll('[data-pet-room]');
  if (!rooms.length) { petRoomLoop = 0; petRoomLast = 0; return; }
  for (const room of rooms) {
    const subject = room.dataset.petRoom, info = petRoomInfo(subject);
    if (!info) continue;
    const st = petRoomGet(subject);
    if (!room.dataset.wired) petRoomWire(room, subject);
    if (st.act === 'walk' && st.tx !== null) {
      const speed = (info.stage >= 3 ? 17 : info.stage === 2 ? 15 : 13) * (room.clientWidth < 500 ? 1.3 : 1);
      const d = st.tx - st.x;
      st.face = d >= 0 ? 1 : -1;
      if (Math.abs(d) <= speed * dt) {
        st.x = st.tx; st.tx = null; st.act = 'idle';
        const then = st.then; st.then = null; then?.();
      } else st.x += Math.sign(d) * speed * dt;
    } else if (st.until && now >= st.until) {
      st.until = 0; st.act = 'idle';
      const then = st.then; st.then = null; then?.();
    } else if (st.act === 'idle' && now >= st.think && !st.then && !petRoomReduce()) {
      petRoomThink(subject, st, info, now);
    }
    petRoomApply(room, st, now);
  }
  petRoomLoop = requestAnimationFrame(petRoomTick);
}

function petRoomApply(room, st, now) {
  const actor = room.querySelector('.pet-actor');
  if (!actor) return;
  actor.style.left = st.x.toFixed(2) + '%';
  if (actor.dataset.act !== st.act) actor.dataset.act = st.act;
  const flip = actor.firstElementChild;
  const face = st.face < 0 ? 'left' : 'right';
  if (flip.dataset.face !== face) flip.dataset.face = face;
  const bubble = actor.querySelector('.pet-bubble');
  const say = now < st.sayUntil ? st.say : '';
  if (bubble.textContent !== say) { bubble.textContent = say; bubble.classList.toggle('pet-bubble--on', !!say); }
  if (st.announce) { const live = room.querySelector('.pet-room-live'); if (live) live.textContent = st.announce; st.announce = ''; }
  const box = room.querySelector('.pet-room-items');
  const sig = st.items.map(i => i.type + ':' + i.x.toFixed(1) + ':' + (i.full ? 1 : 0) + ':' + (i.bounce || 0)).join('|');
  if (box.dataset.sig !== sig) {
    box.dataset.sig = sig;
    for (const item of st.items) {
      let el = box.querySelector('.pet-item--' + item.type);
      if (!el) { el = document.createElement('span'); el.className = 'pet-item pet-item--' + item.type; if (item.type === 'ball') el.style.left = st.x + '%'; box.appendChild(el); void el.offsetWidth; }
      el.style.left = item.x + '%';
      el.classList.toggle('pet-item--empty', item.type === 'bowl' && !item.full);
      if (item.type === 'ball') { el.classList.remove('pet-item--hop'); void el.offsetWidth; el.classList.add('pet-item--hop'); }
    }
    box.querySelectorAll('.pet-item').forEach(el => { if (!st.items.some(i => el.classList.contains('pet-item--' + i.type))) el.remove(); });
  }
}

function petRoomWire(room, subject) {
  room.dataset.wired = '1';
  const st = petRoomGet(subject);
  room.querySelector('.pet-actor').addEventListener('click', e => {
    e.stopPropagation();
    const now = performance.now();
    st.taps = st.taps.filter(t => now - t < 2500).concat(now);
    if (st.act === 'nap') { petRoomDo(st, 'jump', 700); petRoomSay(st, '！醒來了', 1500); st.lastTouch = now; return; }
    if (st.taps.length >= 4) { st.taps = []; petRoomReact(subject, 'trick'); return; }
    if (st.act === 'eat' || st.act === 'pounce') return;
    st.items = st.items.filter(i => i.type === 'bowl');
    petRoomReact(subject, 'pet');
  });
  room.addEventListener('click', e => {
    if (e.target.closest('.pet-actor')) return;
    const info = petRoomInfo(subject);
    if (!info?.stage || st.act === 'eat') return;
    const box = room.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width * 100;
    const mark = document.createElement('span');
    mark.className = 'pet-tapmark';
    mark.style.left = x + '%';
    mark.style.top = (e.clientY - box.top) + 'px';
    mark.addEventListener('animationend', () => mark.remove());
    room.appendChild(mark);
    st.lastTouch = performance.now();
    st.items = st.items.filter(i => i.type === 'bowl');
    if (st.act === 'nap') petRoomSay(st, '揉揉眼睛…', 1200);
    petRoomWalk(st, x, () => { petRoomDo(st, 'look', 900); petRoomSay(st, PET_ROOM_LINES[info.kind].hi[0], 1200); });
  });
}

function petRoomStart() {
  const queued = petRoomQueued;
  petRoomQueued = null;
  if (!document.querySelector('[data-pet-room]')) return;
  if (queued) petRoomReact(queued.subject, queued.action);
  if (!petRoomLoop) petRoomLoop = requestAnimationFrame(petRoomTick);
}

const petRoomInteractBase = interactWithAcademyPet;
interactWithAcademyPet = function (subject, action) {
  petRoomQueued = { subject, action };
  try { petRoomInteractBase(subject, action); } finally { petRoomQueued = null; }
};
const petRoomAnswerBase = answerPetCare;
answerPetCare = function (subject, index) {
  const before = careRound?.done;
  petRoomAnswerBase(subject, index);
  if (!before && careRound?.done && careRound.subject === subject) { petRoomQueued = { subject, action: 'pet' }; petRoomStart(); }
};

const petRoomRenderBase = render;
render = function () {
  petRoomRenderBase();
  petRoomStart();
};

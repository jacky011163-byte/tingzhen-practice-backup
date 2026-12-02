'use strict';
// 研究院：每日數學 5 題（2026-12-02 家長要求）。
// 題目在 math-daily-data.js（每晚交接補日期）；作答記在 S.math，跟其他紀錄一起自動回傳到私人 repo。
// 證據：第 1 次作答＝首次獨立；答錯後看提示再答＝提示後（attempt 2, help 'hint'）。之後顯示完整算法。
const MATH_REWARD_GEMS = 3;
let mathUi = {set: null, pos: 0, phase: 'ask', last: null};

function mathStore() {
  if (!S.math || S.math.version !== 1) S.math = {version: 1, runs: {}, claims: []};
  return S.math;
}
function mathSets() { return (typeof MATH_DAILY === 'object' && MATH_DAILY.sets) || []; }
function mathSet(id) { return mathSets().find(s => s.id === id); }
function mathRun(id) { return mathStore().runs[id] || null; }
function mathDone(run, q) { return !!run && run.rows.some(r => r.q === q.id && (r.correct || r.attempt >= 2)); }
function mathFirst(run, q) { return run ? run.rows.find(r => r.q === q.id && r.attempt === 1) : null; }
function mathTried(run, q) { return !!run && run.rows.some(r => r.q === q.id); }
function mathComplete(set) { const r = mathRun(set.id); return !!r && set.questions.every(q => mathDone(r, q)); }
// 今天的題組：日期＝今天那組；題目池沒補到今天時，改給最早還沒做完的一組。
function mathToday() {
  const today = date(), sets = mathSets();
  return sets.find(s => s.date === today) || sets.find(s => s.date > today && !mathComplete(s)) || null;
}
function mathMakeups() { const today = date(); return mathSets().filter(s => s.date < today && !mathComplete(s)); }

// ---- 判分：只看數值。接受全形、千分位、單位文字、分數 3/4、帶分數 1又1/3 或 1 1/3、百分比。
function mathParse(raw) {
  const s = String(raw || '').replace(/[０-９．／％]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[，,]/g, '').replace(/÷/g, '/');
  const m = s.match(/(\d+)\s*(?:又|\s)\s*(\d+)\s*\/\s*(\d+)|(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)|\d+(?:\.\d+)?|\.\d+/);
  if (!m) return null;
  let v;
  if (m[1] !== undefined) v = +m[1] + m[2] / m[3];
  else if (m[4] !== undefined) v = +m[5] === 0 ? NaN : m[4] / m[5];
  else v = +m[0];
  return isFinite(v) ? {v} : null;
}
function mathNear(a, b) { return Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * 1e-4); }
function mathPartOk(part, raw) {
  const p = mathParse(raw);
  if (!p) return false;
  return [part.answer, ...(part.alt || [])].some(x => mathNear(p.v, x));
}
function mathAnswerText(q) {
  return q.type === 'choice' ? '(' + (q.ans + 1) + ') ' + q.opts[q.ans] : q.parts.map(p => p.label + ' ' + p.answer + (p.unit ? ' ' + p.unit : '')).join('；');
}

function mathStem(t) { return E(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
function mathStart(id) {
  const set = mathSet(id); if (!set) return;
  const st = mathStore();
  if (!st.runs[id]) st.runs[id] = {id, date: set.date, started: new Date().toISOString(), rows: [], complete: false};
  const run = st.runs[id], pos = set.questions.findIndex(q => !mathDone(run, q));
  mathUi = {set: id, pos: pos < 0 ? 0 : pos, phase: pos < 0 ? 'review' : mathTried(run, set.questions[pos]) ? 'retry' : 'ask', last: null};
  save(); page('lab');
}
function mathAnswer(choice) {
  const set = mathSet(mathUi.set), run = mathRun(mathUi.set), q = set?.questions[mathUi.pos];
  if (!q || !run || mathUi.phase !== 'ask' && mathUi.phase !== 'retry') return;
  let answer, correct, parts = null;
  if (q.type === 'choice') { answer = String(choice); correct = choice === q.ans; }
  else {
    parts = q.parts.map((p, i) => (document.getElementById('math-in-' + i)?.value || '').trim());
    if (parts.some(x => !x)) { note(q.parts.length > 1 ? '每一格都要填，兩問都要答喔！' : '請先填答案'); return; }
    if (parts.some(x => !mathParse(x))) { note('請填數字（可以寫分數，例如 3/4）'); return; }
    answer = parts.join('｜'); correct = q.parts.every((p, i) => mathPartOk(p, parts[i]));
  }
  const attempt = run.rows.filter(r => r.q === q.id).length + 1;
  const row = {q: q.id, unit: q.unit, skill: q.skill, attempt, answer, correct, help: attempt > 1 ? 'hint' : 'none', time: new Date().toISOString()};
  if (parts) row.parts = q.parts.map((p, i) => ({label: p.label, answer: parts[i], ok: mathPartOk(p, parts[i])}));
  run.rows.push(row);
  mathUi.last = row;
  mathUi.phase = correct || attempt >= 2 ? 'explain' : 'hint';
  if (set.questions.every(x => mathDone(run, x)) && !run.complete) {
    run.complete = true; run.ended = new Date().toISOString();
    const st = mathStore();
    if (!st.claims.some(c => c.set === set.id)) { st.claims.push({set: set.id, gems: MATH_REWARD_GEMS, time: run.ended}); S.gems += MATH_REWARD_GEMS; run.reward = MATH_REWARD_GEMS; }
  }
  save(); mathScreen();
}
function mathRetry() { mathUi.phase = 'retry'; mathScreen(); }
function mathNext() {
  const set = mathSet(mathUi.set), run = mathRun(mathUi.set);
  const next = set.questions.findIndex((q, i) => i > mathUi.pos && !mathDone(run, q));
  const any = next >= 0 ? next : set.questions.findIndex(q => !mathDone(run, q));
  if (any < 0) { mathUi.phase = 'finish'; } else { mathUi.pos = any; mathUi.phase = mathTried(run, set.questions[any]) ? 'retry' : 'ask'; mathUi.last = null; }
  mathScreen();
}
function mathLeave() { mathUi = {set: null, pos: 0, phase: 'ask', last: null}; page('lab'); }
function mathReview(id) { mathUi = {set: id, pos: 0, phase: 'review', last: null}; page('lab'); }

function mathSteps(q) {
  return '<p><b>記法：</b>' + E(q.tip) + '</p><ol class="math-steps">' + q.steps.map(s => '<li>' + E(s) + '</li>').join('') + '</ol>';
}
function mathInputs(q, disabled) {
  if (q.type === 'choice') return '<div class="choices">' + q.opts.map((o, i) => '<button ' + (disabled ? 'disabled' : '') + ' onclick="mathAnswer(' + i + ')">(' + (i + 1) + ')　' + E(o) + '</button>').join('') + '</div>';
  return '<div class="math-parts">' + q.parts.map((p, i) => '<label><span>' + E(p.label) + '</span><input id="math-in-' + i + '" inputmode="decimal" autocomplete="off" ' + (disabled ? 'disabled' : '') +
    ' onkeydown="if(event.key===\'Enter\')' + (i === q.parts.length - 1 ? 'mathAnswer()' : 'document.getElementById(\'math-in-' + (i + 1) + '\').focus()') + '"><em>' + E(p.unit || '') + '</em></label>').join('') + '</div>' +
    (disabled ? '' : btn('送出答案', 'mathAnswer()', 'primary'));
}
function mathQuestionScreen() {
  const set = mathSet(mathUi.set), run = mathRun(mathUi.set), q = set.questions[mathUi.pos], last = mathUi.last;
  const dots = set.questions.map((x, i) => '<i class="' + (mathDone(run, x) ? 'on' : '') + (i === mathUi.pos ? ' now' : '') + '"></i>').join('');
  let body = '<p class="question math-q">' + mathStem(q.stem) + '</p>';
  if (mathUi.phase === 'ask' || mathUi.phase === 'retry') {
    if (mathUi.phase === 'retry') body += '<aside class="feedback"><b>🔭 提示：</b>' + E(q.tip) + '</aside>';
    body += mathInputs(q, false);
  } else if (mathUi.phase === 'hint') {
    body += mathInputs(q, true) + '<aside class="feedback"><h3>🔭 再想一下</h3><p>' + (last.parts && last.parts.some(p => p.ok) ? '有一格對了，另一格再檢查。' : '這次還不對。') + '</p><p><b>提示：</b>' + E(q.tip) + '</p></aside>' +
      '<div class="actions">' + btn('看提示再算一次', 'mathRetry()', 'primary') + '</div>';
  } else {
    const ok = last ? last.correct : mathRun(set.id).rows.some(r => r.q === q.id && r.correct);
    body += '<aside class="feedback"><h3>' + (ok ? (last && last.attempt > 1 ? '✅ 改對了！' : '✅ 答對了！') : '📘 一起看算法') + '</h3><p>正確答案：<b>' + E(mathAnswerText(q)) + '</b></p>' + mathSteps(q) + '</aside>' +
      '<div class="actions">' + btn(set.questions.every(x => mathDone(run, x)) ? '看結果 →' : '下一題 →', 'mathNext()', 'primary') + '</div>';
  }
  $('#app').innerHTML = '<section class="quest panel math-lab"><small>研究院 · ' + E(set.date) + ' 每日數學 · 第 ' + (mathUi.pos + 1) + '/' + set.questions.length + ' 題</small>' +
    '<div class="progress">' + dots + '</div><h2>' + E(q.unit) + '<span class="math-level">' + E(q.level) + '</span></h2>' + body +
    '<div class="actions">' + btn('暫停，回研究院', 'mathLeave()') + '</div><p class="muted">可以用紙筆計算。答錯會先給提示再算一次，第二次後看完整算法。</p></section>';
  const first = document.getElementById('math-in-0'); if (first) first.focus();
}
function mathFinishScreen() {
  const set = mathSet(mathUi.set), run = mathRun(set.id);
  const first = set.questions.filter(q => mathFirst(run, q)?.correct).length;
  const fixed = set.questions.filter(q => !mathFirst(run, q)?.correct && run.rows.some(r => r.q === q.id && r.correct)).length;
  $('#app').innerHTML = '<section class="quest panel math-lab"><small>研究院 · ' + E(set.date) + '</small><h1>🔬 今日研究完成！</h1>' +
    '<div class="stats"><span><b>' + first + ' / ' + set.questions.length + '</b>第一次就答對</span><span><b>' + fixed + '</b>看提示後改對</span><span><b>＋' + (run.reward || 0) + '</b>寶石</span></div>' +
    mathReviewList(set) + '<div class="actions">' + btn('回研究院', 'mathLeave()', 'primary') + '</div></section>';
}
function mathReviewList(set) {
  const run = mathRun(set.id);
  return '<div class="math-review">' + set.questions.map((q, i) => {
    const f = mathFirst(run, q), ok = f?.correct, fixed = !ok && run?.rows.some(r => r.q === q.id && r.correct);
    return '<details class="panel"><summary>' + (i + 1) + '. ' + E(q.unit) + '　' + (!f ? '未作答' : ok ? '✅ 答對' : fixed ? '🟡 提示後改對' : '❌ 再複習') + '</summary><p>' + mathStem(q.stem) + '</p>' +
      (f ? '<p class="muted">你的答案：' + E(run.rows.filter(r => r.q === q.id).map(r => q.type === 'choice' ? '(' + (+r.answer + 1) + ')' : r.answer.replace(/｜/g, '、')).join(' → ')) + '</p>' : '') +
      (f ? '<p>正確答案：<b>' + E(mathAnswerText(q)) + '</b></p>' + mathSteps(q) : '') + '</details>';
  }).join('') + '</div>';
}
function mathHome() {
  const today = mathToday(), make = mathMakeups().filter(s => s !== today), st = mathStore();
  const done = Object.values(st.runs).filter(r => r.complete).sort((a, b) => b.date.localeCompare(a.date));
  const card = s => {
    const r = mathRun(s.id), n = r ? s.questions.filter(q => mathDone(r, q)).length : 0, c = mathComplete(s);
    return '<article class="panel math-card"><div><small>' + E(s.date) + (s.date === date() ? ' · 今天' : s.date > date() ? ' · 加練' : ' · 補做') + '</small><h2>每日數學 5 題</h2><p>' + E(s.note || '') + '</p><progress value="' + n + '" max="5"></progress><p>' + n + ' / 5 題' + (c ? ' · 已完成' : '') + '</p></div>' +
      (c ? btn('看解說', "mathReview('" + s.id + "')") : btn(r ? '繼續 →' : '開始研究 →', "mathStart('" + s.id + "')", 'primary')) + '</article>';
  };
  $('#app').innerHTML = '<section class="math-lab-home"><div class="panel math-hero"><small>RESEARCH INSTITUTE</small><h1>🔬 研究院</h1><p>每天 5 題數學，從學過的單元綜合出題：先複習錯過的考點，再加一點挑戰。完成一組得 ' + MATH_REWARD_GEMS + ' 寶石。</p></div>' +
    (today ? card(today) : '<section class="panel"><h2>今天的題目還沒準備好</h2><p>晚上整理好就會出現。</p></section>') +
    (make.length ? '<h2 class="math-sub">還沒做完的前幾天（選做）</h2>' + make.map(card).join('') : '') +
    (done.length ? '<details class="panel"><summary>做過的題組（' + done.length + ' 組，可看解說）</summary>' + done.map(r => { const s = mathSet(r.id); return s ? '<p>' + E(s.date) + '　' + s.questions.filter(q => mathFirst(r, q)?.correct).length + '/5 第一次答對　' + btn('看解說', "mathReview('" + s.id + "')") + '</p>' : ''; }).join('') + '</details>' : '') +
    '</section>';
}
function mathReviewScreen() {
  const set = mathSet(mathUi.set);
  $('#app').innerHTML = '<section class="quest panel math-lab"><small>研究院 · ' + E(set.date) + ' 解說</small><h1>🔬 題目與算法</h1>' + mathReviewList(set) + '<div class="actions">' + btn('回研究院', 'mathLeave()', 'primary') + '</div></section>';
}
function mathScreen() {
  mathStore();
  if (!mathUi.set || !mathSet(mathUi.set)) mathHome();
  else if (mathUi.phase === 'review') mathReviewScreen();
  else if (mathUi.phase === 'finish') mathFinishScreen();
  else mathQuestionScreen();
}

// 存檔驗證：S.math 可有可無；有的話結構要對。
const mathValidBase = valid;
valid = function (s) {
  if (!mathValidBase(s)) return false;
  const m = s.math; if (!m) return true;
  return m.version === 1 && m.runs && typeof m.runs === 'object' && Object.values(m.runs).every(r => r && typeof r.id === 'string' && Array.isArray(r.rows) &&
    r.rows.every(x => x && typeof x.q === 'string' && typeof x.correct === 'boolean' && Number.isInteger(x.attempt))) &&
    Array.isArray(m.claims) && m.claims.every(c => c && typeof c.set === 'string' && c.gems === MATH_REWARD_GEMS) && new Set(m.claims.map(c => c.set)).size === m.claims.length;
};

// 上方分頁加「研究院」（在家長管理前面）。
if (typeof SOLO_TOP_NAV !== 'undefined' && !SOLO_TOP_NAV.some(x => x[0] === '研究院')) SOLO_TOP_NAV.splice(2, 0, ['研究院', "page('lab')", ['lab']]);
const mathRenderBase = render;
render = function () {
  if (view !== 'lab') return mathRenderBase();
  save(); mathScreen();
  if (typeof soloTopNav === 'function') soloTopNav();
};
if (location.hash === '#lab') view = 'lab';

'use strict';
// 單項精練：只練單字或只練文法，依每個考點的作答證據決定下一步。
// 證據分類：首次獨立、提示後、訂正後（重試）、同日教學後、跨天回測。只有跨天獨立答對才往 STABLE 推進。

function focusPointName(topic) {
  return String(topic || '').replace(/^(Unit ?\d+複習｜|已學｜|Unit \d+｜)/, '').trim() || '未分類';
}

// 題庫：已教單元的文法選擇題（含新單元），每題對到一個考點。
function focusGrammarPool() {
  const latest = Number(latestWeeklyUnit()?.unit || 0);
  const taught = new Set(LEARNED_GRAMMAR.taughtUnits);
  return policyGrammarItems().filter(q => q.topic && (taught.has(q.unit) || Number(q.unit) <= latest || q.unit === '1'))
    .map(q => ({...q, point: focusPointName(q.topic)}));
}

function focusGrammarIndex() {
  const pool = focusGrammarPool(), byId = new Map(), byStem = new Map();
  for (const q of pool) { byId.set(q.id, q); if (!byStem.has(q.stem)) byStem.set(q.stem, q); }
  return {pool, byId, byStem};
}

// 把所有文法作答（每日、加碼、單項、已學複習）轉成考點證據。
function focusGrammarEvidence(index = focusGrammarIndex()) {
  const events = [];
  for (const a of allReportSessions()) {
    if (a.zone === 1) continue;
    const qs = questions(a);
    for (const row of a.rows || []) {
      const q = qs[row.q];
      if (!q || typeof row.correct !== 'boolean') continue;
      const raw = index.byId.get(q[4]) || index.byStem.get(q[0]);
      if (!raw) continue;
      events.push({id: a.id + ':' + row.q + ':' + row.attempt, point: raw.point, qid: raw.id, stem: raw.stem,
        day: localEventDate(row, a.date), time: row.time || a.ended || a.date, correct: row.correct,
        help: row.help || 'unknown', attempt: row.attempt || 1, focus: !!a.focusDrill});
    }
  }
  events.sort((x, y) => String(x.time).localeCompare(String(y.time)));
  // 分類：同一考點同一天先前已答錯或看過提示，之後再答算「同日教學後」。
  const touched = new Map();
  for (const e of events) {
    const k = e.point + '|' + e.day, prior = touched.get(k);
    if (e.attempt > 1) e.kind = '訂正後';
    else if (e.help !== 'none') e.kind = '提示後';
    else if (prior?.taught) e.kind = '同日教學後';
    else if (events.some(x => x.point === e.point && x.day < e.day)) e.kind = '跨天回測';
    else e.kind = '首次獨立';
    if (!prior) touched.set(k, {taught: false});
    if (!e.correct || e.help !== 'none') touched.get(k).taught = true;
  }
  return events;
}

function focusPointStatus(point, events) {
  const rows = events.filter(e => e.point === point);
  const independent = rows.filter(e => e.kind === '首次獨立' || e.kind === '跨天回測');
  const days = new Set();
  let openWrong = null;
  for (const e of rows) {
    if (e.attempt > 1) continue;
    if (!e.correct && (e.kind === '首次獨立' || e.kind === '跨天回測' || e.kind === '同日教學後')) { days.clear(); openWrong = e.day; }
    else if (e.correct && (e.kind === '首次獨立' || e.kind === '跨天回測')) {
      if (!openWrong || e.day > openWrong) { days.add(e.day); openWrong = null; }
    }
  }
  const last = rows.at(-1)?.day, today = date();
  const stable = days.size >= 3 && !openWrong;
  let state, due;
  if (!rows.length) { state = 'new'; due = today; }
  else if (openWrong) { state = 'weak'; due = openWrong < today ? today : reviewAfter(openWrong, 1); }
  else if (stable) { state = 'stable'; due = reviewAfter(last, 14); }
  else if (days.size >= 1) { state = 'verify'; due = reviewAfter([...days].at(-1), days.size >= 2 ? 7 : 2); }
  else { state = 'verify'; due = reviewAfter(last, 1); }
  const firstTry = independent.length ? independent.filter(e => e.correct).length + '/' + independent.length : '—';
  return {point, state, days: days.size, last, due, total: rows.length, firstTry,
    wrong: rows.filter(e => !e.correct && e.attempt === 1).length, answeredToday: rows.some(e => e.day === today && e.attempt === 1)};
}

const FOCUS_STATE_LABEL = {weak: '錯題待回測', verify: '待驗證', new: '尚未練', stable: 'STABLE（定期回測）'};
const FOCUS_STATE_ORDER = {weak: 0, verify: 1, new: 2, stable: 3};

function focusGrammarStates() {
  const index = focusGrammarIndex(), events = focusGrammarEvidence(index), today = date();
  const points = [...new Set(index.pool.map(q => q.point))];
  const units = new Map();
  for (const q of index.pool) units.set(q.point, Math.min(units.get(q.point) ?? 99, Number(q.unit) || 99));
  return {index, events, states: points.map(p => ({...focusPointStatus(p, events), unit: units.get(p),
    size: index.pool.filter(q => q.point === p).length, dueNow: focusPointStatus(p, events).due <= today}))};
}

// 下一回：到期錯題 → 到期待驗證 → 新考點（舊單元先）→ 到期的 STABLE 抽查。每回最多 5 個考點、每點最多 5 題。
function focusGrammarPlan(total = 20, perPoint = 5) {
  const {index, events, states} = focusGrammarStates();
  const ranked = states.filter(s => s.dueNow && !(s.answeredToday && s.state !== 'weak'))
    .sort((a, b) => FOCUS_STATE_ORDER[a.state] - FOCUS_STATE_ORDER[b.state] || a.due.localeCompare(b.due) || a.unit - b.unit);
  const seen = new Map(), today = date();
  for (const e of events) seen.set(e.stem, e);
  const qs = [], meta = [];
  let points = 0;
  for (const s of ranked) {
    if (qs.length >= total || points >= 5) break;
    const items = index.pool.filter(q => q.point === s.point && seen.get(q.stem)?.day !== today);
    // 換句優先：沒做過的題目先出，其次最久沒做的。
    items.sort((a, b) => Number(seen.has(a.stem)) - Number(seen.has(b.stem)) ||
      String(seen.get(a.stem)?.time || '').localeCompare(String(seen.get(b.stem)?.time || '')) || Math.random() - .5);
    if (items.length) points++;
    for (const raw of items.slice(0, Math.min(perPoint, total - qs.length))) {
      const q = examQuestion(raw, 'focus');
      q[1] = shuffled(q[1]);
      q[8] = {...q[8], point: s.point, focusState: s.state};
      qs.push(q); meta.push({point: s.point, state: s.state});
    }
  }
  return {qs, meta, states};
}

function startFocusGrammar() {
  const key = 'focus:' + date() + ':grammar';
  switchStudy(key, () => {
    const {qs} = focusGrammarPlan();
    if (qs.length < 5) { note('今天到期的文法考點都練過了，明天再回測；也可以先練單字。'); return; }
    S.active = {id: crypto.randomUUID(), date: date(), started: new Date().toISOString(), zone: 0, pos: 0, rows: [], hint: false,
      revealed: false, waiting: false, questionSet: qs, activityKey: key, focusDrill: 'grammar',
      lessonTitle: '單項精練｜文法 ' + [...new Set(qs.map(q => q[8].point))].join('、')};
    page('quest');
  });
}

// 單字：沿用網站的單字證據（3 個不同日獨立答對才算熟），到期與錯字優先；字不夠時自動加入新單元字。
function focusWordPool() {
  const extra = (S.wordNotebook?.entries || []).filter(w => !w.archived && w.word && w.meaning)
    .map(w => [w.word, String(w.meaning).replace(/^[a-z]+\.\s*/i, '').split(/[,，;；]/)[0].trim()]).filter(w => w[1]);
  return [...new Map([...libraryWords('existing'), ...libraryWords('new'), ...extra].map(w => [wordKey(w[0]), w.slice(0, 2)])).values()];
}

function focusWordSummary() {
  const ev = vocabularyEvidence(), counts = {weak: 0, due: 0, fresh: 0, stable: 0};
  for (const w of focusWordPool()) {
    const st = vocabularyStatus(w[0], 'en', ev);
    if (st.priority <= -2) counts.weak++; else if (st.priority === -1) counts.due++; else if (st.priority === 0) counts.fresh++; else if (st.stable) counts.stable++;
  }
  return counts;
}

function startFocusWords() {
  const key = 'focus:' + date() + ':words';
  switchStudy(key, () => {
    const qs = mixedVocabulary(focusWordPool(), 20, 'existing');
    if (!qs) { note('目前到期的單字不足 20 個，明天再回測。'); return; }
    S.active = {id: crypto.randomUUID(), date: date(), started: new Date().toISOString(), zone: 1, pos: 0, rows: [], hint: false,
      revealed: false, waiting: false, pool: 'focus', mode: 'mixed', questionSet: qs, activityKey: key, focusDrill: 'words',
      lessonTitle: '單項精練｜單字20題'};
    page('quest');
  });
}

function focusPanel() {
  let summary = '';
  try {
    const states = focusGrammarStates().states, c = {weak: 0, verify: 0, new: 0, stable: 0};
    for (const s of states) c[s.state]++;
    const w = focusWordSummary();
    summary = '<p>文法考點：錯題待回測 ' + c.weak + '・待驗證 ' + c.verify + '・尚未練 ' + c.new + '・STABLE ' + c.stable +
      '<br>單字：錯字 ' + w.weak + '・到期回測 ' + w.due + '・新字 ' + w.fresh + '・已熟 ' + w.stable + '</p>';
  } catch (e) { summary = ''; }
  return '<section class="panel focus-bonus" aria-label="單項精練"><div><span class="focus-kicker">可單獨練習</span><h2>單項精練</h2>' +
    '<p>只想練單字或文法時用這裡。電腦會先出錯過的、該回測的，再往新的考點推進；答對要隔天再答對才算數。</p>' + summary +
    '</div><div class="focus-bonus-buttons">' + focusButton('只練文法（最多20題）', 'startFocusGrammar()', false, true) +
    focusButton('只練單字（20題）', 'startFocusWords()', false, true) + '</div><div class="focus-bonus-more">' +
    btn('家長：考點進度表', "page('focusReport')") + '</div></section>';
}

function focusReportScreen() {
  const {states, events} = focusGrammarStates();
  states.sort((a, b) => FOCUS_STATE_ORDER[a.state] - FOCUS_STATE_ORDER[b.state] || a.unit - b.unit);
  const kinds = ['首次獨立', '提示後', '訂正後', '同日教學後', '跨天回測'];
  const kindRow = p => kinds.map(k => { const r = events.filter(e => e.point === p && e.kind === k); return r.length ? r.filter(e => e.correct).length + '/' + r.length : '—'; });
  $('#app').innerHTML = '<section class="panel"><h1>文法考點進度（家長）</h1><p>STABLE＝至少 3 個不同日首次獨立或跨天回測答對，且之後沒有再錯。證據不足一律列「待驗證」。</p>' +
    btn('回英文任務', "page('daily')") + '<div style="overflow-x:auto"><table><tr><th>考點</th><th>狀態</th><th>獨立答對天數</th><th>下次回測</th>' +
    kinds.map(k => '<th>' + k + '</th>').join('') + '<th>題庫</th></tr>' +
    states.map(s => '<tr><td>' + E(s.point) + '</td><td>' + FOCUS_STATE_LABEL[s.state] + '</td><td>' + s.days + '</td><td>' + E(s.due) + '</td>' +
      kindRow(s.point).map(x => '<td>' + x + '</td>').join('') + '<td>' + s.size + '</td></tr>').join('') + '</table></div></section>';
}

// 供自動回傳附帶，讓 Claude 不必重算。
function focusSnapshot() {
  try { return {grammar: focusGrammarStates().states, words: focusWordSummary()}; } catch (e) { return {error: e.message}; }
}

const focusDailyBase = dailyScreen;
dailyScreen = function () {
  focusDailyBase();
  const bonus = document.querySelector('.focus-bonus');
  if (bonus) bonus.insertAdjacentHTML('afterend', focusPanel()); else $('#app').insertAdjacentHTML('beforeend', focusPanel());
};
const focusRenderBase = render;
render = function () { focusRenderBase(); if (view === 'focusReport') focusReportScreen(); };

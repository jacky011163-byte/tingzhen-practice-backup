'use strict';
// 2026-12-02 首頁簡化（家長要求）：
// 1. 原本兩區「再學一點，領加碼」與「單項精練」合成一區「單獨練習」，四個入口：
//    單字練習40題、新單元單字20題、新單元文法10題、閱讀1篇5題。
// 2. 取消「自由練文法／自由練單字」（與單獨練習重複）。
// 3. 「開始下一回」移到每日任務正下方。
// 4. 首頁底部不再放「探索森林、我的生字本、掌握獎勵、地獄谷」。資料都保留：
//    查字照樣進生字本並出進單字練習；地獄谷、生字本仍可從「冒險地圖」「古籍空間」進入；
//    掌握獎勵改成達標自動領取（不用再進頁面按）。
// 所有單獨練習都是一般作答紀錄，會自動回傳，也照樣算進錯題、回測與題目池的證據。

const SOLO_WORDS = 40, SOLO_NEW_WORDS = 20, SOLO_NEW_GRAMMAR = 10, SOLO_READING = 5;

function soloActive(key) {
  const a = S.active?.activityKey === key ? S.active : progressStore()[key];
  return a && !a.complete ? a : null;
}

function soloButton(label, action, active, size) {
  const n = active ? stat(active)[0].length : 0;
  return focusButton(active ? label + '・繼續 ' + Math.min(n, size) + '/' + size : label, action, false, true);
}

// ---- 1. 單字練習 40 題：沿用「加碼40字」流程（首答完回測錯字、每日一次 25 寶石＋20 金幣），
// 但選字改成先出錯過的、到期該回測的，再出新字（與單項精練相同的證據規則）。
function soloWordQuestions() {
  const bank = libraryWordBank();
  const pool = [...new Map([...focusWordPool(), ...bank].map(w => [wordKey(w[0]), w.slice(0, 2)])).values()];
  const qs = [], used = new Set();
  for (const choice of selectVocabulary(pool, SOLO_WORDS + 30, 'existing')) {
    if (qs.length === SOLO_WORDS) break;
    const key = wordKey(choice.w[0]);
    if (used.has(key)) continue;
    const q = vocabularyQuestion(choice, bank) || vocabularyQuestion({...choice, mode: 'en'}, bank);
    if (!q) continue;
    q[6] = 'existing';
    used.add(key);
    qs.push(q);
  }
  return qs;
}
const soloBeforeExtraQuestions = extraQuestionSet;
extraQuestionSet = function (kind) {
  if (kind !== 'words') return soloBeforeExtraQuestions(kind);
  let qs = soloWordQuestions();
  if (typeof includeLexiconWords === 'function') qs = includeLexiconWords(qs);
  if (qs.length !== SOLO_WORDS) return soloBeforeExtraQuestions(kind);
  return {qs: vocabularyRoundSnapshot(qs), title: '單字練習40題', unit: latestWeeklyUnit().unit, wordBonusRotation: true};
};

// ---- 3. 新單元文法 10 題：錯過的先回測，其次沒做過的，再來最久沒做的。
function soloSeenGrammar() {
  const seen = new Map();
  for (const a of allReportSessions()) {
    if (a.zone === 1) continue;
    const qs = questions(a);
    for (const row of a.rows || []) {
      const stem = qs[row.q]?.[0], time = row.time || a.ended || a.date || '';
      if (stem && !(seen.get(stem) >= time)) seen.set(stem, time);
    }
  }
  return seen;
}
function soloNewGrammarQuestions() {
  const misses = new Set(englishWrongPool().filter(e => e.kind === 'grammar').map(e => e.q[0]));
  const seen = soloSeenGrammar(), today = date();
  const rank = q => misses.has(q[0]) ? 0 : !seen.has(q[0]) ? 1 : 2;
  return shuffled(libraryGrammarPool(true))
    .filter(q => !String(seen.get(q[0]) || '').startsWith(today) || misses.has(q[0]))
    .sort((a, b) => rank(a) - rank(b) || String(seen.get(a[0]) || '').localeCompare(String(seen.get(b[0]) || '')))
    .slice(0, SOLO_NEW_GRAMMAR)
    .map(q => { const x = structuredClone(q); if (Array.isArray(x[1])) x[1] = shuffled(x[1]); return x; });
}
function soloNewGrammarKey() { return 'solo:newGrammar:' + libraryCurrentUnit().unit; }
function startSoloNewGrammar() {
  const key = soloNewGrammarKey(), unit = libraryCurrentUnit().unit;
  let qs;
  if (!soloActive(key)) {
    qs = soloNewGrammarQuestions();
    if (qs.length < 5) { note('新單元文法今天都練過了，明天再回測；也可以先練單字或閱讀。'); return; }
  }
  switchStudy(key, () => {
    S.active = {id: crypto.randomUUID(), date: date(), started: new Date().toISOString(), zone: 0, pos: 0, rows: [], hint: false,
      revealed: false, waiting: false, activityKey: key, soloPractice: 'newGrammar',
      lessonTitle: '新單元文法10題 · Unit ' + unit, questionSet: qs};
    page('quest');
  });
}

// ---- 2. 新單元單字 20 題：沿用古籍空間「新單元單字」。
function startSoloNewWords() { libraryPractice('newWords'); }

// ---- 4. 閱讀 1 篇 5 題：不動每日回合要用的題目池新文章。
// 先出還沒讀過的原卷閱讀，沒有的話出「最久以前讀過」的篇章（標已讀再練），今天讀過的不出。
function soloReadingChoice() {
  const pool = S.practicePool, selector = poolSelector(pool, date(), 'solo-reading');
  const {fallback, reread} = poolAvailableReading('英文閱讀', selector, pool);
  const usable = p => !p.external && (p.pool ? p.questions?.length : p.raw?.dailyQ?.length) >= SOLO_READING;
  return fallback.find(usable) || reread.find(p => usable(p) && p.lastRead < date()) || null;
}
function soloReadingQuestions(p) {
  const run = poolReadingRun(p, 'solo-reading', date());
  return run.data.q.slice(0, SOLO_READING).map((q, i) => {
    const detail = run.poolReadingDetails?.[i] || {}, skill = detail.subSkill || q.subSkill || q.tag || '閱讀';
    const evidence = detail.evidenceLine && !String(q.ex).includes(detail.evidenceLine) ? ' 原文依據：' + detail.evidenceLine : '';
    return [q.q, q.o.slice(), q.o[q.a], q.ex + evidence, q.id || (p.id + ':' + i), 'reading', null, null,
      {skill, subSkill: skill, origin: p.reread ? '已讀再練' : (q.origin || '原卷閱讀')}];
  });
}
function soloReadingSession() {
  return [S.active, ...Object.values(progressStore())].find(a => a?.soloPractice === 'reading' && !a.complete) || null;
}
function startSoloReading() {
  const partial = soloReadingSession();
  if (partial) { switchStudy(studyKey(partial), () => {}); return; }
  const p = soloReadingChoice();
  if (!p) { note('今天可以單獨讀的文章都讀過了，明天再來。'); return; }
  const id = p.edition || p.id, key = 'solo:reading:' + id;
  switchStudy(key, () => {
    S.active = {id: crypto.randomUUID(), date: date(), started: new Date().toISOString(), zone: 2, pos: 0, rows: [], hint: false,
      revealed: false, waiting: false, activityKey: key, soloPractice: 'reading',
      examReadingId: id, examReadingText: p.text || p.raw?.text || '', lessonTitle: p.title + (p.reread ? '（已讀再練）' : ''),
      ...(p.reread ? {readingStatus: '已讀再練', lastRead: p.lastRead} : {}),
      questionSet: soloReadingQuestions(p)};
    page('quest');
  });
}

// ---- 首頁「單獨練習」一區四入口
function soloPracticePanel() {
  const day = missionDate(), claimed = extraStudyState().claims.some(c => c.mission === day && c.task === 'words');
  const wordsActive = soloActive('extra:' + day + ':words');
  const unit = libraryCurrentUnit().unit;
  const newWords = soloActive('academy-library:newWords:' + unit), newGrammar = soloActive(soloNewGrammarKey());
  const reading = soloReadingSession();
  return '<section class="panel focus-bonus solo-practice" aria-label="單獨練習"><div><span class="focus-kicker">想多練時選一項</span>' +
    '<h2>單獨練習</h2><p>電腦先出錯過的、該回測的，再出新的。答錯會先看說明再試一次。</p>' +
    '<p class="focus-quiet">單字練習每天第一次完成：25寶石＋20金幣' + (claimed ? '（今天已領 ✓）' : '') + '；其他每項全對完成：5寶石。</p></div>' +
    '<div class="focus-bonus-buttons solo-buttons">' +
    soloButton('單字練習 40題', "startExtraStudy('words')", wordsActive, SOLO_WORDS) +
    soloButton('新單元單字 20題', 'startSoloNewWords()', newWords, SOLO_NEW_WORDS) +
    soloButton('新單元文法 10題', 'startSoloNewGrammar()', newGrammar, SOLO_NEW_GRAMMAR) +
    soloButton('閱讀 1篇5題', 'startSoloReading()', reading, SOLO_READING) +
    '</div><div class="focus-bonus-more">' + btn('家長：考點進度表', "page('focusReport')") + '</div></section>';
}

// ---- 掌握獎勵：達標自動領取（原本要進「掌握獎勵」頁按鈕）。
function soloAutoClaimMastery() {
  if (typeof masteryRewardReady !== 'function' || !window.DurableStore?.status?.().active) return;
  let gained = 0;
  for (const k of ['words', 'grammar']) {
    for (let guard = 0; guard < 20; guard++) {
      const items = masteryRewardReady(k);
      if (items.length < (k === 'words' ? 10 : 1)) break;
      journalAction('跨天掌握獎勵：' + (k === 'words' ? '10個新熟悉單字' : '1個文法考點') + '（自動領取）', () => {
        const gems = boostedGems(5);
        masteryRewards().claims.push({id: crypto.randomUUID(), kind: k, items, gems, time: new Date().toISOString(), auto: true});
        S.gems += gems;
        gained += gems;
      });
    }
  }
  if (gained) note('掌握獎勵自動領取：寶石 +' + gained);
}

// ---- 版面整理：在所有舊外掛畫完後統一調整。
const SOLO_HIDDEN_LINKS = ["page('map')", "page('notebook')", "page('mastery')", "page('bosses')"];
function soloArrangeEnglishHome() {
  const root = $('#app'), daily = root?.querySelector?.('.focus-daily');
  if (!daily) return;
  root.querySelectorAll('section[aria-label="英文額外獎勵"], section[aria-label="單項精練"], nav[aria-label="自由複習"]').forEach(el => el.remove());
  root.querySelectorAll('.extra-study-panel').forEach(el => el.remove());
  let anchor = daily;
  const next = root.querySelector('button[onclick="startNextPracticeRound()"]')?.closest('.panel');
  if (next) { next.classList.add('next-round-panel'); anchor.after(next); anchor = next; }
  root.querySelectorAll('.focus-daily ~ p[role="status"]').forEach(el => { anchor.after(el); anchor = el; });
  if (!root.querySelector('.solo-practice')) anchor.insertAdjacentHTML('afterend', soloPracticePanel());
  root.querySelectorAll('.focus-links button').forEach(b => { if (SOLO_HIDDEN_LINKS.includes(b.getAttribute('onclick'))) b.remove(); });
  root.querySelectorAll('.focus-links').forEach(nav => { if (!nav.querySelector('button')) nav.remove(); });
}

const soloDailyBase = dailyScreen;
dailyScreen = function () {
  try { soloAutoClaimMastery(); } catch (e) { console.warn('掌握獎勵自動領取失敗', e); }
  soloDailyBase();
  soloArrangeEnglishHome();
};
const soloMapBase = map;
map = function () { soloMapBase(); soloArrangeEnglishHome(); };
const soloRenderBase = render;
render = function () { soloRenderBase(); if (['daily', 'map'].includes(view)) soloArrangeEnglishHome(); };

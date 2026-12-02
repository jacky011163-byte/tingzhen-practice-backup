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
    '</div></section>';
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

// ---- 2026-12-02 第二輪（家長要求）：上方只留魔法學院、中土世界、家長管理；刪裝備工坊等其他頁；
// 中土世界加碼改成單獨練習兩個入口；兩個首頁下方的按鈕都拿掉；家長管理只顯示每日練習與完整存檔。
// 只拿掉畫面，存檔資料、生字本、作答回傳與證據規則都不動。

// 國文綜合練習 30 題：形音義 15＋成語應用 10＋改錯字 5，錯過與到期回測的先出（沿用各區的排序）。
CN_MIXED_ROUTES.combo = {n: 30, name: '國文綜合'};
// 存檔驗證只接受 CNP_AREAS 裡的區域，綜合練習要登記在這裡（不動 CN_AREAS，每日卷軸不受影響）。
if (!CNP_AREAS.some(a => a[0] === 'combo')) CNP_AREAS.push(['combo', '✨', '國文綜合練習', '形音義、成語應用、改錯字綜合30題；可暫停接續', ['字音', '字形', '字義', '成語實用', '成語用法', '詞義理解', '題辭', '改錯字']]);
const SOLO_CN_COMBO = [['forest', 15], ['words', 10], ['correction', 5]];
const soloBeforeCnMixedSelect = cnMixedSelect;
cnMixedSelect = function (area) {
  if (area !== 'combo') return soloBeforeCnMixedSelect(area);
  const lists = SOLO_CN_COMBO.map(([a, n]) => [soloBeforeCnMixedSelect(a), n]);
  const used = new Set(), out = [];
  const take = q => { const f = cn40Family(q); if (used.has(f)) return false; used.add(f); out.push(q); return true; };
  for (const [list, n] of lists) { let k = 0; for (const q of list) { if (k >= n) break; if (take(q)) k++; } }
  for (const [list] of lists) for (const q of list) { if (out.length >= 30) break; take(q); }
  return shuffled(out).slice(0, 30);
};
function startSoloCnCombo() {
  const plan = cn40EligiblePlan();
  const bonus = plan && cn40Complete(plan) && !cnMixedBonuses().claims.some(c => c.key === date() + ':combo');
  if (bonus) cnMixedBonusStart('combo', plan.id); else cnMixedBegin('combo');
}

// 國文閱讀 1 篇 5 題：不拿題目池留給每日卷軸的新文章；先出沒讀過的備用篇章，沒有就出最久前讀過的（已讀再練）。
function soloCnReadingRun() {
  return cn40Runs().findLast(r => r.soloReading && !r.complete) || null;
}
function soloCnReadingChoice() {
  const pool = S.practicePool, selector = poolSelector(pool, date(), 'solo-cn-reading');
  const done = cn40Runs().filter(r => r.soloReading).length;
  const kinds = done % 2 ? ['文言', '白話'] : ['白話', '文言'];
  for (const pass of ['fallback', 'reread']) for (const kind of kinds) {
    const r = poolAvailableReading(kind, selector, pool);
    const list = pass === 'fallback' ? r.fallback : r.reread.filter(p => p.lastRead < date());
    const p = list.find(p => (p.pool ? p.questions : p.items)?.length >= 5);
    if (p) return {p, kind};
  }
  return null;
}
function startSoloCnReading() {
  const partial = soloCnReadingRun();
  if (partial) { cn40Activate(partial); return; }
  const pick = soloCnReadingChoice();
  if (!pick) { note('今天可以單獨讀的國文文章都讀過了，明天再來。'); return; }
  const {p, kind} = pick, history = poolHistory().evidence;
  const qs = poolChineseReading(p, kind, history, date()).slice(0, 5);
  cn40Suspend();
  cnPracticeStore().selected = 'reading';
  cnState().active = {id: crypto.randomUUID(), subject: '國文', cn40Scope: 'practice', area: 'reading', practiceMode: 'solo',
    soloReading: kind, title: kind + '閱讀1篇5題' + (p.reread ? '（已讀再練）' : ''), date: date(), mission: calendarMissionDate(new Date()),
    started: new Date().toISOString(), questions: qs, rows: [], corrections: [], pos: 0, hint: false, feedback: false, complete: false, reward: 0,
    ...(p.reread ? {readingStatus: '已讀再練', lastRead: p.lastRead} : {})};
  page('cnQuiz');
}
function soloChinesePanel() {
  const combo = cnMixedPartial('combo') || cnMixedPartial('combo', cn40EligiblePlan());
  const reading = soloCnReadingRun();
  const label = (t, r) => r ? t + '・繼續 ' + new Set(r.rows.filter(x => x.attempt === 1).map(x => x.q)).size + '/' + r.questions.length : t;
  return '<section class="panel focus-bonus solo-practice" aria-label="國文單獨練習"><div><span class="focus-kicker">想多練時選一項</span>' +
    '<h2>單獨練習</h2><p>綜合練習把形音義、成語應用、改錯字混在一起出，錯過的、該回測的先出。答錯會先看說明再訂正。</p>' +
    '<p class="focus-quiet">每項每天第一次完成：4寶石；每日卷軸完成後第一次做綜合練習，另加10金幣。</p></div>' +
    '<div class="focus-bonus-buttons solo-buttons">' + focusButton(label('綜合練習 30題', combo), 'startSoloCnCombo()', false, true) +
    focusButton(label('閱讀 1篇5題', reading), 'startSoloCnReading()', false, true) + '</div></section>';
}
// 佔位：讓寵物與月光圖照原本位置放好，排版時再換成單獨練習。
focusedChineseBonus = function () { return '<section class="panel focus-bonus" data-solo-placeholder></section>'; };
cn40Buddy = function () { return ''; };

// ---- 首頁版面：只留每日任務、開始下一回、單獨練習、寵物、月光圖（不放按鈕）。
function soloArrangeHome(chinese) {
  const root = $('#app'), daily = root?.querySelector?.('.focus-daily');
  if (!daily) return;
  const next = root.querySelector('button[onclick="startNextPracticeRound()"]')?.closest('.panel');
  const statuses = [...root.querySelectorAll(':scope > p[role="status"]')];
  const pet = root.querySelector(':scope > .academy-pet');
  const scene = root.querySelector(':scope > .moonlight-scene');
  if (scene) scene.querySelectorAll('.moonlight-routes, p').forEach(el => el.remove());
  const keep = [daily, next, ...statuses].filter(Boolean);
  [...root.children].forEach(el => { if (!keep.includes(el) && el !== pet && el !== scene && el.id !== 'walletBalance') el.remove(); });
  let anchor = daily;
  if (next) { next.classList.add('next-round-panel'); anchor.after(next); anchor = next; }
  statuses.forEach(el => { anchor.after(el); anchor = el; });
  anchor.insertAdjacentHTML('afterend', chinese ? soloChinesePanel() : soloPracticePanel());
  if (pet) root.querySelector('.solo-practice').after(pet);
  if (scene) root.appendChild(scene);
}

// ---- 家長管理：每日練習（逐日摘要＋逐回紀錄）與完整存檔。
function soloFirstStats(rows) {
  const first = rows.filter(r => (r.attempt ?? 1) === 1 && typeof r.correct === 'boolean');
  return [first.filter(r => r.correct).length, first.length];
}
function soloDailyRows() {
  const days = new Map(), get = d => days.get(d) || days.set(d, {en: [0, 0, 0], cn: [0, 0, 0], solo: 0}).get(d);
  for (const a of allReportSessions()) {
    const d = String(a.date || '').slice(0, 10); if (!d) continue;
    const [c, n] = soloFirstStats(a.rows || []); const x = get(d); x.en[0] += c; x.en[1] += n; x.en[2]++;
    if (!a.mission) x.solo++;
  }
  for (const r of initCampaign().readings || []) {
    const d = String(r.date || '').slice(0, 10); if (!d) continue;
    const first = (r.rows || []).filter(x => typeof x.correct === 'boolean'); const x = get(d);
    x.en[0] += first.filter(y => y.correct).length; x.en[1] += first.length; x.en[2]++;
  }
  for (const r of cn40Runs()) {
    const d = String(r.date || '').slice(0, 10); if (!d) continue;
    const [c, n] = soloFirstStats(r.rows || []); const x = get(d); x.cn[0] += c; x.cn[1] += n; x.cn[2]++;
    if (r.cn40Scope === 'practice') x.solo++;
  }
  return [...days.entries()].filter(([, x]) => x.en[1] || x.cn[1]).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14);
}
function soloDailyTable() {
  const pct = ([c, n]) => n ? c + '/' + n + '（' + Math.round(c / n * 100) + '%）' : '—';
  return '<section class="panel solo-daily"><h2>每日練習</h2><p class="muted">最近 14 天，首次作答答對數（不含訂正）。</p>' +
    '<div style="overflow-x:auto"><table><tr><th>日期</th><th>英文</th><th>國文</th><th>單獨練習</th></tr>' +
    soloDailyRows().map(([d, x]) => '<tr><td>' + E(d) + '</td><td>' + pct(x.en) + '</td><td>' + pct(x.cn) + '</td><td>' + (x.solo || '—') + '</td></tr>').join('') +
    '</table></div></section>';
}
function soloArrangeArchive() {
  const root = $('#app');
  if (!root) return;
  const panels = [...root.children];
  const find = text => panels.find(el => (el.querySelector('h1,h2,summary')?.textContent || '').includes(text));
  const save = find('冒險存檔'), list = find('已結束練習'), sync = find('自動回傳');
  root.innerHTML = '';
  root.insertAdjacentHTML('beforeend', '<section class="panel"><h1>家長管理</h1><p>作答會自動回傳給 Claude 分析，平常不用在這裡操作。</p></section>' + soloDailyTable());
  if (list) {
    const h = list.querySelector('h2'), title = h ? h.textContent : '';
    const details = document.createElement('details');
    details.className = 'panel';
    details.innerHTML = '<summary>逐回紀錄（' + E(title.replace(/^已結束練習\s*·\s*/, '')) + '，可查看／下載）</summary>';
    h?.remove(); list.classList.remove('panel');
    details.appendChild(list);
    root.appendChild(details);
  }
  if (save) {
    const h = save.querySelector('h2'); if (h) h.textContent = '完整存檔';
    root.appendChild(save);
    if (sync) {
      const d = document.createElement('details');
      d.innerHTML = '<summary>自動回傳設定（換電腦時才需要）</summary>';
      sync.classList.remove('panel');
      d.appendChild(sync);
      save.appendChild(d);
    }
  }
}

// ---- 上方按鈕：只留三個；其他頁面不再開放（直接回首頁），資料都保留。
const SOLO_TOP_NAV = [['魔法學院', "page('daily')", ['daily', 'quest', 'result', 'reading', 'readingResult', 'notebook']],
  ['中土世界', "page('middleEarth')", ['middleEarth', 'cnDaily', 'cnQuiz']], ['家長管理', "page('archive')", ['archive']]];
const SOLO_RETIRED_VIEWS = new Set(['map', 'gear', 'shop', 'gems', 'tower', 'towerQuiz', 'towerResult', 'curriculum', 'bosses', 'inferno',
  'infernoResult', 'battle', 'cards', 'learnedGrammar', 'vocabularyLibrary', 'gateReading', 'wordWeeks', 'weeklyBonus', 'mastery', 'rewards',
  'englishGuide', 'focusReport', 'materials', 'parentReport', 'videoFollowup']);
const SOLO_RETIRED_CN_VIEWS = new Set(['cnPracticeMenu', 'chineseGuide', 'chineseHistory', 'cnMaterials']);
function soloTopNav() {
  const nav = document.querySelector('header nav');
  if (!nav) return;
  nav.innerHTML = SOLO_TOP_NAV.map(([t, a, vs]) => '<button onclick="' + a + '"' + (vs.includes(view) ? ' aria-current="page"' : '') + '>' + t + '</button>').join('') +
    '<span id="dailyNav" hidden></span><span id="gemNav" hidden></span>';
}

const soloDailyBase = dailyScreen;
dailyScreen = function () {
  try { soloAutoClaimMastery(); } catch (e) { console.warn('掌握獎勵自動領取失敗', e); }
  soloDailyBase();
  soloArrangeHome(false);
};
const soloCnHomeBase = cnHome;
cnHome = function () { soloCnHomeBase(); soloArrangeHome(true); };
const soloRenderBase = render;
render = function () {
  if (SOLO_RETIRED_VIEWS.has(view)) view = 'daily';
  if (SOLO_RETIRED_CN_VIEWS.has(view) && !cnState().active) view = 'middleEarth';
  soloRenderBase();
  if (view === 'daily') soloArrangeHome(false);
  if (view === 'middleEarth') soloArrangeHome(true);
  if (view === 'archive') soloArrangeArchive();
  soloTopNav();
};

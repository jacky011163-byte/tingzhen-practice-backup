'use strict';

// The importer appends a revised unit last, even when its unit number is lower.
function libraryCurrentUnit() {
  return expansionState().units.at(-1) || latestWeeklyUnit();
}

function libraryWordBank() {
  const words = new Map();
  for (const pair of [...libraryWords(), ...V, ...allUnits().flatMap(u => u.words), ...notebookEntries().map(e => [e.word, e.meaning])]) {
    if (pair[0] && pair[1]) words.set(wordKey(pair[0]), pair.slice(0, 2));
  }
  for (const card of S.cards) {
    const key = wordKey(card.word);
    if (words.has(key)) continue;
    const pair = dictionaryWord(key);
    if (pair) words.set(key, pair.slice(0, 2));
  }
  return [...words.values()];
}

function libraryChoice(title, description, controls) {
  return '<article class="panel"><h2>' + E(title) + '</h2><p>' + E(description) + '</p><div class="actions">' + controls + '</div></article>';
}

function libraryPage(title, choices) {
  return '<h1>' + E(title) + '</h1><div class="grid">' + choices.join('') + '</div>';
}

healthMenu = function () {
  $('#app').innerHTML = libraryPage('古籍空間', [
    libraryChoice('單字練習', '複習課內與已解鎖的 7000 字。中翻英、英翻中、例句填空。',
      btn('開始綜合練習', "libraryPractice('words')", 'primary') + btn('不熟悉的字', "libraryPractice('weak')") +
      btn('7000 字單元進度', "page('wordWeeks')") + btn('看抽認卡', 'showLibraryCard(true)') + btn('加入生字', 'openWordCard()')),
    libraryChoice('新單元單字', 'Unit ' + libraryCurrentUnit().unit + ' · 中翻英、英翻中、例句填空' + (libraryCurrentUnit().review ? '。' : '、拼字。'), btn('練新單元單字', "libraryPractice('newWords')", 'primary'))
  ]);
  save();
};

let libraryDeck = [];
let libraryCardIndex = 0;
function showLibraryCard(reset = false, reveal = false) {
  if (reset || !libraryDeck.length) { libraryDeck = shuffled(libraryWordBank()); libraryCardIndex = 0; }
  const pair = libraryDeck[libraryCardIndex];
  if (!pair) return;
  if (reveal) {
    S.exposure.push({word: pair[0], date: date(), event: '翻卡看意思'});
    save();
  }
  $('#app').innerHTML = '<section class="panel"><h1>單字抽認卡</h1><h2>' + E(pair[0]) + '</h2>' +
    (reveal ? '<p>' + E(pair[1]) + '</p>' : btn('翻卡看意思', 'showLibraryCard(false,true)', 'primary')) +
    '<div class="actions">' + btn('我不熟悉','markLibraryCard()') + btn('下一張','nextLibraryCard()') +
    btn('回古籍空間',"page('vocabularyLibrary')") + '</div></section>';
}
function markLibraryCard() {
  const pair = libraryDeck[libraryCardIndex];
  if (!pair) return;
  addCard(pair[0]);
  showLibraryCard(false, true);
  note('已加入不熟悉的字');
}
function nextLibraryCard() {
  libraryCardIndex = (libraryCardIndex + 1) % libraryDeck.length;
  showLibraryCard();
}

forestPaths = function () {
  return libraryPage('古籍藏書室', [
    libraryChoice('綜合練習', '從已學文法抽題，優先複習曾答錯的句型。', btn('開始綜合練習', "libraryPractice('grammar')", 'primary')),
    libraryChoice('新單元文法', 'Unit ' + libraryCurrentUnit().unit + ' · 本期課程文法', btn('練新單元文法', "libraryPractice('newGrammar')", 'primary'))
  ]);
};
learnedGrammarScreen = function () { $('#app').innerHTML = forestPaths(); };

function libraryGrammarPool(fresh) {
  const unit = libraryCurrentUnit();
  const raw = fresh && expansionState().units.includes(unit) ? [] : policyGrammarItems().filter(q => !fresh || q.unit === unit.unit);
  const qs = raw.map(q => u31ById.has(q.id) ? u31Question(q) : u30byId.has(q.id) ? u30Question(q) : examQuestion(q));
  const lessons = fresh ? unit.lessons : L;
  for (const lesson of lessons) qs.push(...lesson.q);
  const distinct = new Map();
  for (const q of qs) if (examSnapshotOkay(q) && !distinct.has(q[0])) distinct.set(q[0], q);
  return [...distinct.values()];
}

function libraryWordQuestions(mode) {
  const unit = libraryCurrentUnit();
  const all = libraryWordBank();
  const weak = new Set([...S.cards, ...notebookEntries()].map(x => wordKey(x.word)));
  const scope = mode === 'newWords' && !unit.review ? 'new' : 'existing';
  const pool = mode === 'newWords' ? unit.words : mode === 'weak' ? all.filter(w => weak.has(wordKey(w[0]))) : all;
  const distinct = [...new Map(pool.map(w => [wordKey(w[0]), w])).values()];
  return selectVocabulary(distinct, 20, scope).map(choice => vocabularyQuestion(choice, all)).filter(Boolean).map(q => {
    q[6] = scope;
    return q;
  });
}

function libraryPractice(mode) {
  const titles = {words:'單字綜合練習', weak:'不熟悉單字', newWords:'新單元單字', grammar:'文法綜合練習', newGrammar:'新單元文法'};
  if (!Object.hasOwn(titles, mode)) return;
  const grammar = mode === 'grammar' || mode === 'newGrammar';
  const fresh = mode === 'newGrammar' || mode === 'newWords';
  const title = titles[mode] + (fresh ? ' · Unit ' + libraryCurrentUnit().unit : '');
  const key = 'academy-library:' + mode + (fresh ? ':' + libraryCurrentUnit().unit : '');
  // Keep the selected activity intact if this pool has no eligible questions.
  let qs;
  if (S.active?.activityKey !== key && !progressStore()[key]) {
    if (grammar) {
      const misses = new Set(englishWrongPool().filter(e => e.kind === 'grammar').map(e => e.q[0]));
      qs = shuffled(libraryGrammarPool(fresh)).sort((a,b) => Number(misses.has(b[0])) - Number(misses.has(a[0]))).slice(0,20);
    } else qs = libraryWordQuestions(mode);
    if (!qs.length) { note(mode === 'weak' ? '目前沒有待練的生字，可翻卡標記或加入生字。' : '目前沒有可用題目。'); return; }
  }
  switchStudy(key, () => {
    S.active = {id:crypto.randomUUID(), date:date(), started:new Date().toISOString(), zone:grammar ? 0 : 1,
      pos:0, rows:[], hint:false, revealed:false, waiting:false, activityKey:key, lessonTitle:title, questionSet:structuredClone(qs)};
    page('quest');
  });
}

function nextGateReading() {
  const partial = [S.active, ...Object.values(progressStore())].find(s => s?.gatePack && !s.complete);
  if (partial) return {id:partial.examReadingId, title:partial.lessonTitle, size:questions(partial).length, partial};
  const done = new Set(S.sessions.filter(s => s.complete && s.gatePack).map(s => s.examReadingId));
  const source = GATE_READING_PACK.readings.find(r => !done.has(r.id));
  return source && {id:source.id, title:source.title, size:source.q.length, source};
}

function gateReadingScreen() {
  const next = nextGateReading();
  $('#app').innerHTML = '<section class="panel"><h1>古城之門</h1>' + (next ?
    '<h2>' + E(next.title) + '</h2><p>' + (next.partial ? '已答 ' + stat(next.partial)[0].length + ' / ' : '') +
    next.size + ' 題</p>' + btn(next.partial ? '繼續閱讀' : '開始閱讀', 'startGateReading()', 'primary') :
    '<p>這一批五篇都讀完了。請家長上傳練習分析，安排下一批文章。</p>') + '</section>';
}
examReadingLibrary = function () { page('gateReading'); };
function startGateReading() {
  const next = nextGateReading();
  if (!next) return;
  const key = next.partial ? studyKey(next.partial) : 'gate-reading:' + next.id;
  switchStudy(key, () => {
    const r = next.source;
    S.active = {id:crypto.randomUUID(), date:date(), started:new Date().toISOString(), zone:2,
      pos:0, rows:[], hint:false, revealed:false, waiting:false, activityKey:key, gatePack:GATE_READING_PACK.id,
      examReadingId:r.id, examReadingText:r.text, lessonTitle:r.title,
      questionSet:r.q.map(q => [q.q, q.o.slice(), q.o[q.a], q.ex, q.id, 'reading', null, null, {skill:q.tag, origin:'代理原創閱讀'}])};
    page('quest');
  });
}
const libraryRender = render;
render = function () {
  if (view === 'gateReading') { gateReadingScreen(); return; }
  libraryRender();
};

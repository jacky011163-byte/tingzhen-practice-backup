'use strict';

function lexiconMasteryProgress() {
  const nextIndex = TOMES.findIndex(book => !owned(book.id));
  const current = TOMES[nextIndex < 0 ? TOMES.length - 1 : nextIndex - 1];
  const next = TOMES[nextIndex];
  const words = current ? tomeWords(current) : [];
  const keys = new Set(words.map(w => wordKey(w[0])));
  const events = [];
  for (const session of allReportSessions()) {
    if (session.zone !== 1) continue;
    for (const row of stat(session)[0]) {
      const q = questions(session)[row.q];
      const key = wordKey(q?.[4] || '');
      if (!keys.has(key) || !['en','zh','cloze','spell'].includes(q[5]) ||
          !Number.isFinite(Date.parse(row.time)) || typeof row.correct !== 'boolean') continue;
      events.push({key, row, taught:!!session.teaching || row.teachingExposure!==false || !!row.lookupExposure});
    }
  }
  const exposures = new Map();
  for (const entry of S.exposure) {
    const key = wordKey(entry.word);
    if (!keys.has(key) && entry.word !== 'tome:' + current?.id) continue;
    const id = entry.date + ':' + key;
    const at = Date.parse(entry.time);
    exposures.set(id, Math.min(exposures.get(id) ?? Infinity, Number.isFinite(at) ? at : -Infinity));
  }
  const seenToday = new Set(), results = new Map();
  for (const {key,row,taught} of events.sort((a,b) => Date.parse(a.row.time) - Date.parse(b.row.time))) {
    const day = reviewDay(row.time);
    const keyDay = day + ':' + key;
    if (seenToday.has(keyDay)) continue;
    seenToday.add(keyDay);
    if (row.help !== 'none' || taught) continue;
    const at = Date.parse(row.time);
    const exposed = (exposures.get(keyDay) ?? Infinity) <= at ||
      (exposures.get(day + ':tome:' + current.id) ?? Infinity) <= at;
    if (!exposed && !wordWasExposed(key,day,row.time)) results.set(key,row.correct);
  }
  const correct = [...results.values()].filter(Boolean).length;
  return {current,next,words,results,correct,seenToday,ready:!!next && (!current || correct * 100 > words.length * 80)};
}

function advanceLexiconForPractice() {
  if (!saving || loadValidationFailed) return;
  const progress = lexiconMasteryProgress();
  if (!progress.ready) return;
  initCampaign().owned.push(progress.next.id);
  save();
}

function includeLexiconWords(qs, protectedWords = new Set()) {
  const {words,results,seenToday} = lexiconMasteryProgress();
  const inRound = new Set(qs.map(q => wordKey(q[4])));
  const day = date();
  const preferred = words.filter(w => !results.get(wordKey(w[0])) && !seenToday.has(day + ':' + wordKey(w[0])));
  const preferredKeys = new Set(preferred.map(w => wordKey(w[0])));
  const alreadyIncluded = preferred.filter(w => inRound.has(wordKey(w[0]))).length;
  const positions = qs.flatMap((q,i) => q[6] === 'existing' && !protectedWords.has(wordKey(q[4])) &&
    !preferredKeys.has(wordKey(q[4])) ? [i] : []);
  const available = libraryWordBank();
  const additions = [];
  for (const w of shuffled(preferred).sort((a,b)=>Number(results.has(wordKey(a[0]))) - Number(results.has(wordKey(b[0]))))) {
    const key = wordKey(w[0]);
    if (alreadyIncluded + additions.length >= 10 || additions.length === positions.length) break;
    if (inRound.has(key) || protectedWords.has(key)) continue;
    const mode = reviewWordModes[additions.length % reviewWordModes.length];
    const q = vocabularyQuestion({w,mode:mode === 'cloze' && !wordClozeExamples().has(key) ? 'zh' : mode},available);
    if (!q) continue;
    q[6] = 'existing';
    additions.push(q);
  }
  if (!additions.length) return qs;
  const next = qs.slice();
  for (const [i,q] of vocabularyRoundSnapshot(additions).entries()) next[positions[i]] = q;
  return shuffled(next);
}

function reserveCrossDayReviews(questions,evidence,protectedWords){
  const today=date();
  const bank=libraryWordBank(), entries=new Map(bank.map(w=>[wordKey(w[0]),w]));
  const pairs=new Map(evidence.map(e=>[JSON.stringify([wordKey(e.word),e.mode]),e]));
  const candidates=[];
  for(const e of pairs.values()){
    if(!(reviewWordModes.includes(e.mode) || e.mode==='spell') || !entries.has(wordKey(e.word))) continue;
    const mode=e.mode==='spell'?(wordClozeExamples().has(wordKey(e.word))?'cloze':'zh'):e.mode;
    // An old spelling miss may prompt a meaning review once. Preserve the original spelling evidence.
    if(mode!==e.mode && evidence.some(x=>wordKey(x.word)===wordKey(e.word) && x.mode===mode &&
      x.day>e.day && x.correct && x.help==='none' && x.teaching===false &&
      !wordWasExposed(x.word,x.day,x.time))) continue;
    const pending=vocabularyStatus(e.word,e.mode,evidence).pendingSince;
    if(pending && pending<today && !wordWasExposed(e.word,today) &&
        !evidence.some(x=>wordKey(x.word)===wordKey(e.word)&&x.day===today))
      candidates.push({word:wordKey(e.word),mode,pending});
  }
  candidates.sort((a,b)=>a.pending.localeCompare(b.pending));
  const chosen=new Set();
  for(const c of candidates){
    if(chosen.size===3) break;
    if(chosen.has(c.word) || c.mode==='cloze'&&!wordClozeExamples().has(c.word)) continue;
    let i=questions.findIndex(q=>wordKey(q[4])===c.word);
    if(i>=0 && questions[i][6]!=='existing' || i<0 && protectedWords.has(c.word)) continue;
    if(i<0) i=questions.findIndex(q=>q[6]==='existing'&&!protectedWords.has(wordKey(q[4]))&&!q[8]?.selection);
    if(i<0) continue;
    const next=vocabularyQuestion({w:entries.get(c.word),mode:c.mode},bank);
    if(!next) continue;
    next[6]='existing';
    next[8]={...next[8],selection:'跨日獨立回測'};
    questions[i]=vocabularyRoundSnapshot([next])[0];
    chosen.add(c.word);
    protectedWords.add(c.word);
  }
}

const beforeLexiconDailyWords = dailyWords;
dailyWords = function (...args) {
  const previous = daySessions().filter(s=>s.task==='words').flatMap(s=>stat(s)[0].map(r=>questions(s)[r.q]?.[4]));
  const reviewed = typeof currentReviewedPlan === 'function' ? currentReviewedPlan()?.reviewWords || [] : [];
  const freshRound=beforeLexiconDailyWords(...args);
  const evidence=vocabularyEvidence();
  const protectedWords=new Set([...previous,...reviewed].map(w=>wordKey(w || '')));
  reserveCrossDayReviews(freshRound,evidence,protectedWords);
  return includeLexiconWords(freshRound,protectedWords);
};

const beforeLexiconExtraQuestions = extraQuestionSet;
extraQuestionSet = function (kind) {
  const data = beforeLexiconExtraQuestions(kind);
  return kind === 'words' && data ? {...data,qs:includeLexiconWords(data.qs)} : data;
};

const beforeLexiconLibraryWords = libraryWordQuestions;
libraryWordQuestions = function (mode) {
  const qs = beforeLexiconLibraryWords(mode);
  return mode === 'words' ? includeLexiconWords(qs) : qs;
};

function lexiconIsResuming(key) {
  return S.active?.activityKey === key || !!progressStore()[key] ||
    S.sessions.some(session=>session.activityKey===key && !session.complete && session.rows.length);
}

const beforeLexiconTask = startTask;
startTask = function (kind) {
  if (kind === 'words' && !taskDone(kind) && !lexiconIsResuming('daily:'+missionDate()+':words')) advanceLexiconForPractice();
  return beforeLexiconTask(kind);
};

const beforeLexiconExtra = startExtraStudy;
startExtraStudy = function (kind) {
  const mission = kind === 'words' && missionDate();
  if (mission && !lexiconIsResuming('extra:'+mission+':words')) advanceLexiconForPractice();
  return beforeLexiconExtra(kind);
};

const beforeLexiconLibrary = libraryPractice;
libraryPractice = function (mode) {
  if (mode === 'words' && !lexiconIsResuming('academy-library:words')) advanceLexiconForPractice();
  return beforeLexiconLibrary(mode);
};

function lexiconMasteryPanel() {
  const {current,next,words,correct,ready} = lexiconMasteryProgress();
  const stage = current ? E(current.name) + ' · ' + correct + ' / ' + words.length + ' 字通過無提示首答' : '首次開始單字練習時加入第一單元';
  const status = !next ? '7000 字單元已全部開放。' : ready && current ? '已超過80%，下一回單字練習加入下一單元。' : '目前單元超過80%後，下一回單字練習加入下一單元。';
  return '<section class="panel"><h2>7000 字單元進度</h2><p>'+stage+'</p><p>'+status+'</p><p>未測的字列入單元總字數。每字採最近一次符合條件的無提示首答，提示、同日重做和訂正另記。</p></section>';
}

if (typeof wordWeekScreen === 'function') wordWeekScreen = function () {
  const history = S.weeklyLexicon?.settlements || [];
  const legacy = history.length ? '<details class="panel"><summary>舊制每週結算紀錄</summary>' +
    history.slice().reverse().map(x=>'<p>'+E(x.week)+' · '+x.correct+' / '+x.total+' · '+(x.unit?E(TOMES.find(t=>t.id===x.unit)?.name || x.unit):'未新增單元')+'</p>').join('')+'</details>' : '';
  $('#app').innerHTML = lexiconMasteryPanel()+btn('練單字',"libraryPractice('words')")+btn('回單字庫',"page('vocabularyLibrary')")+legacy;
  save();
};

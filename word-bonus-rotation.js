'use strict';

const WORD_BONUS_SIZE = 40;
const beforeWordBonusQuestions = extraQuestionSet;
extraQuestionSet = function (kind) {
  if (kind !== 'words') return beforeWordBonusQuestions(kind);
  const words = libraryWordBank();
  const lastSeen = new Map();
  for (const session of allReportSessions()) {
    if (session.extraTask !== 'words') continue;
    for (const row of stat(session)[0]) {
      const word = wordKey(questions(session)[row.q]?.[4] || '');
      const time = row.time || session.started || session.date;
      if (word && (!lastSeen.has(word) || time > lastSeen.get(word))) lastSeen.set(word, time);
    }
  }
  const pool = shuffled(words).sort((a, b) =>
    (lastSeen.get(wordKey(a[0])) || '').localeCompare(lastSeen.get(wordKey(b[0])) || ''));
  const examples = wordClozeExamples();
  const qs = [];
  for (const w of pool) {
    if (qs.length === WORD_BONUS_SIZE) break;
    const mode = reviewWordModes[qs.length % reviewWordModes.length];
    const formats = mode === 'cloze' && !examples.has(wordKey(w[0])) ? reviewWordModes.slice(1) : [mode];
    const q = formats.map(format => vocabularyQuestion({w, mode:format}, words)).find(Boolean);
    if (!q) continue;
    q[6] = 'existing';
    qs.push(q);
  }
  return qs.length === WORD_BONUS_SIZE ?
    {qs:vocabularyRoundSnapshot(shuffled(qs)),title:'全字庫加碼40字',unit:latestWeeklyUnit().unit,wordBonusRotation:true} : null;
};

// Keep still-wrong words ordered by their most recent attempt in this round.
function wordBonusPending(session) {
  const latest = new Map();
  for (const row of session.rows) {
    latest.delete(row.q);
    latest.set(row.q, row);
  }
  return [...latest.values()].filter(row => !row.correct);
}

const beforeWordBonusNext = next;
next = function () {
  const session = S.active;
  if (!session?.wordBonusRotation) return beforeWordBonusNext();
  if (!session.waiting || session.rows.at(-1)?.q !== session.pos) return;
  const rechecking = stat(session)[0].length === questions(session).length;
  const pending = rechecking ? wordBonusPending(session) : [];
  if (rechecking && !pending.length) return finish(true);
  session.pos = rechecking ? pending[0].q : session.pos + 1;
  session.hint = false;
  session.revealed = rechecking;
  session.waiting = false;
  render();
};

const beforeWordBonusQuest = quest;
quest = function () {
  beforeWordBonusQuest();
  const session = S.active;
  if (!session?.wordBonusRotation) return;
  const firstCount = stat(session)[0].length;
  const reviewing = firstCount === questions(session).length;
  const pending = reviewing ? wordBonusPending(session).length : 0;
  const app = $('#app');
  if (reviewing) app.innerHTML = app.innerHTML.replace(/<div class="progress">.*?<\/div>/, '');
  if (session.waiting) {
    const label = !reviewing ? '下一字' : pending ? '回測錯題' : '完成加碼';
    app.innerHTML = app.innerHTML.replace(
      /onclick="(?:retry|next)\(\)">(?:看過解說，再試一次|下一題 →|完成任務，開寶箱 ✦)/,
      'onclick="next()">' + label);
  }
  const progress = reviewing ? '錯題回測 · 剩 ' + pending + ' 字' : '首答進度 · ' + firstCount + ' / ' + WORD_BONUS_SIZE + ' 字';
  app.insertAdjacentHTML('afterbegin','<p class="feedback" role="status">' + E(progress) + '</p>');
};

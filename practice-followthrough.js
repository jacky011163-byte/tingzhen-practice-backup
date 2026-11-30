'use strict';

// A fresh task can use the most recent prior practice day. Saved rounds keep their own questions.
function mostRecentPracticeDay(days, before) {
  return days.reduce((latest, day) => day && day < before && day > latest ? day : latest, '');
}

const nextDayWrongPool = englishWrongPool;
englishWrongPool = function () {
  const rows = nextDayWrongPool();
  const grammar = rows.filter(row => row.kind === 'grammar' && Number.isFinite(Date.parse(row.time)));
  const dayOf = row => localEventDate(row);
  const previous = mostRecentPracticeDay(grammar.map(dayOf), missionDate());
  if (!previous) return rows;
  const weights = new Map();
  for (const row of grammar) {
    if (dayOf(row) !== previous) continue;
    const key = policyGrammarKey(row.q) || reviewSkill(row.q);
    weights.set(key, (weights.get(key) || 0) + 1);
  }
  const weight = row => row.kind === 'grammar' && dayOf(row) === previous
    ? weights.get(policyGrammarKey(row.q) || reviewSkill(row.q)) || 0 : 0;
  return rows.sort((a, b) => weight(b) - weight(a));
};

const nextDayWords = dailyWords;
dailyWords = function (...args) {
  const evidence = vocabularyEvidence();
  const previous = mostRecentPracticeDay(evidence.map(row => row.day), missionDate());
  const missed = new Set(evidence.filter(row => previous && row.day === previous && row.correct === false)
    .map(row => JSON.stringify([wordKey(row.word), row.mode])));
  if (!missed.size) return nextDayWords(...args);
  const originalStatus = vocabularyStatus;
  vocabularyStatus = function (word, mode, events = evidence) {
    const status = originalStatus(word, mode, events);
    if (status.priority === -2 && missed.has(JSON.stringify([wordKey(word), mode]))) {
      return { ...status, priority: -3 };
    }
    return status;
  };
  try {
    return nextDayWords(...args);
  } finally {
    vocabularyStatus = originalStatus;
  }
};

function previousReadingPriorities(day) {
  const tags = [];
  const c = initCampaign();
  const readings = new Map([...c.readings, ...(c.reading ? [c.reading] : [])].map(r => [r.id, r]));
  for (const reading of readings.values()) {
    for (const row of reading.rows) tags.push({ day: localEventDate(row, reading.date),
      tag: row.tag || reading.data.q[row.q]?.tag, correct: row.correct });
  }
  for (const session of allReportSessions().filter(a => a.examReadingId)) {
    const source = EXAM_READINGS.find(r => r.id === session.examReadingId);
    for (const row of stat(session)[0]) tags.push({ day: localEventDate(row, session.date),
      tag: questions(session)[row.q]?.[8]?.skill || source?.q[row.q]?.tag || 'SOURCE_READING', correct: row.correct });
  }
  const previous = mostRecentPracticeDay(tags.map(row => row.day), day);
  const misses = new Set(tags.filter(row => row.day === previous && row.correct === false && row.tag).map(row => row.tag));
  return reading => reading.dailyQ.filter(q => misses.has(q.tag)).length;
}

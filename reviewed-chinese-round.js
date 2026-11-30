'use strict';

function reviewedChinesePool() {
  const current = typeof cn33Questions === 'undefined' ? [] : cn33Questions;
  return new Map([...cn80Pool(), ...current].map(q => [q.id, q]));
}

const englishReviewedMissionError = reviewedMissionError;
reviewedMissionError = function(plan) {
  if (plan?.subject !== 'bilingual') return plan?.chinese === undefined
    ? englishReviewedMissionError(plan) : '兩科計畫須使用雙科格式。';
  const error = englishReviewedMissionError({...plan, subject:'english'});
  if (error) return error;
  const ids = plan.chinese?.priorityQuestionIds;
  const pool = reviewedChinesePool();
  if (!Array.isArray(ids) || !ids.length || ids.length > 10 ||
      new Set(ids).size !== ids.length ||
      !ids.every(id => typeof id === 'string' && pool.has(id)) ||
      new Set(ids.map(id => cn40Family(pool.get(id)))).size !== ids.length) {
    return '國文優先題須為已核對題庫中的 1–10 個不同考點。';
  }
  const plans = cn40Store().plans;
  const current = [plans[missionDate() + ':80'], plans[missionDate(new Date()) + ':80']];
  if (current.some(p => p && Object.keys(p.tasks).length && !cn40Complete(p))) {
    return '國文卷軸仍在進行，請接續完成後再套用兩科下一回。';
  }
  return '';
};

const beforeReviewedChinesePlan = cn80Plan;
cn80Plan = function() {
  const reviewed = currentReviewedPlan();
  const ids = reviewed?.chinese?.priorityQuestionIds;
  const result = ids?.length ? beforeReviewedChinesePlan(missionDate()) : beforeReviewedChinesePlan();
  if (!ids?.length || Object.keys(result.tasks).length || result.reviewedChinese || result.shortage) return result;

  const deck = result.questions.mixed;
  const pool = reviewedChinesePool();
  const history = cn40First();
  const recentDay = history.at(-1)?.day;
  const missed = new Set(history.filter(row => row.day === recentDay && !row.correct)
    .map(row => cn40Family(row.question)));
  const requested = new Set(ids);
  const applied = new Set(deck.filter(q => requested.has(q.id)).map(q => q.id));

  for (const id of ids) {
    if (applied.has(id)) continue;
    const question = pool.get(id);
    if (!question || question.passageId && history.some(row => row.question.passageId === question.passageId)) continue;
    const family = cn40Family(question);
    const equivalent = deck.findIndex(q => cn40Family(q) === family);
    const canReplace = q => !requested.has(q.id) && !q.scheduledProbe && !q.passageId &&
      !q.id.startsWith('cn33-seasons-') && !missed.has(cn40Family(q));
    if (equivalent >= 0 && !canReplace(deck[equivalent])) continue;
    const slot = equivalent >= 0 ? equivalent : deck.findLastIndex(canReplace);
    if (slot < 0) continue;
    deck[slot] = cn40QuestionSnapshot({...question, dailyCategory:cn80Category(question)}, 'mixed:' + slot);
    applied.add(id);
  }
  result.reviewedChinese = {id:reviewed.id, applied:[...applied]};
  return result;
};

'use strict';

let reviewedMissionsEnabled = false;
function enableReviewedMissions(savedMission) {
  const campaign = initCampaign();
  if (typeof savedMission === 'string' && /^\d{4}-\d{2}-\d{2}(?:-r\d+)?$/.test(savedMission)) campaign.activeMissionDay = savedMission;
  if (!campaign.activeMissionDay) resolveMissionDay();
  reviewedMissionsEnabled = true;
}

const calendarMissionResolver = resolveMissionDay;
resolveMissionDay = function (now = new Date()) {
  return reviewedMissionsEnabled ? initCampaign().activeMissionDay : calendarMissionResolver(now);
};

function latestReviewedActivity() {
  let latest = 0;
  const visited = new Set();
  function visit(value) {
    if (!value || typeof value !== 'object' || visited.has(value)) return;
    visited.add(value);
    if ((Object.hasOwn(value, 'answer') || typeof value.correct === 'boolean') && typeof value.time === 'string') {
      const timestamp = Date.parse(value.time);
      if (timestamp > latest) latest = timestamp;
    }
    for (const child of Object.values(value)) if (child && typeof child === 'object') visit(child);
  }
  visit(S);
  return latest;
}

function validReadingVocabulary(vocabulary, text) {
  if (vocabulary === undefined) return true;
  const keys=new Set();
  const passage=wordKey(text);
  return Array.isArray(vocabulary) && vocabulary.length<=20 && vocabulary.every(entry=>{
    if (!Array.isArray(entry) || entry.length!==2 || entry.some(value=>typeof value!=='string')) return false;
    const [term,meaning]=entry, key=wordKey(term);
    if (!/^[a-z][a-z' -]{0,59}$/.test(key) || !meaning.trim() || meaning.length>250 || keys.has(key)) return false;
    keys.add(key);
    return new RegExp("(?<![a-z'-])"+key+"(?![a-z'-])").test(passage);
  });
}

function validReviewedReading(r) {
  return r && typeof r.title === 'string' && r.title.trim() && r.title.length <= 150 &&
    typeof r.text === 'string' && r.text.trim() && r.text.length <= 3500 && validReadingVocabulary(r.vocabulary, r.text) &&
    Array.isArray(r.questions) && r.questions.length === 5 &&
    r.questions.every(q => q && typeof q.stem === 'string' && q.stem.trim() && q.stem.length <= 350 &&
      Array.isArray(q.options) && q.options.length === 4 && new Set(q.options).size === 4 &&
      q.options.every(x => typeof x === 'string' && x.trim() && x.length <= 220) &&
      Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4 &&
      typeof q.explain === 'string' && q.explain.trim() && q.explain.length <= 500 &&
      ['DETAIL','MAIN_IDEA','CONTEXT_INTEGRATION'].includes(q.skill)) &&
    new Set(r.questions.map(q => q.stem)).size === 5 &&
    r.questions.filter(q => q.skill === 'CONTEXT_INTEGRATION').length >= 2;
}

function reviewedReadingData(reading, id) {
  return {
    id: 'reviewed-daily:' + id, editionOf: 'reviewed-daily:' + id, title: reading.title,
    type: '評估後安排的閱讀', source: '學習計畫', words: [],
    html: '<div style="white-space:pre-wrap;line-height:1.8">' + E(reading.text) + '</div>',
    q: reading.questions.map((q, i) => ({
      id:id + ':' + i, q:q.stem, o:q.options, a:q.answer, ex:q.explain, tag:q.skill, origin:'自編閱讀'
    }))
  };
}

const preReviewedReadingValid = readingValid;
readingValid = function (r) {
  if (!r?.data?.id?.startsWith('reviewed-daily:')) return preReviewedReadingValid(r);
  if (!validReviewedReading(r.reviewedSource) || typeof r.reviewId !== 'string') return false;
  return JSON.stringify(r.data) === JSON.stringify(reviewedReadingData(r.reviewedSource, r.reviewId)) &&
    typeof r.id === 'string' && typeof r.date === 'string' && typeof r.mission === 'string' &&
    Number.isInteger(r.pos) && r.pos >= 0 && r.pos <= 5 && typeof r.complete === 'boolean' &&
    Array.isArray(r.rows) && r.rows.length <= 5 && r.rows.every(x => Number.isInteger(x.q) &&
      x.q >= 0 && x.q < 5 && Number.isInteger(x.answer) && x.answer >= 0 && x.answer < 4 &&
      x.correct === (x.answer === r.data.q[x.q].a)) &&
    Array.isArray(r.hints) && Array.isArray(r.repairs);
};

function currentReviewedPlan() {
  return reviewedMissionsEnabled ? initCampaign().reviewedMissions?.[missionDate()] : null;
}

const preReviewedReadingStart = startReading;
startReading = function (...args) {
  const plan = currentReviewedPlan(), campaign = initCampaign();
  if (!plan || taskDone('read') || campaign.reading && !campaign.reading.complete && campaign.reading.phase !== 'done') {
    return preReviewedReadingStart(...args);
  }
  if (busy()) return;
  campaign.reading = {
    id:crypto.randomUUID(), date:date(), mission:missionDate(),
    data:reviewedReadingData(plan.reading, plan.id), reviewedSource:structuredClone(plan.reading), reviewId:plan.id,
    pos:0, phase:'answer', rows:[], hints:[], repairs:[], complete:false, repeated:false, started:new Date().toISOString()
  };
  page('reading');
};

const preReviewedDailyWords = dailyWords;
dailyWords = function (...args) {
  const plan = currentReviewedPlan();
  if (!plan?.reviewWords.length) return preReviewedDailyWords(...args);
  const en = vocabularyStatus;
  const focus = new Set(plan.reviewWords.map(wordKey));
  vocabularyStatus = function(word, mode, evidence) {
    const status = en(word, mode, evidence);
    return focus.has(wordKey(word)) && status.priority < 100
      ? {...status, priority:Math.min(status.priority,-4)} : status;
  };
  try { return preReviewedDailyWords(...args); }
  finally { vocabularyStatus = en; }
};

function reviewedMissionError(plan) {
  if (!plan || plan.version !== 1 || plan.subject !== 'english' || !/^[a-zA-Z0-9-]{6,80}$/.test(plan.id || '') ||
      typeof plan.previousMission !== 'string' || !Number.isFinite(Date.parse(plan.reviewedThrough)) ||
      !Array.isArray(plan.reviewWords) || plan.reviewWords.length > 30 ||
      !plan.reviewWords.every(w => typeof w === 'string' && w.trim() && w.length <= 80) ||
      !validReviewedReading(plan.reading)) return '無法讀取這份英文計畫。請使用已評估的計畫 JSON。';
  if (Object.values(initCampaign().reviewedMissions || {}).some(p => p.id === plan.id)) return '這份計畫已套用。';
  if (plan.previousMission !== missionDate() || !rewardDailyComplete()) return '這份計畫與目前完成的任務不符。';
  if (Date.parse(plan.reviewedThrough) < latestReviewedActivity()) return '已有更新的作答，請再匯出並彙整後更新。';
  if (S.active?.extraMission && !S.active.complete || Object.values(progressStore()).some(a => a.extraMission === missionDate() && a.rows.length && !a.complete)) {
    return '加碼仍在進行，請先完成後再套用下一回。';
  }
  const mergeText = x => String(x || '').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
  if (initCampaign().readings.some(r => mergeText(r.data?.html).includes(mergeText(E(plan.reading.text))))) {
    return '這篇閱讀已經做過，請換一篇新文章。';
  }
  return '';
}

function applyReviewedMission(plan) {
  const error = reviewedMissionError(plan);
  if (error) return error;
  const campaign = initCampaign(), base = date();
  const plans = campaign.reviewedMissions ||= {};
  let n = 1, next;
  do { next = base + '-r' + String(n++).padStart(4,'0'); } while (plans[next] || campaign.plans[next] || plan.chinese && cn40Store().plans[next + ':80']);
  settleDailyRewards();
  plans[next] = structuredClone(plan);
  campaign.activeMissionDay = next;
  if (plan.chinese && typeof reviewedChinesePool === 'function') cn80Plan();
  save();
  return '';
}

async function importReviewedMission(input) {
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    if (file.size > 60000) throw Error('file_too_large');
    const plan = JSON.parse((await file.text()).replace(/^\uFEFF/,''));
    const message = applyReviewedMission(plan);
    if (message) { note(message); return; }
    page('daily');
    const applied = plan.chinese ? cn80Plan().reviewedChinese?.applied.length : null;
    note(applied === null ? '已開啟下一回英文任務。' : '已開啟下一回。國文新卷軸安排優先題 ' + (applied || 0) + ' 道。');
  } catch {
    note('無法讀取這份英文計畫。請選擇已評估的計畫 JSON。');
  }
}

const previousReviewedEnglishHub = focusedEnglishHub;
focusedEnglishHub = function () {
  const html = previousReviewedEnglishHub();
  if (!reviewedMissionsEnabled) return html;
  const finished = rewardDailyComplete(), label = missionDate().split('-r')[0];
  return html.replace('森林學院 · ' + E(missionDate()),'森林學院 · ' + E(label))
    .replace('今天的英文冒險','英文任務')
    .replace('可以休息，進度會保存。',finished ? '本回已完成並保存。請家長匯出後上傳，評估完成再開啟下一回。' : '可以休息，進度會保存。') +
    (finished ? '<nav class="focus-links" aria-label="自由複習">' +
      btn('自由練文法', "libraryPractice('grammar')") + btn('自由練單字', "libraryPractice('words')") + '</nav>' : '');
};

const previousReviewedParentEnglish = focusedParentEnglish;
focusedParentEnglish = function () {
  previousReviewedParentEnglish();
  if (!reviewedMissionsEnabled) return;
  $('#app').insertAdjacentHTML('afterbegin',
    '<section class="panel"><h2>匯入下一回練習</h2><p>完成練習後，將全活動紀錄及完整存檔交給學習代理。收到核對後的英文或雙科計畫，在此選擇 JSON。</p>' +
    '<label for="reviewedMissionFile">選擇評估後的計畫 JSON</label><input id="reviewedMissionFile" type="file" accept=".json,application/json" onchange="importReviewedMission(this)"></section>');
};

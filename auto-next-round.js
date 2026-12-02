'use strict';
// 換日自動開新的一回：前一天（或更早）的回合已全部完成時，開網站或回到分頁就直接開今天的新回合，
// 不再停在舊日期（例如 11/30）的「已完成」畫面。前一回沒做完就照舊繼續那一回，不動任何作答。
function practiceSessionOpen() {
  try {
    if (S.active && !S.active.complete) return true;
    if (S.battle && S.battle.phase !== 'over') return true;
    if (typeof combatState === 'function' && combatState().active) return true;
    if (typeof expansionState === 'function' && expansionState().tower?.active) return true;
    if (typeof cnState === 'function' && cnState().active) return true;
  } catch { return true; }
  return false;
}

function autoStartTodayRound() {
  try {
    if (typeof DurableStore === 'undefined' || !DurableStore.status().active) return false;
    const current = initCampaign().activeMissionDay;
    if (!current || poolDay(current) >= date()) return false;
    if (practiceSessionOpen() || !poolCurrentComplete()) return false;
    const go = page;
    let started = false;
    page = () => {};
    try { started = startNextPracticeRound(); }
    finally { page = go; }
    if (started) { render(); note('新的一天：已開好今天的練習。'); }
    return started;
  } catch (error) { console.warn('自動開今天的回合失敗', error); return false; }
}

window.addEventListener('tingzhen-storage-ready', autoStartTodayRound);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') autoStartTodayRound(); });

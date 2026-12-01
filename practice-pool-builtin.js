// 自動套用網站內建的多日題目池：家長不必再手動匯入。
// 規則：本機沒有題目池，或內建題目池比本機新（同一題目池版本號較大；不同題目池看發布時間），才換成內建版。
// 只更換題目池本身；孩子的作答紀錄、已開始的回合（含當回題目快照）都不動。
function builtinPoolNewer(current, builtin) {
  if (!builtin) return false;
  if (!current) return true;
  if (current.poolId !== builtin.poolId) return String(builtin.publishedAt || '') > String(current.publishedAt || '');
  return builtin.revision > current.revision;
}

function ensureBuiltinPool() {
  try {
    const builtin = typeof BUILTIN_PRACTICE_POOL === 'undefined' ? null : BUILTIN_PRACTICE_POOL;
    if (!builtin || typeof S !== 'object' || !S || !builtinPoolNewer(S.practicePool, builtin)) return false;
    const error = poolShapeError(builtin);
    if (error) { console.warn('內建題目池格式不符：' + error); return false; }
    S.practicePool = structuredClone(builtin);
    save();
    return true;
  } catch (error) { console.warn('內建題目池套用失敗', error); return false; }
}

startNextPracticeRound = (f => function (...args) { ensureBuiltinPool(); return f.apply(this, args); })(startNextPracticeRound);
practicePoolStatus = (f => function (...args) { ensureBuiltinPool(); return f.apply(this, args); })(practicePoolStatus);
poolMakeSnapshot = (f => function (...args) { ensureBuiltinPool(); return f.apply(this, args); })(poolMakeSnapshot);

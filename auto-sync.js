'use strict';
// 自動回傳：每回練習後把作答紀錄寫進家長的「私人」GitHub repo，讓 Claude 直接讀取。
// 金鑰只存在這台瀏覽器（localStorage），不在網站原始碼裡；只接受 private repo，公開 repo 一律拒絕。
const AUTO_SYNC_KEY = 'tingzhen_autosync_v1';
const AUTO_SYNC_VERSION = 1;
let autoSyncTimer = null, autoSyncBusy = false, autoSyncDirty = false, autoSyncMsg = '';

function autoSyncConfig() { try { return JSON.parse(localStorage.getItem(AUTO_SYNC_KEY) || '{}'); } catch { return {}; } }
function autoSyncStore(c) { try { localStorage.setItem(AUTO_SYNC_KEY, JSON.stringify(c)); } catch {} }
function autoSyncOn() { const c = autoSyncConfig(); return !!(c.token && c.owner && c.repo && c.verified); }

function autoSyncB64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
async function autoSyncGzip(text) {
  const bytes = new TextEncoder().encode(text);
  if (typeof CompressionStream !== 'function') return {bytes, gz: false};
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  return {bytes: new Uint8Array(await new Response(stream).arrayBuffer()), gz: true};
}

async function autoSyncApi(c, path, options = {}) {
  const r = await fetch('https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + path, {
    ...options, cache: 'no-store',
    headers: {Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + c.token, 'X-GitHub-Api-Version': '2022-11-28', ...(options.headers || {})}
  });
  if (r.status === 404 && options.allow404) return null;
  if (!r.ok) throw Error('GitHub ' + r.status + (r.status === 401 ? '（金鑰失效或過期）' : r.status === 403 ? '（金鑰權限不足）' : r.status === 404 ? '（找不到 repo 或金鑰沒有這個 repo 的權限）' : ''));
  return r.json();
}

async function autoSyncPut(c, path, bytes, message) {
  const url = '/contents/' + path.split('/').map(encodeURIComponent).join('/');
  for (let attempt = 0; attempt < 2; attempt++) {
    const old = await autoSyncApi(c, url, {allow404: true});
    try {
      return await autoSyncApi(c, url, {method: 'PUT', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({message, content: autoSyncB64(bytes), ...(old?.sha ? {sha: old.sha} : {})})});
    } catch (e) { if (attempt || !/GitHub (409|422)/.test(e.message)) throw e; }
  }
}

// 只取最近 48 小時有動到的紀錄（每回、每題都帶時間），大小約全存檔的一小部分。
function autoSyncRecent(cutoff) {
  const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
  const recent = v => {
    if (typeof v === 'string') return iso.test(v) && v >= cutoff;
    if (!v || typeof v !== 'object') return false;
    for (const x of Array.isArray(v) ? v : Object.values(v)) if (recent(x)) return true;
    return false;
  };
  const timed = v => {
    if (typeof v === 'string') return iso.test(v);
    if (!v || typeof v !== 'object') return false;
    for (const x of Array.isArray(v) ? v : Object.values(v)) if (timed(x)) return true;
    return false;
  };
  const slim = (v, depth) => {
    if (!v || typeof v !== 'object') return v;
    const size = JSON.stringify(v).length;
    if (size < 40000) return v;
    if (Array.isArray(v)) return timed(v) ? v.filter(recent) : v;
    if (depth > 3 || Object.values(v).every(x => !x || typeof x !== 'object')) return {_omitted: size};
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, slim(x, depth + 1)]));
  };
  return slim(S, 0);
}

async function autoSyncRun(reason = 'auto') {
  clearTimeout(autoSyncTimer); autoSyncTimer = null;
  const c = autoSyncConfig();
  if (!autoSyncOn() || autoSyncBusy) return;
  if (!window.DurableStore || !DurableStore.status().active || loadValidationFailed || !saving) return;
  autoSyncBusy = true; autoSyncDirty = false;
  const now = new Date(), day = date(), device = (c.device || 'device').replace(/[^\w-]/g, '_');
  try {
    await DurableStore.flush();
    const meta = {format: 'tingzhen-sync', version: AUTO_SYNC_VERSION, device, day, reason, exportedAt: now.toISOString(),
      site: location.origin + location.pathname};
    const cutoff = new Date(now.getTime() - 48 * 3600e3).toISOString();
    const recent = JSON.stringify({meta: {...meta, cutoff, kind: 'recent'}, focus: typeof focusSnapshot === 'function' ? focusSnapshot() : null,
      state: autoSyncRecent(cutoff)});
    const slice = await autoSyncGzip(recent);
    await autoSyncPut(c, 'sync/' + day + '/' + device + '-recent.json' + (slice.gz ? '.gz' : ''), slice.bytes, 'recent ' + day + ' ' + device);
    // 每天一份完整存檔（壓縮），當雲端備份也供 Claude 看完整歷史。
    if (c.fullDay !== day) {
      const full = await autoSyncGzip(JSON.stringify({meta: {...meta, kind: 'full'}, state: S}));
      await autoSyncPut(c, 'sync/' + day + '/' + device + '-full.json' + (full.gz ? '.gz' : ''), full.bytes, 'full ' + day + ' ' + device);
      c.fullDay = day;
    }
    c.lastOk = now.toISOString(); c.lastError = '';
    autoSyncMsg = '已回傳 ' + now.toLocaleTimeString('zh-TW', {hour: '2-digit', minute: '2-digit'});
  } catch (e) {
    c.lastError = (e.message || String(e)).slice(0, 200); autoSyncDirty = true;
    autoSyncMsg = '回傳未成功，作答仍保存在這台；稍後自動重試';
    autoSyncSchedule(10 * 60e3);
  } finally {
    autoSyncStore({...autoSyncConfig(), fullDay: c.fullDay, lastOk: c.lastOk, lastError: c.lastError});
    autoSyncBusy = false; autoSyncBadge();
    if (view === 'archive' && document.getElementById('auto-sync-panel')) document.getElementById('auto-sync-panel').outerHTML = autoSyncPanel();
  }
}

function autoSyncSchedule(ms = 90e3) {
  if (!autoSyncOn()) return;
  autoSyncDirty = true;
  clearTimeout(autoSyncTimer);
  autoSyncTimer = setTimeout(() => autoSyncRun('auto'), ms);
}

function autoSyncBadge() {
  const el = document.querySelector('#saved');
  if (!el || !autoSyncOn() || !autoSyncMsg) return;
  if (!el.textContent.includes('｜')) el.textContent += '｜' + autoSyncMsg; else el.textContent = el.textContent.split('｜')[0] + '｜' + autoSyncMsg;
}

const autoSyncSaveBase = save;
save = function () { autoSyncSaveBase(); autoSyncBadge(); if (autoSyncOn()) autoSyncSchedule(S.active ? 5 * 60e3 : 60e3); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && autoSyncDirty) autoSyncRun('hidden'); });
window.addEventListener('tingzhen-storage-ready', () => { if (autoSyncOn()) autoSyncSchedule(20e3); });

// 家長設定（存檔與紀錄頁）
function autoSyncPanel() {
  const c = autoSyncConfig();
  const status = autoSyncOn() ? '已開啟。最後成功：' + (c.lastOk ? new Date(c.lastOk).toLocaleString('zh-TW') : '尚未') + (c.lastError ? '；最近錯誤：' + c.lastError : '')
    : '尚未開啟。';
  return '<section class="panel" id="auto-sync-panel"><h2>自動回傳給 Claude（家長設定）</h2><p>' + E(status) + '</p>' +
    '<p class="muted">每回練習結束約 1 分鐘、或關閉分頁時，把最近兩天的作答寫進家長的私人 GitHub repo；每天另存一份完整存檔。金鑰只存在這台瀏覽器。只接受私人 repo。</p>' +
    (autoSyncOn() ? btn('立即回傳', "autoSyncRun('manual')", 'primary') + btn('停用並刪除金鑰', 'autoSyncDisable()') :
    '<p><label>GitHub 帳號 <input id="as-owner" value="' + E(c.owner || 'jacky011163-byte') + '"></label></p>' +
    '<p><label>私人 repo 名稱 <input id="as-repo" value="' + E(c.repo || 'tingzhen-records') + '"></label></p>' +
    '<p><label>裝置名稱 <input id="as-device" value="' + E(c.device || 'home-pc') + '"></label></p>' +
    '<p><label>金鑰（fine-grained token） <input id="as-token" type="password" autocomplete="off"></label></p>' +
    btn('儲存並測試', 'autoSyncSetup()', 'primary')) + '</section>';
}

async function autoSyncSetup() {
  const v = id => (document.getElementById(id)?.value || '').trim();
  const c = {owner: v('as-owner'), repo: v('as-repo'), device: v('as-device') || 'device', token: v('as-token')};
  if (!c.owner || !c.repo || !c.token) { note('請填完帳號、repo 名稱與金鑰。'); return; }
  try {
    const info = await autoSyncApi(c, '');
    if (!info.private) { note('這個 repo 是公開的，作答紀錄不能放公開 repo。請改用私人 repo。'); return; }
    if (info.permissions && info.permissions.push === false) { note('金鑰沒有寫入權限，請在 token 設定 Contents: Read and write。'); return; }
    autoSyncStore({...c, verified: true});
    note('已連上私人 repo，開始自動回傳。');
    archive(); autoSyncRun('setup');
  } catch (e) { note('連線失敗：' + e.message); }
}

function autoSyncDisable() {
  if (!confirm('停用自動回傳並刪除這台的金鑰？')) return;
  try { localStorage.removeItem(AUTO_SYNC_KEY); } catch {}
  autoSyncMsg = ''; clearTimeout(autoSyncTimer); archive(); note('已停用自動回傳。');
}

const autoSyncArchiveBase = archive;
archive = function () { autoSyncArchiveBase(); $('#app').insertAdjacentHTML('afterbegin', autoSyncPanel()); };

// GitHub 站沒有 chatgpt.site 的 /api/save，舊的「登入後雲端存檔」面板只會顯示連線失敗，改由自動回傳取代。
if (!/chatgpt\.site$/.test(location.hostname) && typeof cloudCheck === 'function') {
  cloudCheck = async function () { document.getElementById('cloud-panel')?.remove(); };
  cloudSchedule = function () {};
  cloudPanel = function () {};
  document.getElementById('cloud-panel')?.remove();
}

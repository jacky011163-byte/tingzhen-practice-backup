'use strict';
(async()=>{
 const app=document.querySelector('#app');
 app.textContent='正在讀取本機完整存檔，請稍候。';
 // 載入期間各腳本會先畫出舊版面，等最後的版面整理載入後才換新；這段時間先蓋住畫面與分頁，只顯示讀取中。
 const cover=document.createElement('style');cover.id='tzLoadingStyle';
 cover.textContent='html.tz-loading #app,html.tz-loading header nav,html.tz-loading #notice{visibility:hidden}#tzLoading{max-width:640px;margin:32px auto;padding:24px;text-align:center;font-size:1.1rem}';
 document.head.append(cover);document.documentElement.classList.add('tz-loading');
 const wait=document.createElement('section');wait.id='tzLoading';wait.className='panel';wait.setAttribute('role','status');wait.textContent='正在讀取存檔，請稍候…';app.before(wait);
 const uncover=()=>{document.documentElement.classList.remove('tz-loading');wait.remove()};
 const state=s=>{const el=document.querySelector('#saved');if(el)el.textContent=s.error?'儲存未成功：請保留分頁並匯出備份':s.pending?'● 正在保存本機完整紀錄':s.active?'● 已保存於此裝置':'正在準備本機存檔';};
 try{
  window.DurableStore=createDurableStore(createIndexedSaveBackend(indexedDB),key=>localStorage.getItem(key),state);
  await DurableStore.init();
  window.addEventListener('beforeunload',e=>{const s=DurableStore.status();if(s.pending||s.error){e.preventDefault();e.returnValue=''}});
  const original=DurableStore.initial();
  const savedMission=original ? JSON.parse(original).campaign?.activeMissionDay : null;
  const loadGameScript=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>{s.remove();reject(Error('game_script_load_failed'))};document.body.append(s)});
  // 網站剛更新時，CDN 或瀏覽器可能暫時給新檔 404；重試兩次並繞過快取，避免整站卡住。
  for(const node of document.querySelectorAll('script[type="text/tingzhen-game"]')){for(let attempt=0;;attempt++){try{await loadGameScript(attempt?node.src+(node.src.includes('?')?'&':'?')+'retry='+Date.now():node.src);break}catch(err){if(attempt>=2){console.error('game script failed',node.src);throw err}await new Promise(r=>setTimeout(r,1500*(attempt+1)))}}}
  if((original&&!valid(JSON.parse(original)))||!valid(S))throw Error('save_validation_failed');
  loadValidationFailed=false;saving=true;
  if (typeof enableReviewedMissions === 'function') enableReviewedMissions(savedMission);
  await DurableStore.activate(valid);walletRecoveryMessage='';render();const n=document.querySelector('#notice');if(n)n.style.display='none';/* 載入途中的存檔格式提醒是誤報（後面的腳本還沒載入），驗證通過就收起 */uncover();await DurableStore.flush();
  window.dispatchEvent(new Event('tingzhen-storage-ready'));
 }catch(e){uncover();const panel=document.createElement('section');panel.className='panel';panel.setAttribute('role','alert');panel.textContent='本機存檔尚未安全就緒（'+e.message+'）。請保留分頁與JSON備份，由家長協助；未清除舊資料。';document.body.prepend(panel);state({error:e.message});}
})();

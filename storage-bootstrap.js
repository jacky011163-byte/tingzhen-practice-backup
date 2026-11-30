'use strict';
(async()=>{
 const app=document.querySelector('#app');
 app.textContent='正在讀取本機完整存檔，請稍候。';
 const state=s=>{const el=document.querySelector('#saved');if(el)el.textContent=s.error?'儲存未成功：請保留分頁並匯出備份':s.pending?'● 正在保存本機完整紀錄':s.active?'● 已保存於此裝置':'正在準備本機存檔';};
 try{
  window.DurableStore=createDurableStore(createIndexedSaveBackend(indexedDB),key=>localStorage.getItem(key),state);
  await DurableStore.init();
  window.addEventListener('beforeunload',e=>{const s=DurableStore.status();if(s.pending||s.error){e.preventDefault();e.returnValue=''}});
  const original=DurableStore.initial();
  const savedMission=original ? JSON.parse(original).campaign?.activeMissionDay : null;
  for(const node of document.querySelectorAll('script[type="text/tingzhen-game"]'))await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=node.src;s.onload=resolve;s.onerror=()=>reject(Error('game_script_load_failed'));document.body.append(s)});
  if((original&&!valid(JSON.parse(original)))||!valid(S))throw Error('save_validation_failed');
  loadValidationFailed=false;saving=true;
  if (typeof enableReviewedMissions === 'function') enableReviewedMissions(savedMission);
  await DurableStore.activate(valid);walletRecoveryMessage='';render();await DurableStore.flush();
  window.dispatchEvent(new Event('tingzhen-storage-ready'));
 }catch(e){const panel=document.createElement('section');panel.className='panel';panel.setAttribute('role','alert');panel.textContent='本機存檔尚未安全就緒（'+e.message+'）。請保留分頁與JSON備份，由家長協助；未清除舊資料。';document.body.prepend(panel);state({error:e.message});}
})();

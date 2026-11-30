'use strict';
const cloudMetaKey=KEY+':cloud-meta';
let cloudMeta={},cloudRemote=null,cloudBusy=false,cloudReady=false,cloudTimer;
try{cloudMeta=JSON.parse(localStorage.getItem(cloudMetaKey)||'{}')}catch{}
if(window.DurableStore&&Object.keys(DurableStore.metadata()).length)cloudMeta=DurableStore.metadata();
const cloudDigest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(x=>x.toString(16).padStart(2,'0')).join('');
function cloudPanel(message,buttons=''){
 let box=document.getElementById('cloud-panel');if(!box){box=document.createElement('section');box.id='cloud-panel';box.className='panel';document.querySelector('header').insertAdjacentElement('afterend',box)}
 box.innerHTML='<h2>登入後雲端存檔</h2><p>'+E(message)+'</p>'+buttons;
}
async function cloudMetaSave(){if(window.DurableStore){await DurableStore.setMetadata(cloudMeta);return}localStorage.setItem(cloudMetaKey,JSON.stringify(cloudMeta))}
async function cloudRequest(options){const r=await fetch('/api/save',{credentials:'same-origin',cache:'no-store',...options});const body=await r.json();if(!r.ok)throw Error(body.error||'cloud_unavailable');return body}
function cloudConflict(){cloudReady=false;cloudPanel('兩邊都有需要保留的進度，已暫停同步。請先匯出這台完整JSON，交由家長核對兩份資料；不要直接匯入覆蓋。',btn('匯出這台完整JSON','cloudExportLocal()')+btn('下載雲端JSON','cloudExportRemote()'))}
function cloudExportLocal(){download('TingZhen_Local_Backup_'+date()+'.json',JSON.stringify(S))}
function cloudExportRemote(){if(cloudRemote?.state)download('TingZhen_Cloud_Backup_'+date()+'.json',JSON.stringify(cloudRemote.state))}
async function cloudCheck(){
 if(window.DurableStore&&!DurableStore.status().active)return;
 if(cloudBusy)return;cloudBusy=true;cloudReady=false;
 try{
  const remote=await cloudRequest();cloudRemote=remote;
  if(cloudMeta.user&&cloudMeta.user!==remote.user){cloudPanel('登入帳號已變更。這台原有存檔尚未與新帳號連結，請家長核對後處理。',btn('匯出本機備份','cloudExportLocal()'));return}
  const text=JSON.stringify(S),digest=await cloudDigest(text);
  if(!remote.state){cloudPanel('雲端尚無紀錄。請先在平常遊玩的電腦建立第一份雲端存檔；手機初次開啟請勿用空白進度建立。',btn('備份並啟用這台的雲端存檔','cloudEnable()'));return}
  if(!valid(remote.state)){cloudPanel('雲端資料版本無法驗證，已保留本機存檔並暫停同步。');return}
  if(cloudMeta.enabled&&cloudMeta.revision===remote.revision){cloudReady=true;cloudPanel('已連接雲端；作答會自動保存。換裝置前，請確認顯示「雲端已同步」。',btn('立即同步','cloudUpload()'));if(digest!==cloudMeta.digest)cloudSchedule();else cloudPanel('雲端已同步。可在另一台裝置登入同一帳號接續。');return}
  const pristine=!S.sessions.length&&!S.active&&!S.chinese?.runs?.length&&!S.gems;
  if(pristine||!cloudMeta.enabled||(cloudMeta.digest===digest)){
   cloudPanel('找到雲端進度。載入前會下載這台備份；載入將取代本機進度，請確認這台沒有尚未同步的練習。',btn('備份這台並載入雲端進度','cloudLoadRemote()')+btn('下載雲端JSON','cloudExportRemote()'));return
  }
  cloudConflict();
 }catch(e){cloudPanel('雲端暫時無法連線，進度仍由此瀏覽器保存。換裝置前請重試並確認同步成功。',btn('重試同步','cloudCheck()'))}
 finally{cloudBusy=false}
}
async function cloudEnable(){
 if(!cloudRemote||cloudRemote.state||cloudBusy)return;
 if(!allReportSessions().some(a=>a.rows?.length)&&!S.chinese?.runs?.some(a=>a.rows?.length)&&!S.campaign?.readings?.some(a=>a.rows?.length)){cloudPanel('這台沒有可確認的練習紀錄。請先用平常遊玩的電腦建立雲端存檔。');return}
 if(!confirm('確認這是孩子原本的完整進度？將備份並建立第一份雲端存檔。'))return;
 cloudExportLocal();cloudMeta={enabled:true,user:cloudRemote.user,revision:null,digest:null};cloudReady=true;await cloudUpload();
}
async function cloudLoadRemote(){
 if(!cloudRemote?.state||!valid(cloudRemote.state))return;
 if(!confirm('已確認本機沒有未同步作答？下載本機備份後，將載入雲端進度。'))return;
 cloudExportLocal();const text=JSON.stringify(cloudRemote.state);
 try{const digest=await cloudDigest(text);if(window.DurableStore){await DurableStore.replace(text)}else{localStorage.setItem(KEY,text);if(localStorage.getItem(KEY)!==text)throw Error('save_failed')}cloudMeta={enabled:true,user:cloudRemote.user,revision:cloudRemote.revision,digest};await cloudMetaSave();location.reload()}catch{cloudReady=false;cloudPanel('本機儲存失敗，請保留剛下載的備份，暫停換裝置。')}
}
function cloudSchedule(){if(cloudReady&&!cloudTimer){cloudTimer=setTimeout(cloudUpload,15000);if(!cloudBusy)cloudPanel('本機已保存，等待雲端同步。換裝置前請確認同步完成。',btn('立即同步','cloudUpload()'))}}
async function cloudUpload(){
 clearTimeout(cloudTimer);
 cloudTimer=null;
 if(!cloudReady||cloudBusy)return;cloudBusy=true;
 const text=JSON.stringify(S);
 try{
  if(!valid(S)||loadValidationFailed||!saving)throw Error('local_save_failed');
  if(window.DurableStore)await DurableStore.flush();
  const digest=await cloudDigest(text);if(digest===cloudMeta.digest){cloudPanel('雲端已同步。可在另一台裝置登入同一帳號接續。');return}
  cloudPanel('正在保存到雲端，請稍候再切換裝置。');
  const result=await cloudRequest({method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner:cloudMeta.user,base:cloudMeta.revision??null,state:JSON.parse(text)})});
  cloudMeta={enabled:true,user:result.user,revision:result.revision,digest};await cloudMetaSave();
  cloudPanel('雲端已同步。可在另一台裝置登入同一帳號接續。');
  if(JSON.stringify(S)!==text)cloudSchedule();
 }catch(e){cloudReady=false;if(['revision_conflict','history_would_be_lost','event_conflict'].includes(e.message)){try{cloudRemote=await cloudRequest()}catch{}cloudConflict()}else cloudPanel('雲端保存未成功，本機進度保留。請重試成功後再換裝置。',btn('重試同步','cloudCheck()'))}
 finally{cloudBusy=false}
}
const cloudLocalSave=save;save=function(){cloudLocalSave();cloudSchedule()};
window.addEventListener('online',cloudCheck);
window.addEventListener('focus',cloudCheck);
window.addEventListener('tingzhen-storage-ready',cloudCheck);
window.addEventListener('beforeunload',e=>{if(cloudReady&&(cloudBusy||cloudTimer)){e.preventDefault();e.returnValue=''}});
cloudCheck();

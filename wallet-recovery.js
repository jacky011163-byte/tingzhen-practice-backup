'use strict';
// Never overwrite a rejected save or infer balances from earned rewards (purchases exist).
const WALLET_BACKUP=KEY+':last-good',WALLET_ORIGINAL=KEY+':recovery-original';
function walletInt(n){return Number.isSafeInteger(n)&&n>=0}
let walletRecoveryMessage='';
try{
 if(originalSaveRaw){
  let raw=JSON.parse(originalSaveRaw);
  if(valid(raw)){S=raw;loadValidationFailed=false}
  else {
   if(!window.DurableStore&&!localStorage.getItem(WALLET_ORIGINAL))localStorage.setItem(WALLET_ORIGINAL,originalSaveRaw);
   loadValidationFailed=true;
   if(walletInt(raw.gems))S.gems=raw.gems;
   if(walletInt(raw.campaign?.coins))initCampaign().coins=raw.campaign.coins;
   walletRecoveryMessage='已讀回原存檔中的金幣與寶石；其他存檔格式需確認。請先下載原始存檔，暫不覆寫。';
  }
 }
}catch(e){loadValidationFailed=true;walletRecoveryMessage='原存檔讀取失敗，請下載原始存檔供復原。'}
const walletSaveBase=save;
save=function(){
 if(saving&&!window.DurableStore)try{
  const previous=localStorage.getItem(KEY);
  if(previous){const parsed=JSON.parse(previous);if(valid(parsed)&&previous!==JSON.stringify(S))localStorage.setItem(WALLET_BACKUP,previous)}
 }catch(e){/* Backup failure must not erase the original save. */}
 walletSaveBase();walletDisplay();
};
function walletDisplay(){let el=document.querySelector('#walletBalance');if(!el){el=document.createElement('div');el.id='walletBalance';el.setAttribute('role','status');el.style.cssText='position:sticky;top:0;z-index:20;padding:10px 18px;background:#172c29;color:#fff;text-align:center;font-weight:bold';document.querySelector('header').insertAdjacentElement('afterend',el)}el.textContent='⚜ '+(S.campaign?.coins||0)+' 金幣　 ✦ '+S.gems+' 寶石'}
function downloadOriginalSave(){let raw=window.DurableStore?(originalSaveRaw||DurableStore.initial()):(localStorage.getItem(WALLET_ORIGINAL)||originalSaveRaw||localStorage.getItem(KEY));if(raw)download('TingZhen_Original_Save_'+date()+'.json',raw,'application/json');else note('此瀏覽器沒有舊存檔；請在原本遊玩的裝置開啟。')}
function restoreWalletBackup(){try{let raw=localStorage.getItem(WALLET_BACKUP);if(!raw){note('此瀏覽器沒有可用備份；請在原本遊玩的裝置開啟，或提供原餘額。');return}let b=JSON.parse(raw);if(!walletInt(b.gems)||!walletInt(b.campaign?.coins))throw Error();if(!confirm('備份餘額：'+b.campaign.coins+'金幣、'+b.gems+'寶石。只還原餘額，保留目前關卡與作答，確定？'))return;let before={coins:initCampaign().coins,gems:S.gems};S.gems=b.gems;S.campaign.coins=b.campaign.coins;S.walletRecoveries=S.walletRecoveries||[];S.walletRecoveries.push({time:new Date().toISOString(),source:'local-backup',before,after:{coins:S.campaign.coins,gems:S.gems}});save();render();note('已還原備份餘額。')}catch(e){note('備份無法讀取，原資料未刪除。')}}
const walletArchiveBase=archive;archive=function(){walletArchiveBase();document.querySelector('#app').insertAdjacentHTML('beforeend','<section class="panel"><h2>金幣與寶石復原</h2><p>請使用原本遊玩的裝置與瀏覽器。若餘額異常，先下載原始存檔。</p>'+btn('下載原始存檔','downloadOriginalSave()')+btn('從上次備份還原餘額','restoreWalletBackup()')+'</section>')};
saving=!loadValidationFailed&&valid(S);render();walletDisplay();if(walletRecoveryMessage)note(walletRecoveryMessage);else if(!saving)note('存檔格式需確認，請下載原始存檔供復原。');

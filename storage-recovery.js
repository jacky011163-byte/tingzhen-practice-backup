'use strict';
// Imports are explicit restorations: write and read back before reporting success.
importSave=async function(){
 let text,v;try{text=$('#importText').value;v=JSON.parse(text);if(!valid(v))throw Error('invalid')}catch{note('存檔格式不符，現有資料未更動。');return}
 if(!confirm('已保留目前備份，確定以這份完整JSON還原？原始瀏覽器舊檔會保留。'))return;
 try{
  if(!window.DurableStore)throw Error('durable_unavailable');
  const history=s=>{const m=new Map();function visit(x,id=''){if(!x||typeof x!=='object')return;id=typeof x.id==='string'?x.id:id;if(Array.isArray(x.rows))for(const r of x.rows)m.set(JSON.stringify([id,r.q??r.turn,r.attempt??1,r.time??null]),JSON.stringify(r));for(const [k,y]of Object.entries(x))if(k!=='rows')visit(y,id)}visit(s);return m};
  const incoming=history(v);for(const [key,row]of history(S))if(incoming.get(key)!==row)throw Error('history_conflict');
  await DurableStore.replace(JSON.stringify(v));
  S=v;saving=true;loadValidationFailed=false;originalSaveRaw=JSON.stringify(v);
  // Mark an already-claimed legacy bonus as adopted, without changing its wallet.
  if(typeof dailyRewardPolicy==='function'&&initCampaign().claims.includes(missionDate()+':bonus')){
   const p=dailyRewardPolicy();if(!p.claims.some(x=>x.mission===missionDate()))p.claims.push({mission:missionDate(),time:new Date().toISOString(),coins:0,gems:0,legacyBonus:true});
  }
  page('archive');await DurableStore.flush();const check=JSON.parse(await DurableStore.readBack());
  if(check.gems!==v.gems||check.campaign.coins!==v.campaign.coins||check.expansion.twd!==v.expansion.twd)throw Error('wallet_changed');
  note('完整存檔已寫入並讀回驗證；舊資料已保留。');
 }catch{note('還原尚未驗證成功；請保留分頁與JSON備份，勿繼續練習或換裝置。');}
};

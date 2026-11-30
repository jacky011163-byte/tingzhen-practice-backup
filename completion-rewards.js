'use strict';
// Parent-approved policy: rewards follow the current mission, never calendar guesses.
function dailyRewardPolicy(){return S.dailyAutoRewards||(S.dailyAutoRewards={version:1,sinceMission:missionDate(),claims:[]})}
function rewardTaskComplete(day,k){
 const rec=missionRecords(day);
 if(k==='read')return rec.readings.filter(fullReading).length>=readingTarget(day)/5;
 return rec.sessions.filter(a=>a.task===k&&a.complete&&questions(a).every((_,q)=>a.rows.findLast(r=>r.q===q)?.correct===true)).reduce((n,a)=>n+new Set(a.rows.map(r=>r.q)).size,0)>=40;
}
function rewardDailyComplete(day=missionDate()){return ['grammar','words','read'].every(k=>rewardTaskComplete(day,k))}
let autoRewardsBusy=false;
function settleDailyRewards(){
 if(autoRewardsBusy||!saving||loadValidationFailed)return false;
 const p=dailyRewardPolicy(),day=missionDate();
 if(day<p.sinceMission||p.claims.some(c=>c.mission===day)||!rewardDailyComplete(day))return false;
 autoRewardsBusy=true;
 try{journalAction('每日三項完成：自動領獎',()=>{
  const c=initCampaign();let coins=0;
  for(const [k,total]of Object.entries({grammar:10,words:10,read:20})){
   const key=day+':'+k;if(!c.claims.includes(key)){coins+=total-(c.claims.includes(key+':half')?total/2:0);c.claims.push(key)}
  }
  const bonus=day+':bonus',legacyBonus=c.claims.includes(bonus);
  if(!legacyBonus){coins+=10;c.claims.push(bonus)}
  const gems=legacyBonus?0:boostedGems(10);
  c.coins+=coins;S.gems+=gems;
  p.claims.push({mission:day,time:new Date().toISOString(),coins,gems,legacyBonus});
 });return true}finally{autoRewardsBusy=false}
}
const completionSaveBase=save;
save=function(){settleDailyRewards();if(saving&&!loadValidationFailed&&!autoRewardsBusy){const eligible=extraEligibleMission();const pending=eligible&&S.sessions.filter(session=>session.extraMission===eligible&&session.complete&&session.extraRewardPending===true);if(pending?.length)journalAction('加碼練習完成：自動領獎',()=>{for(const session of pending){grantExtraStudyReward(session);delete session.extraRewardPending;}});}if(typeof updateAcademyPet==="function")updateAcademyPet();completionSaveBase()};
claimTask=function(){if(!rewardDailyComplete()){note('文法、單字、閱讀三項完成後自動領取。');return}settleDailyRewards();render()};
claimBonus=claimTask;
focusedTaskReward=function(){return ''};
rewardProgressPanel=function(){return '<section class="panel"><h2>完成三項，自動領獎</h2><p>英文文法40、單字40、閱讀一篇5題及訂正完成後，自動領取原任務合計50金幣，另加13寶石。已領取的分段金幣只補餘額；舊版全任務獎不倒發新寶石。</p>'+btn('查看收支','page(\'rewards\')')+'</section>'};
const completionRewardScreenBase=rewardScreen;
rewardScreen=function(){completionRewardScreenBase();$('#app').innerHTML=$('#app').innerHTML.replace(/每日任務：[^<]*<\/li>/,'每日任務：三項完成並訂正後自動結算50金幣＋13寶石；已領部分不重發。</li>').replace('額外學習依各區標示另計。','英文文法加碼20題。單字加碼40字並完成錯題回測，每項可領25寶石＋20金幣，每任務日各一次。')};
const completionHubBase=focusedEnglishHub;
focusedEnglishHub=function(){return completionHubBase().replace(/<button[^>]*onclick="claimBonus\(\)"[^>]*>.*?<\/button>/,'<span>'+ (dailyRewardPolicy().claims.some(c=>c.mission===missionDate())?'每日獎勵已自動領取 ✓':'完成三項自動領取50金幣＋13寶石')+'</span>')};
extraEligibleMission=function(){const day=missionDate();return rewardDailyComplete(day)?day:null};
const completionResumeExtraBase=resumeExtraStudy;
resumeExtraStudy=function(id){const a=S.sessions.find(s=>s.id===id);if(a?.extraMission!==missionDate()){note('這是舊回合；原紀錄已保存。');return}completionResumeExtraBase(id)};
const completionFinishBase=finish;
finish=function(done){if(S.active?.extraMission&&done&&S.active.extraMission!==missionDate()){note('這是舊回合；原紀錄已保存。');return}completionFinishBase(done)};
const completionValidBase=valid;
valid=function(s){if(!completionValidBase(s))return false;const p=s.dailyAutoRewards;if(!p)return true;return p.version===1&&typeof p.sinceMission==='string'&&Array.isArray(p.claims)&&new Set(p.claims.map(c=>c.mission)).size===p.claims.length&&p.claims.every(c=>c&&typeof c.mission==='string'&&typeof c.time==='string'&&Number.isInteger(c.coins)&&c.coins>=0&&c.coins<=50&&[0,10,13].includes(c.gems)&&typeof c.legacyBonus==='boolean')};
dailyRewardPolicy();

'use strict';
// Reviewed against the Unit 32 pronoun handout p.3 and vocabulary pp.126–133.
const unit32Words = [["ferry","渡輪"],["airplane","飛機"],["flight","航班"],["train","火車"],["subway","地鐵"],["taxi","計程車"],["traffic","交通"],["public","公共的"],["transportation","交通運輸"],["jeep","吉普車"],["truck","卡車"],["van","廂型車"],["helicopter","直升機"],["engine","引擎"],["wheel","車輪"],["scooter","速克達"],["motorcycle","摩托車"],["tire","輪胎"],["speed","速度"],["sidewalk","人行道"],["highway","高速公路"],["tunnel","隧道"],["platform","月台"],["gas","汽油"]];
const unit32Guide='one 代替前文同類的一個可數事物，ones 代替同類的多個。先找被代替的名詞，再看數量。例如：These bags are heavy. I want a light one.';
const unit32Prompts = [["My bag is torn. I need a new ___ .","bag","one"],["These pens are blue. I need two black ___ .","pens","ones"],["Which bus goes to the park? The green ___ .","bus","one"],["My shoes are wet. I will wear the dry ___ .","shoes","ones"],["This ticket is for Monday. I need a Tuesday ___ .","ticket","one"],["Those boxes are heavy. Carry the two light ___ .","boxes","ones"],["Which bike is yours? The red ___ by the door.","bike","one"],["The small cups are clean. The big ___ still need washing.","cups","ones"],["I lost my hat. Can I borrow the brown ___ ?","hat","one"],["These socks are short. I want some longer ___ .","socks","ones"],["Which train stops here? The slow ___ .","train","one"],["These apples are sour. Do you have any sweet ___ ?","apples","ones"],["The old wheel is broken. Please fit a new ___ .","wheel","one"],["Put the clean plates here and the dirty ___ there.","plates","ones"],["Of the two coats, I like the warm ___ best.","coat","one"]];
const unit32Questions=unit32Prompts.map(([stem,noun,answer],i)=>({id:'u32-one-'+(i+1),unit:'32',topic:'one 與 ones',skill:'u32-one',number:i+1,source:'Unit32不定代名詞講義 PDF第3頁',answerSource:'依教材自編',stem:stem.replace(/___ ([.？?])/g,'___$1'),options:['one','ones'],answer,explain:'回到前文找 '+noun+'。此處代替'+(answer==='one'?'一個同類事物，用 one。':'多個同類事物，用 ones。')}));
function registerUnit32(){
  EXAM_QUESTIONS.push(...unit32Questions);
  BASE_UNITS.push({unit:'32',title:'不定代名詞與交通單字',source:'Unit32講義與單字例句',words:unit32Words,lessons:[{id:'u32-one',name:'one 與 ones',rule:unit32Guide,desc:'用數量選代名詞',q:unit32Questions.map(q=>examQuestion(q,'new'))}]});
  syncUnits();
}
registerUnit32();
const before32Pool=newUnitPool;
newUnitPool=function(){return latestWeeklyUnit().unit==='32'?shuffled(unit32Questions):before32Pool()};
const before32Guide=examBasicGuide;
examBasicGuide=function(q){return unit32Questions.some(x=>x.id===q?.[4])?unit32Guide:before32Guide(q)};
const before32Focus=grammarTeachingFocus;
grammarTeachingFocus=function(){return latestWeeklyUnit().unit==='32'?{skill:'u32-one',name:'one 與 ones',level:0}:before32Focus()};
const before32Allocation=focusAllocation;
focusAllocation=function(){
 const c=initCampaign(), day=missionDate(), prior=c.focusAllocations?.[day];
 if(latestWeeklyUnit().unit==='32' && prior && prior.unit!=='32'){
   // Archived session snapshots already carry their original allocation.
   delete c.focusAllocations[day];
 }
 return before32Allocation();
};
const cn32Clues=[["共駭群龍水上游，不知原是木蘭舟。","端午節","群龍、舟指向端午競渡。",1],["遙知兄弟登高處，遍插茱萸少一人。","重陽節","登高與插茱萸是重陽習俗。",3],["暮雲收盡溢清寒，銀漢無聲轉玉盤。","中秋節","清寒夜色中的玉盤比喻圓月。",4],["清明時節雨紛紛，路上行人欲斷魂。","清明節","首句點明清明，旅人與春雨構成情境。",6],["七夕今宵看碧霄，牽牛織女渡河橋。","七夕","牽牛與織女是七夕故事的線索。",8],["有燈無月不娛人，有月無燈不算春。","元宵節","春夜賞燈、賞月指向元宵。",12]];
const previous32Plan=cn80Plan;
cn80Plan=function(...args){
 const p=previous32Plan(...args);
 if(p.unit32Reviewed || p.mission<'2026-11-23' || Object.keys(p.tasks).length || p.shortage)return p;
 const additions=cn32Clues.map(([line,ans,explain,n],i)=>cn40QuestionSnapshot({id:'cn32-festival-'+n,group:'usage',concept:ans,skill:'節令詩句',stem:'「'+line+'」對應哪個節日？',ans,opts:[ans,...['端午節','重陽節','中秋節','元宵節'].filter(s=>s!==ans).slice(0,3)],hint:'先找習俗、季節或典故。',explain,source:'第32回教用隨堂考 PDF第1頁第'+n+'題',origin:'教材改編',level:0,dailyCategory:'新單元用語'},'mixed:'+i));
 const slots=p.questions.mixed.map((q,i)=>({q,i})).filter(x=>!x.q.passageId&&!x.q.scheduledProbe).slice(-additions.length);
 if(slots.length===additions.length){slots.forEach(({i},j)=>{p.questions.mixed[i]={...additions[j],slot:'mixed:'+i}});p.unit32Reviewed=true;}
 return p;
};

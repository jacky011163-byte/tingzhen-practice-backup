'use strict';
// Parent-confirmed 2026-11-16: website90, dialogue40; introductory grammar has one focus.
const U30_EMOTION_PRACTICE=[
 ['The game is ___. It makes the children feel excited.','exciting|excited|excite|excitedly','exciting','遊戲造成興奮感，用exciting。'],
 ['We have nothing to do. We feel ___.','boring|bored|bore|boredom','bored','我們感到無聊，用bored。'],
 ['The long film makes us feel bored. It is ___.','boring|bored|bore|boredom','boring','電影令人無聊，用boring。'],
 ['Tom likes the story and wants to read more. The story is ___.','interested|interesting|interest|interests','interesting','故事引起興趣，用interesting。'],
 ['I want to learn more about music. I am ___ in music.','interesting|interested|interest|interests','interested','我對音樂感到有興趣，用interested。'],
 ['The children feel ___ because the fun game is about to begin.','excited|exciting|excite|excitedly','excited','孩子感到興奮，用excited。'],
 ['After running all morning, I feel ___.','tired|tiring|tire|tires','tired','我因跑步而感到累，用tired。'],
 ['The long walk makes everyone feel tired. The walk is ___.','tired|tiring|tire|tires','tiring','步行讓人疲累，用tiring。']
].map(([stem,options,answer,explain],i)=>({id:'u30-authored-emotion-'+i,unit:'30',source:UNIT30_REVIEWED.sources.lesson.id,name:UNIT30_REVIEWED.sources.lesson.name,page:12,number:'補充'+(i+1),skill:'emotion',topic:'情緒形容詞基本用法',stem,options:options.split('|'),answer,explain,origin:'依講義規則新編練習，非原卷題',status:'reviewed'}));
for(let q of U30_EMOTION_PRACTICE){u30byId.set(q.id,q);EXAM_QUESTIONS.push(q)}
function grammarTeachingFocus(){let states=reviewStates(),order=['causative','sensory','emotion'];let skill=order.find(k=>(states.find(s=>s.skill===k)?.level||0)<2)||'emotion',state=states.find(s=>s.skill===skill);return {skill,level:state?.level||0,days:state?.days||0,name:{causative:'make／have／let＋受詞＋原形',sensory:'感官動詞＋受詞＋原形',emotion:'感到／令人：-ed與-ing'}[skill]}}
function focusedUnit30Pool(){let f=grammarTeachingFocus(),seen=new Set(allReportSessions().flatMap(a=>stat(a)[0].map(r=>questions(a)[r.q]?.[0]))),rows=[...UNIT30_REVIEWED.questions,...U30_EMOTION_PRACTICE].filter(q=>q.skill===f.skill&&!q.passage);if(f.skill==='sensory'&&f.level===0)rows=rows.filter(q=>!(/\b(shouting|looking|calling|crying|playing|moving|shaking|singing|riding|barking|eating|jumping)\b/i.test(q.answer)));return shuffled([...new Map(rows.map(q=>[q.stem,q])).values()]).sort((a,b)=>Number(seen.has(a.stem))-Number(seen.has(b.stem))).map(q=>({...q,skill:f.skill,unit30Skill:q.skill}))}
const focusedOldPool=newUnitPool;newUnitPool=function(){return latestWeeklyUnit().unit==='30'?focusedUnit30Pool():focusedOldPool()};
const focusedBasicGuide=examBasicGuide;examBasicGuide=function(q){let raw=u30byId.get(q?.[4]);if(!raw)return focusedBasicGuide(q);let kind=raw.skill;if(kind==='causative')return '基本用法：主動使役make／have／let＋人＋原形動詞。記法：讓誰做，後面用原形；此記法不套用help或ask。例：Mom lets me play.';if(kind==='sensory'&&grammarTeachingFocus().level===0)return '基本用法：先學感官動詞＋人＋原形動詞。記法：看見／聽見誰做什麼。例：I heard her sing. 這是常見主動句型；V-ing也可能合法，稍後再學，不把原形說成唯一正確形式。';if(kind==='emotion')return '基本用法：-ed表示感到，-ing表示令人。記法：先找誰感受、誰造成感受，不用人或物硬分。例：The game is exciting. I feel excited.';return focusedBasicGuide(q)};
// A generated question cannot be independent evidence if it actually had teaching exposure.
const focusedAnswerBase=answer;answer=function(i){let a=S.active,n=a?.rows.length;focusedAnswerBase(i);if(a&&a.rows.length>n){let row=a.rows.at(-1),event=reviewStore().events.find(e=>e.id===a.id+':'+row.q),family=event?.skill,displayed=S.exposure.some(e=>e.date===date()&&e.word==='grammar:'+family)||(S.examTeachingHistory||[]).some(e=>e.day===date()&&e.skill===family);if(event&&(row.teachingExposure||row.lookupExposure||row.help!=='none'||displayed)){if(displayed)row.teachingExposure=true;event.independent=false;event.exposure='已教學／提示／查字或同日教學頁可能曝光，不列獨立首答';save()}}};
const policyUnit30Review=unit30Review;unit30Review=function(){policyUnit30Review();for(let skill of ['causative','sensory','emotion'])if(!S.exposure.some(e=>e.date===date()&&e.word==='grammar:'+skill))S.exposure.push({word:'grammar:'+skill,date:date(),event:'Unit 30教學頁已顯示；是否實際閱讀未知，保守標示可能曝光'});save()};
const focusedStartTask=startTask;startTask=function(k){focusedStartTask(k);let a=S.active;if(k==='grammar'&&a?.task==='grammar'&&!a.teachingPolicy){a.teachingPolicy={version:1,scope:'website90',focus:grammarTeachingFocus(),note:'新建本期題組集中一個基本考點；舊回測25題另列；進行中原題保留'};save()}};
// New reading editions preserve the v50 canonical sources for saved in-progress rounds.
const READING_INTEGRATION_ITEMS={
 'Helen的新工作與口音':[
  ['Why can speaking English still be difficult for Helen at this company?','Most co-workers speak English, but their accents are different.|Nobody at the company speaks English.|Helen only writes letters and never talks.|The company does not allow people to speak.',0,'整合「多數人說英文」與「口音不同使她難理解」兩項資訊。'],
  ['Which plan best fits both Helen\'s problem and her hope for the future?','Listen patiently to different accents so communication can feel more comfortable.|Stop talking to all co-workers forever.|Ask everyone to leave the company.|Use only a computer instead of learning to listen.',0,'整合溝通困難、學習耐心理解口音，以及期望未來更自在。']
 ],
 '傳統燈泡與LED':[
  ['Which two differences favor LED in the table?','A longer lifespan and less energy use.|A lower purchase price and shorter lifespan.|More energy use and a higher total cost.|The same lifespan and energy use as traditional bulbs.',0,'整合表格的壽命與耗能兩欄。'],
  ['Why can the LED total cost be lower even though its purchase price is higher?','It lasts longer, so it does not need replacing as often.|Its purchase price is always lower.|It uses more energy every day.|It must be thrown away after one use.',0,'整合價格較高、壽命較長、更換次數較少的因果。']
 ],
 '科技如何改變生活':[
  ['Which pair best supports the idea that technology changes both communication and travel?','Smartphones connect people far away, and transport takes less travel time.|Smartphones grow meat, and airplanes take photographs.|Only lab meat is mentioned in the passage.|People no longer communicate or travel.',0,'整合手機遠距溝通與交通縮短旅行時間兩部分。'],
  ['Why does the passage discuss smartphones, transport and lab meat together?','They are different examples of science changing daily life.|They all describe the same phone app.|They show that science only changes food.|They prove that no more change is possible.',0,'整合三種生活領域與首尾生活持續改變的主旨；不引入課外常識。']
 ],
 'George and the Phone Call':[
  ['Why did Henna connect the caller\'s instructions with a scam?','The caller asked George to go to an ATM, and Henna had seen that pattern in TV news.|Henna had already received the prize herself.|The caller worked for Henna.|George had already bought the motorcycle.',0,'整合來電要求ATM等候與Henna從新聞學到的詐騙模式。'],
  ['Which difference best describes George and Henna\'s reactions?','George first planned how to use the prize, while Henna recognized danger and told him to stay home.|Both immediately went to the ATM.|Henna wanted the motorcycle while George refused the money.|Neither spoke about the phone call.',0,'整合George興奮想買車與Henna警告、阻止外出的前後反應。']
 ],
 'The Michelin Guide':[
  ['Which chain explains the brothers\' business plan in the text?','Recommend restaurants, encourage driving, and increase tire sales.|Sell food, stop driving, and close restaurants.|Hide restaurants and stop people travelling.|Give every restaurant three stars automatically.',0,'整合美食指南、開車品嘗餐廳與輪胎銷售的三步因果。'],
  ['How do anonymity and reports work together in the inspectors\' job?','They can experience ordinary treatment and then record dining experiences for rating decisions.|They avoid tasting food and never write anything.|They let restaurants pay for stars openly.|They sell tires while cooking in restaurants.',0,'整合匿名避免特殊待遇與寫報告決定星級兩項工作。']
 ],
 'Stevie Wonder':[
  ['How does the text connect Wonder\'s own life with the message he gives blind people?','Although he could not see, he learned and succeeded in music, and he tells others they can have a bright future.|He gave up music and told others not to learn.|He could see clearly and never met a blind person.|His only message is to win a driving contest.',0,'整合失明仍學習、音樂成就，以及鼓勵盲人未來的訊息。'],
  ['Which combination explains why people love him according to this text?','His touching music is full of love, and he uses it to encourage blind people.|He only sells prizes to his listeners.|He says blind people cannot learn.|He stopped singing after he became well-known.',0,'整合歌曲感人充滿愛與以音樂幫助他人兩段資訊。']
 ],
 'Larry King':[
  ['What links King\'s teenage dream with the work described in his radio show?','He wanted to work in broadcasting, and later interviewed guests and took listeners\' calls.|He wanted to sell food and later opened a restaurant.|He wanted to become a scientist and grew lab meat.|He never worked in radio.',0,'整合少年志向與後來廣播節目的兩項活動。'],
  ['According to the article, which timeline fits Larry King Live?','It started in 1985, lasted 25 years, and ended before his death in 2021.|It started in 2021 and ended in 1985.|It lasted from 1933 to 1960.|It ended before Larry King was born.',0,'整合開始年份、持續25年與逝世年份；只依本文判讀。']
 ]};
const policyReadingBases=EXAM_READINGS.filter(r=>r.dailyQ?.length===5&&READING_INTEGRATION_ITEMS[r.title]);
const policyReadingIds=new Set();
for(let base of policyReadingBases){let r=structuredClone(base);r.id=base.id+':teaching-v51';r.editionOf=base.id;let detail=base.title==='Stevie Wonder'?[base.dailyQ[0],base.dailyQ[1],base.dailyQ[3]]:base.title==='Larry King'?[base.dailyQ[0],base.dailyQ[2],base.dailyQ[3]]:base.dailyQ.slice(0,3);r.dailyQ=detail.map((q,i)=>({...q,id:r.id+':detail:'+i})).concat(READING_INTEGRATION_ITEMS[base.title].map(([q,o,a,ex],i)=>({id:r.id+':integration:'+i,q,o:o.split('|'),a,ex,tag:'CONTEXT_INTEGRATION',origin:'依原文新增資訊整合題，非原卷題'})));r.integratedQuestions=2;policyReadingIds.add(r.id);EXAM_READINGS.unshift(r)}
const policyStartReading=startReading;startReading=function(){let c=initCampaign();if(c.reading&&!c.reading.complete&&c.reading.phase!=='done')return policyStartReading();if(taskDone('read'))return policyStartReading();let d=missionDate(),seen=new Set(c.readings.map(r=>r.data.editionOf||r.data.id.replace(/^exam-daily:/,''))),today=new Set(c.readings.filter(r=>r.mission===d).map(r=>r.data.editionOf||r.data.id.replace(/^exam-daily:/,''))),priority=typeof previousReadingPriorities==='function'?previousReadingPriorities(d):()=>0,pool=EXAM_READINGS.filter(r=>policyReadingIds.has(r.id)&&!today.has(r.editionOf)).sort((a,b)=>Number(seen.has(a.editionOf))-Number(seen.has(b.editionOf))||(priority(b)-priority(a))||Number(b.editionOf.startsWith("u30-"))-Number(a.editionOf.startsWith("u30-"))),r=pool[0];if(!r){note('本任務日已使用可核對的閱讀題組；其他原卷可至教材頁選讀，不以舊文冒充新文。');return}c.reading={id:crypto.randomUUID(),date:date(),mission:d,data:schoolReadingData(r),pos:0,phase:'answer',rows:[],hints:[],repairs:[],complete:false,repeated:seen.has(r.editionOf),started:new Date().toISOString()};page('reading')};
const policyReadingData=schoolReadingData;schoolReadingData=function(r){let d=policyReadingData(r);if(r.editionOf)d.editionOf=r.editionOf;return d};
const policyDaily=dailyScreen;dailyScreen=function(){policyDaily();let f=grammarTeachingFocus();$('#app').insertAdjacentHTML('afterbegin','<section class="panel"><h2>本期文法：'+E(f.name)+'</h2><p>先學基本用法，再逐題練習；依無提示與跨天證據進階。網站維持文法40＋單字40＋兩篇閱讀10＝90題，對話練習另依40題規範。進行中題組保持原題。</p><p>新建每日閱讀每篇五題，含至少兩題資訊整合；題庫已讀完時明記複習。網站目前未測真實聽說，記NOT_TESTED。</p></section>')};
render();


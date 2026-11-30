'use strict';
// Hide the presentation only. The evidence and scheduling remain active.
reviewPanel=function(){return ''};
function libraryWords(scope='existing'){let u=latestWeeklyUnit(),list=scope==='new'?u.words:[...originalVocabulary,...PRODUCTS.filter(p=>owned(p.id)&&['lexicon','vocab'].includes(p.kind)).flatMap(tomeWords)];return [...new Map(list.filter(w=>w?.[0]&&w?.[1]).map(w=>[w[0],w.slice(0,2)])).values()]}
function wordWasExposed(word,day,at){
  const normalize=typeof wordKey==="function"?wordKey:w=>String(w||"").trim().toLowerCase(); const key=normalize(word);
  return S.exposure.some(e=>e.date===day && (!e.time || !at || e.time<=at) &&
    (normalize(e.word)===key ||
     (e.word==='imported-library' && typeof importedWordMap!=='undefined' && importedWordMap.has(key)) ||
     (e.word?.startsWith('tome:') && PRODUCTS.some(p=>p.id===e.word.slice(5)&&tomeWords(p).some(w=>normalize(w[0])===key)))));
}
function vocabularyEvidence(){let events=[];for(let a of allReportSessions())if(a.zone===1)for(let r of stat(a)[0]){let q=questions(a)[r.q];if(!q?.[4])continue;events.push({id:a.id+':'+r.q,word:q[4],mode:q[5]||a.mode||'unknown',day:localEventDate(r,a.date),time:r.time||a.date,correct:r.correct,help:r.help,teaching:a.teaching || r.lookupExposure ? true : r.teachingExposure ?? null})}return [...new Map(events.map(e=>[e.id,e])).values()].sort((a,b)=>a.time.localeCompare(b.time))}
function vocabularyStatus(word,mode,events=vocabularyEvidence()){
  const rows=events.filter(e=>e.word===word&&e.mode===mode), days=new Set();
  let pendingSince=null;
  for(const e of rows){
    if(!e.correct || e.help!=='none') days.clear();
    const prior=events.some(x=>x.word===word&&x.day===e.day&&x.id!==e.id&&x.time<e.time);
    const exposed=wordWasExposed(word,e.day,e.time);
    if(!e.correct || e.help!=='none' || e.teaching!==false || !Number.isFinite(Date.parse(e.time)) || prior || exposed){
      pendingSince=e.day;
    }else if(!pendingSince || e.day>pendingSince){
      days.add(e.day);
      pendingSince=null;
    }
  }
  const last=rows.at(-1), stable=days.size>=3 && !pendingSince;
  const due=last?reviewAfter(last.day,stable?14:days.size>=2?7:1):date();
  let priority=last?(stable&&due>date()?100:due<=date()?-1:1):0;
  if(pendingSince) priority=pendingSince<date()?-3:-2;
  return {word,mode,days:days.size,stable,due,last:last?.day,priority,pendingSince};
}
function selectVocabulary(pool,n=20){let ev=vocabularyEvidence(),modes=['en','zh','spell'],candidates=pool.flatMap(w=>modes.map(mode=>({w,mode,status:vocabularyStatus(w[0],mode,ev),tie:Math.random()}))).filter(x=>x.status.priority<100).sort((a,b)=>a.status.priority-b.status.priority||a.tie-b.tie),chosen=[],used=new Set();for(let x of candidates){if(!used.has(x.w[0])){chosen.push(x);used.add(x.w[0])}if(chosen.length===n)break}return chosen}
function mixedVocabulary(pool,n=20){let chosen=selectVocabulary(pool,n);if(chosen.length<n)return null;return chosen.map(({w,mode})=>{let en=mode==='en',ans=en?w[1]:w[0],others=shuffled(pool.filter(x=>x[0]!==w[0]&&x[1]!==w[1]&&!sameMeaning(x[0],w[0]))).slice(0,3);return [(en?'英翻中：':mode==='spell'?'英文拼字：':'中翻英：')+(en?w[0]:w[1]),mode==='spell'?null:shuffled([ans,...others.map(x=>en?x[1]:x[0])]),ans,w[0]+'＝'+w[1],w[0],mode]})}
healthMenu=function(){$('#app').innerHTML='<section class="panel"><div class="tag">THE ANCIENT LIBRARY</div><h1>古籍空間</h1><p>每回20題：英翻中選擇、中翻英選擇、英文拼字隨機搭配。未測與錯字優先，已熟悉的題型延後複習。</p><div class="grid"><article class="parchment"><h2>現有古籍</h2><p>原有課內單字與已收藏古籍合併抽測，不分單元。可用 '+libraryWords().length+' 字。</p>'+btn('隨機抽測20題',"startLibraryWords('existing')",'primary')+'</article><article class="parchment"><h2>新單元單字</h2><p>Unit '+E(latestWeeklyUnit().unit)+(latestWeeklyUnit().review?'：目前登錄為舊單元複習集合，尚非新單字教材。':'：依目前已登錄教材。')+'</p>'+btn('新單元20題',"startLibraryWords('new')",'primary')+'</article></div>'+btn('前往金幣商店',"page('shop')")+'<p>熟悉判定依各題型至少3個不同日期無提示、無本回教學作答；外部曝光未知。熟悉題型14天後少量回測，仍不代表六維度全掌握。題庫不足20個待測字時會提示，不強迫重測尚未到期內容。</p></section>'};

function startLibraryWords(scope='existing'){if(!['existing','new'].includes(scope))return;let key='library20:'+scope;switchStudy(key,()=>{let qs=mixedVocabulary(libraryWords(scope),20,scope==='new'&&!latestWeeklyUnit().review?'new':'existing');if(!qs){note('目前待練字不足20個；已熟悉題型尚未到期，請補充教材或稍後回測。');return}S.active={id:crypto.randomUUID(),date:date(),started:new Date().toISOString(),zone:1,pos:0,rows:[],hint:false,revealed:false,waiting:false,pool:scope,mode:'mixed',questionSet:qs,activityKey:key,lessonTitle:scope==='new'?'新單元單字20題':'現有古籍混合20題',vocabularyScope:scope};page('quest')})}
startWords=function(){startLibraryWords('existing')};unitWords=function(unit){startLibraryWords(unit===latestWeeklyUnit().unit?'new':'existing')};testTome=function(){startLibraryWords('existing')};
openTome=function(id){let p=PRODUCTS.find(p=>p.id===id);if(!p||!owned(id))return;$('#app').innerHTML='<section class="panel"><h1>'+E(p.name)+'</h1><p>字表閱讀仍依古籍收藏；測驗合併現有古籍，隨機20題，不依單元分測。</p>'+btn('現有古籍混合20題',"startLibraryWords('existing')",'primary')+btn('返回古籍空間','healthMenu()')+'<table><tr><th>英文</th><th>中文</th></tr>'+tomeWords(p).map(w=>'<tr><td>'+E(w[0])+'</td><td>'+E(w[1])+'</td></tr>').join('')+'</table></section>';S.exposure.push({word:'tome:'+id,date:date(),event:'字表閱讀曝光'});save()};
const libraryWeeklyBase=weeklyQuestions;weeklyQuestions=function(r,k){if(k!=='words')return libraryWeeklyBase(r,k);let unit=allUnits().find(u=>u.unit===r.unit),scope=unit?.unit===latestWeeklyUnit().unit&&!unit.review?'new':'existing';return unit?(mixedVocabulary(unit.words,20,scope)||[]):[]};
const libraryExtraBase=extraQuestionSet;
function extraQuestionIdentity(q){return JSON.stringify([q?.[0],q?.[2],q?.[4]||''])}
extraQuestionSet=function(k){let u=latestWeeklyUnit(),past=allReportSessions().flatMap(a=>stat(a)[0].map(r=>questions(a)[r.q])).filter(Boolean),seen=new Set(past.map(extraQuestionIdentity));if(k==='grammar'){let candidates=[...new Map(u.lessons.slice(0,1).flatMap(l=>l.q.map(q=>({q,l}))).map(x=>[extraQuestionIdentity(x.q),x])).values()];candidates=shuffled(candidates).sort((a,b)=>Number(seen.has(extraQuestionIdentity(a.q)))-Number(seen.has(extraQuestionIdentity(b.q))));let selected=candidates.slice(0,20);if(selected.length<20)return null;let fresh=selected.filter(x=>!seen.has(extraQuestionIdentity(x.q))).length;return {qs:selected.map(x=>{let q=structuredClone(x.q);if(q[1])q[1]=shuffled(q[1]);return q}),title:'Unit '+u.unit+' · 新文法探索（未作答 '+fresh+'/20）',rule:[...new Set(selected.map(x=>x.l.rule).filter(Boolean))].join('\n'),unit:u.unit}}let pool=libraryWords('new'),used=new Set(past.map(q=>q[4]?.toLowerCase()).filter(Boolean)),unseen=pool.filter(w=>!used.has(w[0].toLowerCase())),qs=mixedVocabulary(unseen.length>=20?unseen:pool,20,u.review?'existing':'new');if(!qs)return null;let fresh=qs.filter(q=>!used.has(q[4].toLowerCase())).length;return {qs,title:'Unit '+u.unit+' · 新單字探索（未作答 '+fresh+'/20'+(fresh<20?'，含複習':'')+'）',unit:u.unit}};
const libraryDailyWordsBase=dailyWords;dailyWords=function(p){let n=20-taskCount('words'),used=new Set(daySessions().filter(s=>s.task==='words').flatMap(s=>stat(s)[0].map(r=>questions(s)[r.q]?.[4]))),pool=libraryWords('new').concat(libraryWords()).filter(w=>!used.has(w[0]));pool=[...new Map(pool.map(w=>[w[0],w])).values()];return mixedVocabulary(pool,n)||[]};
const libraryTaskBase=startTask;startTask=function(k){libraryTaskBase(k);if(k==='words'&&S.active?.task==='words'&&!questions(S.active).length){S.active=null;save();page('daily');note('待練單字不足，請補充教材；不重測未到期熟悉題型。')}};
// No report generation during navigation, render, finish, or raw-record export.
let parentSnapshot=null;
function parentReportScreen(){let d=$('#parentDate')?.value||date();$('#app').innerHTML='<section class="quest panel"><div class="tag">PARENT LEARNING JOURNAL</div><h1>家長每日分析</h1><label for="parentDate">實際練習日期（台北）</label><input id="parentDate" type="date" value="'+E(d)+'"><p>由家長點選後，才彙整本瀏覽器此日所有練習；進行中作答也會納入。英文、國文分科統計，不含其他裝置尚未匯入的紀錄。</p>'+btn('產生／更新此日分析','generateParentReport()','primary')+'<div id="generatedParentReport"></div></section>'}
function generateParentReport(){let d=$('#parentDate')?.value||date();parentSnapshot=parentReport(d);$('#generatedParentReport').innerHTML='<p>產生時間：'+E(new Date().toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}))+'。繼續練習後請再按更新。</p>'+btn('下載分析TXT','downloadParentReport()')+btn('複製分析','copyParentReport()')+'<label for="parentReportText">分析結果</label><textarea id="parentReportText" rows="24">'+E(parentSnapshot.text)+'</textarea>'}
selectedReport=function(){let d=$('#parentDate')?.value||date();if(!parentSnapshot||parentSnapshot.date!==d){note('請先點選產生／更新此日分析');return null}return parentSnapshot};
downloadParentReport=function(){let r=selectedReport();if(r)download('TingZhen_Parent_Report_'+r.date+'.txt',r.text)};
copyParentReport=async function(){let r=selectedReport();if(!r)return;try{await navigator.clipboard.writeText(r.text);note('已複製分析')}catch{$('#parentReportText')?.select?.();note('請複製選取的文字')}};
dailyDelivery=function(){page('parentReport')};
function collectPractice(d=date()){let all=[],retries=[];function add(a,rows,source,subject,getQuestion){for(let row of rows||[]){if(localEventDate(row,a.date||row.day)!==d)continue;let q=getQuestion(row),first=(row.attempt??1)===1,item={event:source+':'+a.id+':'+(row.q??row.turn??row.event)+':'+(row.kind||''),session:a.id,source,subject,question:q?.[0]||q?.stem||q?.q||row.question||'',expected:q?.[2]||q?.answers||q?.o?.[q.a]||q?.ans||row.correctAnswer,word:q?.[4]||row.word,mode:q?.[5]||row.mode||'unknown',...row,question:typeof row.question==='string'?row.question:q?.[0]||q?.stem||q?.q||row.question?.stem||'',teachingExposure:a.teaching || row.lookupExposure ? true : row.teachingExposure ?? null,date:d};if(a.gatePack)Object.assign(item,{readingPack:a.gatePack,passageId:a.examReadingId,passageTitle:a.lessonTitle,questionId:q[4],readingSkill:q[8]?.skill});(first?all:retries).push(item)}}
for(let a of allReportSessions())add(a,a.rows,a.extraMission?'加碼':a.weeklyRound?'每週單元':a.mission?'每日任務':a.book?'古籍':'自由練習','英文',r=>questions(a)[r.q]);
let c=initCampaign(),rs=new Map(c.readings.map(r=>[r.id,r]));if(c.reading)rs.set(c.reading.id,c.reading);for(let a of rs.values())add(a,a.rows,'閱讀','英文',r=>a.data.q[r.q]);
function runs(group){return [...new Map([...(group?.runs||[]),...Object.values(group?.active&&typeof group.active==='object'&&!group.active.rows?group.active:{}),...(group?.active?.rows?[group.active]:[])].filter(x=>x?.id).map(a=>[a.id,a])).values()]}
for(let a of runs(S.expansion?.tower))add(a,a.rows,'通天塔','英文',r=>a.questions?.[r.q]);
for(let a of runs(S.towerChallenges))add(a,a.rows,'年級挑戰','英文',r=>a.questions?.[r.q]);
for(let a of [...new Map([...(S.battles||[]),...(S.battle?[S.battle]:[])].map(a=>[a.id,a])).values()])add(a,a.rows,'舊版戰鬥','英文',r=>({stem:r.question}));
for(let a of runs(S.combat))add(a,a.rows,'地獄谷','英文',r=>({stem:r.question}));
for(let a of runs(S.epicRoad))add(a,a.rows,'史詩之路','英文',r=>EPIC_NEWS[a.chapter]?.questions[r.q]);
for(let a of Object.values(S.videoFollowups||{}))add({...a,id:a.id||a.mission,date:a.mission},a.rows,'影片','英文',r=>({stem:r.question}));
for(let a of runs(S.chinese))add(a,a.rows,'中土世界','國文',r=>a.questions?.[r.q]);
return {items:[...new Map(all.map(r=>[r.event,r])).values()],retries:[...new Map(retries.map(r=>[r.event+':'+r.attempt,r])).values()]}}
parentReport=function(d=date()){let {items,retries}=collectPractice(d),lines=['庭榛｜家長每日分析','實際練習日（台北）：'+d+'；產生時間：'+new Date().toISOString(),'涵蓋本瀏覽器已保存與進行中紀錄；其他裝置／紙本未匯入不計。'];for(let subject of ['英文','國文']){let rows=items.filter(r=>r.subject===subject),graded=rows.filter(r=>typeof r.correct==='boolean');lines.push('\n【'+subject+'】有效首答 '+rows.length+'；確認正確 '+graded.filter(r=>r.correct).length+'/'+graded.length+'；待核對 '+(rows.length-graded.length)+'。');for(let source of new Set(rows.map(r=>r.source))){let a=rows.filter(r=>r.source===source),g=a.filter(r=>typeof r.correct==='boolean');lines.push(source+'：首答 '+a.length+'，確認正確 '+g.filter(r=>r.correct).length+'/'+g.length)}lines.push('未點本題提示 '+rows.filter(r=>r.help==='none').length+'；有協助 '+rows.filter(r=>r.help&&r.help!=='none').length+'；提示紀錄未知 '+rows.filter(r=>!r.help).length+'。未點提示不等於未曝光。');let wrong=rows.filter(r=>r.correct===false);lines.push('需加強：'+(wrong.length?wrong.map(r=>r.question+' → '+JSON.stringify(r.expected)).join('；'):'未見可確認錯題；不由單日全對推定掌握。'))}for(const session of allReportSessions()){
  for(const variants of session.reportConflicts||[]){
    if(variants.some(row=>localEventDate(row,session.date)===d))
      lines.push('待核對：同回合不同副本作答不一致。'+session.id+' 題序 '+(variants[0].q+1)+'，第 '+(variants[0].attempt??1)+' 次。');
  }
}let states=[...new Map(vocabularyEvidence().map(e=>[e.word+':'+e.mode,vocabularyStatus(e.word,e.mode)])).values()];lines.push('\n【下次學習】','單字分開記錄英翻中、中翻英、例句填空與拼字。新單元安排拼字，複習優先補未測與錯題。至少3個不同日期無提示、無本回教學答對的題型，14天後再回測。不是六維度全面掌握。',...states.filter(s=>s.pendingSince).map(s=>s.word+'｜'+s.mode+'：待跨日獨立回測'),...states.filter(s=>s.stable).map(s=>s.word+'｜'+s.mode+'：降低頻率，下次 '+s.due),'文法沿用實際跨天證據；熟悉考點未到期時優先其他弱點或新變化。','同題訂正與提示後答對不增加題數；原錯保留。','首答逐題證據：',...items.map(r=>JSON.stringify(r)),'重試另列：',...retries.map(r=>JSON.stringify(r)),'聽力與口說只依實際錄音／音訊紀錄判讀；無資料記NOT_TESTED。未自動回傳其他對話或專案。');return {text:lines.join('\n'),items,retries,date:d}}
const reducedGrammarBase=dailyGrammar;dailyGrammar=function(p){let original=reducedGrammarBase(p),states=reviewStates(),suppressed=new Set(states.filter(s=>s.level>0&&s.due>date()).map(s=>s.skill));if(!suppressed.size)return original;let pool=[...original,...L.flatMap(l=>l.q)].filter(q=>!suppressed.has(reviewSkill(q)));let unique=[...new Map(pool.map(q=>[q[0],q])).values()];return shuffled(unique).slice(0,30)};
// Final storage validation and wallet recovery run in wallet-recovery.js.
render();

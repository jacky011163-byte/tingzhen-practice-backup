/* Personal vocabulary and adaptive daily allocation. No remote student-data access. */
'use strict';
const wordKey=w=>String(w||'').trim().toLowerCase().replace(/[’]/g,"'");
function notebook(){return S.wordNotebook||(S.wordNotebook={version:1,entries:[],lookups:[]})}
function dictionaryWord(word){let key=wordKey(word),gloss=typeof READ_GLOSS!=='undefined'&&Object.hasOwn(READ_GLOSS,key)&&READ_GLOSS[key];if(gloss)return [key,gloss];let entries=[...IMPORTED_VOCABULARY.map(e=>[e.word,e.meaning,e.examples[0]||'']),...libraryWords('new'),...COMMON_WORDS,...originalVocabulary];return entries.find(w=>wordKey(w[0])===key)||null}
function notebookEntries(){return notebook().entries.filter(e=>!e.archived&&e.verified&&e.meaning)}
function saveNotebookWord(word,meaning,context='',source='自主輸入',verified=false){word=wordKey(word);meaning=String(meaning||'').trim();if(!/^[a-z][a-z' -]{0,59}$/.test(word)||meaning.length>250||context.length>3000)return null;let n=notebook(),same=n.entries.find(e=>e.word===word&&e.meaning===meaning)||n.entries.find(e=>e.word===word&&!e.verified&&!e.archived);if(same&&!same.verified)same.meaning=meaning;if(!same){same={id:crypto.randomUUID(),word,meaning,verified:!!verified,archived:false,reduced:false,added:new Date().toISOString(),contexts:[]};n.entries.push(same)}else{same.archived=false;same.verified=same.verified||!!verified}if(context&&!same.contexts.some(x=>x.text===context&&x.source===source))same.contexts.push({text:context,source,time:new Date().toISOString()});save();return same}
function currentWordContext(){let r=initCampaign().reading,a=S.active;if(view==='inferno'){let b=combatState().active;return {text:b?.question?.stem||'',source:'地獄谷第'+(b?.stage||'')+'關'}}if(view==='reading'&&r)return {text:(r.data.html||'').replace(/<[^>]+>/g,' ').slice(0,3000),source:r.data.title};if(view==='quest'&&a){let q=questions(a)[a.pos];return {text:(q[0]+'\n'+(a.waiting?q[3]:'')).slice(0,3000),source:a.lessonTitle||'英文練習'}}return {text:'',source:view==='inferno'?'地獄谷':'英文學習'}}
function recordWordLookup(word){let n=notebook(),a=S.active,r=initCampaign().reading,key=wordKey(word),stamp=new Date().toISOString();n.lookups.push({word:key,time:stamp,day:date(),view,session:view==='reading'?r?.id:a?.id,q:view==='reading'?r?.pos:a?.pos});if(view==='inferno'&&combatState().active?.phase==='question')combatState().active.hint=true;S.exposure.push({word:key,date:date(),event:'自主查字／看字義',time:stamp});if(view==='quest'&&a&&!a.waiting)a.hint=true;if(view==='reading'&&r&&r.phase==='answer')r.hints.push({word:key,q:r.pos,time:stamp,source:'生字本查字'});save()}
let wordCardContext=null, wordCardLookups=new Set();
function readingWordContext() {
  if (view==='reading') {
    const r=initCampaign().reading;
    if (r) return {
      source:r.data.title,
      glossary:r.reviewedSource?.vocabulary || [],
      text:(r.data.html||'').replace(/<[^>]+>/g,' ').slice(0,3000)
    };
  }
  if (view==='quest' && S.active?.examReadingText) return {
    source:S.active.lessonTitle || '英文閱讀',
    text:S.active.examReadingText.slice(0,3000)
  };
  return null;
}
function wordCardMeaning(word) {
  const key=wordKey(word);
  return wordCardContext?.glossary?.find(([term])=>wordKey(term)===key) || dictionaryWord(key);
}
function rememberWordCardLookup(word) {
  const key=wordKey(word);
  if (!/^[a-z][a-z' -]{0,59}$/.test(key) || wordCardLookups.has(key)) return;
  wordCardLookups.add(key);
  recordWordLookup(key);
}
function wordExcerpt(text,index,end) {
  const separators=['.','!','?','\n','。','！','？'];
  const start=index===0?0:Math.max(...separators.map(mark=>text.lastIndexOf(mark,index-1)))+1;
  const after=text.slice(end).search(/[.!?\n。！？]/);
  return text.slice(Math.max(start,index-170),Math.min(end+(after<0?450:after+1),index+450)).trim();
}
function openWordCard(word='',context=null){let selected=wordKey(word||window.getSelection?.()?.toString()||'');wordCardContext=context||readingWordContext()||currentWordContext();wordCardLookups=new Set();let known=wordCardMeaning(selected);rememberWordCardLookup(selected);document.getElementById?.('wordCard')?.remove();let dialog=document.createElement('dialog');dialog.id='wordCard';dialog.innerHTML='<form onsubmit="event.preventDefault();collectWordCard()"><h2>⭐ 收進我的生字本</h2><label for="personalWord">英文單字／片語</label><input id="personalWord" maxlength="60" value="'+E(selected)+'" oninput="lookupWordCard()" autocomplete="off"><p id="personalMeaningLabel">'+(known?'字庫參考釋義；請對照原句，未自動判定詞義。':'尚未收錄，可先收藏；待確認後才排入評分題。')+'</p><label for="personalMeaning">參考釋義／自己的筆記</label><input id="personalMeaning" maxlength="250" value="'+E(known?.[1]||'')+'"><p class="word-origin">'+E(wordCardContext.text)+'</p><small>來源：'+E(wordCardContext.source)+'</small><div class="actions"><button type="button" onclick="speakNotebookWord()">🔊 聽發音</button><button class="primary">⭐ 加入生字本</button><button type="button" onclick="closeWordCard()">關閉</button></div><p id="wordCardResult" role="status"></p></form>';document.body.appendChild(dialog);dialog.showModal();$('#personalWord').focus()}
function closeWordCard(){document.getElementById('wordCard')?.remove();if(view==='notebook')render()}
function lookupWordCard(){let word=$('#personalWord').value,known=wordCardMeaning(word);if(known&&readingWordContext())rememberWordCardLookup(word);$('#personalMeaning').value=known?.[1]||'';$('#personalMeaningLabel').textContent=known?'字庫參考釋義；請對照原句。':'尚未收錄，收藏後列待確認，不自動評分。'}
function speakNotebookWord(){let word=$('#personalWord').value.trim();if(!word)return;rememberWordCardLookup(word);if(window.speechSynthesis&&typeof SpeechSynthesisUtterance!=='undefined'){let u=new SpeechSynthesisUtterance(word);u.lang='en-US';window.speechSynthesis.speak(u)}else note('此瀏覽器無法朗讀，仍可收藏單字。')}
function collectWordCard(){let word=$('#personalWord').value,meaning=$('#personalMeaning').value,known=wordCardMeaning(word),verified=!!known&&known[1]===meaning.trim();let entry=saveNotebookWord(word,meaning,wordCardContext.text,wordCardContext.source,verified);if(!entry){$('#wordCardResult').textContent='請輸入英文單字或片語。';return}rememberWordCardLookup(word);$('#wordCardResult').textContent=verified?'已收藏！之後會安排練習。':'已收藏，待確認釋義後再加入評分題。'}
function confirmNotebookMeaning(id){let e=notebook().entries.find(e=>e.id===id);if(!e||!e.meaning)return note('請先編輯並填入釋義');if(confirm('家長確認「'+e.word+'」的釋義「'+e.meaning+'」可供練習？')){e.verified=true;e.confirmedBy='parent';e.confirmedAt=new Date().toISOString();save();page('notebook')}}
function editNotebookWord(id){let e=notebook().entries.find(e=>e.id===id);if(e)openWordCard(e.word,e.contexts.at(-1)?{text:e.contexts.at(-1).text,source:e.contexts.at(-1).source}:{text:'',source:'生字本'})}
function setNotebookFlag(id,flag){let e=notebook().entries.find(e=>e.id===id);if(e&&['archived','reduced'].includes(flag)){e[flag]=!e[flag];save();page('notebook')}}
function notebookScreen(){let entries=notebook().entries.filter(e=>!e.archived);$('#app').innerHTML='<section class="panel"><h1>⭐ 我的生字本</h1><p>在例句、文章點一下英文就能收藏。每日最多安排5題，不增加單字40題；收藏本身不算答錯。</p>'+btn('＋ 自己輸入單字','openWordCard()','primary')+btn('回古籍空間','healthMenu()')+'</section>'+entries.map(e=>'<article class="panel"><h3>'+E(e.word)+' · '+E(e.meaning||'待確認釋義')+'</h3><small>'+(e.verified?'字庫參考釋義':'待確認，不投入自動評分')+(e.reduced?' · 已降低頻率':'')+'</small>'+e.contexts.map(c=>'<p>'+E(c.text)+'</p><small>'+E(c.source)+'</small>').join('')+'<div class="actions">'+(!e.verified?btn('請家長確認釋義',"confirmNotebookMeaning('"+e.id+"')"):'')+btn('補充釋義',"editNotebookWord('"+e.id+"')")+btn(e.reduced?'恢復一般頻率':'我會了，降低頻率',"setNotebookFlag('"+e.id+"','reduced')")+btn('取消收藏',"setNotebookFlag('"+e.id+"','archived')")+'</div></article>').join('')+(!entries.length?'<p>還沒有收藏的生字。</p>':'')}
const notebookLibraryBase=libraryWords;libraryWords=function(scope='existing'){let base=notebookLibraryBase(scope);if(scope==='new')return base;return [...new Map([...base,...notebookEntries().map(e=>[e.word,e.meaning])].map(w=>[wordKey(w[0]),w])).values()]};
// Cross-day evidence is required in both recognition and spelling, with 90% coverage and accuracy.
function newVocabularyMastery(){let pool=libraryWords('new'),ev=vocabularyEvidence(),known=0,eligible=[];for(let w of pool){let rec=Math.max(vocabularyStatus(w[0],'en',ev).days,vocabularyStatus(w[0],'zh',ev).days),spell=vocabularyStatus(w[0],'spell',ev).days;if(rec>=2&&spell>=2)known++;eligible.push(...ev.filter(e=>wordKey(e.word)===wordKey(w[0])&&e.help==='none'&&e.teaching===false&&!S.exposure.some(x=>wordKey(x.word)===wordKey(w[0])&&x.date===e.day)))}let recent=eligible.slice(-Math.max(40,pool.length*4)),accuracy=recent.length?recent.filter(e=>e.correct).length/recent.length:0,coverage=pool.length?known/pool.length:0;return {high:coverage>=.9&&accuracy>=.9,coverage,accuracy,words:pool.length,known}}
const personalDailyScreen=dailyScreen;dailyScreen=function(){personalDailyScreen();let a=wordAllocation(),root=$('#app');root.innerHTML=root.innerHTML.replace('字彙40（新單元15＋現有25）','字彙40（新單元'+a.new+'＋全字庫'+a.existing+'）').replace('新單元15＋現有25；互譯及拼字','新單元'+a.new+'＋全字庫'+a.existing+'；互譯及拼字')};
function wordAllocation(){let c=initCampaign();c.wordAllocations=c.wordAllocations||{};let day=missionDate();if(!c.wordAllocations[day]){let count=vocabularyQuota(),m=newVocabularyMastery(),fresh=count.new>5?15:m.high?5:15;c.wordAllocations[day]={new:fresh,existing:40-fresh,created:new Date().toISOString(),mastery:m}}return c.wordAllocations[day]}
function reducedWordReady(e){if(!e.reduced)return true;let due=['en','zh','cloze'].some(m=>{let s=vocabularyStatus(e.word,m);return !!s.last&&s.priority<0});return due||(Math.floor(Date.parse(date())/86400000)+[...e.word].reduce((n,c)=>n+c.charCodeAt(0),0))%7===0}
function notebookCandidates(used){return notebookEntries().filter(e=>!used.has(wordKey(e.word))).filter(reducedWordReady).map(e=>[e.word,e.meaning])}
dailyWords=function(){let allocation=wordAllocation(),count=vocabularyQuota(),used=new Set(daySessions().filter(s=>s.task==='words').flatMap(s=>stat(s)[0].map(r=>wordKey(questions(s)[r.q]?.[4])))),freshN=Math.max(0,allocation.new-count.new),fresh=mixedVocabulary(libraryWords('new').filter(w=>!used.has(wordKey(w[0]))),freshN,'new');if(!fresh)return [];fresh.forEach(q=>used.add(wordKey(q[4])));let oldN=Math.max(0,allocation.existing-count.existing),old=[],previous=daySessions().filter(s=>s.task==='words').flatMap(s=>stat(s)[0].map(r=>questions(s)[r.q]));function reserve(pool,n,reason){if(!n)return;let chosen=selectVocabulary(pool.filter(w=>!used.has(wordKey(w[0]))),n);for(let x of chosen){let q=notebookQuestion(x,reason);old.push(q);used.add(wordKey(q[4]))}}let personalIds=new Set(notebookEntries().map(e=>e.word)),personalPrior=previous.filter(q=>q?.[6]==='existing'&&personalIds.has(wordKey(q?.[4]))).length;reserve(notebookCandidates(used),Math.min(oldN,Math.max(0,5-personalPrior)),'自主收藏生字');let learned=learnedTomeWords(),bookPrior=previous.filter(q=>q?.[6]==='existing'&&learned.has(wordKey(q?.[4]))).length;reserve([...learned.values()].map(x=>x.word),Math.min(oldN-old.length,Math.max(0,5-bookPrior)),'已學古籍回測');let all=[...new Map([...libraryWords(),...libraryWords('new')].filter(w=>!used.has(wordKey(w[0]))&&!notebookEntries().some(e=>e.word===wordKey(w[0])&&!reducedWordReady(e))).map(w=>[wordKey(w[0]),w])).values()],remaining=mixedVocabulary(all,oldN-old.length);if(!remaining)return [];return vocabularyRoundSnapshot(shuffled([...fresh.map(q=>[...q.slice(0,6),'new']),...old.concat(remaining).map(q=>{let out=[...q.slice(0,6),'existing'];if(q[8])out[8]=q[8];return out})]))};
function notebookQuestion(x,reason){let w=x.w,en=x.mode==='en',answer=en?w[1]:w[0],pool=libraryWords(),options=[...new Set(shuffled(pool.filter(v=>wordKey(v[0])!==wordKey(w[0])&&v[1]!==w[1]&&!sameMeaning(v[0],w[0]))).map(v=>en?v[1]:v[0]))].slice(0,3),q=[(en?'英翻中：':x.mode==='spell'?'英文拼字：':'中翻英：')+(en?w[0]:w[1]),x.mode==='spell'?null:shuffled([answer,...options]),answer,w[0]+'＝'+w[1],w[0],x.mode];q[8]={selection:reason};return q}
// Also record lookup exposure on the answer event, without erasing the original response.
const notebookAnswerBase=answer;answer=function(i){let a=S.active,n=a?.rows.length;notebookAnswerBase(i);if(a&&a.rows.length>n){let row=a.rows.at(-1);if(notebook().lookups.some(l=>l.session===a.id&&l.q===row.q)){row.teachingExposure=true;row.lookupExposure=true}save()}};
readingHint=function(){openWordCard($('#readingWord')?.value||'',readingWordContext())};
const notebookRenderBase=render;render=function(){if(view==='notebook'){save();notebookScreen()}else notebookRenderBase();decorateNotebook()};
function decorateNotebook() {
  const root=$('#app');
  if (!root?.querySelectorAll) return;
  const reading=readingWordContext();
  if (['reading','quest','inferno','health','notebook','daily'].includes(view) && !root.querySelector('.notebook-actions')) {
    root.insertAdjacentHTML('afterbegin','<div class="actions notebook-actions">'+btn('⭐ 我的生字本',"page('notebook')")+
      btn(reading?'輸入英文單字或片語':'＋ 收集單字','openWordCard()')+'</div>');
  }
  const passage=root.querySelector('.stone-text,.reading-passage');
  if (reading && passage && !passage.querySelector('.reading-vocabulary-guide')) {
    passage.insertAdjacentHTML('afterbegin','<p class="reading-vocabulary-guide" lang="zh-Hant">點文章中的英文，即可加入生字本。</p>');
  }
  const nodes=new Set();
  for (const container of root.querySelectorAll('.stone-text,.reading-passage,.question,.feedback,.inferno-work h2,.inferno-feedback,.word-origin,article.panel p,td')) {
    const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node=walker.currentNode;
      if (!node.parentElement.closest('button,a,input,textarea,select,.collect-word,.reading-vocabulary-guide,script,style') &&
          /[a-z]/i.test(node.textContent)) nodes.add(node);
    }
  }
  const defaultContext=reading || currentWordContext();
  for (const node of nodes) {
    const text=node.textContent;
    const fragment=document.createDocumentFragment();
    let offset=0;
    for (const match of text.matchAll(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g)) {
      const word=match[0], start=match.index, end=start+word.length;
      if (word.length===1 && !reading) continue;
      fragment.appendChild(document.createTextNode(text.slice(offset,start)));
      const span=document.createElement('span');
      span.className='collect-word';
      span.textContent=word;
      span.tabIndex=0;
      span.setAttribute('role','button');
      span.setAttribute('aria-label','收藏單字 '+word);
      span.onclick=()=>openWordCard(word,{...defaultContext,text:wordExcerpt(text,start,end)});
      span.onkeydown=event=>{
        if (event.key==='Enter' || event.key===' ') {
          event.preventDefault();
          span.onclick();
        }
      };
      fragment.appendChild(span);
      offset=end;
    }
    if (offset===0) continue;
    fragment.appendChild(document.createTextNode(text.slice(offset)));
    node.replaceWith(fragment);
  }
}
const notebookHealth=healthMenu;healthMenu=function(){notebookHealth();$('#app').insertAdjacentHTML('afterbegin','<section class="panel"><h2>⭐ 我的生字本</h2>'+btn('查看收藏與練習安排',"page('notebook')",'primary')+'</section>');decorateNotebook()};
const notebookMap=map;map=function(){notebookMap();$('#app').insertAdjacentHTML('beforeend','<section class="panel">'+btn('⭐ 我的生字本',"page('notebook')")+'</section>')};
const notebookValidation=valid;valid=function(s){if(!notebookValidation(s))return false;let n=s.wordNotebook;if(!n)return true;return n.version===1&&Array.isArray(n.entries)&&n.entries.length<=10000&&n.entries.every(e=>e&&typeof e.id==='string'&&typeof e.word==='string'&&/^[a-z][a-z' -]{0,59}$/.test(e.word)&&typeof e.meaning==='string'&&e.meaning.length<=250&&typeof e.verified==='boolean'&&typeof e.archived==='boolean'&&typeof e.reduced==='boolean'&&Array.isArray(e.contexts)&&e.contexts.every(c=>typeof c.text==='string'&&c.text.length<=3000&&typeof c.source==='string'))&&Array.isArray(n.lookups)&&n.lookups.every(e=>typeof e.word==='string'&&typeof e.day==='string'&&typeof e.time==='string')};
const notebookReport=parentReport;parentReport=function(d){let r=notebookReport(d);r.text+='\n【自主生字本與彈性題數】\n'+JSON.stringify({collected:notebook().entries.filter(e=>!e.archived).map(e=>({word:e.word,meaning:e.meaning,verified:e.verified,contexts:e.contexts})),lookups:notebook().lookups.filter(e=>e.day===r.date),allocation:initCampaign().wordAllocations||{},note:'查字另記曝光；收藏不算答錯。新單元跨天辨義與拼字覆蓋及正確率達90%時，下一輪新單元5題＋全字庫35題；其餘15＋25。生字本最多5題，包含於40題。未自動同步對話。'})+'\n';return r};
render();

startReading=function(){let c=initCampaign(),d=missionDate();if(c.reading&&!c.reading.complete&&c.reading.phase!=='done'){page('reading');return}if(taskDone('read')){page('readingResult');return}let today=c.readings.filter(r=>r.mission===d),used=new Set(today.map(r=>r.data.id)),weak=new Map();for(let r of c.readings)for(let row of r.rows||[])if(row.correct===false){let tag=r.data.q[row.q]?.tag;if(tag)weak.set(tag,(weak.get(tag)||0)+1)}let attempts=s=>c.readings.filter(r=>r.data.id==='exam-daily:'+s.id).length,score=s=>(s.dailyQ||[]).reduce((n,q)=>n+(weak.get(q.tag)||0),0),pool=EXAM_READINGS.filter(r=>r.dailyQ?.length===5&&!used.has('exam-daily:'+r.id));pool.sort((a,b)=>today.length?score(b)-score(a)||attempts(a)-attempts(b):attempts(a)-attempts(b));let source=pool[0];if(!source){note('目前可用閱讀題庫不足，請補充教材。');return}c.reading={id:crypto.randomUUID(),date:date(),mission:d,data:schoolReadingData(source),pos:0,phase:'answer',rows:[],hints:[],repairs:[],complete:false,repeated:attempts(source)>0,started:new Date().toISOString(),learningBasis:{selection:today.length?'優先歷史錯誤題型的文章':'優先未讀文章，已讀標複習',weakTags:[...weak.keys()]}};page('reading')};

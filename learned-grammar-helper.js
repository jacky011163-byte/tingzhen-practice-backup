'use strict';
// Candidate edition, isolated until the parent approves this exact release.
const learnedGrammarById=new Map(LEARNED_GRAMMAR.questions.map(q=>[q.id,q]));
for(const q of LEARNED_GRAMMAR.questions)if(!EXAM_QUESTIONS.some(x=>x.id===q.id))EXAM_QUESTIONS.push(q);
const learnedExamQuestion=examQuestion;examQuestion=function(q,scope='review'){if(!learnedGrammarById.has(q.id))return learnedExamQuestion(q,scope);return [q.stem,shuffled(q.options),q.answer,q.explain,q.id,'grammar',null,scope,{source:q.source,page:q.page,unit:q.unit,skill:q.skill,origin:q.origin,reference:LEARNED_GRAMMAR.sources.find(s=>s.id===q.source).name+'｜PDF第'+q.page+'頁｜'+q.number,learnedGrammar:true}]};
const learnedReviewSkill=reviewSkill;reviewSkill=function(q){return learnedGrammarById.get(q?.[4])?.skill||learnedReviewSkill(q)};
const learnedGuide=examBasicGuide;examBasicGuide=function(q){return learnedGrammarById.get(q?.[4])?.guide||learnedGuide(q)};
// Existing policyGrammarItems now includes these candidates; original daily totals,
// 15/15 allocation, due filtering and active-round snapshots remain unchanged.
const learnedCandidates=examGrammarCandidates;examGrammarCandidates=function(){return [...new Map([...learnedCandidates(),...LEARNED_GRAMMAR.questions.map(q=>examQuestion(q)).filter(grammarQuestionDue)].map(q=>[q[0],q])).values()]};
const HELPER_RULES={
 help:{topic:'help後面的動詞',rule:'help＋人＋原形動詞，或help＋人＋to＋原形，兩種都可能正確。',example:'I helped Mom wash the car. / I helped Mom to wash the car.',limit:'若選項同時有這兩種合法形式，需補語境或列待核，不硬判其中一種錯。'},
 sensory:{topic:'感官動詞',rule:'看見／聽見＋人＋原形，常著重整個動作；＋V-ing常著重動作進行中的片段。',example:'I saw Ben cross the road. / I saw Ben crossing the road.',limit:'原形和V-ing都可能合法，要看題目語境；不能背成只有原形。'},
 causative:{topic:'主動使役句',rule:'主動句make／have／let＋人＋原形動詞，先找讓誰做什麼。',example:'Mom lets me play outside.',limit:'此記法不套help、ask或被動使役句。'},
 emotion:{topic:'感到／令人',rule:'-ed表示感到的狀態；-ing表示造成感受的特質。先找感受者及造成感受者。',example:'The game is exciting. I feel excited.',limit:'不能簡化成人一定-ed、物一定-ing；人也可以令人感到某種情緒。'},
 request:{topic:'要求誰做什麼',rule:'ask／tell／want＋人＋to＋原形；要求不做時，把not放在to前。',example:'Dad told me not to run.',limit:'此句型不可直接套用make、let或help。'},
 'make-adjective':{topic:'make＋受詞＋形容詞',rule:'make＋人／物＋形容詞，表示使受詞變成某個狀態。',example:'The news made me happy.',limit:'這裡happy是狀態；若描述動作，要另看使役動詞句型。'},
 linking:{topic:'連綴動詞',rule:'look／sound／smell／taste／feel＋形容詞，說明主詞狀態；＋like時接名詞片語。',example:'The soup smells good. It smells like chicken soup.',limit:'先判斷動詞在本句是連綴用法或實際動作；不是看見look就固定選形容詞。'},
 giving:{topic:'授與動詞',rule:'give／send＋物＋to＋人；buy／make＋物＋for＋人。先看指定動詞和人、物的位置。',example:'I gave a book to Ben. / I made a card for Mom.',limit:'這是本組常用授與用法；make＋受詞＋動作或狀態要另判。'},
 comparison:{topic:'形容詞比較級',rule:'兩者比較常用比較級＋than；as…as中間用原級。短字常加-er，長字多用more。',example:'Ben is taller than Tom. / Amy is as tall as Mia.',limit:'good變better等不規則形式另記；不能每個字都加-er或同時加more和-er。'},
 superlative:{topic:'形容詞最高級',rule:'比較群體中最突出者，常用the＋最高級；短字常加-est，長字多用most。',example:'Ben is the tallest of the three boys.',limit:'先確認比較範圍；good變best等不規則形式不能直接加-est。'},
 spend:{topic:'花費句型',rule:'人spend時間／金錢＋V-ing或on名詞；It takes人時間to V；物cost人金錢。',example:'I spent an hour reading. / It took me an hour to read.',limit:'先找主詞和花費的是時間還是金錢；不把spend、take、cost當成可直接互換。'},
 transport:{topic:'交通與問路',rule:'by＋交通工具；take＋a／the＋交通工具；步行用on foot。到一般地點用get to，但home／here／there不加to。',example:'I go to school by bus. / I take a bus to school.',limit:'on the bus、in a car是不同搭配；先讀完整句，不只看交通工具。'}
};
HELPER_RULES.equality={topic:'一樣的程度：as…as',rule:'表示兩者程度相同時，用as＋形容詞或副詞原級＋as；先看空格修飾狀態還是動作。',example:'Ben is as tall as Tom. / Amy runs as fast as Mia.',limit:'比較數量時另用as much／many＋名詞＋as；不要把比較級放在這裡。'};
HELPER_RULES.quantity={topic:'數量比較',rule:'先判斷名詞：可數複數常搭配many，不可數的量常搭配much；相同量可用as many／much＋名詞＋as，最多可用the most＋名詞。',example:'I drink as much water as Ben. / Amy has the most books.',limit:'本句coffee指飲料的量；若指幾杯咖啡，會有不同的可數用法。多空格題還要逐一檢查其他動詞。'};
HELPER_RULES['comparison-mixed']={topic:'比較級與最高級整合',rule:'比較兩者常用比較級＋than；群體中最突出者用最高級。序數＋最高級可表示第二高、第三大等排名。',example:'Ben is the second tallest boy. Only Tom is taller than Ben.',limit:'依每個空格各自的比較對象判斷，不因同一題就全部填相同級別。'};
HELPER_RULES['adverb-superlative']={topic:'副詞最高級',rule:'比較群體中誰做得最突出，修飾動作要用副詞最高級；well變best，carefully變most carefully。',example:'Amy sings the best of the three children.',limit:'副詞最高級前的the在某些句型可省略，不出沒有足夠語境卻硬分兩者正誤的題。'};
HELPER_RULES['emotion-preposition']={topic:'情緒形容詞與介系詞',rule:'先看整組搭配及意思，例如be interested in對…有興趣、be excited about對…感到興奮；本題介系詞依原句核對。',example:'I am interested in music.',limit:'不能把所有情緒形容詞都接相同介系詞；同一形容詞在不同意思下也可能有其他搭配。'};
function helperLesson(q){
 let raw=learnedGrammarById.get(q?.[4])||EXAM_QUESTIONS.find(x=>x.id===q?.[4]),skill=raw?.skill||reviewSkill(q),t=q?.[3]||'',stem=q?.[0]||'';
 if(LEARNED_GRAMMAR.guides[skill])return {key:skill,...LEARNED_GRAMMAR.guides[skill],clue:raw?.clue};
 // A shared topic title may name several rules. Never use it as proof of the
 // particular rule tested here (e.g. a let question inside "使役與help").
 let key=skill==='help'||/\bhelp(?:ed|s)?\b/i.test(stem)&&!/\b(?:wants?|needs?)\s+help\b/i.test(stem)?'help':
 skill==='make-adjective'||/make.+形容詞/.test(t)?'make-adjective':
 skill==='emotion-preposition'?'emotion-preposition':
 skill==='sensory'||/感官動詞/.test(t)?'sensory':
 skill==='causative'||/使役/.test(t)?'causative':
 skill==='request'||/not to|ask.+to|tell.+to|want.+人/i.test(t)?'request':
 skill==='emotion'||/感到|令人|情緒形容詞/.test(t)?'emotion':
 skill==='linking'||/連綴/.test(t)?'linking':
 /授與|授予/.test(t)?'giving':
 /spend|take.+時間|cost|花費/i.test(t)?'spend':
 skill==='u31-transport'||/交通|問路/.test(t)?'transport':
 /不可數量|as much|as many|最多用most/i.test(t)?'quantity':
 /最高級/.test(t)&&/比較級/.test(t)?'comparison-mixed':
 /as.{0,20}(?:原級|原形)|as＋形容詞原級/.test(t)?'equality':
 /副詞/.test(t)&&/最高級/.test(t)?'adverb-superlative':
 /副詞/.test(t)&&/比較級/.test(t)?'learned-adverb':
 /最高級/.test(t)?'superlative':
 /比較級/.test(t)?'comparison':
 /動名詞|介系詞.+ing/.test(t)?'learned-gerund':
 /不定詞/.test(t)?'learned-infinitive':
 /because/.test(t)?'learned-reason':/although/.test(t)?'learned-contrast':null;
 return key?{key,...(HELPER_RULES[key]||LEARNED_GRAMMAR.guides[key])}:{key:'question:'+q?.[4]+':'+q?.[0],topic:raw?.topic||'這一題的句型',rule:t||'先對照題目提供的條件與答案。',example:null,limit:'這題先依原解析核對；缺少足夠語境時保留待核，不另外猜測規則。'};
}
const HELPER_MEMORY={
  help:'help 後面，to 有時可留也可省。',
  sensory:'看完整動作用原形，看到正在做常用 -ing。',
  causative:'使役三兄弟 make、have、let，主動句裡接原形。',
  emotion:'感到用 -ed，令人用 -ing。',
  request:'ask、tell、want，接人再接 to；叫人別做，not 放在 to 前。',
  'make-adjective':'make 讓人「變怎樣」，後面用形容詞。',
  linking:'說「看起來怎樣」，用形容詞；說「像什麼」，用 like 加名詞。',
  giving:'送東西看送到誰（to），替人做東西看為誰（for）。',
  comparison:'兩者比高低，先找 than；一樣高，夾在 as…as 中間用原級。',
  superlative:'從一群找「最」，想 the 加最高級。',
  spend:'人 spend，物 cost；花多少時間做事，可用 It takes。',
  transport:'by bus 是方式，take a bus 是動作，走路是 on foot。',
  equality:'兩個 as 像夾子，中間夾原級。',
  quantity:'一本一本數用 many，一整份的量用 much。',
  'comparison-mixed':'比兩者找 than，比一群找「最」，第幾名再加序數。',
  'adverb-superlative':'問誰「做得最好」，最高級修飾的是動作。',
  'emotion-preposition':'情緒詞和介系詞成對背：interested in、excited about。',
  'learned-adverb':'問「怎麼做」，先找動作，再判斷用哪個副詞。',
  'learned-giving':'先找物品與對象，再看動詞要搭 to 還是 for。',
  'learned-linking':'描述主詞看起來怎樣，先想形容詞。',
  'learned-gerund':'介系詞後如果要放動作，想 V-ing。',
  'learned-infinitive':'看到 to 加原形，先看它在句子裡做什麼。',
  'learned-reason':'問「為什麼」，because 後面給原因。',
  'learned-contrast':'although 先讓一步，主句說重點。',
  'learned-if':'if 提出條件，主句說結果。',
  'learned-weather':'先看要說有什麼天氣，還是天氣怎麼樣。'
};
function helperMemory(q,lesson){
  if(q[8]?.skill==='u32-one'||/^u32-one-/.test(q[4]||'')){
    return {memory:'替一個同類事物用 one，替多個用 ones。',
      rule:'先找前文的可數名詞，再看這裡代替一個還是多個。',
      example:'These pens are blue. I want a red one. / I want two red ones.'};
  }
  const memory=Object.hasOwn(HELPER_MEMORY,lesson.key)?HELPER_MEMORY[lesson.key]:null;
  return memory?{memory,rule:lesson.rule,example:lesson.example}:null;
}
function helperMemoryCard(q,lesson){
  const tip=helperMemory(q,lesson);
  if(!tip) return '';
  return '<section class="grammar-helper-memory"><h3>一句記法</h3><p class="grammar-helper-memory-line">'+E(tip.memory)+'</p>'+
    '<p>'+E(tip.rule)+'</p>'+(tip.example?'<p class="grammar-helper-memory-example">'+E(tip.example)+'</p>':'')+'</section>';
}
function helperSprite(){return '<svg class="grammar-helper-avatar" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><ellipse cx="25" cy="52" rx="18" ry="26" fill="#d3e8d8" transform="rotate(-25 25 52)"/><ellipse cx="75" cy="52" rx="18" ry="26" fill="#d3e8d8" transform="rotate(25 75 52)"/><path d="M25 94Q29 57 50 57Q71 57 75 94" fill="#436b50"/><circle cx="50" cy="37" r="23" fill="#f4d8b7"/><path d="M26 33Q24 7 50 9Q76 8 74 34Q58 31 49 19Q40 32 26 33" fill="#34503b"/><circle cx="42" cy="38" r="2.2" fill="#284a3b"/><circle cx="58" cy="38" r="2.2" fill="#284a3b"/><path d="M45 47Q50 52 55 47" fill="none" stroke="#8d5946" stroke-width="2.5" stroke-linecap="round"/><path d="M47 13Q37 -1 60 4Q58 15 47 13" fill="#7da86c"/><path d="M29 70L49 77L70 68L70 90L49 98L29 91Z" fill="#fff7dd" stroke="#a68b51" stroke-width="2"/><path d="M49 77V98" stroke="#a68b51" stroke-width="2"/></svg>'}
const learnedHelperBase=examHelper;examHelper=function(explain,expected,q=null,row=null){if(!q||q[5]&&q[5]!=='grammar')return learnedHelperBase(explain,expected);let d=helperLesson(q),memoryCard=helperMemoryCard(q,d),wrong=row?.answer,fill=q[0],parts=String(expected).split(/\s*[;；]\s*/),blanks=fill.match(/_+/g)||[];if(blanks.length===parts.length&&!/Choose|Which sentence/i.test(fill)){let i=0;fill=fill.replace(/_+/g,()=>parts[i++])}else fill='正確答案：'+expected;return '<aside class="panel grammar-helper" aria-label="文法小幫手教學"><div class="grammar-helper-heading">'+helperSprite()+'<div><span class="grammar-helper-eyebrow">森林小幫手 · 一次弄懂一個考點</span><h2>一起找出關鍵</h2><p>'+E(d.topic)+'</p></div></div>'+memoryCard+'<ol class="grammar-helper-steps"><li><h3>找關鍵</h3><p>'+E(d.clue||explain)+'</p></li>'+(memoryCard?'':'<li><h3>記住句型</h3><p>'+E(d.rule)+'</p></li>')+'<li><h3>放回題目讀一遍</h3><p class="grammar-helper-sentence">'+E(fill)+'</p></li></ol><details class="grammar-helper-detail" open><summary>看看剛才的選擇</summary><p>你剛才選：<b>'+E(wrong??'本回選項未提供')+'</b></p><p>本題答案：<b>'+E(expected)+'</b></p><p>'+E(explain)+'</p></details><details class="grammar-helper-detail"><summary>'+(memoryCard?'什麼時候用這個記法':'再看一個例句與適用範圍')+'</summary>'+(!memoryCard&&d.example?'<p class="grammar-helper-sentence">'+E(d.example)+'</p>':'')+'<p>'+E(d.limit)+'</p></details><p class="grammar-helper-footer">看懂後再試一次。原來的錯誤會保留；訂正不增加題數，也不補高首次作答成績。</p></aside>'};
// Track only newly displayed feedback, after the original answer/event is recorded.
// The first wrong answer remains pre-feedback evidence; later same-family answers
// on this date are conservatively marked exposed. Rendering the card is pure.
function helperPriorExposure(q){let key=helperLesson(q).key;return (S.helperTeachingHistory||[]).some(e=>e.day===date()&&e.key===key)}
function rememberHelperTeaching(q,event){S.helperTeachingHistory=S.helperTeachingHistory||[];let key=helperLesson(q).key;if(!S.helperTeachingHistory.some(e=>e.day===date()&&e.key===key))S.helperTeachingHistory.push({day:date(),key,question:q[4]||q[0],afterAnswerEvent:event,time:new Date().toISOString(),source:'錯題小幫手已顯示，是否實際閱讀未知'});}
let helperAnswerRecording=false;
const learnedAnswer=answer;answer=function(i){let a=S.active,q=a&&questions(a)[a.pos],n=a?.rows.length,grammar=a?.zone===0,prior=grammar&&q&&helperPriorExposure(q);helperAnswerRecording=true;try{learnedAnswer(i)}finally{helperAnswerRecording=false}if(!grammar||!q||a.rows.length===n)return;let row=a.rows.at(-1),event=reviewStore().events.find(e=>e.id===a.id+':'+row.q);if(prior){row.teachingExposure=true;row.helperExposure=true;if(event){event.independent=false;event.teachingExposure=true;event.exposure='同日小幫手已顯示同考點教學，不列首次獨立';}}if(!row.correct)rememberHelperTeaching(q,a.id+':'+row.q);save()};
const learnedTowerAnswer=towerAnswer;towerAnswer=function(i){let r=expansionState().tower.active,q=r?.questions[r.pos],n=r?.rows.length;learnedTowerAnswer(i);if(r&&q&&r.rows.length>n&&!r.rows.at(-1).correct){rememberHelperTeaching(q,r.id+':'+r.rows.at(-1).q);save()}};
function startLearnedTopic(topic){let pool=policyGrammarItems().filter(q=>LEARNED_GRAMMAR.taughtUnits.includes(q.unit)&&q.topic===topic),wrong=new Set(englishWrongPool().filter(e=>e.kind==='grammar').map(e=>e.q[0])),qs=shuffled(pool).sort((a,b)=>Number(wrong.has(b.stem))-Number(wrong.has(a.stem))).slice(0,20).map(q=>examQuestion(q));if(!qs.length)return;switchStudy('learned-topic:'+topic,()=>{S.active={id:crypto.randomUUID(),date:date(),started:new Date().toISOString(),zone:0,pos:0,rows:[],hint:false,revealed:false,waiting:false,questionSet:qs,lessonTitle:'已學文法複習｜'+topic};page('quest')})}
function learnedGrammarScreen(){let groups=[...new Set(policyGrammarItems().filter(q=>LEARNED_GRAMMAR.taughtUnits.includes(q.unit)).map(q=>q.topic))];$('#app').innerHTML='<section class="panel"><h1>已學文法複習庫</h1><p>選一個考點開始；錯題和到期回測優先。已上課不等於已熟練。</p>'+btn('回冒險地圖',"page('map')")+'</section><div class="grid">'+groups.map(t=>'<article class="panel"><h2>'+E(t)+'</h2><p>'+policyGrammarItems().filter(q=>q.topic===t).length+'題</p>'+btn('練這個考點',"startLearnedTopic('"+E(t)+"')",'primary')+'</article>').join('')+'</div>'}


const learnedRender=render;render=function(){if(view==='learnedGrammar'){save();learnedGrammarScreen();return}learnedRender()};
// Keep the detailed card beside the question and before Retry, replacing the
// older duplicate feedback box. Read-only VM DOM stubs simply skip placement.
const learnedQuest=quest;quest=function(){learnedQuest();let a=S.active;if(a?.zone!==0||!a.waiting||a.rows.at(-1)?.correct!==false)return;let card=document.querySelector('#app .grammar-helper'),feedback=document.querySelector('#app .quest .feedback');if(card&&feedback&&typeof feedback.replaceWith==='function')feedback.replaceWith(card);if(!helperAnswerRecording){rememberHelperTeaching(questions(a)[a.pos],a.id+':'+a.rows.at(-1).q);save()}};
render();

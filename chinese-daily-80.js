'use strict';
// Policy changes only new plans. All historical question snapshots and evidence remain intact.
function cn80Category(q){return q.practiceArea==='correction'?'改錯字':q.passageId?'閱讀':q.group==='usage'?'新單元用語':['成語實用','成語用法','詞義理解'].includes(q.skill)?'成語應用':'形音義'}
function cn80Pool(){return [...new Map([...CN40_BANK,...CN_PRACTICE_BANK,...CN40_PASSAGES.flatMap(p=>p.questions)].filter(q=>q&&q.opts?.length===4&&new Set(q.opts).size===4&&q.opts.filter(o=>o===q.ans).length===1&&q.source&&q.explain&&!q.concept?.includes('雁行失序')).map(q=>[q.id,q])).values()]}
function cn80Select(){
 let history=cn40First(),pool=cn80Pool(),count=new Map(),chosen=[],families=new Set(),passages=new Set();
 const previousDay=history.filter(r=>r.day<date()).at(-1)?.day;
 const previousMisses=new Set(history.filter(r=>r.day===previousDay&&r.correct===false).map(r=>r.question.concept));
 let score=q=>{let r=cn40Review(q.concept),seen=history.filter(x=>x.question.id===q.id).length,read=q.passageId&&history.some(x=>x.question.passageId===q.passageId);return (r.due?-100:r.failed?-45:0)-(previousMisses.has(q.concept)?20:0)+(seen?25+seen*3:0)+(read?15:0)+(q.group==='oldpool'?4:0)+(['usage','shape','newread'].includes(q.group)?-12:0)};
 pool=pool.map((q,i)=>({...q,_rank:score(q),_tie:Math.random()})).sort((a,b)=>a._rank-b._rank||a._tie-b._tie);
 // Cover the available routes, then choose by review need, exposure and current category load.
 while(chosen.length<80){let available=pool.filter(q=>!families.has(cn40Family(q)));if(!available.length)break;
 available.sort((a,b)=>{let rank=q=>q._rank+(count.get(cn80Category(q))||0)*8+(q.passageId&&passages.has(q.passageId)?-3:0);return rank(a)-rank(b)||a._tie-b._tie});
 let q=available[0],cat=cn80Category(q),review=cn40Review(q.concept);families.add(cn40Family(q));if(q.passageId)passages.add(q.passageId);count.set(cat,(count.get(cat)||0)+1);let {_rank,_tie,...clean}=q;chosen.push({...clean,dailyCategory:cat,scheduledProbe:review.due,reviewStage:review.unseen?'待初測／來源改編':review.due?'到期跨日回測':'已練考點換情境；曝光另記'});
 }
 return chosen.map((q,i)=>cn40QuestionSnapshot(q,'mixed:'+i));
}
function cn80Plan(d=missionDate(new Date())){let s=cn40Store();s.current=d;let key=d+':80';if(!s.plans[key]){let qs=cn80Select();s.plans[key]={id:crypto.randomUUID(),mission:d,created:new Date().toISOString(),curriculum:30,policy:80,tasks:{},questions:{mixed:qs},sourcePolicy:'專案教材／已核對教育部辭典；自編題非教育部原題',shortage:Math.max(0,80-qs.length)}}return s.plans[key]}
const cn80StartBase=cn40Start;cn40Start=function(k,id){let p=id?cn40GetPlan(id):cn80Plan();if([60,80].includes(p?.policy))k='mixed';cn80StartBase(k,p?.id)};
function cn80Total(p){return cn40Tasks(p).reduce((n,t)=>n+t[2],0)}
function cn80Progress(p){return cn40Tasks(p).reduce((n,[k])=>n+cn40Count(p,k),0)}
cnDailyScreen=function(){let p=cn80Plan(),r=cn40Run(p,'mixed'),n=cn80Progress(p),cats=Object.entries(p.questions.mixed.reduce((a,q)=>(a[q.dailyCategory]=(a[q.dailyCategory]||0)+1,a),{}));$('#app').innerHTML='<section class="cn-scroll"><small>MIDDLE EARTH · DAILY CHINESE</small><h1>每日國文80題卷軸</h1><p>任務日 '+E(p.mission)+' · <b>'+n+' / 80題</b> · 單元30</p><article class="cn-scroll-task"><div><h2>今日混合卷軸</h2><p>'+n+' / 80題 · '+(r?.complete?'已完成':'可暫停接續')+'</p><progress value="'+n+'" max="80"></progress><p>'+cn40Stats(r)+'</p><p>完成獎勵：11寶石＋10金幣</p></div>'+btn(r?.complete?'已完成':r?'繼續卷軸 →':'展開卷軸 →',"cn40Start('mixed')",'primary')+'</article>'+(p.shortage?'<aside class="feedback">可核對題庫不足80個不同考點，尚缺'+p.shortage+'題；不以重複原題補足，暫停啟動。</aside>':'')+(cn40Complete(p)?cn40Buddy(p):'<aside class="feedback">🧚 可隨時暫停。完成80題與訂正後，語文、閱讀各可自選6題；每份4寶石＋10金幣。</aside>')+'<details class="panel"><summary>教材與教育部查核來源</summary><p>教材依專案來源的單元29、30及既有弱點摘要；藍紅筆僅為回測線索，不一律視為原答錯誤。形音義、成語與改錯字使用已核對教材考點，並可引用教育部辭典。題目是教學改編，不冒充教育部原題。未匯入的資料夾檔案不宣稱已同步。</p><p><a href="https://dict.concised.moe.edu.tw/" target="_blank" rel="noopener">國語辭典簡編本</a> · <a href="https://dict.mini.moe.edu.tw/" target="_blank" rel="noopener">國語小字典</a> · <a href="https://dict.idioms.moe.edu.tw/" target="_blank" rel="noopener">成語典</a></p><p>每題解說保留來源；雁行失序疑義題維持停用。已讀文章、原題重練另記，不算全新獨立證據。</p></details><details class="panel"><summary>歷史卷軸與舊版40題（原樣保留）</summary>'+Object.values(cn40Store().plans).filter(x=>x.id!==p.id).map(x=>'<p>'+E(x.mission)+' · '+(x.policy===80?'80':'40')+'題 · '+cn80Progress(x)+'/'+cn80Total(x)+' '+cn40Tasks(x).map(([k,t])=>btn('接續／查看 '+t,"cn40Start('"+k+"','"+x.id+"')")).join('')+'</p>').join('')+'</details>'+cn40LegacyPanel()+'<div class="actions">'+btn('返回中土世界',"page('middleEarth')")+btn('下載國文全部紀錄','cnDailyExport()')+'</div></section>';save()};
// Author-created meaning/context variants, checked against the named official entries.
cnPracticePair('words','削足適履','成語實用','單元29考點＋教育部成語典核對；自編題','https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=-875&la=0&webMd=1','判斷是否為了遷就不合理限制而犧牲原本需求。','削足適履比喻勉強遷就不合適的規格或條件。',[
 ['班長為了塞進舊表格，刪去活動最重要的安全說明。哪個成語最適合提醒他？',['削足適履','見義勇為','水到渠成','喜出望外'],'削足適履'],
 ['哪個做法最符合「削足適履」的意思？',['為配合過時規定而刪掉必要功能','依照實際需求修正規定','發現危險後先停止活動','認真練習後逐漸進步'],'為配合過時規定而刪掉必要功能']]);
cnPracticePair('forest','小心翼翼詞義','字義','單元30＋教育部國語辭典簡編本核對；自編題','https://dict.concised.moe.edu.tw/dictView.jsp?ID=27021','觀察動作是否謹慎。','小心翼翼形容十分謹慎，不敢疏忽。',[
 ['小羽捧著易碎的陶杯，放慢腳步避開人群。「小心翼翼」用來形容什麼？',['謹慎不敢疏忽','迫不及待炫耀','故意拖延工作','大聲催促別人'],'謹慎不敢疏忽']]);
render();

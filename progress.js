'use strict';
// Each learning activity owns its own resumable first-attempt record.
function progressStore(){if(!S.areaProgress)S.areaProgress={version:1,sessions:{}};return S.areaProgress.sessions}
function studyKey(a){if(a.activityKey)return a.activityKey;if(a.mission)return 'daily:'+a.mission+':'+a.task;if(a.book)return 'book:'+a.book;if(a.zone===0)return 'lesson:'+(a.lesson??0);if(a.zone===1&&a.pool)return 'words:'+a.pool+':'+a.mode;return 'zone:'+a.zone}
let studyDepth=0;
function switchStudy(key,launch){if(studyDepth)return launch();let store=progressStore();if(S.active){let old=studyKey(S.active);S.active.activityKey=old;store[old]=S.active;S.active=null}if(store[key]){S.active=store[key];delete store[key];page('quest');return}studyDepth++;let c=initCampaign(),reading=c.reading;if(key!=='reading'&&!key.endsWith(':read'))c.reading=null;try{launch();if(S.active)S.active.activityKey=key}finally{if(!c.reading)c.reading=reading;studyDepth--;save()}}
// Combat, tower and reading keep their own active records; they no longer lock other zones.
busy=function(){return false};towerBusy=function(){return false};
startZone=function(i){if(!Number.isInteger(i)||i<0||i>2)return;switchStudy('zone:'+i,()=>{S.active={id:crypto.randomUUID(),date:date(),started:new Date().toISOString(),zone:i,pos:0,rows:[],hint:false,revealed:false,waiting:false};page('quest')})};
enter=function(i){if(i===0){$('#app').innerHTML=forestPaths();save();return}if(i===1){healthMenu();return}startZone(i)};
const separateLesson=startLesson;startLesson=function(j){if(!L[j])return;switchStudy('lesson:'+j,()=>separateLesson(j))};
const separateWords=startWords;startWords=function(mode){let pool=$('#pool').value;switchStudy('words:'+pool+':'+mode,()=>separateWords(mode))};
const separateTask=startTask;startTask=function(k){switchStudy('daily:'+missionDate()+':'+k,()=>separateTask(k))};
const separateBook=testTome;testTome=function(id){switchStudy('book:'+id,()=>separateBook(id))};
const separateReading=startReading;startReading=function(mission=false){switchStudy('reading',()=>separateReading(mission))};
const separateTower=startTower;startTower=function(f,m){switchStudy('tower',()=>separateTower(f,m))};
const separateInferno=startInferno;startInferno=function(stage){switchStudy('inferno',()=>separateInferno(stage))};
const separateDaySessions=daySessions;daySessions=function(d=missionDate()){let rows=new Map(separateDaySessions(d).map(s=>[s.id,s]));for(let s of Object.values(progressStore()))if(s.mission===d)rows.set(s.id,s);return [...rows.values()]};
const separateFinish=finish;finish=function(complete){let a=S.active;if(a)delete progressStore()[studyKey(a)];separateFinish(complete)};
const separateValid=valid;valid=function(s){if(!separateValid(s))return false;if(!s.areaProgress)return true;let p=s.areaProgress;return p.version===1&&p.sessions&&typeof p.sessions==='object'&&!Array.isArray(p.sessions)&&Object.values(p.sessions).every(a=>separateValid({...s,active:a,areaProgress:undefined}))};
videoPanel=function(){return ''};dailyDelivery=function(){dailyTXT()};
const separateArchive=archive;archive=function(){separateArchive();$('#app').insertAdjacentHTML('beforeend','<section class="panel"><h2>各區暫存進度</h2><p>切換區域會保留原題與作答；回到同一活動即可繼續。</p>'+Object.values(progressStore()).map(a=>'<div class="record"><span>'+E(Z[a.zone].name+lessonName(a))+' · '+stat(a)[0].length+'/'+questions(a).length+'題</span></div>').join('')+'</section>')};
progressStore();render();

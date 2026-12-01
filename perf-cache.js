// 效能快取：國文作答紀錄變多後，閱讀藏書閣等選單會重複重算 cn40First()／date() 上萬次，
// 造成點了沒反應（頁面卡住）。這裡只在同一次同步操作內重用結果，並以紀錄筆數指紋防止讀到舊資料。
(function(){
  const baseDate=date;let dateAt=0,dateVal='';
  date=function(){const now=Date.now();if(now-dateAt>1000||!dateVal){dateVal=baseDate();dateAt=now}return dateVal};
  const baseFirst=cn40First;let cache=null,key='',pending=false;
  const sig=()=>{const runs=cn40Runs();let s=runs.length+'|';for(const r of runs)s+=r.id+':'+(r.rows?r.rows.length:0)+':'+(r.questions?r.questions.length:0)+';';return s};
  cn40First=function(){const k=sig();if(cache&&k===key)return cache.slice();cache=baseFirst();key=k;
    if(!pending){pending=true;setTimeout(()=>{cache=null;key='';pending=false},0)}return cache.slice()};
})();

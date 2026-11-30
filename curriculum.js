'use strict';
// Original items aligned to Appendix 6, not copied textbook or examination items.
// Each row: grade, target, teaching rule, basic / application / integrated item.
// {n} is a singular person's name; {p} is a plural pair; {o} is a plural object.
const TOWER_SOURCE='https://stv.naer.edu.tw/data/course_outline/pta_18518_3555074_59836.pdf';
const TOWER_DATA=[
[7,'be動詞','I用am；單數用is；複數與you用are。',
['{n} ___ a student.','is','are','am','be'],['{p} ___ not at home.','are','is','am','be'],['{n} and I ___ ready, but the teacher ___ not.','are / is','is / are','am / is','are / are']],
[7,'人稱與受格代名詞','主詞用主格，動詞或介系詞後用受格。',
['Please help ___.（我們）','us','we','our','ours'],['{n} is kind. Everyone likes ___.（男孩）','him','he','his','himself'],['{p} are my friends. I sit with ___ and ___ help me.','them / they','they / them','their / they','them / their']],
[7,'所有格與反身代名詞','所有格接名詞；所有格代名詞獨立使用；反身表示自己。',
['This is ___ book.（我的）','my','mine','me','myself'],['That bag belongs to {n}. It is ___.（女孩）','hers','her','she','herself'],['{n} made the card without help. She made it by ___; the card is ___.','herself / hers','her / her','hers / herself','herself / her']],
[7,'名詞單複數與可數性','數量詞與名詞可數性要一致。water不可數。',
['{n} has two ___.','books','book','a book','booking'],['{n} needs a glass of ___, not a cup of tea.','water','waters','a water','many water'],['{n} has three ___ and some ___ for lunch.','sandwiches / milk','sandwich / milks','sandwiches / milks','sandwich / milk']],
[7,'冠詞與指示詞','a/an看下一個字的發音；this/that單數，these/those複數。',
['{n} eats ___ apple.','an','a','these','those'],['___ are {n}’s books over there.','Those','That','This','A'],['{n} has ___ umbrella. ___ umbrella is blue.','an / The','a / The','the / An','an / These']],
[7,'數量詞與序數','many接可數複數，much接不可數；序數表示順序。',
['How ___ books does {n} have?','many','much','any','a'],['{n} is number 3 in line: the ___ person.','third','three','thirteen','thirty'],['{n} has little money, but ___ friends; all ___ them are kind.','many / of','much / of','many / for','much / for']],
[7,'現在簡單式','習慣動作用現在式；第三人稱單數注意動詞變化。',
['{n} ___ to school every day.','walks','walk','walking','to walk'],['{p} ___ breakfast at seven every morning.','eat','eats','eating','is eating'],['{n} ___ English every day, but {p} ___ only on Mondays.','studies / study','study / studies','studies / studies','study / study']],
[7,'do/does否定與問句','do/does承擔變化，後面接動詞原形。',
['{n} doesn’t ___ coffee.','drink','drinks','drank','drinking'],['___ {n} like music?（主詞是單數）','Does','Do','Is','Are'],['Does {n} ___ tennis? No, she ___ play tennis.','play / doesn’t','plays / doesn’t','play / don’t','plays / isn’t']],
[7,'WH問句','疑問詞要配合所問資訊：人、地方、時間、原因、方式。',
['___ is {n}? At school.','Where','Who','When','Why'],['___ does {n} get up? At six.','What time','How many','Which','Who'],['___ does {n} walk to school? Because it is close. ___ does it take? Ten minutes.','Why / How long','Where / How many','When / How much','How / Who']],
[7,'祈使句與情態助動詞','祈使句與can/should等助動詞後接原形。',
['Please ___ the door, {n}.','open','opens','opened','opening'],['{n} can ___, but cannot drive.','swim','swims','swimming','to swim'],['{n}, ___ run here. You should ___ slowly.','don’t / walk','doesn’t / walks','not / walking','don’t / to walk']],
[7,'場所與時間介系詞','at接時間點，on接日期／星期，in接月份等；場所介系詞依位置。',
['{n} gets up ___ seven.','at','on','in','to'],['{n} has class ___ Monday.','on','at','in','under'],['{n} sits ___ Amy and Ben; the class starts ___ 9 a.m. ___ Friday.','between / at / on','among / on / at','between / in / on','under / at / in']],
[7,'there引介句','there is接單數或不可數；there are接複數。',
['There ___ a cat near {n}.','is','are','am','be'],['There ___ three {o} on the table.','are','is','has','have'],['___ there any milk for {n}? No, but there ___ two bottles of juice.','Is / are','Are / is','Is / is','Does / are']],
[7,'頻率副詞','頻率副詞通常在一般動詞前、be動詞後。',
['{n} ___ walks to school.（總是）','always','never','not','no'],['選出正確語序。','{n} is always kind.','{n} always is kindly.','{n} is kind always is.','{n} always kind.'],['選出兩句都正確的一組。','{n} often reads. / {p} are never late.','{n} reads often is. / {p} never are is late.','{n} often read. / {p} is never late.','{n} is often reads. / {p} are late never is.']],
[7,'現在進行式','be＋V-ing表示此刻正在進行的動作。',
['{n} is ___ now.','reading','read','reads','to read'],['Listen! {p} ___ singing.','are','is','do','have'],['Look! {n} ___, but {p} ___ playing.','is studying / aren’t','studies / isn’t','are studying / don’t','is study / aren’t']],
[8,'過去式與did','明確過去時間用過去式；did/didn’t後用原形。',
['{n} ___ home yesterday.','walked','walks','walking','walk'],['Did {n} ___ the book last night?','read','reads','reading','to read'],['{n} ___ to the park yesterday, but didn’t ___ tennis.','went / play','go / played','went / played','goes / plays']],
[8,'過去be動詞','was配單數或I，were配複數與you。',
['{n} ___ at home yesterday.','was','were','is','are'],['{p} ___ not tired last night.','were','was','are','is'],['___ {n} at school yesterday? No, she ___, but her friends ___.','Was / wasn’t / were','Were / weren’t / was','Was / weren’t / was','Is / isn’t / are']],
[8,'未來式','will＋原形；be going to＋原形表示未來。',
['{n} will ___ tomorrow.','come','comes','came','coming'],['{p} are going ___ a movie tomorrow.','to watch','watch','watching','to watching'],['{n} ___ going to visit us tomorrow; she will ___ a cake.','is / bring','are / brings','is / brought','does / bring']],
[8,'過去進行式','was/were＋V-ing表示過去某時正在做的事。',
['{n} was ___ at eight last night.','sleeping','sleep','sleeps','slept'],['{p} ___ reading when the phone rang.','were','was','are','did'],['When {n} arrived yesterday, I ___ and the children ___ outside.','was cooking / were playing','cooked / plays','were cooking / was playing','am cooking / are playing']],
[8,'比較級與原級','兩者比較用比較級＋than；as…as中用原級。',
['{n} is taller ___ me.','than','as','then','to'],['This box is as ___ as {n}’s box.','heavy','heavier','heaviest','more heavy'],['{n}’s bag is ___ than mine, but not as ___ as Amy’s.','bigger / big','big / bigger','biggest / big','bigger / bigger']],
[8,'最高級','三者以上範圍用最高級，注意不規則變化。',
['{n} is the ___ of the three.','tallest','taller','tall','more tall'],['This is the ___ book in {n}’s collection.','most interesting','more interesting','interestinger','interestingest'],['{n} is the ___ player on the team; today was her ___ game ever.','best / best','better / better','good / best','best / better']],
[8,'情態副詞與連綴動詞','動作方式用副詞；連綴動詞後以形容詞描述主詞。',
['{n} sings ___.','beautifully','beautiful','beauty','beautify'],['{n} looks ___ today.','happy','happily','happiness','happierly'],['{n} looked ___ at the noisy children, but the children looked ___.','angrily / happy','angry / happily','angrily / happily','angry / happiness']],
[8,'不定詞','want/decide等後接to V；It is＋形容詞＋to V。',
['{n} wants ___ home.','to go','go','going','goes'],['It is easy for {n} ___ this word.','to read','reading','reads','read'],['{n} decided ___ early because it is important ___ on time.','to leave / to arrive','leaving / arriving','leave / arrive','to leaving / to arrive']],
[8,'動名詞','enjoy及介系詞後用V-ing；V-ing也能當主詞。',
['{n} enjoys ___.','swimming','swim','to swim','swims'],['{n} is good at ___ stories.','writing','write','to write','writes'],['___ is fun for {n}, who is interested in ___ new dishes.','Cooking / trying','Cook / try','To cooking / to try','Cooking / try']],
[8,'時間花費與too…to','It takes＋人＋時間＋to V；too＋形容詞＋to V。',
['It takes {n} ten minutes ___ home.','to walk','walking','walks','walk'],['{n} is too tired ___ more work.','to do','doing','do','does'],['It took {n} an hour ___ home, so she was too tired ___ dinner.','to walk / to cook','walking / cooking','walk / cook','to walking / to cooking']],
[8,'授與動詞','give物to人；buy物for人，也可用give/buy＋人＋物。',
['{n} gave a book ___ me.','to','for','on','at'],['{n} bought a gift ___ her mother.','for','to','at','of'],['{n} sent a letter ___ Amy and bought flowers ___ Ben.','to / for','for / to','to / to','for / for']],
[8,'對等連接詞與too/either','and表添加，but表轉折，so表結果；否定附和用either。',
['{n} was tired, ___ she rested.','so','but','or','because of'],['{n} doesn’t like rain. I don’t, ___.','either','too','also','both'],['{n} not only sings ___ also dances. She was tired, ___ she finished the show.','but / but','and / so','but / because of','or / and']],
[9,'現在完成式','have/has＋過去分詞，與現在有關的經驗或持續狀態。',
['{n} has ___ her work.','finished','finish','finishes','finishing'],['{p} ___ lived here since 2020.','have','has','are','did'],['{n} ___ here for two years and ___ not left yet.','has lived / has','lived / does','has live / has','have lived / have']],
[9,'被動語態','be＋過去分詞；時態由be表示。',
['This book is ___ by {n}.','written','write','wrote','writing'],['The {o} ___ cleaned by {n} yesterday.','were','was','are','is'],['The room ___ by {n} yesterday and will ___ again tomorrow.','was cleaned / be cleaned','is cleaned / clean','was clean / be cleaning','cleaned / be clean']],
[9,'附加問句','肯定主句配否定附加問句；助動詞、主詞與時態要一致。',
['{n} is kind, ___ she?','isn’t','doesn’t','aren’t','don’t'],['{n} didn’t leave, ___ she?','did','didn’t','does','was'],['{n} has finished, ___ she? {p} weren’t late, ___ they?','hasn’t / were','doesn’t / weren’t','has / were','hasn’t / weren’t']],
[9,'情緒分詞形容詞','感到用-ed；令人產生感受用-ing，依語意角色判斷。',
['The game makes {n} feel ___.','excited','exciting','excite','excites'],['{n} tells funny stories. She is an ___ person to talk to.','interesting','interested','interest','interests'],['The ___ story made {n} feel ___.','boring / bored','bored / boring','boring / boring','bored / bored']],
[9,'使役動詞','make/have/let＋受詞＋原形；help可接原形或to V。',
['Mom makes {n} ___ the room.','clean','cleans','to clean','cleaning'],['{n} had the players ___ every day.','practice','practices','to practice','practicing'],['Yesterday {n} made me ___ the dishes and let me ___ early.','wash / leave','washed / left','to wash / to leave','washing / leaving']],
[9,'感官動詞','see/hear/watch＋受詞＋原形可表完整動作；V-ing可表進行片段，兩者皆可能合法。',
['{n} watched me ___ the door.（選項中正確形式）','open','to open','opens','opened'],['{n} heard someone ___ outside.（選項中正確形式）','crying','to cry','cries','cried'],['選出兩個都合法的結構。','{n} saw me dance. / {n} saw me dancing.','{n} saw me to dance. / {n} saw me dances.','{n} heard me sang. / {n} heard me to sing.','{n} watched me opens. / {n} watched me opened.']],
[9,'名詞子句與wh不定詞','間接問句用主詞＋動詞語序；wh＋to V可當受詞。',
['{n} knows ___ I am tired.','that','than','then','to'],['{n} knows where ___.','he lives','does he live','is he live','he living'],['{n} doesn’t know what ___ or where the station ___.','to do / is','do / is','to do / does','doing / are']],
[9,'時間與原因子句','時間子句描述先後；because＋子句。未來時間子句通常用現在式。',
['{n} stayed home ___ she was ill.','because','because of','so','but'],['{n} will call you when she ___.','arrives','will arrive','arrived','arriving'],['{n} will eat after she ___ home, because she ___ hungry.','gets / is','will get / is','gets / does','got / will']],
[9,'if條件句','真實可能條件：if＋現在式，主句可用will＋原形，不含假設語氣。',
['If it rains, {n} will ___ home.','stay','stays','stayed','staying'],['If {n} ___ early tomorrow, we will start on time.','comes','will come','came','coming'],['{n} won’t go out if it ___; if it ___ sunny, she will go walking.','rains / is','will rain / will be','rain / be','rained / was']],
[9,'關係子句','關係代名詞連結名詞與描述；人可用who，事物可用which/that。',
['The girl ___ helps {n} is Amy.','who','which','what','where'],['The book ___ {n} bought is useful.（選項中正確形式）','that','who','what','where'],['The boy ___ knows {n} has a dog ___ can open doors.','who / that','which / who','what / which','who / what']],
[9,'so…that程度子句','so＋形容詞／副詞＋that＋子句，表示程度與結果。',
['{n} is ___ tired that she cannot walk.','so','too','such','enough'],['{n} spoke so quietly ___ no one heard her.','that','to','than','as'],['{n} was ___ busy that she forgot lunch; the work was ___ difficult that she needed help.','so / so','too / too','such / such','so / such']],
[9,'used to與感嘆句','used to＋原形表示過去習慣；How＋形容詞＋主詞＋be!。',
['{n} used to ___ here.','live','lives','lived','living'],['___ kind {n} is!','How','What','What a','How a'],['{n} used to ___ shy. Now she helps everyone. ___ helpful she is!','be / How','is / What','being / How','be / What a']]
];
// Keep unrelated structures on separate floors.
const timeIndex=TOWER_DATA.findIndex(r=>r[1]==='時間花費與too…to');
TOWER_DATA.splice(timeIndex,1,
 [8,'時間花費','It takes＋人＋時間＋to V；人＋spend＋時間＋V-ing。',
 ['It takes {n} ten minutes ___ home.','to walk','walking','walk','walks'],
 ['{n} spends an hour ___ every day.','reading','to read','read','reads'],
 ['It took {n} ten minutes ___ home; she spent an hour ___ dinner.','to walk / cooking','walking / to cook','walk / cook','to walking / cooking']],
 [8,'too…to結構','too＋形容詞＋to V表示太……而無法……。',
 ['{n} is too tired ___ dinner.','to cook','cooking','cook','cooks'],
 ['The box is too heavy for {n} ___ .','to carry','carrying','carry','carries'],
 ['{n} is too young ___, and the road is too dangerous for her ___ alone.','to drive / to cross','driving / crossing','drive / cross','to driving / to crossing']]);
TOWER_DATA[TOWER_DATA.length-1]=[9,'used to過去習慣','used to＋原形描述過去習慣；否定可用did not use to。',
 ['{n} used to ___ here.','live','lives','lived','living'],
 ['{n} didn’t use to ___ coffee.','drink','drank','drinks','drinking'],
 ['{n} used to ___ shy, but she didn’t use to ___ nervous with friends.','be / feel','is / felt','being / feeling','be / feels']];
TOWER_DATA.push([9,'感嘆句','How＋形容詞／副詞＋主詞＋動詞；What＋名詞片語＋主詞＋動詞。',
 ['___ kind {n} is!','How','What','What a','How a'],
 ['___ a beautiful card {n} made!','What','How','What an','How a'],
 ['___ friendly {n} is! ___ an interesting story she told!','How / What','What / How','How a / What','What a / How']]);
const NAMES=['Amy','Ben','Mia','Leo','Lily','Sam','Emma','Jack','Anna','Tom','Nina','Max','Ella','Alex','Ivy','Ryan','Zoe','Luke','Kate','Eric'];
function towerQuestions(floor,mode){
 const row=TOWER_DATA[floor];
 return NAMES.map((n,i)=>{
  const fill=s=>s.replaceAll('{n}',n).replaceAll('{p}',NAMES[(i+1)%20]+' and '+NAMES[(i+3)%20]).replaceAll('{o}',['windows','desks','chairs','cups','plates'][i%5]);
  // Application includes the core form; advanced combines application and integrated patterns.
  let t=row[3+(mode===0?0:mode===1?(i%3===0?0:1):(i%4===0?1:2))];
  let stem=fill(t[0]),answer=fill(t[1]),opts=t.slice(1,mode===0?3:5).map(fill);
  // Basic mode asks positive recognition; negative/correction tasks belong to advanced modes.
  
  // Advanced correction presents the entire erroneous sentence rather than only the slots.
  if(mode===2&&i%3===0&&stem.includes('___')){
   const complete=(sentence,choice)=>{let parts=choice.split(' / '),j=0;return sentence.replace(/___/g,()=>parts[Math.min(j++,parts.length-1)])};
   const wrong=complete(stem,opts[1]);
   stem='選出符合本關文法的修正版：\n錯句：'+wrong;
   opts=opts.map(v=>complete(fill(t[0]),v));answer=opts[0];
  }
  // Subject agreement variations in the first floor genuinely change the answer.
  if(floor===0&&mode<2){let subjects=['I','You','We','They','He','She',n,n+' and I'];let sub=subjects[i%8],be=sub==='I'?'am':['He','She',n].includes(sub)?'is':'are';stem=sub+' ___ '+(i%2?'not ready.':'at home.');opts=mode===0?[be,['am','is','are'].find(x=>x!==be)]:['am','is','are','be'];answer=be;}
  return [stem,shuffled(opts),answer,row[2]+' 本題答案：'+answer,'tower-'+floor+'-'+mode+'-'+i,'grammar'];
 })
}

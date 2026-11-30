'use strict';

const unit32WorksheetSource = '英文單元32練習卷.pdf';
const en31FirstRetestSource = '1123英文單元31複測卷.pdf';
const grammarWorksheetRows = [
  ['32',1,'一2','one','Everyone in our class has a library card. My brother has ___ too.', ['one','ones','them','those'], 'one 指同類中的一張借書證。前面說每人一張，所以用單數。'],
  ['32',1,'一5','one','I see two rabbits. The brown ___ is hiding behind a box.', ['one','ones','it','them'], 'the brown one 指褐色的那一隻，is 也提示是單數。'],
  ['32',1,'一7','amount','Much of the rice ___ still warm.', ['is','are','do','have'], 'rice 在此是不可數名詞。much of the rice 作主詞，用單數動詞 is。'],
  ['32',1,'一9','amount','I do not agree with ___ of that advice. Every suggestion would cause trouble for us.', ['any','both','many','several'], '否定句裡 any of 表示其中一點也不。advice 是不可數，不能配 many、several 或 both。'],
  ['32',1,'一11','agreement','___ both of the backpacks on the shelf yours?', ['Are','Is','Do','Does'], 'both of the backpacks 指兩個背包。此處是 be 動詞問句，將 are 移到句首。'],
  ['32',1,'一13','reference','Mia made exactly two cards. She gave one to Dad and ___ to Mom.', ['the other','the others','each','others'], '總共兩張，one 指第一張，the other 指唯一剩下的一張。'],
  ['32',1,'一17','agreement','My mother and father each went to school in another country. ___ of my parents studied abroad when they were young.', ['Both','Neither','Much','Few'], '兩人都在國外讀書時，用 both of。neither 表示兩人都沒有。'],
  ['32',1,'一19','agreement','Some of the students ___ dancing in the gym every Tuesday.', ['practice','practices','practicing','to practice'], 'some of the students 是複數主詞。every Tuesday 表習慣，用完整動詞 practice。practice 後可接 V-ing。'],
  ['32',1,'一20','one','We missed the last bus. The next ___ leaves in an hour.', ['one','ones','them','it'], 'the next one 指下一班公車。one 代替同類的一個可數事物。'],
  ['32',2,'二1、四1','one','The store sells warm jackets, but I am looking for light ___ for spring.', ['ones','one','it','them'], 'light ones 指多件較薄的夾克。前面 jackets 是複數，這裡也沒有 a。'],
  ['32',2,'二3','agreement','Some of the peaches ___ ripe yet. Let’s wait before eating them.', ['aren’t','isn’t','doesn’t','don’t'], 'peaches 是複數。ripe 是形容詞，要用 be 動詞，故用 aren’t。'],
  ['32',2,'五1','agreement','Some of the players ___ enjoy running in the rain.', ['don’t','doesn’t','isn’t','aren’t'], 'some of the players 是複數。後面已有一般動詞原形 enjoy，否定用 don’t。'],
  ['32',2,'五2','one','The empty boxes are lighter than the full ___.', ['ones','one','them','it'], 'the full ones 代替前文同類的複數 boxes。'],
  ['32',2,'六1','agreement','One of the ___ in our club is my cousin.', ['girls','girl','woman','child'], 'one of 表示一群人中的一位，of 後接複數名詞。主詞 one 仍用 is。'],
  ['32',2,'六4','one','My two brothers are runners. The younger ___ is faster than the older ___.', ['one; one','ones; ones','it; it','them; them'], '每個空格各代替一位 brother，因此兩處都用單數 one。'],
  ['31',1,'4','amount','I met the new players yesterday, but I don’t know any of ___ by name.', ['them','they','their','theirs'], 'of 是介系詞，後面的人稱代名詞用受格 them。'],
  ['31',2,'22','amount','I was almost full, so I left nearly all the soup. I ate ___ of it.', ['little','few','several','most'], '湯的量是不可數，little 表示很少。most 與留下幾乎全部的線索相反。'],
  ['31',2,'26','agreement','___ most of this cheese come from France?', ['Does','Do','Is','Are'], 'cheese 是不可數。搭配一般動詞 come 的問句，用 Does 加原形。'],
  ['31',2,'36','agreement','___ of the singers needs to bring a copy. Nobody is excused.', ['Every one','Both','Some','All'], 'every one of 指其中每個人，搭配 needs。both、some、all 指複數時搭配 need。'],
  ['31',2,'37','reference','This is all the paper we have. Can you carry ___ upstairs?', ['all of it','each of it','many of them','few of them'], 'paper 在這裡指紙的總量，是不可數名詞，用 it 代替。'],
  ['31',2,'39','amount','How many of ___ can play the guitar?', ['them','they','their','the child'], '介系詞 of 後用受格 them。how many 問複數可數的數量。'],
];

const worksheetGrammar = grammarWorksheetRows.map(([unit,page,number,skill,stem,options,explain], index) => ({
  id:(skill === 'one' ? 'u32-one-worksheet-' : 'u'+unit+'-worksheet-') + (index+1),
  unit, number, stem, options, explain, answer:options[0],
  skill:skill === 'one' ? 'u32-one' : 'u31-quantifiers-'+skill,
  source:(unit === '32' ? unit32WorksheetSource : en31FirstRetestSource) + ' · PDF 第 '+page+' 頁',
  topic:skill === 'one' ? 'one 與 ones' : '不定代名詞與數量詞',
  answerSource:'依原卷考點改編',
}));
EXAM_QUESTIONS.push(...worksheetGrammar);
const worksheetNewGrammar = worksheetGrammar.filter(q => q.skill === 'u32-one');
const worksheetCurrentUnitReview = worksheetGrammar.filter(q => q.unit === '32' && q.skill !== 'u32-one');
const worksheetGrammarIds = new Set(worksheetGrammar.map(q=>q.id));
const beforeWorksheetQuestion = examQuestion;
examQuestion = function (raw, scope) {
  const question = beforeWorksheetQuestion(raw, scope);
  if (worksheetGrammarIds.has(raw.id)) {
    question[1] = shuffled(question[1]);
    question[8].unit = raw.unit;
  }
  return question;
};
const beforeWorksheetNewUnitPool = newUnitPool;
newUnitPool = function () {
  const pool = beforeWorksheetNewUnitPool();
  return latestWeeklyUnit().unit === '32' ? shuffled([...pool, ...worksheetNewGrammar]) : pool;
};
const beforeWorksheetReviewPool = examGrammarCandidates;
examGrammarCandidates = function () {
  const pool = beforeWorksheetReviewPool();
  if (latestWeeklyUnit().unit !== '32') return pool;
  return [...pool, ...worksheetCurrentUnitReview.map(q=>examQuestion(q)).filter(grammarQuestionDue)];
};

if (typeof LEARNED_GRAMMAR !== 'undefined') LEARNED_GRAMMAR.guides['u32-one'] = {
  topic:'one 與 ones', rule:'one 代替同類的一個可數事物，ones 代替同類的多個。先找名詞，再看數量。',
  example:'The blue cup is clean. Use the blue one. The white plates are clean. Use the white ones.',
  limit:'one 和 ones 代替同類可數名詞。前文那個確定的事物，可依文意用 it 或 them。',
};

const unit32WorksheetExamples = [
  ['highway','高速公路','There was heavy traffic on the _____ between the two cities.'],
  ['airplane','飛機','We watched the _____ take off from the runway.'],
  ['van','廂型車','Our band put all its instruments in the _____ before the trip.'],
  ['traffic','交通','Heavy _____ made the bus arrive late.'],
  ['ferry','渡輪','We took the _____ across the water to the island.'],
  ['engine','引擎','The driver turned off the _____ when she parked the car.'],
  ['platform','月台','The passengers waited on the _____ for the next train.'],
  ['taxi','計程車','We called a _____, and the driver took us straight to our hotel.'],
  ['sidewalk','人行道','We walked along the _____ beside the busy road.'],
  ['jeep','吉普車','The guide used a _____ to drive along the rough trail.'],
  ['helicopter','直升機','A _____ hovered above the trees and lowered a rescue rope.'],
  ['gas','汽油','The car was almost out of _____, so we stopped to fill the tank.'],
  ['subway','地鐵','We took the _____ from a station under the street.'],
  ['tire','輪胎','The front _____ went flat after the car hit a nail.'],
  ['transportation','交通運輸','Buses and trains provide public _____ in our town.'],
  ['tunnel','隧道','The train passed through a dark _____ under the hill.'],
  ['speed','速度','The sign shows the highest _____ drivers may travel at here.'],
  ['motorcycle','重型機車','My aunt parks her _____ next to the garage and hangs her riding helmet by the door.'],
  ['flight','航班','Our _____ to Seoul was delayed by fog.'],
  ['public','公共的','Anyone can visit the _____ library for free.'],
  ['wheel','車輪','One _____ came off the cart, so it could not roll.'],
  ['scooter','速克達','Lena rides a small _____ with a low footboard to work.'],
  ['train','火車','The last _____ leaves the station at ten and runs on the new tracks.'],
  ['truck','卡車','A big _____ delivered the market’s boxes of vegetables.'],
];

const watershedReading = {
  id:'gate-worksheet32-lake',
  title:'Three Ways to Help the Lake',
  text:'A lake near Jo’s town was once full of small fish. Over time, people left plastic cups on the shore, and the wind blew them into the water. Some boats also left oil on the surface. After a survey, the town set up bins near the paths and asked boat owners to check their boats before leaving. At first, people used the bins, but waste from a stream still reached the lake after rain. The class then joined a clean-up along the stream. A month later, they found less plastic near the stream, although the town still planned to check the water again.',
  q:[
    {id:'gate-worksheet32-lake-1',q:'How did some cups get into the lake?',o:['The wind blew them in.','The class threw them in.','Boat owners carried them in.','Fish moved them from the stream.'],a:0,ex:'第二句說杯子留在岸邊，接著被風吹進水裡。',tag:'DETAIL'},
    {id:'gate-worksheet32-lake-2',q:'What did the town ask boat owners to do?',o:['Sell their boats.','Move the bins.','Check their boats before leaving.','Visit the school.'],a:2,ex:'找到 asked boat owners to check their boats before leaving。',tag:'DETAIL'},
    {id:'gate-worksheet32-lake-3',q:'Why did the class clean the stream after the town set up bins?',o:['The bins were too heavy.','No one used the bins.','They needed a place to keep the boats.','Rain still brought waste from the stream to the lake.'],a:3,ex:'連起來讀：有人使用垃圾桶，但下雨時溪流仍把垃圾帶進湖裡，所以要到溪流清理。',tag:'CONTEXT_INTEGRATION'},
    {id:'gate-worksheet32-lake-4',q:'Which result and next step does the passage give?',o:['More plastic, so no more checks.','Less plastic near the stream, but another water check was planned.','No plastic anywhere, so all checks ended.','Less oil near the shore, and the class removed the bins.'],a:1,ex:'末句有兩個資訊：溪邊塑膠減少，鎮上仍打算再檢查水質。',tag:'CONTEXT_INTEGRATION'},
    {id:'gate-worksheet32-lake-5',q:'What is the best main idea?',o:['Fish should always stay in streams.','Boat owners built a new lake.','The town tackled different causes of lake pollution.','A class learned to drive boats.'],a:2,ex:'各段線索都在說明污染來源，以及鎮上和班級採取的多種行動。',tag:'MAIN_IDEA'},
  ],
};
const worksheetReadingId = 'worksheet32-lake-ed1';
if (typeof policyReadingIds !== 'undefined') {
  EXAM_READINGS.push({...watershedReading,id:worksheetReadingId,editionOf:'worksheet32-lake',
    sourceName:unit32WorksheetSource,url:'',dailyQ:watershedReading.q.map(q=>({...q,origin:'依教材主題自編'}))});
  policyReadingIds.add(worksheetReadingId);
  const beforeWorksheetReading = schoolReadingData;
  schoolReadingData = function (reading) {
    const data = beforeWorksheetReading(reading);
    if (reading.id !== worksheetReadingId) return data;
    return {...data,type:'依教材主題自編閱讀',source:unit32WorksheetSource,
      html:'<div style="white-space:pre-wrap;line-height:1.8">'+E(reading.text)+'</div>'};
  };
}



const cnRetest31Source = '1123國文單元31複測卷.pdf';
const cnReading32Source = '國文單元32閱讀.pdf';
const cnWorksheetTerms = [
  ['朔望晦日期','字義','農曆十五日的傳統稱呼是什麼？',['望日','朔日','晦日','上弦'],'朔通常指初一，晦指月末。','農曆十五日傳統稱為望日，常與月圓相聯。'],
  ['一稔年歲','字義','「田家辛勤一稔」的「一稔」在這裡約是多久？',['一年','一天','一個時辰','十二年'],'想想古代會用收成來計算年歲。','「稔」本指穀物成熟，一稔可用來指一年。'],
  ['未時換算','詞義理解','午後兩點半，若用傳統十二時辰表示，屬於哪個時辰？',['未時','午時','申時','巳時'],'午後一點到三點是同一個時辰。','未時約為下午一點至三點，因此下午兩點半屬未時。'],
  ['孔丘仲尼','詞義理解','讀到「孔丘，字仲尼」，「仲尼」是哪一種稱呼？',['字','本姓','朝代','諡號'],'先分辨「名」與「字」。','孔子姓孔、名丘、字仲尼。'],
  ['李白青蓮','詞義理解','題記稱作者為「青蓮居士」，又稱他為「詩仙」，最可能指誰？',['李白','杜甫','王維','白居易'],'這位詩人的名與「青蓮」無關，那是他的號。','青蓮居士是李白的號，李白是唐代詩人，後世稱他為詩仙。'],
  ['天干順序','字形','「戊、＿＿、庚」依天干順序，空格應填哪個字？',['己','已','巳','辛'],'辨認三個字的開口位置，再核對排列。','天干依序為甲乙丙丁戊己庚辛壬癸。戊後是己。'],
  ['地支順序','字形','地支排列「辰、＿＿、午」，空格應填哪個字？',['巳','己','已','未'],'辰之後、午之前，對應生肖的蛇。','地支依序為子丑寅卯辰巳午未申酉戌亥。辰後是巳。'],
].map(([concept,skill,stem,opts,hint,explain],i)=>({
  id:'cn-workbook31-term-'+(i+1),concept,skill,stem,opts:rotateWorksheetChoices(opts,i),ans:opts[0],hint,explain,
  ...(skill === '詞義理解' ? {group:'usage'} : {practiceArea:'forest'}),
  source:cnRetest31Source+' · PDF 第 '+(i<5?1:2)+' 頁',
  origin:'依原卷考點改編',level:0,
}));
if (typeof CN_PRACTICE_BANK !== 'undefined') {
  CN_PRACTICE_BANK.push(...cnWorksheetTerms.filter(q=>q.practiceArea==='forest'));
  CN40_BANK.push(...cnWorksheetTerms.filter(q=>q.group==='usage'));
}

function rotateWorksheetChoices(options, index) {
  const offset = (index + 1) % options.length;
  return options.slice(offset).concat(options.slice(0, offset));
}

const cnWorksheetPassages = [
  {
    id:'cn-workbook31-panyue',group:'external',title:'洛陽路上的兩種相遇',
    author:'依國文第31週複測卷文言文節選改編',source:cnRetest31Source+' · PDF 第 2 頁',
    text:'潘岳少時挾彈出洛陽道，婦人遇者，莫不連手共縈之。左太沖亦效岳遊遨，眾人卻唾之，太沖委頓而返。另一段記潘岳外出，有人以果投之，車中滿載。\n詞語提示：縈，環繞。委頓，這裡指沮喪不振的樣子。潘岳字安仁，左思字太沖。',
    items:[
      ['字詞理解','依上下文，「亦效岳遊遨」中的「效」是什麼意思？',['模仿','拜訪','考核','命令'],'對照兩人是否都出遊。','左太沖也學潘岳出遊。「效」在這裡是模仿。'],
      ['文意理解','「委頓而返」描述誰的情況？',['左太沖','潘岳','投果者','洛陽守門人'],'從「左太沖」讀到這句，中間有沒有換主角？','左太沖受到不友善的對待後沮喪地回去。'],
      ['資訊整合','潘岳和左太沖都外出，文中怎樣對照兩人的遭遇？',['一人受人圍繞，一人受到不友善對待','兩人都滿載水果而返','兩人都被人群拒絕','只有左太沖遇到人群'],'把兩段中的人群反應分別圈起來。','潘岳受到人群圍繞，左太沖模仿出遊卻遭唾，前後形成對照。'],
      ['閱讀推論','把「連手共縈」和「以果投之」讀在一起，兩處共同表現什麼？',['人群對潘岳的熱烈反應','潘岳主動分送水果','城中禁止在路上停留','左太沖也因投果而出名'],'先比較做出動作的是誰。','兩段都寫旁人如何對潘岳作出熱烈反應，並非潘岳送果。'],
    ],
  },
  {
    id:'cn-workbook32-avocado',group:'external',title:'酪梨的引進與後熟',
    author:'依單元32閱讀教材第一篇改編',source:cnReading32Source+' · PDF 第 1–2 頁',
    text:'酪梨並非臺灣原生種。1902年曾在臺北試種，沒有成功。1922年，有一批從墨西哥引進的酪梨苗在嘉義存活。1954年，又有來自美國的品種在嘉義試種。\n有的酪梨在成熟時會變色，也有品種主要變軟，外皮顏色變化不明顯。酪梨是後熟水果，採下後還要經過一段時間才達到適合食用的狀態。',
    items:[
      ['文意理解','文中最早的一次試種發生在哪裡？',['臺北','嘉義','墨西哥','美國'],'先定位最早的年份。','第一段說1902年在臺北試種。'],
      ['詞義理解','根據這段文字，「後熟」是什麼意思？',['採下後再成熟','一定要先在樹上變色','採下時一定已變軟','只有加熱才算成熟'],'回看「採下後還要經過一段時間」。','後熟描述採收後才逐漸成熟的過程。'],
      ['資訊整合','1922年與1954年的試種，哪一點相同？',['都在嘉義進行','品種都來自墨西哥','品種都來自美國','都在臺北進行'],'找出兩年各自的產地與試種地。','兩次的來源地不同，試種地都在嘉義。'],
      ['閱讀推論','只看外皮是否變色判斷每一顆酪梨是否成熟，可能有什麼問題？',['有的品種成熟時顏色變化不明顯','所有酪梨只能在樹上熟成','所有酪梨成熟時都變成同一顏色','不同品種的成熟過程完全相同'],'找「有的……也有……」所對照的兩種情況。','第二段說有的品種主要變軟，單看外皮顏色可能誤判。'],
    ],
  },
];
if (typeof CN40_PASSAGES !== 'undefined') {
  for (const passage of cnWorksheetPassages) {
    passage.questions = passage.items.map(([skill,stem,opts,hint,explain],i)=>({
      id:passage.id+'-'+(i+1),group:passage.group,concept:passage.id+':'+(i+1),
      skill,stem,opts:rotateWorksheetChoices(opts,i),ans:opts[0],hint,explain,
      passageId:passage.id,passageTitle:passage.title,passageAuthor:passage.author,
      passageText:passage.text,source:passage.source,origin:'依教材內容改編',level:0,
    }));
    CN40_PASSAGES.push(passage);
  }
}

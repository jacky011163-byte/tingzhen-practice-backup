'use strict';

const unit32Exam1129Source = '1129英文單元32週考卷.pdf';
const unit32Exam1129Words = [["each","每一個；各自",1,"15","_____ of the two bags has a name on it.",1],
  ["shelf","架子；層板",1,"8","Put the book on the bottom _____.",1],
  ["lettuce","萵苣；生菜",2,"17","Please put some _____ in my sandwich.",1],
  ["mice","老鼠（mouse 的複數）",6,"39","Two _____ ran out from under the box.",1],
  ["believe","相信；認為",6,"40","I _____ what she told me.",1],
  ["claustrophobia","幽閉恐懼；害怕狹小空間",3,"29","The article defines _____ as a fear of small spaces.",1],
  ["acrophobia","懼高；懼高症",3,"29","The article defines _____ as a fear of heights.",1],
  ["phobia","恐懼症",3,"29–30","A very strong fear that affects daily life can be called a _____.",1],
  ["cause","造成（動詞）；原因（名詞）",3,"29–30","Too much rain can _____ trouble on this road.",1],
  ["trouble","麻煩；困難",3,"30","The broken lock caused _____ for the whole class.",1],
  ["almost","幾乎；差一點",1,"3","It is 11:59. It is _____ noon.",2],
  ["baker","麵包師傅",2,"21–24","The _____ takes fresh bread out of the oven.",2],
  ["future","未來",2,"21–24","What job would you like to have in the _____?",2],
  ["introduce","介紹；引見",2,"21–24","Let me _____ you to my new classmate.",2],
  ["laughing","正在笑；笑這個動作（laugh 的 -ing 形式）",2,"25–26","We could not stop _____ at the joke.",2],
  ["example","例子；實例",3,"29–30","Can you give me one _____ of a large bird?",2],
  ["cynophobia","對狗的強烈恐懼；恐狗症",3,"29–30","The article defines _____ as a fear of dogs.",2],
  ["scared","害怕的",3,"29–30","The little boy was _____ of the dark.",2],
  ["common","常見的；普遍的",3,"30","It is _____ to see buses near the station.",2],
  ["terrible","很糟的；可怕的",3,"30","The storm made a _____ noise.",2]];
const unit32Exam1129Grammar = [["amount",1,"6","___ of the milk in this glass is still cold.","Most","Many","Several","Both","milk 是不可數。Most of the milk 指這杯牛奶的大部分，接 is。"],
  ["agreement",1,"9、13","Each of the doors ___ a number.","has","have","having","to have","Each of 看每一扇門。主詞中心是 Each，現在式用 has。"],
  ["amount",1,"8、16","___ on this plate is for May; the rest is for Sam.","Some of the rice","Some of rice","Some of the cookies","Several of the apples","這盤飯是特定範圍，用 some of the rice。rice 不可數，與 is 搭配。"],
  ["agreement",1,"9、13","The children are in different rooms. Each of them ___ reading a book.","is","are","do","does","Each of them 指每一個孩子，現在進行式用 is reading。"],
  ["amount",2,"17","I made eight cards. How many ___ do you want?","of them","of it","of they","of their","cards 是複數，of 後用受格 them。沒有指定群體時可問 How many cards…?"],
  ["agreement",6,"填空1","My only two sons are sick. I mean neither son is well: ___ of them are sick.","Both","Each","One","Neither","兩人都生病用 both of，搭配 are。each of 和 one of 作主詞時接單數動詞。"],
  ["amount",1,"16","This is the fresh juice I made. Most of ___ is for tomorrow.","it","them","these","they","it 指前句特定的 juice。Most of it 表示果汁的大部分，搭配 is。"],
  ["quantity-context",1,"14","Only three of the thirty runners finished the race. ___ of the runners finished.","Few","Most","All","Both","三十人只有三人跑完，Few 指少數、沒幾位。Most 指大部分。"],
  ["verb-pattern",1,"7","Each of the girls ___ to join the school team.","hopes","hope","avoids","finishes","Each of 作主詞用第三人稱單數 hopes。hope 接 to V；avoid 和 finish 後接動詞時通常用 V-ing。"],
  ["verb-pattern",2,"22","Tom dreams of ___ a pilot one day.","being","to be","be","is","dream of 中的 of 是介系詞，這裡接 being。"],
  ["verb-pattern",1,"7","May finished ___ her homework at seven.","doing","to do","do","does","finish 後若接動詞，用 V-ing。"],
  ["future",2,"21","Today is Friday. We bought the tickets yesterday. We ___ visit the museum tomorrow.","are going to","were going to","went to","are going","tomorrow 指明是未來，且票已買好，are going to visit 表已安排的計畫。"],
  ["links",6,"填空6、9","___ the room was cold, we stayed there.","Although","Because of","And then","But","天冷卻還留下，用 Although 表讓步。Because of 接名詞片語。"],
  ["links",6,"填空8","Ben washed his hands ___ then ate lunch.","and","before","because","although","and then 把兩個共用主詞 Ben 的動作按順序連起來。"],
  ["links",6,"填空9","Nina went to school ___ she felt sick.","although","because of","despite","so that","身體不舒服卻去上學，用 although。despite 在這裡不能直接接完整子句。"],
  ["countability",1,"6","How ___ water is left in the bottle?","much","many","few","several","water 是液體的量，用 how much。若數瓶數，則問 how many bottles。"],
  ["countability",2,"17","How ___ sandwiches are in the bag?","many","much","little","a little","sandwiches 是複數可數名詞。問有幾個，用 how many。"],
  ["countability",1,"14","Only a ___ people came. Most stayed home.","few","little","much","bit","people 在這裡可以逐個數。a few people 表少數幾個人，a little 則搭配不可數的量。"],
  ["countability",1,"6、16","We need two ___ of water for the trip.","bottles","bottle","bottling","bottled","water 在這裡表示水量，數瓶子用 two bottles of water。"],
  ["countability",1,"8、16","The soup needs a ___ salt. It is almost ready.","little","few","many","several","salt 在這裡不可數，用 a little salt 表再加一點。"],
  ["reference",1,"1–4、12","I have two coats. The blue ___ is wet, so I’ll wear the other coat.","one","ones","them","it","the blue one 表藍色的那件，用 one 代替一件同類可數物。"],
  ["reference",2,"18、20","That seat is broken. Let’s find ___ seat.","another","others","the others","ones","another 後可直接接單數可數名詞 seat，表示另一個座位。"],
  ["comparison",1,"3–4","The red bag is a little ___ than the blue bag.","heavier","heavy","heaviest","heavily","兩物比較用 heavier than。a little 修飾比較級，表示重一點。"],
  ["quantity-context",2,"19","There are three eggs left. We won’t use ___ of them today.","any","much","little","every","won’t 否定，any of them 在此表示一個也不會用。"],
  ["take-time",2,"24","It took us ten minutes ___ to the library.","to walk","walk","walked","walks","It takes／took＋人＋時間＋to V，表示做某事花多少時間。"],
  ["word-choice",6,"填空5","I ___ glasses when I read so I can see the small letters clearly.","wear","read","open","draw","wear glasses 表示戴著眼鏡；have glasses 表示有眼鏡，意思不同。"]];
const unit32Exam1129Guides = {
  countability:['可數與不可數','數一個一個用 many／few；量多少用 much／little。','How much water? How many bottles of water?','用容器計數時數的是容器。相同名詞也可能隨意思變成可數或不可數。'],
  reference:['代名詞指涉','先判斷指的是同一個東西，還是同類的另一個。','I bought a red cup. I like it. I want a blue one too.','another 可接單數可數名詞。已知只剩一個可用 the other。'],
  comparison:['比較級加程度','兩者相比用比較級＋than；差一點可用 a little。','This bag is a little heavier than that bag.','much／even 也可修飾比較級，題目應由語境或其他結構排除多解。'],
  'take-time':['花時間做某事','It takes＋人＋時間＋to V。','It takes me ten minutes to walk home.','過去可用 took；先找花的時間，再找後面的動作。'],
  'word-choice':['wear 與 have','戴著用 wear，擁有用 have。','I have glasses, but I only wear them to read.','兩者都可能是正確英文，選哪一個取決於意思。'],
  "amount": [
    "數量詞＋of",
    "先圈範圍，再看它是可數複數還是不可數。",
    "Most of the books are new. Most of the milk is cold.",
    "指定一群通常用 the／this／my 等限定詞，或用 it／them。"
  ],
  "agreement": [
    "數量詞的主動詞一致",
    "each of／one of 看單數；both of 看兩個。",
    "Each of the cups is clean. Both of the cups are clean.",
    "Some／most of 要看後面的名詞所指的量或個體。"
  ],
  "quantity-context": [
    "數量詞與語境",
    "先弄清到底有幾個，再選少數或大部分。",
    "Only two of ten came. Few came.",
    "few 和 a few 都談少數，但語氣不同，需依題意判斷。"
  ],
  "verb-pattern": [
    "動詞搭配與介系詞",
    "先選動詞搭配，再核對主詞。",
    "She hopes to read it. She dreams of reading it.",
    "hope 接 to V；avoid／finish 和介系詞 of 後若接動詞，多用 V-ing。"
  ],
  "future": [
    "未來計畫",
    "先找時間，再判斷是不是已計畫的事。",
    "I am going to visit Grandma tomorrow.",
    "will 也能表未來，出題時需提供足以排除其他選項的線索。"
  ],
  "links": [
    "原因、讓步與順序",
    "有原因用 because，雖然卻用 although，接著做用 and then。",
    "Although it rained, we played inside. I ate and then left.",
    "although 後可接子句；同一個讓步關係通常不用 although 和 but 一起連。"
  ]
};
if (typeof LEARNED_GRAMMAR !== 'undefined' && typeof includeLexiconWords === 'function') {
  const unit32Exam1129WordIndex = new Map(unit32Exam1129Words.map(row => [row[0], row]));
  const unit32Exam1129Questions = unit32Exam1129Grammar.map(
    ([skill, page, number, stem, answer, ...rest], i) => {
      const guideId = 'u32-1129-' + skill;
      const [a, b, c, explain] = rest;
      const [topic, rule, example, limit] = unit32Exam1129Guides[skill];
      LEARNED_GRAMMAR.guides[guideId] = {topic, rule, example, limit};
      return {
        id:'u32-1129-weekly-' + (i + 1), unit:'32', number, stem, answer,
        options:[answer, a, b, c], explain, skill:guideId, topic,
        source:unit32Exam1129Source + ' · PDF 第 ' + page + ' 頁',
        answerSource:'依紙本錯題考點自編',
      };
    }
  );
  const unit32Exam1129ById = new Map(unit32Exam1129Questions.map(q => [q.id, q]));
  EXAM_QUESTIONS.push(...unit32Exam1129Questions);

  const beforeUnit32ExamQuestion = examQuestion;
  examQuestion = function(q, scope) {
    const snapshot = beforeUnit32ExamQuestion(q, scope);
    if (unit32Exam1129ById.has(q.id)) {
      snapshot[1] = shuffled(snapshot[1]);
      snapshot[8].unit = q.unit;
    }
    return snapshot;
  };

  const beforeUnit32ExamApplication = newUnitApplication;
  newUnitApplication = function(q, level) {
    if (unit32Exam1129ById.has(q.id)) return examQuestion(q, 'new');
    return beforeUnit32ExamApplication(q, level);
  };

  const beforeUnit32ExamGuide = examBasicGuide;
  examBasicGuide = function(q) {
    const item = unit32Exam1129ById.get(q?.[4]);
    const guide = item && LEARNED_GRAMMAR.guides[item.skill];
    return guide ? guide.rule + ' 例句：' + guide.example + ' ' + guide.limit : beforeUnit32ExamGuide(q);
  };

  const beforeUnit32ExamReviewSkill = reviewSkill;
  reviewSkill = function(q) {
    return unit32Exam1129ById.get(q?.[4])?.skill || beforeUnit32ExamReviewSkill(q);
  };

  const beforeUnit32ExamNewPool = newUnitPool;
  newUnitPool = function() {
    const previous = beforeUnit32ExamNewPool();
    if (latestWeeklyUnit().unit !== '32' || date() < '2026-11-29') return previous;
    const seen = new Set(reviewStore().events.map(event => event.snapshot?.[4]));
    const due = unit32Exam1129Questions.filter(q => grammarQuestionDue([q.stem]));
    const foundation = due.filter(q => q.skill === 'u32-1129-countability');
    const core = [...foundation.slice(0,3), ...due.filter(q => q.skill !== 'u32-1129-countability')];
    const priority = [...core, ...foundation.slice(3)];
    return [
      ...priority.sort((a,b) => Number(seen.has(a.id)) - Number(seen.has(b.id))),
      ...previous,
    ];
  };

  const beforeUnit32ExamWords = libraryWords;
  libraryWords = function(scope = 'existing') {
    const pool = beforeUnit32ExamWords(scope);
    if (scope === 'new') return pool;
    const merged = new Map(pool.map(row => [wordKey(row[0]), row]));
    for (const [term, meaning, , , cloze] of unit32Exam1129Words) {
      merged.set(term, [term, meaning, cloze.replace('_____', term)]);
    }
    return [...merged.values()];
  };

  const beforeUnit32ExamCloze = wordClozeExamples;
  wordClozeExamples = function() {
    const examples = beforeUnit32ExamCloze();
    for (const [term, gloss, page, , stem] of unit32Exam1129Words) {
      examples.set(term, {
        stem, gloss, sentence:stem.replace('_____', stem.startsWith('_____') ? term[0].toUpperCase() + term.slice(1) : term),
        source:unit32Exam1129Source + ' · PDF 第 ' + page + ' 頁螢光標記',
      });
    }
    return examples;
  };

  const beforeUnit32ExamWordStatus = reviewWordStatus;
  reviewWordStatus = function(word, mode, evidence) {
    const status = beforeUnit32ExamWordStatus(word, mode, evidence);
    const marked = unit32Exam1129WordIndex.get(wordKey(word));
    if (!marked || latestWeeklyUnit().unit !== '32' || date() < '2026-11-29') return status;
    const confirmedAfterExam = evidence.some(event =>
      wordKey(event.word) === marked[0] && event.mode === mode && event.day > '2026-11-29' &&
      event.correct && event.help === 'none' && event.teaching === false &&
      Number.isFinite(Date.parse(event.time)) && !wordWasExposed(marked[0], event.day, event.time) &&
      !evidence.some(prior => wordKey(prior.word) === marked[0] && prior.day === event.day && prior.time < event.time));
    return confirmedAfterExam ? status : {...status, priority:Math.min(status.priority, marked[5] === 1 ? -5 : -3)};
  };

  const beforeUnit32ExamLexicon = includeLexiconWords;
  includeLexiconWords = function(questions, protectedWords = new Set()) {
    if (latestWeeklyUnit().unit !== '32' || date() < '2026-11-29') {
      return beforeUnit32ExamLexicon(questions, protectedWords);
    }
    const evidence = vocabularyEvidence();
    const protectedExamWords = questions.filter(q => unit32Exam1129WordIndex.get(q[4])?.[5] === 1 &&
      reviewWordStatus(q[4], q[5], evidence).priority <= -5).map(q => q[4]);
    return beforeUnit32ExamLexicon(questions, new Set([...protectedWords, ...protectedExamWords]));
  };
}

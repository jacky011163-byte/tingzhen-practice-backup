'use strict';

const dailyEn33WordRows = [["universe","宇宙",1,"The _____ includes all the stars and galaxies."],
  ["space","太空、空間",1,"Astronauts travel into outer _____."],
  ["star","星星",1,"The sun is the closest _____ to us."],
  ["earth","地球、土地",1,"People live on _____, the third planet from the sun."],
  ["planet","行星",1,"Mars is a _____ in our solar system."],
  ["earthquake","地震",1,"The ground shook during the _____."],
  ["moonlight","月光",2,"We could see the path by _____."],
  ["desert","沙漠",2,"It rarely rains in the _____."],
  ["sunset","日落",2,"We watched the _____ turn the sky orange."],
  ["stone","石頭",2,"She picked up a small _____ and skipped it across the lake.（指石頭）"],
  ["sand","沙",2,"The children built a castle out of _____."],
  ["rock","岩石",2,"At the foot of the cliff lies a huge _____.（指岩石）"],
  ["fire","火",3,"The campers sat by the _____ to stay warm."],
  ["mud","泥巴",3,"The wet _____ stuck to our boots."],
  ["pond","池塘",3,"There is a small _____ with ducks in the park."],
  ["river","河流",3,"A wide _____ runs through the city."],
  ["stream","小溪",3,"We crossed a shallow _____ in the woods.（指小溪）"],
  ["ocean","海洋",3,"Whales swim in the open _____."],
  ["waterfall","瀑布",4,"Water fell over the cliff, forming a tall _____."],
  ["valley","山谷",4,"The houses stand in a _____ between two mountains."],
  ["jungle","叢林",4,"The hikers walked under thick vines in the tropical _____."],
  ["forest","森林",4,"Tall pine trees fill the _____.（指森林）"],
  ["island","島嶼",4,"The _____ is surrounded by water."],
  ["coast","海岸",4,"Fishing boats line the rocky _____."]];
const dailyEn33GrammarRows = [["tag-intent",2,"Why might Ana say “You are coming, aren’t you?”","To check a plan","To tell someone to leave","To say she cannot come","她以附加問句確認對方是否會來。"],
  ["tag-be",3,"The doors are open, ___?","aren’t they","isn’t it","are they","doors 用 they 代替，肯定 are 接否定 aren’t。"],
  ["tag-do",4,"Tom plays chess, ___?","doesn’t he","isn’t he","didn’t he","plays 是現在式一般動詞，Tom 用 he，選 doesn’t he。"],
  ["tag-modal",4,"We shouldn’t turn here, ___?","should we","shouldn’t we","did we","主句有否定 shouldn’t，附加問句用肯定 should we。"],
  ["agree-end",10,"I am ready, and Jo is, ___.","too","either","neither","兩句都肯定，句尾用 too。"],
  ["agree-invert",12,"I don’t like onions. Neither ___ Amy.","does","is","do","前句 don’t like 是否定，用 Neither；Amy 是單數，助動詞用 does：Neither does Amy。"],
  ["tag-have",7,"Ben has to go now, ___?","doesn’t he","hasn’t he","does he","has to 表必須，此處 has 是一般動詞，附加問句用 doesn’t he。"],
  ["tag-special",6,"There are two chairs, ___?","aren’t there","aren’t they","isn’t there","there are 的附加問句保留 there，肯定 are 對否定 aren’t。"],
  ["tag-subject",6,"Reading is fun, ___?","isn’t it","aren’t they","doesn’t it","Reading 是單一活動，用 it 代替。"],
  ["tag-negative",8,"He never parks here, ___?","does he","doesn’t he","did he","never 有否定含意，parks 是現在式，用肯定 does he。"],
  ["tag-response",17,"The doors are open. Someone asks, “They aren’t open, are they?” What is the factual reply?","Yes, they are.","No, they aren’t.","Yes, they do.","門實際開著，所以回答 Yes, they are。"],
  ["cloze-review",21,"The show was so ___ that we watched it twice.","exciting","excited","excite","表演帶來興奮感，用 exciting 描寫它。"],
  ["tag-do",4,"Mia didn’t call last night, ___?","did she","didn’t she","does she","主句用否定過去式 didn’t，改用肯定 did she。"],
  ["tag-special",6,"Choose the usual short tag. I’m early, ___?","aren’t I","am I","isn’t it","I am 的一般口語否定附加問句可用 aren’t I。較正式也可說 am I not。"],
  ["agree-end",11,"Mia didn’t call, and Ken didn’t, ___.","either","too","neither","兩句都是否定，句尾附和用 either，表示 Ken 也沒有打電話。"],
  ["tag-be",7,"Nina is waiting outside, ___?","isn’t she","doesn’t she","is she","is waiting 的 be 動詞是 is，附加問句用 isn’t she。"],
  ["tag-modal",19,"You’ll come tomorrow, ___?","won’t you","don’t you","will you","you’ll 是 you will，這題用標準相反的否定附加問句 won’t you。"],
  ["agree-invert",13,"We won’t go, and neither ___ May.","will","won’t","does","前句用 won’t（will 的否定），neither 本身已經是否定，所以後面用肯定的 will：neither will May。"],
  ["tag-have",7,"Ben has already left, ___?","hasn’t he","doesn’t he","has he","has left 是現在完成式，沿用助動詞 has，改為 hasn’t he。"],
  ["tag-special",6,"That is your cup, ___?","isn’t it","isn’t that","aren’t they","That 指一件物品，附加問句用 it。"],
  ["tag-subject",22,"Everyone is ready, ___?","aren’t they","isn’t it","don’t they","Everyone 泛指每一個人，附加問句常用 they，再與 are 搭配。"],
  ["tag-negative",15,"There is nothing in the box, ___?","is there","isn’t there","is it","nothing 有否定意思，附加問句改用肯定 is there。"],
  ["cloze-review",21,"The colors were new to us, and we were amazed ___ them.","at","to","for","be amazed at 表示對某個事物感到驚訝。"],
  ["cloze-review",21,"I have never ___ that show.","seen","saw","seeing","have 後接過去分詞 seen，never 放在兩者之間。"],
  ["tag-subject",6,"To wait here is safer, ___?","isn’t it","aren’t they","does it","句首的不定詞片語代表一件事，附加問句用 it。"],
  ["tag-negative",8,"May seldom cooks, ___?","does she","doesn’t she","is she","seldom 含很少做的否定意味，附加問句用肯定 does she。"]];
const dailyCn33Rows = [{"n":1,"stem":"傳統曆法中，「孟秋」是農曆哪一個月？","options":["六月","七月","八月","九月"],"answer":1,"explain":"秋季從農曆七月起，孟是當季第一個月。"},
  {"n":2,"stem":"從「仲夏」往後推一個農曆月份，應是哪個名稱？","options":["孟夏","孟秋","仲秋","季夏"],"answer":3,"explain":"仲夏是農曆五月，往後一月是季夏。"},
  {"n":3,"stem":"農曆十一月在傳統四季月序中如何稱呼？","options":["仲冬","孟冬","季冬","仲秋"],"answer":0,"explain":"農曆十月至十二月依序是孟冬、仲冬、季冬。"},
  {"n":4,"stem":"「季春、孟夏、仲夏」依農曆月份先後排列，哪一組正確？","options":["仲夏、季春、孟夏","孟夏、季春、仲夏","季春、孟夏、仲夏","季春、仲夏、孟夏"],"answer":2,"explain":"季春是農曆三月，孟夏四月，仲夏五月。"},
  {"n":5,"stem":"依傳統曆法，「季秋」過後的第一個月叫什麼？","options":["孟冬","仲冬","仲秋","季冬"],"answer":0,"explain":"季秋是農曆九月，接著是十月孟冬。"},
  {"n":6,"stem":"某刊物標為「仲秋號」。只根據這個名稱，可以確定什麼？","options":["一定是國曆八月","一定是農曆八月十五日","一定是國曆九月","指農曆八月，日期未知"],"answer":3,"explain":"仲秋表示農曆八月。「中秋節」才指其中的八月十五日。"},
  {"n":7,"stem":"「仲春既至，柳條新綠。」如果要說明為何這句寫的是農曆二月，哪個詞最直接？","options":["柳條","仲春","新綠","既至"],"answer":1,"explain":"「仲春」直接表示春季第二個月。"},
  {"n":8,"stem":"一篇文章只寫「山村某日下了一場雨」。單憑這個線索，最合理的判斷是什麼？","options":["是夏天","是春天","資訊不足","是秋天"],"answer":2,"explain":"只有下雨這個訊息，四季皆可能。"},
  {"n":9,"stem":"若把「清風拂過小路」改寫成冬景，加上哪個線索最直接？","options":["路旁有人走動","遠處亮著燈","水面有倒影","溪邊結冰，屋簷垂著冰柱"],"answer":3,"explain":"結冰、冰柱與寒冷相符。走路、開燈、倒影都沒有提供這樣的線索。"},
  {"n":10,"stem":"日記寫「農曆七月初三，黃昏尚熱」。若問當日屬於傳統月序中的哪季，應選什麼？","options":["夏季，因為天氣仍熱","秋季，因為農曆七月屬孟秋","冬季，因為黃昏轉暗","春季，因為是月初"],"answer":1,"explain":"題目問傳統月序，農曆七月屬孟秋。天氣描述可以同時成立。"},
  {"n":11,"stem":"甲寫的是什麼季節？","options":["春","夏","秋","冬"],"answer":0,"explain":"「春泥」直接點出春季。"},
  {"n":12,"stem":"甲中哪組詞最能支持第 11 題的判斷？","options":["暖樹、誰家","幾處、誰家","早鶯、新燕、春泥","爭、啄"],"answer":2,"explain":"春泥直接點季，早鶯和新燕補足景物。"},
  {"n":13,"stem":"乙中哪兩種線索合起來最能判斷季節？","options":["地名和光線","月份和花葉","地名和湖面","地名和題名"],"answer":1,"explain":"詩寫六月中的西湖，又描寫蓮葉與荷花。"},
  {"n":14,"stem":"說明丙描寫的季節時，最直接的原文依據是什麼？","options":["萬徑","孤舟","鳥飛絕","寒江雪"],"answer":3,"explain":"「寒江雪」同時提供寒冷與降雪的線索。"},
  {"n":15,"stem":"「有人認為丙毫無人物。」哪個詞可以反駁這個說法？","options":["簑笠翁","人蹤滅","千山","寒江"],"answer":0,"explain":"「簑笠翁」指披著蓑衣、戴著斗笠的老翁。"},
  {"n":16,"stem":"甲與丙都出現鳥。哪個比較最符合原文？","options":["兩篇的鳥都已看不見","甲看不見鳥，丙寫鳥在築巢","甲寫鳥的活動，丙寫看不到鳥飛","兩篇都用同一種鳥表示相同季節"],"answer":2,"explain":"甲寫早鶯、新燕的動作，丙用「鳥飛絕」寫眼前沒有鳥飛。"},
  {"n":17,"stem":"乙寫綠色蓮葉與紅色荷花，哪個觀察最能用兩句互相印證？","options":["植物都枯黃了","觀景者只能見到近處","紅花與大片綠葉映襯","湖邊正在下雪"],"answer":2,"explain":"「無窮碧」描寫綠葉一片，「別樣紅」描寫荷花。"},
  {"n":18,"stem":"下列自編景象哪一個與乙的季節最接近？","options":["結冰的池邊，腳印被雪蓋住","午後暑熱，池塘開滿荷花","燕子啄泥，新柳剛冒芽","重陽登高，山坡菊花開"],"answer":1,"explain":"「暑熱」和「開滿荷花」與乙的盛夏景象相近。"},
  {"n":19,"stem":"「西湖」出現在詩句乙中。哪個判斷有最充分的原文證據？","options":["地名只能定位，還要看六月與荷花","只要知道是西湖就能判定夏季","地名表示農曆八月","只要看到湖，就能判定是春天"],"answer":0,"explain":"西湖交代地點。六月中及荷花支持夏景。"},
  {"n":20,"stem":"甲和丙各有哪一組原文線索，分別可以判定為春、冬？","options":["暖樹與孤舟","幾處與萬徑","春泥與寒江雪","誰家與千山"],"answer":2,"explain":"春泥直接點出春；寒江雪呈現寒冷與降雪的冬景。"}];

const cn33Poems = '甲｜白居易：幾處早鶯爭暖樹，誰家新燕啄春泥。\n'
  + '乙｜楊萬里：畢竟西湖六月中，風光不與四時同。接天蓮葉無窮碧，映日荷花別樣紅。\n'
  + '丙｜柳宗元：千山鳥飛絕，萬徑人蹤滅。孤舟簑笠翁，獨釣寒江雪。';
const cn33Source = '國文第33單元四季延伸自編；月份依《禮記・月令》，詩文依各原典';
const cn33Questions = dailyCn33Rows.map(({n, stem, options, answer, explain}) => ({
  id:'cn33-seasons-' + n, group:'usage', concept:'第33單元四季：' + stem,
  skill:n <= 7 ? '農曆孟仲季' : n <= 10 ? '四季判讀' : '詩句證據與比較',
  stem:n <= 10 ? stem : cn33Poems + '\n\n' + stem,
  opts:options, ans:options[answer], explain, source:cn33Source,
  hint:n <= 7 ? '先找季節，再看孟、仲、季指第幾個月。' : '圈出月份或景物，確認它真的支持你的答案。',
  origin:'來源核對後自編', level:0,
}));
const priorCn33Plan = cn80Plan;
cn80Plan = function(...args) {
  const plan = priorCn33Plan(...args);
  if (plan.mission < '2026-11-29' || plan.curriculum === 33 || Object.keys(plan.tasks).length || plan.shortage) return plan;
  const history = cn40First();
  const lastAnswer = new Map(history.map(row => [row.question.id, row]));
  const lastDay = history.at(-1)?.day;
  const misses = new Set(history.filter(row => row.day === lastDay && !row.correct).map(row => cn40Family(row.question)));
  const deck = plan.questions.mixed;
  const scheduled = new Set(deck.map(q => q.id));
  const rank = q => {
    const last = lastAnswer.get(q.id);
    return !last ? 0 : !last.correct ? 1 : 2;
  };
  const pick = range => cn33Questions.filter(q => range(q) && !scheduled.has(q.id))
    .sort((a,b) => rank(a) - rank(b) || (lastAnswer.get(a.id)?.time || '').localeCompare(lastAnswer.get(b.id)?.time || ''))
    .slice(0,5);
  const additions = [...pick(q => q.skill !== '詩句證據與比較'), ...pick(q => q.skill === '詩句證據與比較')];
  const slots = deck.flatMap((q,i) => q.id.startsWith('cn33-seasons-') || q.scheduledProbe || q.passageId ||
    misses.has(cn40Family(q)) ? [] : [i]).slice(-additions.length);
  for (const [i, slot] of slots.entries()) {
    const q = additions[i];
    if (!q) break;
    deck[slot] = cn40QuestionSnapshot({...q, dailyCategory:'新單元用語'}, 'mixed:' + slot);
  }
  plan.curriculum = 33;
  return plan;
};

if (typeof unit32Exam1129Words !== 'undefined' && typeof LEARNED_GRAMMAR !== 'undefined') {
  const en33Source = '115 Unit 33 附加問句與附和句講義';
  const en33Questions = dailyEn33GrammarRows.map(([skill,page,stem,answer,b,c,explain], i) => ({
    id:'u33-weekly-' + (i+1), unit:'33', skill:'u33-' + skill, topic:'附加問句與附和句',
    source:en33Source + ' · PDF 第 ' + page + ' 頁', number:i+1, answerSource:'對照講義自編',
    stem, options:[answer,b,c], answer, explain,
  }));
  const en33Ids = new Set(en33Questions.map(q => q.id));
  const en33Guide = {
    'tag-intent':'附加問句可以確認資訊或徵求同意。',
    'tag-be':'先找 be 和主詞，再換肯定／否定，主詞改成代名詞。',
    'tag-do':'一般動詞先判斷現在或過去，再選 do、does 或 did。',
    'tag-modal':'沿用 can、should、will 等助動詞，並核對肯定與否定。',
    'agree-end':'肯定句尾用 too；否定句尾用 either。',
    'agree-invert':'肯定用 So，否定用 Neither。先放 be 或助動詞，再放主詞。',
    'tag-have':'has to 的 has 是一般動詞。has left 的 has 是助動詞。',
    'tag-special':'There is／are 保留 there；this／that 用 it；I am 常用 aren’t I。',
    'tag-subject':'不定詞或動名詞當主詞可用 it 指代；everyone 常以 they 接續。',
    'tag-negative':'never、seldom、nothing 帶否定意思，常接肯定的附加問句。',
    'tag-response':'看事實回答 Yes／No，再核對主詞及助動詞。',
    'cloze-review':'先看是感到還是令人感到，再找搭配與時態。',
  };
  for (const [id,rule] of Object.entries(en33Guide)) {
    const sample = en33Questions.find(q => q.skill === 'u33-' + id);
    LEARNED_GRAMMAR.guides['u33-' + id] = {topic:'Unit 33 文法',rule,
      example:sample.stem.includes('___') ? sample.stem.replace('___',sample.answer) : sample.answer,limit:'依題目實際句意與時態判斷。'};
  }
  const toEn33Snapshot = examQuestion;
  examQuestion = function(q, scope) {
    const snapshot = toEn33Snapshot(q, scope);
    if (en33Ids.has(q.id)) {
      snapshot[1] = shuffled(snapshot[1]);
      snapshot[8].unit = q.unit;
    }
    return snapshot;
  };
  const en33Unit = {unit:'33', title:'附加問句、附和句與自然地景單字', source:en33Source,
    words:dailyEn33WordRows.map(([word,meaning])=>[word,meaning]),
    lessons:[{id:'u33-weekly',name:'附加問句與附和句',rule:en33Guide['tag-be'],desc:'比較語意、人稱與助動詞',q:en33Questions.map(q=>examQuestion(q,'new'))}]};
  const beforeEn33ListedUnits = allUnits;
  let en33Registered = false;
  allUnits = function() {
    const prior = beforeEn33ListedUnits();
    if (date() < '2026-11-29' || prior.some(unit => unit.unit === '33')) return prior;
    if (!en33Registered) {
      EXAM_QUESTIONS.push(...en33Questions);
      en33Registered = true;
    }
    return [...prior,en33Unit];
  };
  const en33IsCurrent = () => latestWeeklyUnit() === en33Unit;

  const oldEn33Guide = examBasicGuide;
  examBasicGuide = function(q) {
    const raw = en33Ids.has(q?.[4]) && en33Questions.find(item => item.id === q[4]);
    const guide = raw && LEARNED_GRAMMAR.guides[raw.skill];
    return guide ? guide.rule + ' 例句：' + guide.example : oldEn33Guide(q);
  };
  const oldEn33ReviewSkill = reviewSkill;
  reviewSkill = function(q) {
    return en33Questions.find(raw => raw.id === q?.[4])?.skill || oldEn33ReviewSkill(q);
  };
  const oldEn33Application = newUnitApplication;
  newUnitApplication = function(q, level) {
    return en33Ids.has(q.id) ? examQuestion(q,'new') : oldEn33Application(q,level);
  };
  const oldEn33WordExamples = wordClozeExamples;
  wordClozeExamples = function() {
    const pool = oldEn33WordExamples();
    if (en33IsCurrent()) for (const [word,gloss,page,stem] of dailyEn33WordRows) {
      pool.set(wordKey(word),{stem,gloss,sentence:stem.replace('_____',word==='earth'?'Earth':word),
        source:'英文單字33-35.pdf · PDF 第 ' + page + ' 頁詞條；例句自編'});
    }
    return pool;
  };

  const oldEn33UnitPool = newUnitPool;
  newUnitPool = function() {
    if (!en33IsCurrent()) return oldEn33UnitPool();
    const seen = new Set(reviewStore().events.map(event => event.snapshot?.[4]));
    return en33Questions.filter(q => grammarQuestionDue([q.stem]))
      .sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id)));
  };

  const oldEn33Allocation = focusAllocation;
  focusAllocation = function() {
    if (en33IsCurrent()) {
      const c = initCampaign(), mission = missionDate();
      const prior = c.focusAllocations?.[mission];
      const started = allReportSessions().some(a=>a.mission===mission && a.questionSet?.length) ||
        S.active?.mission===mission && S.active.questionSet?.length ||
        Object.values(progressStore()).some(a=>a?.mission===mission && a.questionSet?.length);
      if (prior && prior.unit !== '33' && !started) delete c.focusAllocations[mission];
    }
    return oldEn33Allocation();
  };

  const oldEn33DailyGrammar = dailyGrammar;
  dailyGrammar = function(...args) {
    const grammar = oldEn33DailyGrammar(...args);
    if (!en33IsCurrent()) return grammar;
    const wrong = new Set(englishWrongPool().filter(row=>row.kind==='grammar').map(row=>row.q[0]));
    const recent = new Set(daySessions().filter(a=>a.task==='grammar').flatMap(a=>stat(a)[0].map(row=>questions(a)[row.q]?.[0])));
    const paper = EXAM_QUESTIONS.filter(q=>q.id.startsWith('u32-1129-weekly-') &&
      /countability|amount|agreement|verb-pattern|links/.test(q.skill));
    const wanted = new Set(paper.map(q=>q.id));
    const used = new Set(grammar.map(q=>q[0]));
    const rounds = reviewStore().events, last = new Map(rounds.map(e=>[e.snapshot?.[4],e]));
    const ready = paper.filter(q=>!used.has(q.stem) && !recent.has(q.stem) && grammarQuestionDue([q.stem]))
      .sort((a,b)=>Number(last.has(a.id))-Number(last.has(b.id)) ||
        (last.get(a.id)?.time || '').localeCompare(last.get(b.id)?.time || ''));
    const already = grammar.filter(q=>q[7]==='review'&&wanted.has(q[4])).length;
    const oldScope = grammar.flatMap((q,i)=>q[7]==='review'&&!wanted.has(q[4])?[i]:[]);
    const slots = oldScope.filter(i=>!wrong.has(grammar[i][0]));
    // Reserve space for the documented gaps when older wrong answers fill the review block.
    slots.push(...oldScope.filter(i=>wrong.has(grammar[i][0])).reverse());
    slots.length = Math.min(slots.length, Math.max(0,10-already));
    const covered = new Set(grammar.filter(q=>q[7]==='review'&&wanted.has(q[4]))
      .map(q=>paper.find(raw=>raw.id===q[4]).skill));
    const firstBySkill = [];
    for (const raw of ready) {
      if (covered.has(raw.skill)) continue;
      covered.add(raw.skill);
      firstBySkill.push(raw);
    }
    const ordered = [...firstBySkill, ...ready.filter(raw=>!firstBySkill.includes(raw))];
    for (const [i,raw] of ordered.slice(0,slots.length).entries()) grammar[slots[i]] = examQuestion(raw,'review');
    return grammar;
  };
  const oldEn33DailyVocabulary = dailyWords;
  dailyWords = function(...args) {
    if (!en33IsCurrent()) return oldEn33DailyVocabulary(...args);
    const statusFor = reviewWordStatus;
    const urgent = new Set(unit32Exam1129Words.filter(row=>row[5]===1).map(row=>row[0]));
    reviewWordStatus = function(word,mode,evidence) {
      const status = statusFor(word,mode,evidence);
      const key = wordKey(word);
      const last = evidence.findLast(e=>wordKey(e.word)===key&&e.mode===mode);
      const cleared = last?.day>'2026-11-29' && last.correct && last.help==='none' &&
        last.teaching===false && !wordWasExposed(key,last.day,last.time);
      return urgent.has(key) && !cleared ? {...status,priority:Math.min(status.priority,-5)} : status;
    };
    const foldLexicon = includeLexiconWords;
    includeLexiconWords = function(qs, protectedWords = new Set()) {
      return foldLexicon(qs,new Set([...protectedWords,...urgent]));
    };
    try { return oldEn33DailyVocabulary(...args); }
    finally { reviewWordStatus=statusFor; includeLexiconWords=foldLexicon; }
  };
  syncUnits();
}

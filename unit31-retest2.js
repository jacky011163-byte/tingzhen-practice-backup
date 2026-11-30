'use strict';

// Adapted from 1123 英文單元31複測卷2, pp. 1–2. Numbers are source question numbers.
const unit31Retest2Source = '1123英文單元31複測卷2.pdf';
const unit31Retest2Grammar = [
  ['amount', 'Two sips were safe, but nearly all the soup smelled sour. ___ of the soup smelled sour.', ['Most', 'Many', 'One', 'Both'], 'Most of 加不可數名詞，表示大部分。此處 soup 是不可數名詞。'],
  ['agreement', 'I have two cousins. ___ of them likes hiking, but the other does not.', ['One', 'Both', 'Some', 'Many'], 'One of 指其中一人，搭配 likes。Both of 表示兩人都喜歡，須用 like。'],
  ['amount', 'Nina owns several scarves, but she never wears ___ of them.', ['any', 'every', 'other', 'others'], 'never 是否定，any of them 表示一條都沒戴。every、other、others 不能在這個空格直接接 of them。'],
  ['reference', '“Do you have a spare pencil?” “Yes, I have ___ in my bag.”', ['one', 'the other', 'them', 'that'], 'one 代替一支未特定的 pencil。the other 指兩支當中剩下的那支。'],
  ['amount', 'I like baseball and find every other sport boring. I find ___ other sports boring.', ['all', 'no', 'few', 'only a few'], 'every other sport 在此表示棒球以外每一項運動，因此用 all。'],
  ['amount', 'In a class of twenty, eighteen students like basketball. ___ of the students like it.', ['Most', 'Much', 'Each', 'Few'], '18 人占大多數，用 most。much 用於不可數，each 表示每一個。'],
  ['agreement', 'The twins Leo and Max both passed. ___ of the twins passed.', ['Both', 'One', 'Neither', 'Much'], '有兩名雙胞胎而且兩人都通過，用 both of。'],
  ['amount', 'Choose the word that cannot complete the sentence. “I packed ___ of the comics.”', ['much', 'all', 'several', 'most'], 'comics 是可數複數，可以用 all、several、most。much 用於不可數。'],
  ['agreement', 'Choose the ending that does not work after “Each of ___ has a turn.”', ['it', 'them', 'the students', 'my friends'], 'each of 後面要有可逐一區分的一群人或物，單數 it 不能用。'],
  ['agreement', 'One of my friends ___ like her sister.', ['looks', 'look', 'are looking', 'looked at'], '主詞是單數 one，用 looks like，表示「看起來像」。'],
  ['agreement', 'Some of us ___ playing board games after school.', ['enjoy', 'enjoys', 'wants', 'likes'], 'some of us 指我們之中一些人，用複數動詞 enjoy。enjoy 後接 V-ing。'],
  ['agreement', 'Mrs. Lin has two sons. ___ of them goes to junior high, and the other goes to primary school.', ['One', 'Both', 'Some', 'Two'], 'one of them 指其中一人，搭配 goes。the other 指另一人。'],
  ['agreement', 'Some of ___ tastes sweet.', ['the juice', 'the drinks', 'them', 'the oranges'], 'the juice 是不可數，所以用 tastes。其他選項指複數，須用 taste。'],
  ['reference', 'I have two keys. One opens the front door, and ___ opens the back door.', ['the other', 'others', 'other', 'the others'], '只有兩把鑰匙，先說 one，再用 the other 指剩下的一把。'],
  ['reference', 'The town has one library and plans to build ___ library next year.', ['another', 'other', 'the others', 'others'], 'another 加單數名詞表示再增加一個，這裡指再蓋一座圖書館。'],
  ['reference', 'Reading about a sport is one thing, but playing it is ___.', ['another', 'other', 'others', 'the others'], 'one thing … another 表示兩件不同的事。another 在此代替 another thing。'],
  ['reference', 'I like that blue bike in the window. Can I try ___?', ['it', 'them', 'they', 'ones'], 'it 指前面已指明的那輛藍色腳踏車。them 和 ones 都指複數。'],
  ['reference', 'My umbrella broke, so I need to buy a new ___.', ['one', 'it', 'them', 'ones'], 'one 代替一把新的 umbrella。a new 後需要單數，不能用 ones。'],
  ['amount', 'Eighteen of the twenty guests are full. ___ of the guests can still eat, and ___ of them are full.', ['Few; most', 'Most; few', 'All; many', 'Some; all'], '還吃得下的只有少數，用 few。18 人已吃飽，是大多數，用 most。'],
  ['agreement', '___ of the books has a different cover. Choose ___ to read first.', ['Each; one', 'All; one', 'Both; it', 'Many; one'], 'each of 加單數動詞 has。選一本書閱讀時，用 one 代替一本書。'],
  ['agreement', 'There are fifty books, but only a few belong to me. Only ___ of them are mine.', ['some', 'one', 'each', 'most'], 'a few 提示只有其中幾本，用 some。one 和 each 要配 is，most 與題意不符。'],
  ['amount', 'Mr. Chen made twelve cookies and gave ten to his neighbors. He gave ___ away.', ['most of them', 'much of them', 'most of it', 'one of it'], '十塊占大多數。cookies 是複數，所以用 most of them。give … away 表示把東西送人。'],
  ['reference', 'These apples are old. Is there ___ fruit stand nearby?', ['another', 'other', 'others', 'the others'], 'another 加單數名詞 stand，表示另一個未指定的攤位。'],
  ['amount', 'She spent ___ of her money on food.', ['much', 'several', 'both', 'many'], 'money 是不可數名詞，可用 much of。several、both 和 many 搭配可數複數。'],
  ['reference', 'I get along with everyone in my class except Ben. I don’t like ___ of the students. His name is Ben.', ['one', 'any', 'some', 'few'], '上下文指出只有 Ben 一人，用 one of the students。not … any 表示一個也不喜歡。'],
].map(([skill, stem, options, explain], index) => ({
  id: 'u31-retest2-' + (index + 1),
  unit: '31',
  skill: 'u31-quantifiers-' + skill,
  topic: 'Unit 31｜不定代名詞與數量詞',
  source: unit31Retest2Source + ' · PDF 第 ' + (index < 21 ? 1 : 2) + ' 頁',
  number: index + 1,
  answerSource: '依原卷考點改編',
  stem,
  options,
  answer: options[0],
  explain,
}));

EXAM_QUESTIONS.push(...unit31Retest2Grammar);
const unit31Retest2Ids = new Set(unit31Retest2Grammar.map(q => q.id));
const beforeUnit31Retest2ExamQuestion = examQuestion;
examQuestion = function (raw, scope) {
  const question = beforeUnit31Retest2ExamQuestion(raw, scope);
  if (unit31Retest2Ids.has(raw.id)) question[1] = shuffled(question[1]);
  return question;
};

const unit31Retest2Words = [
  ['pharmacy', '藥局', 'I filled my doctor’s prescription at the _____.'],
  ['restroom', '洗手間', '“Where can I wash my hands?” “The _____ is next to the classroom.”'],
  ['bookstore', '書店', 'Lily bought two storybooks at the _____.'],
  ['downtown', '在市中心', 'My dad works _____, right in the center of the city.'],
  ['cafeteria', '自助餐廳', 'Students carry their lunch trays to a table in the school _____.'],
  ['metro', '地鐵', 'To avoid the busy roads, we took the _____ from an underground station.'],
  ['railway', '鐵路', 'A new _____ connects the towns, and trains run on it every hour.'],
  ['theater', '戲院', 'We showed our movie tickets at the entrance to the _____.'],
  ['supermarket', '超市', 'We went to the _____ to buy eggs, milk, and vegetables.'],
  ['restaurant', '餐廳', 'We ordered dinner from a menu at the _____.'],
  ['hospital', '醫院', 'The ambulance took the injured rider to the _____.'],
  ['airport', '機場', 'We arrived at the _____ two hours before our flight.'],
  ['museum', '博物館', 'Our class saw dinosaur bones at the _____.'],
  ['bakery', '麵包店', 'We bought a fresh loaf of bread at the _____.'],
  ['police station', '警察局', 'The officer took the lost wallet back to the _____.'],
  ['fire station', '消防局', 'The firefighters parked their trucks at the _____.'],
  ['post office', '郵局', 'I bought stamps and mailed the parcel at the _____.'],
  ['department store', '百貨公司', 'The _____ sells shoes on one floor and furniture on another.'],
  ['convenience store', '便利商店', 'I stopped at the small 24-hour _____ for a bottle of water.'],
  ['drugstore', '藥局', 'The corner _____ sells medicine and personal care products.'],
];


for (const [word, meaning, stem] of unit31Retest2Words) {
  if (importedWordMap.has(word) || libraryWordBank().some(pair => wordKey(pair[0]) === word)) continue;
  const entry = {word, meaning, units: ['31'], sources: [unit31Retest2Source],
    examples: [stem.replace('_____', word)]};
  IMPORTED_VOCABULARY.push(entry);
  importedWordMap.set(word, entry);
}

if (typeof LEARNED_GRAMMAR !== 'undefined') Object.assign(LEARNED_GRAMMAR.guides, {
  'u31-quantifiers-amount': {
    topic: '數量詞',
    rule: '先看名詞能不能數，再用題目線索判斷是全部、大多數、一些或很少。',
    example: 'Most of the water is cold. Most of the bottles are empty.',
    limit: 'much 配不可數名詞，many 和 few 配可數複數。most 可用在兩類。',
  },
  'u31-quantifiers-agreement': {
    topic: '數量詞與動詞搭配',
    rule: '找 of 前面的主詞。one of 和 each of 用單數動詞，both of 用複數動詞。some of 要看後面的名詞。',
    example: 'One of the boys walks to school. Both of the boys walk to school.',
    limit: 'some of the milk is 與 some of the cups are 用的是同一個判斷方法。',
  },
  'u31-quantifiers-reference': {
    topic: '不定代名詞',
    rule: '用 one 代替同類的一個，用 it 指原本那一個。兩個之中剩下的用 the other，再多一個用 another。',
    example: 'I have two pens. One is blue and the other is black. I need another pen.',
    limit: '先找前文提到的人或物，再確認它是否已被指定及共有幾個。',
  },
});

const beforeUnit31Retest2SameMeaning = sameMeaning;
sameMeaning = function (first, second) {
  const aliases = [['metro', 'subway'], ['railway', 'railroad']];
  return aliases.some(pair => pair.includes(first) && pair.includes(second)) ||
    beforeUnit31Retest2SameMeaning(first, second);
};


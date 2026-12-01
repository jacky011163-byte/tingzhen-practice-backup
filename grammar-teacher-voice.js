'use strict';
// 2026-12-01 家長要求：文法小幫手講得更像老師、記憶方式更明確。
// 每個考點：talk（老師口語說明）、chant（口訣）、steps（判斷步驟）、good（正確短例句）、bad（常見錯誤與原因）。
// 只改答錯後顯示的小幫手內容；題目、答案、題量與證據紀錄方式都不變。
const TEACHER_TALK = {
  causative: {
    talk: '「叫別人去做事」有兩派。make（逼）、have（請、叫）、let（讓）是霸氣三兄弟，人後面直接接原形動詞，不加 to。ask、tell、want 比較客氣，人後面要先加 to 再接動作。就算前面是過去式 had、made、let，後面的動作還是原形喔！',
    chant: 'make、have、let 霸氣三兄弟，人後原形不帶 to；ask、tell、want 有禮貌，人後一定加 to。',
    steps: ['先圈出動詞：是 make／have／let，還是 ask／tell／want？', '再看「人」後面的動作：三兄弟用原形，其他加 to。'],
    good: 'Mom had me clean my room. / Mom asked me to clean my room.',
    bad: 'Mom had me to clean my room. → had 是三兄弟，不加 to。'
  },
  request: {
    talk: 'ask、tell、want 是「拜託或要求某人去做」，順序是：動詞＋人＋to＋原形。要叫人「不要」做，就把 not 放在 to 前面，變成 not to。',
    chant: 'ask、tell、want，接人再接 to；叫人別做，not 站在 to 前面。',
    steps: ['找到 ask／tell／want。', '人後面加 to＋原形；要否定就用 not to。'],
    good: 'Dad told me not to run. / Ms. Lin asked us to sit down.',
    bad: 'Dad told me don’t run. → 要說 told me not to run。'
  },
  help: {
    talk: 'help 是中間派：help＋人＋原形，或 help＋人＋to＋原形，兩種都對。所以看到 help，to 可以有也可以沒有。',
    chant: 'help 中間派，to 可帶可不帶。',
    steps: ['確定動詞是 help。', '後面的動作用原形，或 to＋原形都可以。'],
    good: 'I helped Mom wash the car. / I helped Mom to wash the car.',
    bad: 'I helped Mom washing the car. → help 後面不用 -ing。'
  },
  sensory: {
    talk: 'see、hear、watch、feel 這些感官動詞，後面的人如果「從頭到尾做完一件事」，用原形；如果是「剛好看到他正在做」，用 -ing。不能加 to。',
    chant: '看全程用原形，看一半用 -ing，感官動詞不加 to。',
    steps: ['找到 see／hear／watch／feel。', '整個動作看完用原形，看到正在進行用 -ing。'],
    good: 'I heard Amy sing a song. / I saw Ben crossing the road.',
    bad: 'I saw him to cross the road. → 感官動詞後面不加 to。'
  },
  emotion: {
    talk: '-ed 是「我心裡覺得」，-ing 是「它讓人覺得」。先問自己：這裡在說誰的感覺？是心裡的感受，就用 -ed；是某個東西帶來的感覺，就用 -ing。',
    chant: '心裡覺得用 -ed，讓人覺得用 -ing。',
    steps: ['找出「感受者」和「造成感受的東西」。', '說感受者的心情用 -ed；說東西的特質用 -ing。'],
    good: 'The movie was boring, so I felt bored.',
    bad: 'I am boring. → 這樣意思變成「我很無聊、讓人覺得無趣」。'
  },
  'make-adjective': {
    talk: 'make＋人或東西＋形容詞，意思是「讓他變得怎麼樣」。後面放的是狀態，所以用形容詞，不用副詞。',
    chant: 'make 讓人變怎樣，後面放形容詞。',
    steps: ['看到 make＋人／物。', '後面描述「變成什麼狀態」，用形容詞。'],
    good: 'The song makes me happy.',
    bad: 'The song makes me happily. → 狀態用形容詞 happy。'
  },
  linking: {
    talk: 'look、sound、smell、taste、feel 在說「感覺起來怎麼樣」的時候，後面放形容詞，不放副詞。如果要說「像什麼東西」，就加 like 再接名詞。',
    chant: '感覺怎樣用形容詞，像什麼東西用 like。',
    steps: ['看動詞是不是在描述「看起來／聽起來／聞起來」。', '描述狀態用形容詞；要接名詞就加 like。'],
    good: 'The cake smells good. It smells like chocolate.',
    bad: 'The cake smells well. → 描述味道用形容詞 good。'
  },
  giving: {
    talk: '把東西「送到」某人手上，用 to：give、send、show。為了某人「去做、去買」，用 for：buy、make、cook。',
    chant: '送過去用 to，為你做用 for。',
    steps: ['找出授與動詞。', 'give／send／show 用 to；buy／make 用 for。'],
    good: 'I gave a card to Mom. / I made a cake for Mom.',
    bad: 'I bought a gift to Ben. → buy 要用 for Ben。'
  },
  comparison: {
    talk: '兩個東西比高低，用比較級，後面常跟著 than。短的字加 -er，長的字前面加 more，兩個不能一起用。',
    chant: '兩個比，-er 或 more 配 than；短字加 -er，長字用 more。',
    steps: ['確定是「兩個」在比。', '短字加 -er、長字用 more，後面接 than。'],
    good: 'Ben is taller than Tom. / This book is more interesting than that one.',
    bad: 'Ben is more taller than Tom. → -er 和 more 只能選一個。'
  },
  superlative: {
    talk: '從三個以上或一整群裡面挑出「最」怎樣的，用最高級，前面通常有 the。短字加 -est，長字用 most。',
    chant: '一群裡面選第一，the 加 -est 或 most。',
    steps: ['確定是在一群裡比。', '用 the＋最高級，常見 in／of 說明範圍。'],
    good: 'Amy is the tallest girl in our class.',
    bad: 'Amy is the most tallest. → -est 和 most 只能選一個。'
  },
  spend: {
    talk: '花錢、花時間有三種說法：「人」spend 錢或時間；「東西」cost 多少錢；「做某件事」花你多少時間，用 It takes＋人＋時間＋to 做事。',
    chant: '人 spend，物 cost，做事花多久用 It takes。',
    steps: ['先看主詞是人、東西，還是 It。', '人→spend（on 東西／V-ing）；物→cost；It→takes＋人＋時間＋to V。'],
    good: 'I spent an hour reading. / The book cost 200 dollars. / It took me an hour to read it.',
    bad: 'The book spent me 200 dollars. → 東西用 cost。'
  },
  transport: {
    talk: '說「用什麼交通工具」：by 後面直接放交通工具，不加 a 或 the；用 take 的話要加冠詞。走路是 on foot。',
    chant: 'by 後面光溜溜，take 後面帶冠詞，走路就是 on foot。',
    steps: ['看前面是 by 還是 take。', 'by bus／take a bus；走路 on foot。'],
    good: 'I go to school by bus. / I take a bus to school. / I go to school on foot.',
    bad: 'I go to school by a bus. → by 後面不加 a。'
  },
  equality: {
    talk: '兩個「一樣」怎麼樣，用 as＋原級＋as。兩個 as 像夾子，中間只能夾原本的樣子，不能放比較級。',
    chant: '兩個 as 像夾子，中間夾原級。',
    steps: ['看到 as … as。', '中間放原級形容詞或副詞。'],
    good: 'Amy is as tall as Mia. / Ben runs as fast as Tom.',
    bad: 'Amy is as taller as Mia. → 中間用原級 tall。'
  },
  quantity: {
    talk: '先問自己：這個東西能不能一個一個數？能數的（apples、books）用 many；數不出來、只能說「量」的（water、money、time）用 much。',
    chant: '數得出來用 many，數不出來用 much。',
    steps: ['看名詞能不能一個一個數。', '可數複數用 many；不可數用 much。'],
    good: 'How many apples do you have? / How much water do you drink?',
    bad: 'How many water? → water 不能數，要用 much。'
  },
  'how-much-many': {
    talk: 'How much 和 How many 都在問「多少」。能一個一個數的東西用 How many＋複數名詞；不能數的量用 How much。問「多少錢」也用 How much。',
    chant: '數得出來 How many，數不出來 How much，問價錢也用 How much。',
    steps: ['看後面的名詞，或回答在說數量還是價錢。', '可數複數→How many；不可數或價錢→How much。'],
    good: 'How many pens? Three. / How much milk? A little. / How much is it? Ten dollars.',
    bad: 'How many is the orange? → 問價錢用 How much。'
  },
  'some-any': {
    talk: '一般來說，肯定句用 some，否定句和問句用 any。不過，請別人吃東西、或想跟人要東西的問句，用 some 比較有禮貌。',
    chant: '肯定用 some，否定和疑問用 any；請人吃喝、想要東西，問句也用 some。',
    steps: ['先看句子是肯定、否定還是問句。', '問句如果是在請人吃喝或客氣要東西，用 some。'],
    good: 'I have some money. / I don’t have any money. / Would you like some tea?',
    bad: 'I don’t have some money. → 否定句用 any。'
  },
  'u32-one': {
    talk: '前面說過一種東西，不想再說一次名詞，就用 one 代替「同一類的一個」，多個就用 ones。如果是「就是剛剛那一個」，用 it。',
    chant: '同類一個用 one，同類多個用 ones，就是那一個用 it。',
    steps: ['找前面提到的名詞。', '同類的一個→one；多個→ones；同一個→it。'],
    good: 'This cup is dirty. Can I have a clean one? / I like the red ones.',
    bad: 'I lost my pen, so I bought a new it. → 新的是同類另一支，用 one。'
  },
  'u32-1129-amount': {
    talk: 'most of、some of、all of 後面的動詞，要看 of 後面的名詞：是可數複數就用複數動詞，是不可數就用單數動詞。',
    chant: 'some／most／all of 不做主，看 of 後面的名詞。',
    steps: ['找到 of 後面的名詞。', '可數複數→are／複數動詞；不可數→is／單數動詞。'],
    good: 'Most of the books are new. / Most of the milk is cold.',
    bad: 'Most of the milk are cold. → milk 不可數，用 is。'
  },
  'u32-1129-agreement': {
    talk: 'one of the boys、each of the boys 雖然後面有複數名詞，但真正的主角是「其中一個」「每一個」，所以動詞用單數。both of 是兩個，用複數。',
    chant: 'one of、each of 看單數，both of 看兩個，some／most of 看後面。',
    steps: ['找出真正的主角：one／each 還是 both？', 'one／each 用單數動詞；both 用複數動詞。'],
    good: 'One of the boys is late. / Each of the cups is clean. / Both of them are late.',
    bad: 'One of the boys are late. → 主角是 one，用 is。'
  },
  'u32-1129-countability': null, // 與 quantity 相同，見下方
  'u32-1129-links': {
    talk: 'because 後面接原因；although 是「雖然」，後面就不要再加 but；要說「然後接著做」用 and then。',
    chant: 'because 給原因，although 不配 but，接著做用 and then。',
    steps: ['看前後兩句是什麼關係：原因、轉折，還是先後？', '原因→because；雖然→although（不加 but）；先後→and then。'],
    good: 'Although it rained, we played outside. / I ate lunch and then left.',
    bad: 'Although it rained, but we played. → although 和 but 只用一個。'
  },
  'u32-1129-verb-pattern': {
    talk: '有些動詞後面要 to＋原形，例如 hope、want、plan、decide；有些動詞後面要 -ing，例如 enjoy、finish、avoid。介系詞（of、at、in…）後面如果放動作，一律用 -ing。',
    chant: '想要計畫用 to，喜歡完成避免用 -ing，介系詞後面也 -ing。',
    steps: ['先看前面的動詞或介系詞。', 'hope／want 接 to V；enjoy／finish／介系詞接 V-ing。'],
    good: 'She hopes to read it. / She dreams of reading it. / I enjoy drawing.',
    bad: 'I enjoy to draw. → enjoy 後面接 drawing。'
  },
  'u32-1129-quantity-context': {
    talk: '先弄清楚「到底有幾個」，再選字。few 是「很少，幾乎沒有」；a few 是「有一些」。',
    chant: 'few 少得可憐，a few 還有幾個。',
    steps: ['算出題目裡的數量。', '很少、不夠→few；有幾個→a few。'],
    good: 'Only two of ten came. Few came. / I have a few friends here.',
    bad: 'Ten of twelve came, so few came. → 大部分都來了，不能說 few。'
  },
  'u32-1129-future': {
    talk: '說「已經計畫好要做的事」，常用 be going to＋原形；先找有沒有 tomorrow、next week 這種未來時間。',
    chant: '看到未來時間，計畫好的事用 be going to。',
    steps: ['找未來時間詞。', '已安排好的計畫用 am／is／are going to＋原形。'],
    good: 'I am going to visit Grandma tomorrow.',
    bad: 'I going to visit Grandma. → 要有 am。'
  },
  'u32-1129-reference': {
    talk: '同一個東西用 it；同類的另一個用 one。兩個裡面剩下的那個叫 the other，再多拿一個叫 another。',
    chant: '同一個用 it，同類用 one；兩個裡剩下 the other，再來一個 another。',
    steps: ['先問：是同一個，還是同類的另一個？', '再數：一共幾個？剩下那個→the other；多一個→another。'],
    good: 'I have two pens. One is blue, and the other is red. I need another pen.',
    bad: 'I have two pens. One is blue, and another is red. → 兩個中剩下的用 the other。'
  },
  'u32-1129-comparison': {
    talk: '兩個東西比較，用比較級＋than；想說「多一點點」，在比較級前面加 a little。',
    chant: '差一點用 a little，加在比較級前面。',
    steps: ['確定是兩者比較。', 'a little＋比較級＋than。'],
    good: 'This bag is a little heavier than that bag.',
    bad: 'This bag is a little heavy than that bag. → 有 than 要用比較級 heavier。'
  },
  'u32-1129-take-time': {
    talk: '說「做某件事花某人多少時間」：It takes＋人＋時間＋to＋原形。過去式就用 took。',
    chant: 'It takes 人 時間 to 做事。',
    steps: ['找出花的時間和要做的事。', '套 It takes／took＋人＋時間＋to V。'],
    good: 'It takes me ten minutes to walk home.',
    bad: 'It takes me ten minutes walking home. → 要用 to walk。'
  },
  'u32-1129-word-choice': {
    talk: 'have 是「擁有」，wear 是「穿著、戴著」。有眼鏡不代表正戴著，要看句子在說哪一種。',
    chant: '擁有用 have，身上戴著穿著用 wear。',
    steps: ['看句子在說「有」還是「戴著」。', '有→have；戴著、穿著→wear。'],
    good: 'I have glasses, but I only wear them to read.',
    bad: 'She is having a red hat today. → 戴著要說 wearing。'
  },
  'tag-general': {
    talk: '附加問句就是在句子後面問一句「對吧？」。前面肯定，後面就否定；前面否定，後面就肯定。動詞要「照抄」前面的 be 動詞或助動詞，沒有的話請 do／does／did 來幫忙，主詞換成代名詞。',
    chant: '前肯後否、前否後肯；助動詞照抄，沒有就請 do 幫忙；主詞換代名詞。',
    steps: ['找前面句子的 be 動詞或助動詞（沒有就看時態用 do／does／did）。', '肯定改否定、否定改肯定，主詞換成代名詞。'],
    good: 'Amy is tired, isn’t she? / Tom plays chess, doesn’t he? / You can swim, can’t you?',
    bad: 'Amy is tired, doesn’t she? → 前面是 is，後面照抄 isn’t。'
  },
  'u33-tag-be': {
    talk: '前面有 am、is、are、was、were，附加問句就照抄這個 be 動詞，再把肯定變否定（或否定變肯定），主詞換成代名詞。',
    chant: '前面有 be，後面照抄 be；前肯後否，前否後肯。',
    steps: ['找出 be 動詞和主詞。', '肯否相反＋代名詞：The doors are → aren’t they。'],
    good: 'The doors are open, aren’t they? / Nina is waiting, isn’t she?',
    bad: 'The doors are open, don’t they? → 前面是 are，後面用 aren’t。'
  },
  'u33-tag-do': {
    talk: '前面只有一般動詞（plays、went），沒有 be 也沒有助動詞，就要請 do 家族來幫忙：現在式主詞是第三人稱單數用 does，其他用 do；過去式一律用 did。',
    chant: '沒有助動詞，請 do 來幫忙：he／she／it 用 does，過去都用 did。',
    steps: ['確定前面是一般動詞，看時態。', '現在→do／does，過去→did；肯否相反。'],
    good: 'Tom plays chess, doesn’t he? / They went home, didn’t they?',
    bad: 'Tom plays chess, isn’t he? → 一般動詞要用 does 幫忙。'
  },
  'u33-tag-modal': {
    talk: 'can、will、should、must 這些助動詞，附加問句直接照抄。will 的否定是 won’t，can 的否定是 can’t。',
    chant: '助動詞照抄就對了，will 的否定是 won’t。',
    steps: ['找出 can／will／should。', '照抄並肯否相反；you’ll 是 you will → won’t you。'],
    good: 'You can swim, can’t you? / You’ll come tomorrow, won’t you?',
    bad: 'You’ll come, don’t you? → 前面是 will，後面用 won’t。'
  },
  'u33-tag-have': {
    talk: 'has 有兩種身分：has left、has finished 的 has 是助動詞，附加問句照抄 hasn’t；has to、has a dog 的 has 是一般動詞，要請 doesn’t 幫忙。',
    chant: 'has＋過去分詞照抄 has，has to／has 東西請 does。',
    steps: ['看 has 後面接什麼。', '接過去分詞→hasn’t；接 to 或名詞→doesn’t。'],
    good: 'Ben has already left, hasn’t he? / Ben has to go now, doesn’t he?',
    bad: 'Ben has left, doesn’t he? → has left 是完成式，用 hasn’t。'
  },
  'u33-tag-special': {
    talk: '有幾個特別的要記：There is／are 附加問句保留 there；this、that 變成 it，these、those 變成 they；I am 的附加問句是 aren’t I。',
    chant: 'there 留 there，this／that 變 it，I am 配 aren’t I。',
    steps: ['看主詞是不是 there、this、that 或 I am。', '套特別規則，再肯否相反。'],
    good: 'There are two chairs, aren’t there? / This is your bag, isn’t it? / I’m late, aren’t I?',
    bad: 'This is your bag, isn’t this? → 附加問句用 it。'
  },
  'u33-tag-subject': {
    talk: '主詞如果是一件事（Reading、To swim），附加問句用 it；如果是 everyone、everybody，附加問句用 they。',
    chant: '一件事用 it，大家都（everyone）用 they。',
    steps: ['找主詞是「一件事」還是「每個人」。', '事情→it；everyone／everybody→they。'],
    good: 'Reading is fun, isn’t it? / Everyone is here, aren’t they?',
    bad: 'Reading is fun, isn’t reading? → 主詞換成 it。'
  },
  'u33-tag-negative': {
    talk: 'never、seldom、hardly、nothing、no one 這些字本身就是「否定」，所以整句算否定句，附加問句要用肯定。',
    chant: '看到 never、no，前面算否定，後面要肯定。',
    steps: ['圈出 never／seldom／nothing 等否定字。', '前面算否定→附加問句用肯定。'],
    good: 'He never parks here, does he? / Nothing is wrong, is it?',
    bad: 'He never parks here, doesn’t he? → never 已經是否定，後面用 does he。'
  },
  'u33-tag-response': {
    talk: '回答附加問句，只看「事實」：事實是「有、是」就 Yes＋肯定；事實是「沒有、不是」就 No＋否定。Yes 後面一定肯定，No 後面一定否定。',
    chant: '只看事實回答；Yes 配肯定，No 配否定。',
    steps: ['先想事實是什麼。', '是→Yes, … are；不是→No, … aren’t。'],
    good: 'You aren’t hungry, are you? — No, I’m not.（我不餓）',
    bad: 'Yes, I’m not. → Yes 後面不能接否定。'
  },
  'u33-tag-intent': {
    talk: '附加問句有時是在「確認」自己已經知道的事，有時是在「問對方同不同意」。先看說話的人想做什麼，再選句子。',
    chant: '確認用附加問句，問人意見也用附加問句。',
    steps: ['看說話的人是要確認還是要徵求同意。', '再檢查肯否與助動詞。'],
    good: 'It’s a nice day, isn’t it?（想要你同意）',
    bad: '只看單字不看情境 → 先讀懂說話的人想做什麼。'
  },
  'u33-agree-end': {
    talk: '附和別人說「我也是」：對方說肯定句，句尾加 too；對方說否定句，句尾加 either。',
    chant: '肯定也是用 too，否定也不用 either。',
    steps: ['看前一句是肯定還是否定。', '肯定→…, too；否定→…, either。'],
    good: 'I like cats. I do, too. / I don’t like rain. I don’t, either.',
    bad: 'I don’t like rain. I don’t, too. → 否定要用 either。'
  },
  'u33-agree-invert': {
    talk: '用 So 和 Neither 說「我也是／我也不」：肯定用 So，否定用 Neither，後面順序是「助動詞或 be 動詞＋主詞」。Neither 本身已經是否定，後面不要再加 not。',
    chant: 'So 跟肯定、Neither 跟否定，助動詞先站、主詞在後。',
    steps: ['看前一句肯定還是否定，選 So 或 Neither。', '照前一句的時態選助動詞，順序：So／Neither＋助動詞＋主詞。'],
    good: 'I can swim. So can Amy. / I didn’t go. Neither did Ben.',
    bad: 'Neither didn’t Ben. → Neither 已經是否定，用 Neither did Ben。'
  },
  'u33-cloze-review': null, // 與 emotion 相同
  'u31-quantifiers-amount': null,
  'u31-quantifiers-agreement': null,
  'u31-quantifiers-reference': null,
  'learned-gerund': {
    talk: 'enjoy、practice、finish 這些動詞後面要放 -ing；介系詞（in、at、of、about）後面如果是動作，也一定變 -ing。',
    chant: '喜歡練習完成，後面都 -ing；介系詞後面也 -ing。',
    steps: ['看前面是哪個動詞或介系詞。', '指定動詞或介系詞後面的動作用 V-ing。'],
    good: 'They practice playing basketball. / I am good at drawing.',
    bad: 'They practice to play basketball. → practice 接 playing。'
  },
  'learned-infinitive': {
    talk: 'want、hope、plan、decide 這些「想做、打算做」的動詞，後面接 to＋原形。',
    chant: '想要打算做，後面 to＋原形。',
    steps: ['找到 want／hope／plan／decide。', '後面用 to＋原形動詞。'],
    good: 'We hope to see you soon.',
    bad: 'We hope seeing you. → hope 接 to see。'
  },
  'learned-reason': {
    talk: 'because 後面接一整句（有主詞和動詞）；because of 後面只接名詞。',
    chant: 'because 接句子，because of 接名詞。',
    steps: ['看後面是完整句子還是名詞。', '句子→because；名詞→because of。'],
    good: 'I stayed home because I was ill. / I stayed home because of the rain.',
    bad: 'because of I was ill → 後面是句子要用 because。'
  },
  'learned-contrast': {
    talk: 'although 是「雖然」，but 是「但是」，中文會一起說，英文只能選一個。',
    chant: '雖然但是，英文只選一個。',
    steps: ['看句子已經有 although 還是 but。', '已經有一個，就不要再加另一個。'],
    good: 'Although it was cold, we went out. / It was cold, but we went out.',
    bad: 'Although it was cold, but we went out. → 只能留一個。'
  },
  'learned-if': {
    talk: 'if 說「如果」的條件，就算是未來的事，if 那句用現在式；結果那句才用 will。',
    chant: 'if 那半句用現在，結果那半句用 will。',
    steps: ['找出 if 的條件句和結果句。', '條件用現在式，結果用 will＋原形。'],
    good: 'If it rains tomorrow, we will stay home.',
    bad: 'If it will rain tomorrow, … → if 那句用 rains。'
  },
  'learned-adverb': {
    talk: '比較「兩個人做事做得怎麼樣」，用副詞比較級：fast→faster，well→better，-ly 的副詞前面加 more。',
    chant: '動作比快慢，副詞加 -er 或 more，well 變 better。',
    steps: ['確定在比較兩個人的動作。', '用副詞比較級＋than。'],
    good: 'Ben runs faster than Tom. / Amy sings better than I do.',
    bad: 'Amy sings gooder than I do. → well 的比較級是 better。'
  },
  'learned-weather': {
    talk: '說「天氣怎麼樣」用 It is＋形容詞；說「有雨、有雪」用 There is＋名詞。',
    chant: '天氣怎樣用 It is，有雨有雪用 There is。',
    steps: ['看後面是形容詞還是名詞。', '形容詞→It is／was；名詞→There is／was。'],
    good: 'It was cold yesterday. / There was a lot of rain.',
    bad: 'It was a lot of rain. → 有雨用 There was。'
  }
};
TEACHER_TALK['u32-1129-countability'] = TEACHER_TALK.quantity;
TEACHER_TALK['u33-cloze-review'] = TEACHER_TALK.emotion;
TEACHER_TALK['u31-quantifiers-amount'] = TEACHER_TALK['u32-1129-amount'];
TEACHER_TALK['u31-quantifiers-agreement'] = TEACHER_TALK['u32-1129-agreement'];
TEACHER_TALK['u31-quantifiers-reference'] = TEACHER_TALK['u32-1129-reference'];
TEACHER_TALK['learned-linking'] = TEACHER_TALK.linking;
TEACHER_TALK['learned-giving'] = TEACHER_TALK.giving;
TEACHER_TALK['comparison-mixed'] = TEACHER_TALK.superlative && {
  ...TEACHER_TALK.superlative,
  talk: '先看每個空格各自在比什麼：兩個比用比較級＋than，一群裡挑「最」用 the＋最高級。第二高、第三大，就是序數＋最高級。',
  chant: '兩個比用 than，一群挑最用 the；第幾名就加序數。',
  good: 'Ben is the second tallest boy. Only Tom is taller than Ben.',
  bad: 'Ben is the second taller boy. → 排名用最高級 tallest。'
};
TEACHER_TALK['adverb-superlative'] = {
  talk: '問一群人裡誰「做得最好、跑得最快」，修飾的是動作，所以用副詞最高級：well→best，fast→fastest，carefully→most carefully。',
  chant: '動作做得最好，副詞最高級；well 變 best。',
  steps: ['確定是在一群裡比動作。', '用副詞最高級。'],
  good: 'Amy sings the best of the three children.',
  bad: 'Amy sings the goodest. → well 的最高級是 best。'
};
TEACHER_TALK['emotion-preposition'] = {
  talk: '情緒形容詞常跟固定的介系詞一起出現，要成對記：interested in（對…有興趣）、excited about（對…很興奮）、afraid of（害怕…）、proud of（以…為傲）。',
  chant: '情緒詞和介系詞是一對，整組一起背。',
  steps: ['找出情緒形容詞。', '想它固定搭配的介系詞。'],
  good: 'I am interested in music. / He is proud of his son.',
  bad: 'I am interested about music. → interested 配 in。'
};

// 原本歸到「這一題」的題目，用題目本身判斷是不是常見考點。
function teacherKeyFor(q, lesson) {
  if (lesson?.key && TEACHER_TALK[lesson.key]) return lesson.key;
  const text = [q?.[0], ...(q?.[1] || []), q?.[2], q?.[3]].join(' ');
  if (/\bhow\s+(?:much|many)\b/i.test(text)) return 'how-much-many';
  if ((q?.[1] || []).some(o => /\b(?:some|any)\b/i.test(o)) && /\b(?:some|any)\b/i.test(String(q?.[2]))) return 'some-any';
  const opts = (q?.[1] || []).map(o => String(o).toLowerCase());
  if (opts.some(o => /ing$/.test(o) && opts.includes(o.replace(/ing$/, 'ed')))) return 'emotion';
  if (/附加問句/.test(text) || /,\s*_{2,}\s*\?\s*$/.test(String(q?.[0]))) return 'tag-general';
  if (/\b(?:had|has|have|made|make|makes|let|lets)\b[^.?!]{0,30}_{2,}/i.test(String(q?.[0])) && /使役/.test(text)) return 'causative';
  return null;
}
function teacherVoiceCard(t) {
  return '<section class="grammar-helper-memory teacher-voice"><h3>👩‍🏫 老師這樣說</h3><p class="teacher-voice-talk">' + E(t.talk) + '</p>' +
    '<p class="grammar-helper-memory-line teacher-voice-chant">📌 口訣：' + E(t.chant) + '</p>' +
    (t.steps?.length ? '<ol class="teacher-voice-steps">' + t.steps.map(s => '<li>' + E(s) + '</li>').join('') + '</ol>' : '') +
    '<p class="teacher-voice-good"><b>✓ 這樣說</b>　' + E(t.good) + '</p>' +
    (t.bad ? '<p class="teacher-voice-bad"><b>✗ 小心</b>　' + E(t.bad) + '</p>' : '') + '</section>';
}
const teacherMemoryCardBase = helperMemoryCard;
helperMemoryCard = function (q, lesson) {
  const key = teacherKeyFor(q, lesson), talk = key && TEACHER_TALK[key];
  return talk ? teacherVoiceCard(talk) : teacherMemoryCardBase(q, lesson);
};

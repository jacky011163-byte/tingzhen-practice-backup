'use strict';

// Original learner-facing texts. Keep passage and question IDs stable after release.
const GATE_READING_PACK = {
  id: 'gate-20261123-a',
  readings: [
    {
      id: 'gate-a-river-bus',
      title: 'The Blue Bus',
      text: 'On Saturday, Jo wants to visit the library. She leaves her house and walks to the park. The blue bus stops at the park at nine. Jo gets on. When the bus stops at the market, she stays on it. At the next stop, the bridge, she gets off. Her friend meets her there. They walk across the bridge to the library together.',
      q: [
        {id: 'gate-a-river-bus-1', q: 'Where does Jo start her trip?', o: ['At the market.', 'At her house.', 'At the park.', 'At the bridge.'], a: 1, ex: '先找第一個移動動作 leaves her house。公園是上車處，家才是整趟旅程的起點。', tag: 'DETAIL'},
        {id: 'gate-a-river-bus-2', q: 'Where does Jo get on the bus?', o: ['At the bridge.', 'At the library.', 'At the market.', 'At the park.'], a: 3, ex: '公車九點停在公園，下一句的 gets on 表示 Jo 在那裡上車。', tag: 'DETAIL'},
        {id: 'gate-a-river-bus-3', q: 'Which three places does Jo reach in this order?', o: ['The park, the market, the bridge.', 'The market, the park, the bridge.', 'The park, the bridge, the market.', 'The bridge, the market, the park.'], a: 0, ex: '把三個線索連起來。她在公園上車，車經過市場，下一站才到橋邊。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-river-bus-4', q: 'Which part of the trip does Jo make with her friend?', o: ['The walk from home to the park.', 'The bus ride from the park to the market.', 'The walk from the bridge to the library.', 'The bus ride from the market to the bridge.'], a: 2, ex: 'meets her there 的 there 指上一句的橋邊。會合之後，兩人才一起步行到圖書館。', tag: 'CONTEXT_INTEGRATION'}
      ]
    },
    {
      id: 'gate-a-book-bag',
      title: 'The Two Book Bags',
      text: 'Our class has a green bag and a yellow bag for books. On Monday both bags are empty. First, May puts her animal book in the green bag. Then Sam puts his space book in the yellow bag. On Tuesday the class needs the green bag for a game. May moves her book into the yellow bag. After the game, Sam takes his own book home. May leaves hers at school.',
      q: [
        {id: 'gate-a-book-bag-1', q: 'Which book is in the green bag on Monday after May puts it there?', o: ['A space book.', 'A game book.', 'An animal book.', 'A book about school.'], a: 2, ex: '週一 May 先把她的動物書放入綠袋。黃色袋子是 Sam 起初放太空書的地方。', tag: 'DETAIL'},
        {id: 'gate-a-book-bag-2', q: 'Why does May move her book on Tuesday?', o: ['The class needs the green bag for a game.', 'Sam wants to read her book at home.', 'The yellow bag is too heavy.', 'She wants to take the green bag home.'], a: 0, ex: '把週二的相鄰兩句合起來。全班要用綠袋玩遊戲，所以 May 把書移走。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-book-bag-3', q: 'Just after May moves her book, what is in the yellow bag?', o: ['Only the animal book.', 'Only the space book.', 'No books.', 'Both books.'], a: 3, ex: 'Sam 的太空書週一已放在黃袋，遊戲後他才拿走。May 剛移入動物書時，兩本都在黃袋。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-book-bag-4', q: 'After Sam goes home, where is the animal book?', o: ['In the green bag at school.', 'In the yellow bag at school.', 'At home with Sam.', 'At home with May.'], a: 1, ex: 'hers 指 May 的動物書。她已把它移入黃袋，最後又把自己的書留在學校。', tag: 'CONTEXT_INTEGRATION'}
      ]
    },
    {
      id: 'gate-a-club-note',
      title: 'A Note on the Music Room Door',
      text: 'Music Club meets on Thursday. A note on the music room door says, “Today we will sing in the hall. Please get your song sheet from Room 2 first. Come to the hall by four.”\n\nAt 3:40, Kim reads the note. She has her water bottle, but she does not have her song sheet. Leo is already in the hall. He sends Kim a message: “I have my song sheet. I will save you a seat.”',
      q: [
        {id: 'gate-a-club-note-1', q: 'Where does Kim read the note?', o: ['At the music room door.', 'At a seat in the hall.', 'Inside Room 2.', 'At home.'], a: 0, ex: '第一段交代紙條貼在音樂教室門上。hall 是今天唱歌的地點。', tag: 'DETAIL'},
        {id: 'gate-a-club-note-2', q: 'Where should Kim go right after she reads the note?', o: ['To her seat in the hall.', 'Home for her water bottle.', 'To Room 2 for a song sheet.', 'Into the music room to sing.'], a: 2, ex: '紙條要求先去二號教室領歌詞單，而 Kim 還沒有歌詞單，所以她要先去二號教室。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-club-note-3', q: 'Who is in the hall with a song sheet at 3:40?', o: ['Kim only.', 'Leo only.', 'Both Kim and Leo.', 'Neither Kim nor Leo.'], a: 1, ex: 'Kim 正在門口看紙條，而且還沒拿歌詞單。Leo 已到大廳，訊息裡也說他有歌詞單。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-club-note-4', q: 'What does Leo offer to do?', o: ['Bring Kim a water bottle.', 'Sing in Room 2.', 'Write a new note.', 'Keep a seat for Kim.'], a: 3, ex: 'save you a seat 在這裡是「幫你留一個座位」。線索就在 Leo 的訊息最後一句。', tag: 'DETAIL'}
      ]
    },
    {
      id: 'gate-a-garden',
      title: 'Beans by the Window',
      text: 'Nina puts a dry bean in each of two cups. Each cup has wet paper inside. She puts Cup A by the window and Cup B on a shelf. On Tuesday morning, the paper in Cup A feels dry. The paper in Cup B is still wet. Nina adds water only to Cup A. On Friday, a little green leaf appears in Cup B. Nina looks in Cup A and sees no leaf yet. She writes down what she sees in both cups.',
      q: [
        {id: 'gate-a-garden-1', q: 'What is the same in both cups at the start?', o: ['A green leaf.', 'A place by the window.', 'A place on the shelf.', 'A dry bean and wet paper.'], a: 3, ex: '開頭先說每杯各放一顆乾豆，再說兩杯都有濕紙。窗邊和架上才是兩杯不同的地方。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-garden-2', q: 'Why does Nina water only Cup A on Tuesday?', o: ['It already has a leaf.', 'Its paper feels dry, and the paper in Cup B is wet.', 'It is on the shelf.', 'There is no bean in Cup B.'], a: 1, ex: '對照週二的兩個觀察。A 杯的紙乾了，B 杯的紙仍是濕的，Nina 因此只替 A 杯加水。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-garden-3', q: 'Which Friday note matches what Nina sees?', o: ['Window: one leaf. Shelf: no leaf.', 'Both places: one leaf.', 'Shelf: one leaf. Window: no leaf yet.', 'Both places: no leaf yet.'], a: 2, ex: '回頭找位置，A 在窗邊，B 在架上。週五 B 冒出一片葉子，A 還沒看到葉子。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-garden-4', q: 'What does Nina do after she looks in Cup A on Friday?', o: ['She writes about both cups.', 'She changes the cups’ places.', 'She takes a leaf from Cup B.', 'She puts a new bean in Cup A.'], a: 0, ex: '最後一句說她把兩杯的觀察都寫下來。讀者可以記錄看到的現象，文章沒有交代哪個位置一定長得比較快。', tag: 'DETAIL'}
      ]
    },
    {
      id: 'gate-a-market',
      title: 'A Sign for the School Market',
      text: 'The art club makes signs for the school market. Its first sign says, “Buy a plant in the school garden at ten.” On Friday evening, the garden path is too wet to use. The club sends a message: “The sale will be in the gym. We will still start at ten. Bring your own bag.”\n\nOn Saturday, Eli sees the first sign at the school gate. He has an empty bag. Before he walks away, his sister shows him the club message on her phone.',
      q: [
        {id: 'gate-a-market-1', q: 'Where is Eli when he sees the first sign?', o: ['In the gym.', 'At the school gate.', 'In the school garden.', 'On the garden path.'], a: 1, ex: '找 Eli sees the first sign 後的地點 at the school gate。招牌上寫的地點是原先的賣場。', tag: 'DETAIL'},
        {id: 'gate-a-market-2', q: 'What changes from the first sign to the club message?', o: ['The place of the sale.', 'The starting time.', 'The thing people can buy.', 'The club that holds the sale.'], a: 0, ex: '第一張招牌寫花園，後來的訊息改成體育館。still start at ten 表示開始時間仍是十點。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-market-3', q: 'Which plan follows the latest instructions?', o: ['Go to the garden at ten with a bag.', 'Go to the gym at nine without a bag.', 'Go to the gym at ten with a bag.', 'Go to the garden at nine without a bag.'], a: 2, ex: '要合併訊息中的三個線索。地點是體育館，開始時間是十點，還要自備袋子。', tag: 'CONTEXT_INTEGRATION'},
        {id: 'gate-a-market-4', q: 'Why is the phone message helpful to Eli?', o: ['It tells him where to buy a bag.', 'It tells him to arrive an hour later.', 'It explains how to grow a plant.', 'It gives him the new place before he follows the old sign.'], a: 3, ex: 'Eli 先看到寫花園的舊招牌，還沒離開就讀到改地點的訊息，因此能直接去體育館。', tag: 'CONTEXT_INTEGRATION'}
      ]
    }
  ]
};

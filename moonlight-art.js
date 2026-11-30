'use strict';

function moonlightScene(chinese) {
  const title = chinese ? '中土世界' : '森林魔法學院';
  const asset = chinese ? 'rune-gate' : 'moonlight-academy';
  const routes = chinese
    ? [['形音義 30題', "cnStart('forest')"], ['成語 20題', "cnStart('words')"], ['改錯字 10題', "cnStart('correction')"]]
    : [['古籍空間', "page('vocabularyLibrary')"], ['古籍藏書室', "page('learnedGrammar')"], ['古城之門', "page('gateReading')"]];
  return '<section class="moonlight-scene moonlight-scene--' + asset + '" aria-label="' + title + '">' +
    '<h2>' + title + '</h2>' + (chinese ? '' : '<p>自由練習每完成一回，可得 5 顆寶石。</p>') + '<div class="moonlight-routes">' +
    routes.map(([label, action]) => btn(label, action)).join('') + '</div></section>';
}

function placeMoonlightScene(chinese) {
  const root = $('#app');
  const bonus = root.querySelector?.('.focus-bonus');
  if (bonus) bonus.insertAdjacentHTML('afterend', moonlightScene(chinese));
}

const moonlightDailyBase = dailyScreen;
dailyScreen = function () {
  moonlightDailyBase();
  placeMoonlightScene(false);
};
const moonlightChineseHomeBase = cnHome;
cnHome = function () {
  moonlightChineseHomeBase();
  placeMoonlightScene(true);
  $('#app').querySelector?.('nav[aria-label="國文自由練習"]')?.remove();
};
const moonlightChineseDailyBase = cnDailyScreen;
cnDailyScreen = function () {
  moonlightChineseDailyBase();
  placeMoonlightScene(true);
};

helperSprite = function () {
  return '<img class="grammar-helper-avatar" src="assets/moonlight-fairy.png" alt="" width="80" height="80" decoding="async">';
};

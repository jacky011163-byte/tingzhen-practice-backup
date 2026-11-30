'use strict';
// Keep legacy card evidence intact; expose its vocabulary through the question bank.
const cardsBankLibraryBase=libraryWords;
libraryWords=function(scope='existing'){
 const base=cardsBankLibraryBase(scope);
 if(scope==='new')return base;
 const latest=new Set(cardsBankLibraryBase('new').map(w=>wordKey(w[0])));
 const merged=new Map(base.map(w=>[wordKey(w[0]),w]));
 for(const w of V)if(w?.[0]&&w?.[1]&&!latest.has(wordKey(w[0]))&&!merged.has(wordKey(w[0])))merged.set(wordKey(w[0]),w.slice(0,2));
 return [...merged.values()];
};
cards=function(){healthMenu()};
cardTXT=function(){note('抽認卡已整併至單字庫；完整JSON仍保留原不熟悉與曝光紀錄。')};
const cardsBankPageBase=page;
page=function(p){return cardsBankPageBase(p==='cards'?'vocabularyLibrary':p)};
function removeCardControls(){
 const root=$('#app');if(!root?.querySelectorAll)return;
 for(const b of root.querySelectorAll('button')){
  const action=b.getAttribute('onclick')||'';
  if(/\bcardTXT\(/.test(action)){b.remove();continue}
  if(/page\(['"]cards['"]\)/.test(action)){b.setAttribute('onclick',"page('vocabularyLibrary')");b.textContent='單字題庫'}
 }
 // Only navigation copy; historical exports and question snapshots remain untouched.
 for(const el of root.querySelectorAll('h1,h2,h3,p,small,option')){
  if(el.children.length||el.closest('.question,.feedback,.stone-text'))continue;
  el.textContent=el.textContent.replaceAll('單字／抽認卡／文法','單字／文法').replaceAll('、抽認卡、','、').replaceAll('不熟悉抽認卡清單','待複習單字').replaceAll('抽認卡已開放','單字題庫已開放');
 }
}
const cardsBankRenderBase=render;
render=function(){cardsBankRenderBase();removeCardControls()};

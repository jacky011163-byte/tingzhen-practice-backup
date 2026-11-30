'use strict';
Z[0].name='圖騰森林';Z[0].desc='文法學習';
const celestialMapBase=map;
map=function(){celestialMapBase();let forest=$('.pin1'),portal=$('.pin2'),old=$('.pin3'),tower=$('.pin-spire'),gate=$('.pin-gate'),volcano=$('.pin4');if(forest)forest.innerHTML='<strong>古籍藏書室</strong><small>文法練習</small>';if(portal)portal.innerHTML='<span class="dimension-vortex" aria-hidden="true"><i></i><i></i><i></i></span><strong>古籍空間</strong><small>單字古籍學習</small>';if(old)old.remove();if(tower){tower.className='world-pin pin-spire celestial-tower';tower.innerHTML='<img src="assets/celestial-tower.png" alt="螺旋高塔與金色天界漩渦"><strong>通天塔</strong><small>文法關卡挑戰</small>'}if(gate)gate.innerHTML='<strong>古城之門</strong><small>文章閱讀</small>';if(volcano)volcano.innerHTML='<strong>岩漿地獄谷</strong><small>屬性魔法挑戰</small>'};
const celestialTowerBase=towerScreen;towerScreen=function(){celestialTowerBase();let art=$('.tower-art');if(art)art.innerHTML='<img src="assets/celestial-tower.png" alt="螺旋通天塔連接金色天界漩渦">'};
render();

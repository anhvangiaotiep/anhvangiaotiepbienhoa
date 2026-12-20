(function(){
if(!document.getElementById('flashFront'))return;
var keys=Object.keys(topics),sel=document.getElementById('flashTopic');
sel.innerHTML=keys.map(function(k){return '<option value="'+k+'">'+topics[k].title+'</option>'}).join('');
var activeTopic=keys[0],flashList=topics[activeTopic].items,flashIndex=0,flipped=false;
function flashUpdate(){let f=flashList[flashIndex%flashList.length];document.getElementById('flashFront').textContent=flipped?f.vi:f.en;document.getElementById('flashBack').textContent=flipped?f.example:f.context+' · Nhấn Lật thẻ để xem nghĩa và ví dụ';document.getElementById('flashProgress').textContent=`Thẻ ${flashIndex+1} / ${flashList.length} · ${topics[activeTopic].title}`}
function setFlash(){flashList=topics[activeTopic].items;flashIndex=0;flipped=false;flashUpdate()}
sel.addEventListener('change',function(){activeTopic=sel.value;setFlash()});
document.getElementById('flipFlash').onclick=()=>{flipped=!flipped;flashUpdate()};
document.getElementById('flashcard').onclick=()=>{flipped=!flipped;flashUpdate()};
document.getElementById('nextFlash').onclick=()=>{flashIndex=(flashIndex+1)%flashList.length;flipped=false;flashUpdate()};
document.getElementById('prevFlash').onclick=()=>{flashIndex=(flashIndex-1+flashList.length)%flashList.length;flipped=false;flashUpdate()};
flashUpdate();
})();

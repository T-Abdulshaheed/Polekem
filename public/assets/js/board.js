// Smartboard deliberately shows only roster positions. It never changes grades or attendance.
(() => {
  const $=id=>document.getElementById(id);
  const board=$('class-board');
  let total=300,left=300,deadline=0,interval=null,remaining=[];
  function draw(){
    $('board-clock').textContent=formatClock(left);
    $('board-progress').value=left/total;
    $('board-toggle').textContent=t(deadline?'ڕاگرتن':left===total || !left?'دەستپێکردن':'بەردەوامبوون');
  }
  function stop(){
    clearInterval(interval);interval=null;deadline=0;
  }
  function reset(seconds){
    stop(); total=left=seconds; draw();
  }
  function tick(){
    const next=Math.max(0,Math.ceil((deadline-Date.now())/1000));
    if(next===left)return;
    left=next;
    if(!left){stop();playTimerAlarm();}
    draw();
  }
  function refill(){
    remaining=shuffleArray(getActiveClass().students.map((_,i)=>i+1));
    $('board-number').textContent='—';
    $('board-pick').disabled=!remaining.length;
    $('board-hint').textContent=t(remaining.length?'هەڵبژاردن بەبێ دووبارەبوونەوە':'هیچ قوتابییەک نییە');
  }
  $('board-open').onclick=()=>{
    if(!window.__isProAccount){switchTab('activate');return;}
    reset(300);refill();board.showModal();
  };
  $('board-close').onclick=()=>board.close();
  board.onclose=stop;
  board.querySelectorAll('button[data-seconds]').forEach(b=>b.onclick=()=>reset(+b.dataset.seconds));
  $('board-toggle').onclick=()=>{
    if(deadline)stop();
    else{
      if(!left)left=total;
      deadline=Date.now()+1000*left;
      interval=setInterval(tick,250);
    }
    draw();
  };
  $('board-reset').onclick=refill;
  $('board-pick').onclick=()=>{
    if(!remaining.length)return;
    $('board-number').textContent=String(remaining.pop());
    $('board-pick').disabled=!remaining.length;
    if(!remaining.length)$('board-hint').textContent=t('خولەکە تەواو بوو');
  };
})();

const stage = document.getElementById('stage');
const msg = stage.querySelector('.msg');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const lastEl = document.getElementById('last');
const bestEl = document.getElementById('best');
const avgEl = document.getElementById('avg');
const countEl = document.getElementById('count');
const ratingEl = document.getElementById('rating');
const historyEl = document.getElementById('history');
const chartEl = document.getElementById('chart');

let waiting = false, canClick = false, startTime, timeout;
let results = [];

function startGame(){
  msg.textContent = "Wait for green...";
  stage.className = "card stage wait";
  waiting = true; canClick = false;
  timeout = setTimeout(()=>{
    stage.className = "card stage go";
    msg.textContent = "GO!";
    startTime = Date.now();
    waiting = false; canClick = true;
  }, 2000 + Math.random()*3000);
}

function endGame(success){
  if(!success){
    clearTimeout(timeout);
    msg.textContent = "Too soon! Click to try again";
    stage.className = "card stage too-soon";
    waiting = false; canClick = false;
    return;
  }
  const reaction = Date.now()-startTime;
  results.push(reaction);
  lastEl.textContent = reaction + "ms";
  bestEl.textContent = Math.min(...results) + "ms";
  avgEl.textContent = Math.round(results.reduce((a,b)=>a+b)/results.length) + "ms";
  countEl.textContent = results.length;
  ratingEl.textContent = getRating(reaction);
  addHistory(reaction);
  drawChart();
  msg.textContent = "Click or press Space to try again";
  stage.className = "card stage idle";
  waiting = false; canClick = false;
}

function getRating(ms){
  if(ms < 200) return "Elite ⚡";
  if(ms < 300) return "Great 👍";
  if(ms < 400) return "Average 🙂";
  return "Slow 🐢";
}

function addHistory(ms){
  const row = document.createElement('tr');
  row.innerHTML = `<td>${results.length}</td><td>${ms}</td>`;
  historyEl.prepend(row);
}

function drawChart(){
  chartEl.innerHTML = "";
  if(results.length === 0) return;
  const max = Math.max(...results);
  const w = chartEl.clientWidth;
  const h = chartEl.clientHeight;
  const step = w/(results.length-1);
  let d = "";
  results.forEach((r,i)=>{
    const x = i*step;
    const y = h - (r/max*h);
    d += (i===0?"M":"L")+x+","+y;
  });
  const path = document.createElementNS("http://www.w3.org/2000/svg","path");
  path.setAttribute("d", d);
  path.setAttribute("stroke", "#22d3ee");
  path.setAttribute("fill","none");
  path.setAttribute("stroke-width","2");
  chartEl.appendChild(path);
}

function onKey(e){
  if(e.code==="Space" || e.code==="Enter"){
    e.preventDefault();
    if(stage.classList.contains("idle")) startGame();
    else if(canClick) endGame(true);
    else if(waiting) endGame(false);
  }
}

stage.addEventListener('click', ()=>{
  if(stage.classList.contains("idle")) startGame();
  else if(canClick) endGame(true);
  else if(waiting) endGame(false);
});
document.addEventListener('keydown', onKey);

startBtn.addEventListener('click', ()=>{
  if(stage.classList.contains("idle")) startGame();
});
resetBtn.addEventListener('click', ()=>{
  results = [];
  historyEl.innerHTML = "";
  chartEl.innerHTML = "";
  lastEl.textContent = bestEl.textContent = avgEl.textContent = ratingEl.textContent = "–";
  countEl.textContent = "0";
  stage.className = "card stage idle";
  msg.textContent = "Click or press Space to start";
});

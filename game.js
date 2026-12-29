(() => {
"use strict";
const $ = id => document.getElementById(id);
const canvas = $("c"), ctx = canvas.getContext("2d");
const W = 720, H = 960, assets = window.GAME_ASSETS || {};
  const overlay=document.getElementById('overlay');
const music = $("music"), gameoverAudio = $("gameoverAudio");

function loadImage(path, label) {
  const img = new Image();
  img.loaded = false;
  img.onload = () => { img.loaded = true; console.info("Sprite carregado:", label, path); };
  img.onerror = () => console.error("Não consegui carregar:", label, path, "(confira pasta, nome e maiúsculas/minúsculas)");
  if (path) img.src = path;
  return img;
}
const playerImg = loadImage(assets.player, "player");
const enemyImgs = (assets.enemies || []).map((p,i) => loadImage(p, "enemy"+(i+1)));
const playerShotImg = loadImage(assets.playerShot, "shot");
const enemyShotImg = loadImage(assets.enemyShot, "enemyshot");

let trackIndex = 0, running = false, score = 0, lives = 3, wave = 1, last = 0;
let enemyDir = 1, enemySpeed = 48, spawnTimer = .8;
const keys = {left:false,right:false,fire:false};
const player = {x:W/2,y:H-125,w:64,h:64,cool:0};
let shots = [], enemyShots = [], enemies = [], particles = [];
const stars = Array.from({length:100},()=>({x:Math.random()*W,y:Math.random()*H,s:1+Math.random()*2,v:15+Math.random()*50}));

const tracks = assets.music || [];
function setTrack(i, autoplay=false) {
  if (!tracks.length) return;
  trackIndex = (i + tracks.length) % tracks.length;
  music.src = tracks[trackIndex].url;
  $("musicName").textContent = tracks[trackIndex].name;
  if (autoplay) music.play().catch(()=>{});
}
$("next").onclick = () => setTrack(trackIndex+1,!music.paused);
$("prev").onclick = () => setTrack(trackIndex-1,!music.paused);
$("toggle").onclick = () => {
  if (music.paused) { music.play().catch(()=>{}); $("toggle").textContent="Ⅱ"; }
  else { music.pause(); $("toggle").textContent="▶"; }
};
music.addEventListener("ended",()=>setTrack(trackIndex+1,true));
setTrack(0);

function makeWave() {
  enemies=[];
  const rows=Math.min(3+Math.floor(wave/2),6);
  for(let r=0;r<rows;r++) for(let c=0;c<8;c++)
    enemies.push({x:105+c*72,y:125+r*62,w:48,h:42,row:r,type:r%Math.max(1,enemyImgs.length)});
  enemySpeed=42+wave*8;
  $("wave").textContent=wave;
}
function hud(){ $("score").textContent=score; $("lives").textContent=lives; }
function reset(){
  score=0;lives=3;wave=1;shots=[];enemyShots=[];particles=[];
  player.x=W/2;player.cool=0;enemyDir=1;spawnTimer=.8;
  makeWave();hud();
}
function drawPlayer(){
  if(playerImg.loaded) ctx.drawImage(playerImg,player.x-player.w/2,player.y-player.h/2,player.w,player.h);
  else {
    ctx.fillStyle="#f5c84b";ctx.beginPath();ctx.moveTo(player.x,player.y-30);ctx.lineTo(player.x-28,player.y+25);ctx.lineTo(player.x+28,player.y+25);ctx.closePath();ctx.fill();
  }
}
function drawEnemy(e){
  const img=enemyImgs[e.type];
  if(img && img.loaded){ctx.drawImage(img,e.x-e.w/2,e.y-e.h/2,e.w,e.h);return;}
  ctx.fillStyle=["#ff6b8a","#b18cff","#62e6ad","#ffad55"][e.type%4];
  ctx.fillRect(e.x-21,e.y-11,42,22);ctx.fillRect(e.x-14,e.y-17,28,7);
  ctx.fillRect(e.x-28,e.y-5,8,12);ctx.fillRect(e.x+20,e.y-5,8,12);
}
function drawShot(s,img,color){
  if(img && img.loaded) ctx.drawImage(img,s.x-s.w/2,s.y-s.h/2,s.w*2,s.h*2);
  else {ctx.fillStyle=color;ctx.fillRect(s.x-s.w/2,s.y-s.h/2,s.w,s.h);}
}
function burst(x,y){for(let i=0;i<10;i++)particles.push({x,y,vx:(Math.random()-.5)*180,vy:(Math.random()-.5)*180,t:.45});}
function collide(a,b){return Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;}
function gameOver(){
  running=false;music.pause();
  gameoverAudio.src=assets.gameOverAudio||"";
  if(gameoverAudio.src){gameoverAudio.currentTime=0;gameoverAudio.play().catch(()=>{});}
  $("overlayTitle").textContent="GAME OVER";
  $("overlayText").innerHTML=`Você fez <b>${score}</b> pontos e chegou à onda <b>${wave}</b>.`;
  const img=$("gameoverImage");img.style.display="block";img.src=assets.gameOverImage||"";
  img.onerror=()=>img.style.display="none";
  $("start").textContent="REINICIAR";$("installHint").style.display="none";
  $("overlay").style.display="flex";
}
function update(dt){
  stars.forEach(s=>{s.y+=s.v*dt;if(s.y>H){s.y=0;s.x=Math.random()*W;}});
  if(keys.left)player.x-=330*dt;
  if(keys.right)player.x+=330*dt;
  player.x=Math.max(35,Math.min(W-35,player.x));
  player.cool-=dt;
  if(keys.fire&&player.cool<=0){shots.push({x:player.x,y:player.y-30,w:9,h:24});player.cool=.23;}
  shots.forEach(s=>s.y-=610*dt);shots=shots.filter(s=>s.y>-30);
  let edge=false;
  enemies.forEach(e=>{e.x+=enemyDir*enemySpeed*dt;if(e.x>W-45||e.x<45)edge=true;});
  if(edge){enemyDir*=-1;enemies.forEach(e=>e.y+=22);}
  spawnTimer-=dt;
  if(spawnTimer<=0&&enemies.length){
    const e=enemies[Math.floor(Math.random()*enemies.length)];
    enemyShots.push({x:e.x,y:e.y+20,w:12,h:22});
    spawnTimer=Math.max(.25,1.15-wave*.045);
  }
  enemyShots.forEach(s=>s.y+=260*dt);enemyShots=enemyShots.filter(s=>s.y<H+30);
  for(let i=shots.length-1;i>=0;i--){
    for(let j=enemies.length-1;j>=0;j--){
      if(collide(shots[i],enemies[j])){
        burst(enemies[j].x,enemies[j].y);enemies.splice(j,1);score+=10;shots.splice(i,1);break;
      }
    }
  }
  for(let i=enemyShots.length-1;i>=0;i--){
    if(collide(enemyShots[i],player)){
      enemyShots.splice(i,1);lives--;burst(player.x,player.y);hud();
      if(lives<=0){gameOver();return;}
    }
  }
  if(enemies.some(e=>e.y>player.y-50)){gameOver();return;}
  particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;});
  particles=particles.filter(p=>p.t>0);
  if(!enemies.length){wave++;makeWave();enemyShots=[];}
  hud();
}
function render(){
  ctx.clearRect(0,0,W,H);ctx.fillStyle="#090d1b";ctx.fillRect(0,0,W,H);
  stars.forEach(s=>{ctx.fillStyle="#a9c9ff";ctx.globalAlpha=.35+s.s*.2;ctx.fillRect(s.x,s.y,s.s,s.s);});
  ctx.globalAlpha=1;
  enemies.forEach(drawEnemy);
  shots.forEach(s=>drawShot(s,playerShotImg,"#70f5ff"));
  enemyShots.forEach(s=>drawShot(s,enemyShotImg,"#ff9b63"));
  particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.t*2);ctx.fillStyle="#ffd36b";ctx.fillRect(p.x,p.y,5,5);});
  ctx.globalAlpha=1;drawPlayer();
}
function loop(t){const dt=Math.min((t-last)/1000||0,.04);last=t;if(running)update(dt);render();requestAnimationFrame(loop);}
function bindHold(id,key){
  const el=$(id);
  const down=e=>{e.preventDefault();keys[key]=true;try{el.setPointerCapture(e.pointerId);}catch(_){}};
  const up=e=>{e.preventDefault();keys[key]=false;};
  el.addEventListener("pointerdown",down);
  ["pointerup","pointercancel","lostpointercapture","pointerleave"].forEach(ev=>el.addEventListener(ev,up));
}
bindHold("left","left");bindHold("right","right");bindHold("fire","fire");
addEventListener("keydown",e=>{
  if(["ArrowLeft","a","A"].includes(e.key)){keys.left=true;e.preventDefault();}
  if(["ArrowRight","d","D"].includes(e.key)){keys.right=true;e.preventDefault();}
  if(e.code==="Space"){keys.fire=true;e.preventDefault();}
});
addEventListener("keyup",e=>{
  if(["ArrowLeft","a","A"].includes(e.key))keys.left=false;
  if(["ArrowRight","d","D"].includes(e.key))keys.right=false;
  if(e.code==="Space")keys.fire=false;
});
$("start").onclick=()=>{
  gameoverAudio.pause();gameoverAudio.currentTime=0;
  $("gameoverImage").style.display="none";
  $("overlayTitle").innerHTML="EL GATO<br>SPACE INVADERS";
  $("overlayText").innerHTML="<b>SHEREX EDITION</b><br>Defenda a galáxia!";
  $("installHint").style.display="block";$("start").textContent="JOGAR";
  $("overlay").style.display="none";reset();running=true;music.play().catch(()=>{});
};
reset();requestAnimationFrame(loop);
let deferredPrompt=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("install").style.display="inline-block";});
$("install").onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("install").style.display="none";};
if("serviceWorker" in navigator) addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(console.error));
})();

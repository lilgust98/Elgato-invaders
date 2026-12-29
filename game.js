(() => {
const canvas=document.getElementById('c'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
const W=720,H=960,assets=window.GAME_ASSETS;
const music=$('music'),gameoverAudio=$('gameoverAudio');
let running=false,score=0,lives=3,wave=1,last=0,enemyDir=1,enemySpeed=48,spawnTimer=0,trackIndex=0;
let keys={left:false,right:false,fire:false};
let player={x:W/2,y:H-125,w:54,h:48,cool:0},shots=[],enemyShots=[],enemies=[],particles=[],stars=[];
for(let i=0;i<100;i++)stars.push({x:Math.random()*W,y:Math.random()*H,s:1+Math.random()*2,v:15+Math.random()*50});
const tracks=assets.music||[];
function setTrack(i,auto=false){if(!tracks.length)return;trackIndex=(i+tracks.length)%tracks.length;music.src=tracks[trackIndex].url;$('musicName').textContent=tracks[trackIndex].name;if(auto)music.play().catch(()=>{});}
$('next').onclick=()=>setTrack(trackIndex+1,!music.paused);$('prev').onclick=()=>setTrack(trackIndex-1,!music.paused);
$('toggle').onclick=()=>{if(music.paused){music.play().catch(()=>{});$('toggle').textContent='Ⅱ'}else{music.pause();$('toggle').textContent='▶'}};
music.addEventListener('ended',()=>setTrack(trackIndex+1,true));setTrack(0);
function makeWave(){enemies=[];let rows=Math.min(3+Math.floor(wave/2),6);for(let r=0;r<rows;r++)for(let c=0;c<8;c++)enemies.push({x:105+c*72,y:125+r*62,w:42,h:34,row:r});enemySpeed=42+wave*8;$('wave').textContent=wave;}
function hud(){$('score').textContent=score;$('lives').textContent=lives;}
function reset(){score=0;lives=3;wave=1;shots=[];enemyShots=[];particles=[];player.x=W/2;makeWave();hud();}
function drawPlayer(){ctx.save();ctx.translate(player.x,player.y);ctx.fillStyle='#f5c84b';ctx.beginPath();ctx.moveTo(-27,18);ctx.lineTo(-23,-9);ctx.lineTo(-10,-1);ctx.lineTo(0,-22);ctx.lineTo(10,-1);ctx.lineTo(23,-9);ctx.lineTo(27,18);ctx.closePath();ctx.fill();ctx.fillStyle='#fff0b0';ctx.beginPath();ctx.ellipse(0,7,13,10,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17213c';ctx.fillRect(-7,3,4,5);ctx.fillRect(4,3,4,5);ctx.fillStyle='#4ce5ff';ctx.fillRect(-5,19,10,12);ctx.restore();}
function drawEnemy(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle=['#ff6b8a','#b18cff','#62e6ad','#ffad55'][e.row%4];ctx.fillRect(-21,-11,42,22);ctx.fillRect(-14,-17,28,7);ctx.fillRect(-28,-5,8,12);ctx.fillRect(20,-5,8,12);ctx.fillStyle='#10152b';ctx.fillRect(-11,-4,6,6);ctx.fillRect(5,-4,6,6);ctx.restore();}
function burst(x,y){for(let i=0;i<10;i++)particles.push({x,y,vx:(Math.random()-.5)*180,vy:(Math.random()-.5)*180,t:.45});}
function collide(a,b){return Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;}
function gameOver(){running=false;music.pause();gameoverAudio.src=assets.gameOverAudio||'';gameoverAudio.currentTime=0;if(gameoverAudio.src)gameoverAudio.play().catch(()=>{});
$('overlayTitle').textContent='GAME OVER';$('overlayText').innerHTML=`Você fez <b>${score}</b> pontos e chegou à onda <b>${wave}</b>.`;const img=$('gameoverImage');img.style.display='block';img.src=assets.gameOverImage||'';img.onerror=()=>{img.style.display='none'};$('start').textContent='REINICIAR';$('installHint').style.display='none';overlay.style.display='flex';}
function update(dt){stars.forEach(s=>{s.y+=s.v*dt;if(s.y>H){s.y=0;s.x=Math.random()*W;}});
if(keys.left)player.x-=330*dt;if(keys.right)player.x+=330*dt;player.x=Math.max(35,Math.min(W-35,player.x));
player.cool-=dt;if(keys.fire&&player.cool<=0){shots.push({x:player.x,y:player.y-25,w:7,h:22});player.cool=.23;}
shots.forEach(s=>s.y-=610*dt);shots=shots.filter(s=>s.y>-20);
let edge=false;enemies.forEach(e=>{e.x+=enemyDir*enemySpeed*dt;if(e.x>W-45||e.x<45)edge=true;});if(edge){enemyDir*=-1;enemies.forEach(e=>e.y+=22);}
spawnTimer-=dt;if(spawnTimer<=0&&enemies.length){let e=enemies[Math.floor(Math.random()*enemies.length)];enemyShots.push({x:e.x,y:e.y+18,w:9,h:20});spawnTimer=Math.max(.25,1.15-wave*.045);}
enemyShots.forEach(s=>s.y+=260*dt);enemyShots=enemyShots.filter(s=>s.y<H+30);
for(let i=shots.length-1;i>=0;i--){let hit=false;for(let j=enemies.length-1;j>=0;j--)if(collide(shots[i],{...enemies[j],w:42,h:34})){burst(enemies[j].x,enemies[j].y);enemies.splice(j,1);score+=10;shots.splice(i,1);hit=true;break;}if(hit)continue;}
for(let i=enemyShots.length-1;i>=0;i--)if(collide(enemyShots[i],{x:player.x,y:player.y,w:player.w,h:player.h})){enemyShots.splice(i,1);lives--;burst(player.x,player.y);hud();if(lives<=0){gameOver();return;}}
if(enemies.some(e=>e.y>player.y-50)){gameOver();return;}
particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;});particles=particles.filter(p=>p.t>0);
if(!enemies.length){wave++;makeWave();enemyShots=[];}hud();}
function render(){ctx.clearRect(0,0,W,H);ctx.fillStyle='#090d1b';ctx.fillRect(0,0,W,H);stars.forEach(s=>{ctx.fillStyle='#a9c9ff';ctx.globalAlpha=.35+s.s*.2;ctx.fillRect(s.x,s.y,s.s,s.s);});ctx.globalAlpha=1;enemies.forEach(drawEnemy);ctx.fillStyle='#70f5ff';shots.forEach(s=>ctx.fillRect(s.x-s.w/2,s.y-s.h/2,s.w,s.h));ctx.fillStyle='#ff9b63';enemyShots.forEach(s=>ctx.fillRect(s.x-s.w/2,s.y-s.h/2,s.w,s.h));particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.t*2);ctx.fillStyle='#ffd36b';ctx.fillRect(p.x,p.y,5,5);});ctx.globalAlpha=1;drawPlayer();}
function loop(t){let dt=Math.min((t-last)/1000||0,.04);last=t;if(running)update(dt);render();requestAnimationFrame(loop);}
$('start').onclick=()=>{gameoverAudio.pause();gameoverAudio.currentTime=0;$('gameoverImage').style.display='none';$('overlayTitle').innerHTML='EL GATO<br>SPACE INVADERS';$('overlayText').innerHTML='<b>SHEREX EDITION</b><br>Defenda a galáxia!';$('installHint').style.display='block';$('start').textContent='JOGAR';overlay.style.display='none';reset();running=true;};
function bindHold(id,key){let el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;el.setPointerCapture(e.pointerId);});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,e=>{keys[key]=false;}));}
bindHold('left','left');bindHold('right','right');bindHold('fire','fire');
addEventListener('keydown',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=true;if(['ArrowRight','d','D'].includes(e.key))keys.right=true;if(e.code==='Space')keys.fire=true;});
addEventListener('keyup',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=false;if(['ArrowRight','d','D'].includes(e.key))keys.right=false;if(e.code==='Space')keys.fire=false;});
reset();requestAnimationFrame(loop);
let deferredPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('install').style.display='inline-block';});
$('install').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('install').style.display='none';};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(console.error));
})();
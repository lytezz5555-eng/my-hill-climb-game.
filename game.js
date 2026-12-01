(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const W=960,H=540;
let bike,cam=0,coins=0,fuel=100,dead=false,started=false,gas=false,brake=false,frame=0;
const groundY=x=>350+75*Math.sin(x*.004)+38*Math.sin(x*.011)+18*Math.sin(x*.027);
function reset(){bike={x:100,y:groundY(100)-42,vx:0,vy:0,angle:0,spin:0};cam=0;coins=0;fuel=100;dead=false;started=false;frame=0;$('message').textContent='TAP GAS TO START!';updateHud()}
function updateHud(){$('distance').textContent=Math.max(0,Math.floor(bike.x/10));$('coins').textContent=coins;$('fuel').textContent=Math.max(0,Math.floor(fuel))}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function draw(){
 ctx.clearRect(0,0,W,H);
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#76d4ff');sky.addColorStop(1,'#e9f8c9');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // distant hills
 ctx.fillStyle='#a5d58a';ctx.beginPath();ctx.moveTo(0,360);for(let x=0;x<=W;x+=8)ctx.lineTo(x,310+35*Math.sin((x+cam*.25)*.006));ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 // ground
 ctx.fillStyle='#8bca50';ctx.beginPath();ctx.moveTo(0,H);for(let sx=0;sx<=W;sx+=5){let wx=sx+cam;ctx.lineTo(sx,groundY(wx));}ctx.lineTo(W,H);ctx.fill();
 ctx.strokeStyle='#4d8d36';ctx.lineWidth=7;ctx.beginPath();for(let sx=0;sx<=W;sx+=5){let wx=sx+cam;if(sx===0)ctx.moveTo(sx,groundY(wx));else ctx.lineTo(sx,groundY(wx));}ctx.stroke();
 // coins
 for(let wx=Math.floor(cam/220)*220;wx<cam+W+220;wx+=220){let cx=wx+125-cam,cy=groundY(wx+125)-75;if(cx>0&&cx<W){circle(cx,cy,13,'#ffcf24');ctx.strokeStyle='#d58c00';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff2a1';ctx.font='bold 15px Arial';ctx.fillText('$',cx-4,cy+5);}}
 // bike wheels and frame
 const sx=bike.x-cam, sy=bike.y;
 ctx.save();ctx.translate(sx,sy);ctx.rotate(bike.angle);
 // wheels
 for(const [x,y] of [[-31,17],[31,17]]){circle(x,y,19,'#202a31');circle(x,y,10,'#b8c5c9');circle(x,y,4,'#53636b');}
 // bike frame
 ctx.strokeStyle='#e64b32';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-31,17);ctx.lineTo(-8,-3);ctx.lineTo(31,17);ctx.lineTo(8,-3);ctx.lineTo(-31,17);ctx.moveTo(-8,-3);ctx.lineTo(8,-3);ctx.stroke();
 ctx.strokeStyle='#343f45';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(8,-3);ctx.lineTo(25,-24);ctx.lineTo(39,-24);ctx.moveTo(-8,-3);ctx.lineTo(-19,-24);ctx.lineTo(-8,-24);ctx.stroke();
 // rider body and head placeholder image
 ctx.fillStyle='#244f9a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-5,-8);ctx.lineTo(12,-34);ctx.lineTo(28,-23);ctx.lineTo(12,-3);ctx.fill();
 const img=new Image(); // image is cached after first load
 if(characterReady){ctx.drawImage(characterImg,-8,-76,40,46);}else{circle(12,-43,13,'#f1bd91');ctx.fillStyle='#27394a';ctx.fillRect(1,-57,22,6);}
 ctx.restore();
 // clouds
 ctx.fillStyle='#ffffffb8';for(let i=0;i<4;i++){let x=((i*270-cam*.15)%(W+100)+W+100)%(W+100);circle(x,75+i%2*38,20,'#ffffffb8');circle(x+22,76+i%2*38,25,'#ffffffb8');circle(x+47,78+i%2*38,18,'#ffffffb8');}
}
let characterImg=new Image(),characterReady=false;characterImg.onload=()=>characterReady=true;characterImg.src='/static/assets/character.png';
function step(){
 if(started&&!dead){
  frame++;if(gas&&fuel>0){bike.vx+=.13;fuel-=.025}if(brake)bike.vx-=.16;
  bike.vx*=.993;bike.vx=Math.max(-2.5,Math.min(7,bike.vx));bike.x+=bike.vx;
  let gy=groundY(bike.x)-42;
  bike.vy+=.38;bike.y+=bike.vy;
  if(bike.y>gy){bike.y=gy;bike.vy=0;let slope=(groundY(bike.x+5)-groundY(bike.x-5))/10;bike.angle+=(Math.atan(slope)-bike.angle)*.12;}
  else bike.angle+=bike.vx*.001;
  if(frame%90===0&&bike.x>0)coins++;
  if(bike.y>H+100||fuel<=0&&bike.vx<.1){dead=true;$('message').textContent='RIDE OVER! TAP ↻ TO PLAY AGAIN';}
  cam=Math.max(0,bike.x-260);updateHud();
 }
 draw();requestAnimationFrame(step);
}
function press(id,set){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();set(true);if(!dead)started=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>set(false)));}
press('gas',v=>gas=v);press('brake',v=>brake=v);$('restart').onclick=reset;
window.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key===' ')gas=true;if(e.key==='ArrowLeft')brake=true;started=true;});
window.addEventListener('keyup',e=>{if(e.key==='ArrowRight'||e.key===' ')gas=false;if(e.key==='ArrowLeft')brake=false;});
reset();step();
})();
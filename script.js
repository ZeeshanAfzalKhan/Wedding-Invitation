{
const $=s=>document.querySelector(s);
const WEDDING=new Date('2027-03-30T10:00:00+05:30');

/* scalloped seal */
let d='';const N=16;for(let i=0;i<=N*2;i++){const a=i/(N*2)*Math.PI*2,r=i%2?72:62;d+=(i?'L':'M')+(Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1)}
$('#scallop').setAttribute('d',d+'Z');

/* music box (generated, no audio file) */
let ac,timer,playing=false;
const mel=[523,659,784,659,587,698,880,698,523,659,784,1047,988,784,659,587];
function note(f,t){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+1.6);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.7)}
function startMusic(){try{ac=ac||new AudioContext();ac.resume();let i=0;const tick=()=>{const t=ac.currentTime+.05;note(mel[i%mel.length],t);if(i%4==0)note(mel[i%mel.length]/2,t);i++};tick();timer=setInterval(tick,420);playing=true;setMus()}catch(e){}}
function stopMusic(){clearInterval(timer);playing=false;setMus()}
function setMus(){const b=$('#mus');b.classList.toggle('on',playing);b.setAttribute('aria-pressed',playing);b.setAttribute('aria-label',playing?'Pause music':'Play music')}
$('#mus').addEventListener('click',()=>playing?stopMusic():startMusic());

/* open sequence */
const gate=$('#gate');document.body.style.overflow='hidden';
function openInvite(){
  if(gate.classList.contains('open'))return;
  gate.classList.add('open');startMusic();$('#mus').hidden=false;
  const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  setTimeout(()=>gate.classList.add('part'),rm?0:1100);
  setTimeout(()=>{gate.classList.add('gone');document.body.style.overflow=''},rm?50:2700);
  setTimeout(()=>gate.remove(),rm?100:3700);
}
$('#seal').addEventListener('click',openInvite);

/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* scratch card */
const cv=$('#scratch'),ctx=cv.getContext('2d'),sw=$('#sw');let done=false,down=false,last=null;
const heart=new Path2D('M120 206 22 108A58 58 0 0 1 120 30a58 58 0 0 1 98 78z');
function paint(){const r=(devicePixelRatio||1)*Math.max(1,cv.clientWidth/240);cv.width=240*r;cv.height=220*r;ctx.setTransform(r,0,0,r,0,0);
  const g=ctx.createRadialGradient(100,90,10,120,110,140);g.addColorStop(0,'#a3b08f');g.addColorStop(.6,'#7f8f6a');g.addColorStop(1,'#56643f');
  ctx.fillStyle=g;ctx.fill(heart);ctx.fillStyle='rgba(232,214,170,.85)';
  for(let i=0;i<260;i++){const x=Math.random()*240,y=Math.random()*220;if(ctx.isPointInPath(heart,x*r,y*r)){ctx.beginPath();ctx.arc(x,y,Math.random()*1.4+.3,0,7);ctx.fill()}}
  ctx.strokeStyle='#c7ab78';ctx.lineWidth=2;ctx.stroke(heart)}
paint();
function pos(e){const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)*240/b.width,y:(e.clientY-b.top)*220/b.height}}
function rub(p){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=34;ctx.lineCap='round';ctx.beginPath();ctx.moveTo((last||p).x,(last||p).y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.globalCompositeOperation='source-over';last=p}
function pct(){const a=ctx.getImageData(0,0,cv.width,cv.height).data;let c=0,t=0;for(let i=3;i<a.length;i+=64){t++;if(a[i]<40)c++}return c/t}
cv.addEventListener('pointerdown',e=>{if(done)return;down=true;last=null;cv.setPointerCapture(e.pointerId);rub(pos(e))});
cv.addEventListener('pointermove',e=>{if(down&&!done)rub(pos(e))});
const up=()=>{if(!down)return;down=false;if(!done&&pct()>.62)finish()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();finish()}});cv.tabIndex=0;
function finish(){done=true;cv.style.opacity=0;setTimeout(()=>cv.remove(),800);$('#save').classList.add('on');$('#scratchTitle').textContent='Our Forever Begins';burst()}
function burst(){const s=$('#sparkle'),c=s.getContext('2d'),r=(devicePixelRatio||1)*Math.max(1,s.clientWidth/240);s.width=240*r;s.height=220*r;c.scale(r,r);
  const ps=Array.from({length:70},()=>({x:120,y:110,vx:(Math.random()-.5)*7,vy:Math.random()*-7-1,s:Math.random()*3+1.5,c:['#b89a62','#7f8f6a','#d9a5a0','#e8d6a8'][Math.random()*4|0]}));
  let f=0;(function an(){c.clearRect(0,0,240,220);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.22;c.fillStyle=p.c;c.globalAlpha=Math.max(0,1-f/70);c.fillRect(p.x,p.y,p.s,p.s)});if(++f<70)requestAnimationFrame(an);else c.clearRect(0,0,240,220)})()}
$('#save').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Wedding of Sana Khan & Nahid Khan')+'&dates=20270330T043000Z/20270330T173000Z&location='+encodeURIComponent('The Rosewood Gardens, Motihari')+'&details='+encodeURIComponent('We can\'t wait to celebrate with you.');

/* countdown */
const cd=$('#cd');
function tickCd(){let ms=Math.max(0,WEDDING-new Date());const u=[['Days',864e5],['Hours',36e5],['Mins',6e4],['Secs',1e3]];
  cd.innerHTML=u.map(([l,v])=>{const n=Math.floor(ms/v);ms-=n*v;return`<div><b>${String(n).padStart(2,'0')}</b><span>${l}</span></div>`}).join('')}
tickCd();setInterval(tickCd,1000);

}

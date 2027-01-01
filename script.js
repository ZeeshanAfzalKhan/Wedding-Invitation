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
if('scrollRestoration' in history)history.scrollRestoration='manual';scrollTo(0,0);

/* Curtain shapes. Each curtain is clipped by a polygon whose inner edge is a list of points.
   Closed: the edge is a straight line at the centre of the stage.
   Tied: the edge follows the outline of the tied drape beside the names
   (same path as .hero .tied: M0 0h70 c-10 60-50 110-40 170 c3 40-10 90-30 130), so the
   opening curtains finish exactly on top of the page's own curtains. */
const bez=(p0,p1,p2,p3,t)=>{const u=1-t;return u*u*u*p0+3*u*u*t*p1+3*u*t*t*p2+t*t*t*p3};
const DRAPE=[];/* [x 0..100, y 0..300] in the tied drape's viewBox */
for(let i=0;i<=14;i++){const t=i/14;DRAPE.push([bez(70,60,20,30,t),bez(0,60,110,170,t)])}
for(let i=1;i<=10;i++){const t=i/10;DRAPE.push([bez(30,33,20,0,t),bez(170,210,260,300,t)])}
function shapes(side){
  const c=$('.curtain.'+side),cr=c.getBoundingClientRect(),t=$('.hero .tied.'+side).getBoundingClientRect();
  const cw=cr.width,ch=cr.height,x0=t.left-cr.left,y0=t.top-cr.top,W=t.width,H=t.height;
  const mx=x=>side==='l'?x:cw-x; /* mirror for the right curtain */
  const closed=[],tied=[];
  const add=(cy,tx,ty)=>{closed.push([mx(cw),cy]);tied.push([tx,ty])}; /* tx is already in this curtain's coordinates */
  add(0,mx(0),0);add(y0,mx(0),y0);
  DRAPE.forEach(([u,v])=>{const y=y0+v/300*H;add(y,x0+(side==='l'?u/100*W:W-u/100*W),y)});
  for(let i=1;i<=6;i++){const y=y0+H+(ch-y0-H)*i/6;add(y,mx(0),y)}
  const poly=pts=>'polygon('+[[mx(0),0],...pts,[mx(0),ch]].map(([x,y])=>x.toFixed(1)+'px '+y.toFixed(1)+'px').join(',')+')';
  return{c,closed:poly(closed),tied:poly(tied),squash:Math.min(1,.78*W/cw),
    knot:{x:cr.left+x0+(side==='l'?.3*W:.7*W),y:cr.top+y0+172/300*H,w:.32*W,h:.04*H}};
}
function closeCurtains(){if(gate.classList.contains('part'))return;['l','r'].forEach(s=>{const k=shapes(s);k.c.style.clipPath=k.c.style.webkitClipPath=k.closed})}
closeCurtains();addEventListener('resize',closeCurtains);
function drawCurtains(){
  const st=$('.stage').getBoundingClientRect();
  ['l','r'].forEach(s=>{const k=shapes(s);
    k.c.style.clipPath=k.c.style.webkitClipPath=k.closed;k.c.offsetWidth; /* make sure the closed shape is the starting point */
    k.c.style.clipPath=k.c.style.webkitClipPath=k.tied;k.c.querySelector('.fab').style.transform='scaleX('+k.squash.toFixed(3)+')';
    const b=$('.tieback.'+s).style;b.left=(k.knot.x-st.left-k.knot.w/2)+'px';b.top=(k.knot.y-st.top-k.knot.h/2)+'px';b.width=k.knot.w+'px';b.height=k.knot.h+'px'});
}
function openInvite(){
  if(gate.classList.contains('open'))return;
  scrollTo(0,0);gate.classList.add('open');startMusic();$('#mus').hidden=false;
  const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* doors swing open (1.4s) → closed curtains hold → drawn aside into the tied drapes (2.6s)
     → tiebacks appear → overlay hands over to the page's own curtains */
  setTimeout(()=>{gate.classList.add('part');drawCurtains()},rm?0:1900);
  setTimeout(()=>gate.classList.add('tied'),rm?0:4200);
  setTimeout(()=>gate.classList.add('gone'),rm?50:4700);
  setTimeout(()=>{gate.remove();document.body.style.overflow=''},rm?100:5500);
}
$('#seal').addEventListener('click',openInvite);

/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -6% 0px'});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* scratch card */
const cv=$('#scratch'),ctx=cv.getContext('2d'),sw=$('#sw');let done=false,down=false,last=null;
const heart=new Path2D('M120 206 22 108A58 58 0 0 1 120 30a58 58 0 0 1 98 78z');
const DPR=()=>Math.min(2,devicePixelRatio||1);
function paint(){const r=DPR()*Math.max(1,cv.clientWidth/240);cv.width=240*r;cv.height=220*r;ctx.setTransform(r,0,0,r,0,0);
  const g=ctx.createRadialGradient(100,90,10,120,110,140);g.addColorStop(0,'#a3b08f');g.addColorStop(.6,'#7f8f6a');g.addColorStop(1,'#56643f');
  ctx.fillStyle=g;ctx.fill(heart);ctx.fillStyle='rgba(232,214,170,.85)';
  for(let i=0;i<260;i++){const x=Math.random()*240,y=Math.random()*220;if(ctx.isPointInPath(heart,x*r,y*r)){ctx.beginPath();ctx.arc(x,y,Math.random()*1.4+.3,0,7);ctx.fill()}}
  ctx.strokeStyle='#c7ab78';ctx.lineWidth=2;ctx.stroke(heart)}
paint();
/* Track scratched area on a coarse grid instead of reading canvas pixels back (that stalled phones). */
const CELL=10,GW=24,GH=22,heartCells=new Set(),hit=new Set();
{const r=DPR()*Math.max(1,cv.clientWidth/240);for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++)if(ctx.isPointInPath(heart,(gx+.5)*CELL*r,(gy+.5)*CELL*r))heartCells.add(gy*GW+gx)}
function mark(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/4));
  for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
    for(let gy=Math.max(0,((y-17)/CELL)|0);gy<=Math.min(GH-1,((y+17)/CELL)|0);gy++)
      for(let gx=Math.max(0,((x-17)/CELL)|0);gx<=Math.min(GW-1,((x+17)/CELL)|0);gx++){
        const k=gy*GW+gx;if(heartCells.has(k)&&Math.hypot((gx+.5)*CELL-x,(gy+.5)*CELL-y)<17)hit.add(k)}}}
function pos(e){const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)*240/b.width,y:(e.clientY-b.top)*220/b.height}}
function rub(p){mark(last||p,p);ctx.globalCompositeOperation='destination-out';ctx.lineWidth=34;ctx.lineCap='round';ctx.beginPath();ctx.moveTo((last||p).x,(last||p).y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.globalCompositeOperation='source-over';last=p}
function pct(){return heartCells.size?hit.size/heartCells.size:1}
cv.addEventListener('pointerdown',e=>{if(done)return;down=true;last=null;cv.setPointerCapture(e.pointerId);rub(pos(e))});
cv.addEventListener('pointermove',e=>{if(down&&!done)rub(pos(e))});
const up=()=>{if(!down)return;down=false;if(!done&&pct()>.5)finish()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();finish()}});cv.tabIndex=0;
function finish(){done=true;down=false;sw.style.touchAction='auto';cv.style.pointerEvents='none';cv.style.opacity=0;setTimeout(()=>cv.remove(),800);$('#save').classList.add('on');$('#scratchTitle').textContent='Our Forever Begins';burst()}
function burst(){const s=$('#sparkle'),c=s.getContext('2d'),r=DPR()*Math.max(1,s.clientWidth/240);s.width=240*r;s.height=220*r;c.scale(r,r);
  const ps=Array.from({length:70},()=>({x:120,y:110,vx:(Math.random()-.5)*7,vy:Math.random()*-7-1,s:Math.random()*3+1.5,c:['#b89a62','#7f8f6a','#d9a5a0','#e8d6a8'][Math.random()*4|0]}));
  let f=0;(function an(){c.clearRect(0,0,240,220);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.22;c.fillStyle=p.c;c.globalAlpha=Math.max(0,1-f/70);c.fillRect(p.x,p.y,p.s,p.s)});if(++f<70)requestAnimationFrame(an);else{s.width=s.height=0}})()}
$('#save').href='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('Wedding of Sana Khan & Nahid Jamal Khan')+'&dates=20270330T043000Z/20270330T173000Z&location='+encodeURIComponent('3a Hilton, Rajendra Nagar / Azad Bagh, Near Goldy Press, NH-28A, Motihari-845401, Bihar')+'&details='+encodeURIComponent('We can\'t wait to celebrate with you.');

/* countdown */
const cd=$('#cd');
const U=[['Days',864e5],['Hours',36e5],['Mins',6e4],['Secs',1e3]];
cd.innerHTML=U.map(([l])=>`<div><b>00</b><span>${l}</span></div>`).join('');
const cdNums=[...cd.querySelectorAll('b')];
function tickCd(){let ms=Math.max(0,WEDDING-new Date());
  U.forEach(([,v],i)=>{const n=Math.floor(ms/v);ms-=n*v;const t=String(n).padStart(2,'0');if(cdNums[i].textContent!==t)cdNums[i].textContent=t})}
tickCd();setInterval(tickCd,1000);

}

/* ---- 3D depth: card tilt (the hero parallax lives in styles.css) ---- */
{
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!reduce){
  /* tilt event cards under a mouse pointer */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.querySelectorAll('.ev article').forEach(el=>{
      el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
        el.style.transform='perspective(700px) rotateX('+(-y*8).toFixed(2)+'deg) rotateY('+(x*10).toFixed(2)+'deg) translateZ(6px)';
        el.style.boxShadow='inset 0 1px 0 #fff,'+(-x*14).toFixed(1)+'px '+(14-y*10).toFixed(1)+'px 26px -8px rgba(80,65,35,.35)'});
      el.addEventListener('pointerleave',()=>{el.style.transform='';el.style.boxShadow=''});
    });
  }
}
}

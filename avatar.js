// The avatar is one local poster. This rig only enhances that particular pose.
// To use a new portrait immediately, replace the file and set data-static on #avatar.
(() => {
  const image = document.querySelector('#avatar');
  const figure = image.closest?.('.figure') || image.parentElement;
  const hit = document.querySelector('.blink-target');
  const intro = document.querySelector('#main');
  const header = document.querySelector('.masthead');
  const work = document.querySelector('#see-work');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  if (image.hasAttribute('data-static') || !window.Path2D || !window.IntersectionObserver) return;
  const width=1086, height=1448;
  const pctX=n=>n/width*100+'%';
  const pctY=n=>n/height*100+'%';
  const clamp=x=>Math.max(-1,Math.min(1,x));
  const rnd=(a,b)=>a+Math.random()*(b-a);
  let rig, active=false, visible=false, loaded=false, zoomed=false, id=0;
  let x=0,y=0,aimX=0,aimY=0,last=0,moveAt=-1e5,nextLook=0,blinkAt=-1e5,blinkDue=0;
  let touch=false, onButton=false, looking=false, idle=false, lastEyes='', pending=null, lastBody='';

  // Small independent plates keep the 3D model's geometry intact. Only the eyes need repainting.
  function layer(parent,left,top,w,h) {
    const el=document.createElement('canvas');
    el.width=w; el.height=h;
    Object.assign(el.style,{left:pctX(left),top:pctY(top),width:pctX(w),height:pctY(h)});
    parent.appendChild(el);
    const ctx=el.getContext('2d');
    ctx.translate(-left,-top);
    return ctx;
  }
  function group(parent,cls) {
    const el=document.createElement('div');
    el.className=cls;
    el.setAttribute('aria-hidden','true');
    parent.appendChild(el);
    return el;
  }
  function model() {
    const frame=group(figure,'puppet');
    // Keep every laptop pixel, the hands and the lower torso on one motionless plate.
    const lower=layer(frame,0,704,width,height-704);
    lower.drawImage(image,0,0);
    const body=group(frame,'puppet');
    const shoulders=layer(body,142,501,802,235);
    shoulders.drawImage(image,0,0);
    // Feather the fabric over the fixed shirt immediately above the laptop.
    const seam=shoulders.createLinearGradient(0,715,0,736);
    seam.addColorStop(0,'#0000');seam.addColorStop(1,'#000');
    shoulders.globalCompositeOperation='destination-out';
    shoulders.fillStyle=seam;
    shoulders.fillRect(142,715,802,21);
    shoulders.globalCompositeOperation='source-over';
    // Extend the collar and neck in the narrow area exposed when the head tilts.
    shoulders.clearRect(442,501,230,8);
    shoulders.drawImage(image,417,501,22,20,439,501,40,20);
    shoulders.drawImage(image,676,507,20,20,632,508,45,20);
    shoulders.drawImage(image,461,544,182,11,461,506,182,49);
    const shadow=shoulders.createLinearGradient(0,516,0,555);
    shadow.addColorStop(0,'#481e11a6');shadow.addColorStop(1,'#481e1100');
    shoulders.fillStyle=shadow;
    shoulders.fillRect(461,506,182,49);
    const head=group(body,'head');
    const face=layer(head,254,0,570,552);
    face.clip(new Path2D('M254 0 H824 V499 H666 C637 526 602 541 565 541 C529 541 486 524 460 506 L452 500 H254 Z'));
    face.drawImage(image,0,0);
    const eyes=layer(head,444,293,240,60);
    return {frame,head,body,eyes};
  }
  const eyeSpecs=[
    {cx:489.5,cy:324,r:17.2,left:455,right:523,upper:[477,304,504,302],lower:[501,337,477,345],a:331,b:330},
    {cx:630.5,cy:319.5,r:16.9,left:602,right:666,upper:[618,298,648,298],lower:[653,337,624,335],a:328,b:321}
  ];
  function gaze(dx,dy,closed) {
    const key=[Math.round(dx*50),Math.round(dy*50),Math.round(closed*32)].join();
    if(key===lastEyes) return;
    lastEyes=key;
    const ctx=rig.eyes;
    ctx.clearRect(444,293,240,60);
    for(const e of eyeSpecs) {
      const {cx,cy,left,right,r,a,b,upper,lower}=e;
      const outline=new Path2D();
      outline.moveTo(left,a); outline.bezierCurveTo(...upper,right,b);
      outline.bezierCurveTo(...lower,left,a); outline.closePath();
      ctx.save();
      ctx.clip(outline);
      const white=ctx.createRadialGradient(cx,cy+2,5,cx,cy,35);
      white.addColorStop(0,'#fff6ee');white.addColorStop(.66,'#e0d2cf');white.addColorStop(1,'#86584a');
      ctx.fillStyle=white;ctx.fillRect(left-2,cy-24,74,48);
      const ex=cx+dx*10.5,ey=cy+dy*6.6;
      const iris=ctx.createRadialGradient(ex,ey,6,ex,ey,r);
      iris.addColorStop(0,'#130d0a');iris.addColorStop(.68,'#482717');iris.addColorStop(1,'#160e08');
      function disc(x,y,radius,color) {
        ctx.fillStyle=color; ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.fill();
      }
      disc(ex,ey,r,iris);disc(ex,ey-.6,9.5,'#100b0a');
      disc(ex+5.3,ey-5,2.65,'#fff9f2');disc(ex-3.2,ey-5.6,1.6,'#cedce0');
      const shade=ctx.createLinearGradient(cx,cy-14,cx,cy+6);
      shade.addColorStop(0,'#240d07ac');shade.addColorStop(1,'#39180b00');
      ctx.fillStyle=shade;ctx.fillRect(left,cy-22,74,44);
      const top=new Path2D();
      top.moveTo(left,a);
      const blend=(u,v)=>u+(v-u)*closed;
      top.bezierCurveTo(blend(upper[0],lower[2]),blend(upper[1],lower[3]),blend(upper[2],lower[0]),blend(upper[3],lower[1]),right,b);
      if(closed>0) {
        const lid=new Path2D(top);
        lid.lineTo(right,cy-24);lid.lineTo(left,cy-24);lid.closePath();
        const skin=ctx.createLinearGradient(cx,cy-16,cx,cy+17);
        skin.addColorStop(0,'#9e5731');skin.addColorStop(.53,'#da905e');skin.addColorStop(1,'#cc7c48');
        ctx.fillStyle=skin;ctx.fill(lid);
      }
      ctx.restore();
      ctx.lineWidth=2.5;ctx.strokeStyle='#351a12';ctx.stroke(top);
    }
  }
  function blink() {
    if(!active) return;
    const now=performance.now();
    if(now-blinkAt<260) return;
    blinkAt=now; blinkDue=now+rnd(2800,5000);
  }
  function animate(now) {
    if(!active) return;
    id=requestAnimationFrame(animate);
    const dt=Math.min(85,now-last);
    if(pending){
      const {clientX,clientY}=pending;
      pending=null;
      if(touch&&clientY>intro.getBoundingClientRect().bottom)rest();
      else point(clientX,clientY);
    }
    const tracking=(looking||onButton)&&now-moveAt<500;
    if(dt < (tracking||now-blinkAt<200 ? 12:31)) return;
    last=now;
    if(!onButton && now-moveAt>3500 && now>=nextLook){
      idle=true;
      aimX=rnd(-.49,.49);aimY=rnd(-.17,.33);
      nextLook=now+rnd(2200,4300);
    }
    const k=1-Math.pow(idle?.958:.92,dt/16.67);
    x+=(aimX-x)*k;y+=(aimY-y)*k;
    const bob=Math.sin(now*.0017)*2.8;
    const body='rotate('+(x*1.05).toFixed(3)+'deg)';
    if(body!==lastBody)rig.body.style.transform=lastBody=body;
    rig.head.style.transform='translate('+pctX(x*8)+','+pctY(y*5+bob)+') rotate('+(x*3.3).toFixed(3)+'deg)';
    if(now>blinkDue) blink();
    const t=Math.max(0,(now-blinkAt)/174);
    const closing=t>=1?0:Math.sin(t*Math.PI);
    gaze(x,y,closing);
  }
  function startStop() {
    const run=loaded && visible && !zoomed && !still.matches && !document.hidden;
    if(!run) {
      pending=null; active=false; cancelAnimationFrame(id);
      if(rig) rig.frame.hidden=true;
      image.style.opacity='';
      hit.hidden=true;
      return;
    }
    if(active) return;
    if(!rig) rig=model();
    active=true;
    rig.frame.hidden=false;
    image.style.opacity='0';
    hit.hidden=false;
    last=performance.now(); blinkDue=last+rnd(2800,5000); nextLook=last+3500;
    id=requestAnimationFrame(animate);
  }
  function point(px,py) {
    if(!active || onButton) return;
    const rect=figure.getBoundingClientRect();
    const ux=px-(rect.left+rect.width*.516);
    const uy=py-(rect.top+rect.height*.222);
    aimX=clamp(ux/(rect.width*.48));aimY=clamp(uy/(rect.height*.54));
    looking=true;idle=false;moveAt=performance.now();
  }
  function rest() {
    pending=null;
    if(onButton) return;
    looking=false;idle=false;aimX=aimY=0;moveAt=performance.now();
  }
  for(const el of [intro,header]) {
    el.addEventListener('pointermove', e=>{if(active&&!onButton&&e.pointerType!=='touch')pending=e},{passive:true});
    el.addEventListener('pointerleave',e=>{if(!touch)rest()});
    el.addEventListener('touchstart',e=>{touch=true;point(e.touches[0].clientX,e.touches[0].clientY)},{passive:true});
    el.addEventListener('touchmove',e=>{
      if(active&&!onButton)pending=e.touches[0];
    },{passive:true});
    for(const evt of ['touchend','touchcancel'])el.addEventListener(evt,()=>{touch=false;rest()},{passive:true});
  }
  function lookAtWork(){
    if(!active)return;
    pending=null;
    const b=work.getBoundingClientRect();
    onButton=false;point(b.left+b.width/2,b.top+b.height/2);onButton=true;
  }
  function endLook(){onButton=false;rest()}
  work.addEventListener('pointerenter',lookAtWork);
  work.addEventListener('pointerleave',endLook);
  work.addEventListener('focus',lookAtWork);
  work.addEventListener('blur',endLook);
  hit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')blink()});
  hit.addEventListener('click',blink);
  window.addEventListener('blur',endLook);
  document.addEventListener('visibilitychange',startStop);
  document.addEventListener('zoomchange',e=>{
    zoomed=Boolean(e.detail);
    if(zoomed) {
      touch=false;
      endLook();
      x=y=0;
    }
    startStop();
  });
  still.addEventListener('change',startStop);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;startStop()}).observe(intro);
  function ready(){
    loaded=image.naturalWidth===width && image.naturalHeight===height;
    startStop();
  }
  if(image.complete)ready();else image.addEventListener('load',ready,{once:true});
})();

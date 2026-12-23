// Frame the currently visible illustration using the physical lens and film bounds.
(() => {
 const worlds=Array.from(document.querySelectorAll('.world'));
 const lamp=document.querySelector('.projector'),room=document.querySelector('.theatre'),beam=document.querySelector('.beam'),ray=beam.querySelector('polygon'),remote=document.querySelector('.remote');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const desk=document.getElementById("studio"),booth=room.querySelector(".booth");
 const films=worlds.map(w=>w.querySelector('.film')),xpFrame=document.querySelector('.xp-frame');
 let queued=false,enabled=true;
 function hideBooth(){
   booth.style.visibility='hidden';beam.style.opacity='0';remote.classList.remove('cover');
 }
 function project(){
   queued=false;
   if(!enabled||media.matches)return hideBooth();
   const framed=document.documentElement.classList.contains('inside');
   const limit=framed?xpFrame.getBoundingClientRect().bottom-3:innerHeight;
   if(desk.getBoundingClientRect().top<limit-1)return hideBooth();
   const h=innerHeight, s=lamp.getBoundingClientRect(),b=beam.getBoundingClientRect();
   let nearest=h,frame;
   const x=s.left+.853333*s.width-b.left,y=s.top+.428571*s.height-b.top;
   films.forEach(film=>{
     const f=film.getBoundingClientRect(),dist=Math.abs(f.top+f.height*.5-h*.5);
     if(dist<nearest){nearest=dist;frame=f}
   });
   booth.style.visibility='visible';
   if(!frame){beam.style.opacity=0;remote.classList.remove('cover');return}
   const F=frame,L=F.left-b.left,T=F.top-b.top,R=F.right-b.left,B=F.bottom-b.top;
   const ends=L>x?[[L,T],[L,B]]:[[L,B],[R,B]];
   ray.setAttribute('points',[[x-4,y-4],...ends,[x+4,y+4]].map(k=>k.join(',')).join(' '));
   beam.style.opacity=media.matches?0:Math.max(0,1-Math.pow(nearest/(h*.62),2));
   remote.classList.toggle('cover',F.bottom>limit-75&&F.top<limit);
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(project)}}
 if('IntersectionObserver' in window){
   const near=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('active',entry.isIntersecting)),{rootMargin:'-12% 0px -12% 0px'});
   worlds.forEach(w=>near.observe(w));
   new IntersectionObserver(([entry])=>{enabled=entry.isIntersecting;schedule()}).observe(room);
 }else worlds.forEach(w=>w.classList.add('active'));
 addEventListener('scroll',()=>{if(enabled)schedule()},{passive:true});addEventListener('resize',schedule);media.addEventListener('change',schedule);
 document.addEventListener('languagechange',schedule);
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(room);
 schedule();
})();
// Local illustration replays only. No remote services or network activity.
(() => {
 const $=s=>document.querySelector(s);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function whenShown(node,play,stop=()=>{}){
   if(!window.IntersectionObserver){play();return}
   const io=new IntersectionObserver(([e])=>e.isIntersecting?play():stop(),{threshold:.32});
   io.observe(node);
 }
 const terminal=$('.terminal');
 let runTimer,statusKey='';
 const output=terminal.querySelector('[role="status"]');
 const announce=key=>{statusKey=key;output.textContent=portfolioLocale.t(key)};
 function playReplay(){
   if(motion.matches)return;
   terminal.classList.remove('play');
   void terminal.offsetWidth;
   terminal.classList.add('play');
   clearTimeout(runTimer);
   announce('Replaying the switch updates');
   runTimer=setTimeout(()=>announce('Switch updates complete. One person, 30 minutes.'),2450);
 }
 document.addEventListener('languagechange',()=>announce(statusKey));
 $('#replay').onclick=playReplay;
 whenShown(terminal,playReplay,()=>{clearTimeout(runTimer);announce('');terminal.classList.remove('play')});
})();
// Illustrative signal loss on the fictional floor plan. No cursor artwork or measurements.
(() => {
  const coverage=document.querySelector('#coverage'),plan=document.querySelector('.wireless .plan');
  let enabled=true,frame=0,timer=0,pointer=null,point=null,field=null;
  function reset(){
    if(frame)cancelAnimationFrame(frame);
    if(timer)clearTimeout(timer);
    frame=timer=0;point=pointer=null;
    field?.clear();
  }
  coverage.onclick=()=>{
    enabled=!coverage.closest('.wireless').classList.toggle('off');
    coverage.setAttribute('aria-pressed',String(enabled));
    plan?.setAttribute('tabindex',enabled?'0':'-1');
    if(!enabled)reset();
  };
  if(!plan?.getScreenCTM||typeof Path2D==='undefined')return;
  const layer=document.querySelector('.wireless .rf-field');
  const ctx=layer?.getContext('2d');
  if(!ctx)return;
  const {sqrt,min,max,abs,round,floor,ceil}=Math;
  const clamp=(x,lo,hi)=>min(hi,max(lo,x));
  const W=layer.width,H=layer.height,N=W*H,step=720/W;
  const sources=Array.from(plan.querySelectorAll('.fields circle'),el=>({
    x:+el.getAttribute('cx'),y:+el.getAttribute('cy'),r:+el.getAttribute('r')
  }));

  // Lazily rasterize only the solid paths. Dashed door swings and furniture stay permeable.
  function build(){
    const walls=new Path2D(plan.querySelector('#walls').getAttribute('d'));
    const partitions=new Path2D(document.querySelector('#partitions').getAttribute('d'));
    ctx.save();
    ctx.scale(1/step,1/step);
    ctx.fillStyle='#fff';ctx.fill(walls);
    ctx.clip(walls);
    ctx.strokeStyle='#000';ctx.lineCap='square';ctx.lineWidth=5;ctx.stroke(partitions);
    ctx.restore();
    const raster=ctx.getImageData(0,0,W,H).data,cost=new Float32Array(N);
    for(let i=0;i<N;i++){
      // No propagation outside. Crossing a partition costs more than going through a door.
      if(raster[4*i+3]>127)cost[i]=step*(1+12*(1-raster[4*i]/255));
    }
    const clear=()=>ctx.clearRect(0,0,W,H);
    clear();
    const distance=new Float32Array(N),confidence=new Float32Array(N);
    const pixels=ctx.createImageData(W,H),rgba=pixels.data;
    const core=52/3,reach=core*4.8,extent=ceil((reach+core*4.4)/step)+2;
    const at=(x,y)=>floor(y/step)*W+floor(x/step);

    // Solve a travel-time field in all directions. Opposing sweeps let a wave
    // go through a doorway and turn around a corner without crossing a wall.
    function travel(x0,y0,radius){
      const cx=floor(x0/step),cy=floor(y0/step);
      const left=max(1,cx-radius),right=min(W-2,cx+radius);
      const top=max(1,cy-radius),bottom=min(H-2,cy+radius);
      distance.fill(1e5);
      distance[cy*W+cx]=0;
      for(let pass=0;pass<4;pass++){
        const sy=pass<2?1:-1,sx=pass===0||pass===3?1:-1;
        for(let y=sy>0?top:bottom;y>=top&&y<=bottom;y+=sy){
          let k=y*W+(sx>0?left:right);
          for(let n=left;n<=right;n++,k+=sx){
            const h=cost[k];if(!h)continue;
            const a=min(distance[k-1],distance[k+1]),b=min(distance[k-W],distance[k+W]);
            const low=min(a,b);
            if(low>=distance[k])continue;
            const gap=abs(a-b);
            const d=gap>=h?low+h:(a+b+sqrt(2*h*h-gap*gap))*.5;
            if(d<distance[k])distance[k]=d;
          }
        }
      }
      return {left,right,top,bottom};
    }
    // Estimate how much of each transmitter reaches each location once, on first use.
    for(const ap of sources){
      travel(ap.x,ap.y,ceil(ap.r/step)+1);
      ap.power=new Float32Array(N);
      for(let i=0;i<N;i++){
        const q=distance[i]/ap.r;
        ap.power[i]=max(0,1-q*q);
        confidence[i]=max(confidence[i],ap.power[i]);
      }
    }
    // Red at the greatest loss, amber and yellow through the penumbra, then
    // fully transparent so the resting green coverage underneath is unchanged.
    const stops=[[0,240,33,18,246],[.17,255,54,12,239],[.39,255,149,0,226],
      [.57,255,218,0,209],[.74,246,237,42,123],[1,239,245,72,0]];
    const palette=new Uint8ClampedArray(256*4);
    for(let i=0,j=1;i<256;i++){
      const t=i/255;
      while(t>stops[j][0])j++;
      const a=stops[j-1],b=stops[j],f=(t-a[0])/(b[0]-a[0]);
      for(let c=1;c<=4;c++)palette[4*i+c-1]=a[c]+(b[c]-a[c])*f;
    }
    function paint(x,y){
      if(x<0||x>=720||y<0||y>=408||!cost[at(x,y)]){clear();return}
      const {left,right,top,bottom}=travel(x,y,extent);
      // Loss spreads through the whole room, with a longer shadow on the
      // far side of the obstruction relative to nearby access points.
      for(const ap of sources){
        const dx=x-ap.x,dy=y-ap.y,mag=sqrt(dx*dx+dy*dy+core*core);
        ap.ux=dx/mag;ap.uy=dy/mag;ap.weight=ap.power[at(x,y)];
      }
      rgba.fill(0);
      for(let row=top;row<=bottom;row++){
        const dy=(row+.5)*step-y;
        for(let col=left;col<=right;col++){
          const k=row*W+col,d=distance[k];
          if(d>=reach+core*4.4)continue;
          const dx=(col+.5)*step-x,inv=1/sqrt(1+dx*dx+dy*dy);
          let shadow=0;
          for(let i=0;i<sources.length;i++){
            const ap=sources[i],away=(ap.ux*dx+ap.uy*dy)*inv;
            if(away<=0||!ap.weight)continue;
            const a=away*away;
            shadow=max(shadow,ap.weight*a*a*(.35+.65*ap.power[k]));
          }
          const u=d/(reach+core*4.4*shadow);
          if(u>=1)continue;
          const p=4*k,q=4*round(u*255);
          rgba[p]=palette[q];rgba[p+1]=palette[q+1];rgba[p+2]=palette[q+2];
          rgba[p+3]=palette[q+3]*(.75+.25*confidence[k]);
        }
      }
      ctx.putImageData(pixels,0,0);
    }
    return {paint,clear};
  }
  function paint(){
    frame=0;
    if(!point||!enabled)return;
    if(!field)field=build();
    field.paint(point.x,point.y);
  }
  function move(x,y){
    if(timer){clearTimeout(timer);timer=0}
    x=round(clamp(x,0,720));y=round(clamp(y,0,408));
    if(point&&point.x===x&&point.y===y)return;
    point={x,y};
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function locate(e){
    if(!enabled||e.isPrimary===false)return;
    const matrix=plan.getScreenCTM();
    if(!matrix)return;
    const p=plan.createSVGPoint();
    p.x=e.clientX;p.y=e.clientY;
    const local=p.matrixTransform(matrix.inverse());
    if(local.x<0||local.x>=720||local.y<0||local.y>=408){
      if(frame)cancelAnimationFrame(frame);
      frame=0;point=null;field?.clear();return;
    }
    move(local.x,local.y);
  }
  plan.addEventListener('pointerdown',e=>{
    if(!enabled||e.isPrimary===false)return;
    pointer=e.pointerId;
    if(e.pointerType==='touch')plan.setPointerCapture?.(pointer);
    locate(e);
  });
  plan.addEventListener('pointermove',e=>{
    if(e.pointerType!=='touch'||e.pointerId===pointer)locate(e);
  },{passive:true});
  plan.addEventListener('pointerup',e=>{
    if(e.pointerId!==pointer)return;
    pointer=null;
    if(e.pointerType==='touch')timer=setTimeout(reset,1500);
  });
  plan.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')reset()});
  plan.addEventListener('pointercancel',reset);
  plan.addEventListener('blur',reset);
  window.addEventListener('blur',reset);
  plan.addEventListener('keydown',e=>{
    if(!enabled)return;
    if(e.key==='Escape'){reset();return}
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(!dir)return;
    e.preventDefault();
    const {x,y}=point||{x:360,y:204},step=e.shiftKey?8:26;
    move(x+step*dir[0],y+step*dir[1]);
  });
})();
(() => {
 const {t}=portfolioLocale;
 const slider=document.querySelector('#compare');
 function compare(){
   const n=Number(slider.value);
   slider.parentElement.style.setProperty('--split',n+'%');
   slider.setAttribute('aria-valuetext',n===50?t('Both networks shown equally'):n===100?t('HPE only'):n===0?t('Fortinet only'):n+t(' percent HPE, ')+(100-n)+t(' percent Fortinet'));
 }
 document.addEventListener('languagechange',compare);slider.addEventListener('input',compare);compare();
})();
// Only animate the artwork while the projection is visible.
(() => {
  const stage = document.querySelector('.campus-stage');
  if (!stage || !('IntersectionObserver' in window)) return;
  let visible = false;
  const update = () => stage.classList.toggle('cm-on', visible && !document.hidden);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(stage);
  document.addEventListener('visibilitychange', update);
})();

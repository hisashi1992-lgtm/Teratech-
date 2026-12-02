// Pointer-reactive card surfaces; no external dependencies.
(()=>{
  const selector='.card,.mini-grid>div,.testimonial,.results-panel,.cta-panel';
  const surfaces=[...document.querySelectorAll(selector)];
  const motion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const primary=surfaces.filter(el=>el.matches('.card,.results-panel,.cta-panel'));
  primary.forEach((el,i)=>el.style.setProperty('--float-delay',(-i*0.83%6.5)+'s'));
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('float-visible',entry.isIntersecting);
    },{rootMargin:'40px'});
    primary.forEach(el=>observer.observe(el));
  }else primary.forEach(el=>el.classList.add('float-visible'));

  let active=null,bounds=null,frame=0,point=null;
  const clamp=n=>Math.max(-1,Math.min(1,n));
  function reset(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;point=null;
    if(active){
      active.classList.remove('float-active');
      for(const key of ['--float-rx','--float-ry','--float-x','--float-y'])active.style.removeProperty(key);
    }
    active=null;bounds=null;
  }
  function paint(){
    frame=0;
    if(!active||!bounds||!point||!bounds.width||!bounds.height)return;
    const x=clamp((point.x-bounds.left)/bounds.width*2-1);
    const y=clamp((point.y-bounds.top)/bounds.height*2-1);
    // Larger panels use a smaller tilt so their text stays easy to read.
    const angle=active.matches('.results-panel,.cta-panel,.ai-card')?3:6;
    active.style.setProperty('--float-rx',(-y*angle).toFixed(2)+'deg');
    active.style.setProperty('--float-ry',(x*angle).toFixed(2)+'deg');
    active.style.setProperty('--float-x',((x+1)*50).toFixed(1)+'%');
    active.style.setProperty('--float-y',((y+1)*50).toFixed(1)+'%');
  }
  document.addEventListener('pointermove',event=>{
    if(!motion.matches||event.pointerType!=='mouse'){reset();return;}
    const target=event.target;
    if(!(target instanceof Element)||target.closest('.globe-stage')||
      document.querySelector('.globe-stage.is-dragging')){reset();return;}
    const next=target.closest(selector);
    if(!next){reset();return;}
    if(next!==active){
      reset();active=next;bounds=next.getBoundingClientRect();
      next.classList.add('float-active');
    }
    point={x:event.clientX,y:event.clientY};
    if(!frame)frame=requestAnimationFrame(paint);
  },{passive:true});
  document.addEventListener('pointerout',event=>{if(!event.relatedTarget)reset();},{passive:true});
  document.addEventListener('pointercancel',reset,{passive:true});
  document.addEventListener('pointerdown',event=>{if(event.target instanceof Element&&event.target.closest('.globe-stage'))reset();},true);
  window.addEventListener('blur',reset);
  window.addEventListener('resize',reset,{passive:true});
  window.addEventListener('scroll',reset,{passive:true});
  motion.addEventListener?.('change',reset);
})();

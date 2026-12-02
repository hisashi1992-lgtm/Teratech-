// Scroll-linked cinema depth; native scrolling, no pinned screens, no external dependencies.
(()=>{
  const root=document.documentElement,main=document.querySelector('.main');
  if(!main)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=main.querySelector('.hero'),earth=main.querySelector('.challenges');
  const globe=main.querySelector('.globe-stage');
  const headings=[...main.querySelectorAll('.section:not(.hero)>.heading')];
  const cards=[...main.querySelectorAll('.challenge,.feature,.capability,.service,.steps>li')];
  const panels=[...main.querySelectorAll('.results-panel,.cta-panel')];
  const elements=[...new Set([hero,earth,globe,...headings,...cards,...panels].filter(Boolean))];
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
  const set=(el,key,value)=>{if(el&&el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value);};
  const px=n=>n.toFixed(2)+'px',unit=n=>n.toFixed(4);
  const bounds=new Map();
  let frame=0,measureNeeded=true,globeLocked=false;
  // Layout coordinates, not transformed rectangles: avoid feedback from hover tilt,
  // floating keyframes, or scroll scale when recomputing progress.
  function layoutTop(el){
    let y=0;
    for(let node=el;node;node=node.offsetParent)y+=node.offsetTop;
    return y;
  }
  function measure(){
    for(const el of elements)bounds.set(el,{top:layoutTop(el),height:el.offsetHeight});
    measureNeeded=false;
  }
  function render(){
    frame=0;
    if(reduce.matches){root.classList.remove('cinematic-scroll');return;}
    if(measureNeeded)measure();
    root.classList.add('cinematic-scroll');
    const y=window.scrollY||0,vh=Math.max(1,window.innerHeight);
    const mobile=window.innerWidth<=720, strength=mobile?.5:1;
    const relative=el=>bounds.get(el).top-y;
    const entry=el=>ease((vh*.99-relative(el))/(vh*.48));
    if(hero){
      const p=ease(y/Math.max(400,bounds.get(hero).height*.85));
      set(hero,'--scene-bg-zoom',unit(1+.28*p*strength));
      set(hero,'--scene-bg-y',px(65*p*strength));
      set(hero,'--scene-text-y',px(-24*p*strength));
    }
    if(earth){
      const b=bounds.get(earth),p=clamp((vh-relative(earth))/(vh+b.height));
      // Enter at normal size, zoom toward Earth as the section centers,
      // then pull back on exit. Reverse scroll follows the same curve.
      const pulse=ease(1-Math.abs(2*p-1));
      set(earth,'--scene-bg-zoom',unit(1+.40*pulse*strength));
      set(earth,'--scene-bg-y',px(18*pulse*strength));
    }
    for(const el of headings){
      const p=entry(el);
      set(el,'--scene-entry-y',px(18*(1-p)*strength));
      set(el,'--scene-entry-alpha',unit(.80+.20*p));
    }
    for(const el of cards){
      const p=entry(el);
      set(el,'--scene-card-zoom',unit(1-.075*(1-p)*strength));
      set(el,'--scene-card-alpha',unit(.86+.14*p));
    }
    // Do not move the globe under the pointer during captured dragging.
    if(globe&&!globeLocked&&!globe.classList.contains('is-dragging')){
      const p=entry(globe);
      set(globe,'--scene-globe-zoom',unit(1-.12*(1-p)*strength));
    }
    for(const el of panels){
      const b=bounds.get(el),p=ease((vh-relative(el))/(vh+b.height));
      set(el,'--scene-panel-zoom',unit(1+.18*p*strength));
      set(el,'--scene-panel-y',px(Math.min(14,b.height*.04)*p*strength));
    }
  }
  function schedule(remeasure=false){
    measureNeeded=measureNeeded||remeasure;
    if(!frame)frame=requestAnimationFrame(render);
  }
  window.addEventListener('scroll',()=>schedule(),{passive:true});
  window.addEventListener('resize',()=>schedule(true),{passive:true});
  window.addEventListener('pageshow',()=>schedule(true));
  reduce.addEventListener?.('change',()=>schedule(true));
  if('ResizeObserver'in window)new ResizeObserver(()=>schedule(true)).observe(main);
  if(document.fonts?.ready)document.fonts.ready.then(()=>schedule(true));
  if(globe){
    globe.addEventListener('pointerdown',()=>{globeLocked=true;});
    const unlock=()=>{globeLocked=false;schedule();};
    window.addEventListener('pointerup',unlock);
    window.addEventListener('pointercancel',unlock);
    window.addEventListener('blur',unlock);
    globe.addEventListener('lostpointercapture',unlock);
  }
  schedule(true);
})();

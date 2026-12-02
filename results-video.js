// Proven Results: map native scroll position directly to a paused video's timestamp.
(()=>{
  const section=document.querySelector('#results');
  const panel=section?.querySelector('.results-panel');
  const video=panel?.querySelector('.results-scroll-video');
  if(!video)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let started=false,failed=false,ready=false,frame=0,target=0;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function progress(){
    const rect=section.getBoundingClientRect();
    const vh=Math.max(1,window.innerHeight);
    // Full timeline across the viewport: first frame at entry, last at exit.
    return clamp((vh-rect.top)/(vh+rect.height));
  }
  function fallback(){
    failed=true;ready=false;
    panel.classList.remove('video-ready');
    video.pause();
  }
  function seek(){
    if(!ready||failed||reduce.matches||video.seeking||video.readyState<1)return;
    if(Math.abs(video.currentTime-target)<.012)return;
    try{video.currentTime=target;}catch(e){console.warn('Results video seek:',e);}
  }
  function render(){
    frame=0;
    if(reduce.matches||!ready||failed)return;
    const duration=video.duration;
    if(!Number.isFinite(duration)||duration<=0)return;
    // Avoid seeking to the exact end, which can display a blank frame in some browsers.
    target=progress()*Math.max(0,duration-.034);
    seek();
  }
  function schedule(){
    if(!frame&&!reduce.matches)frame=requestAnimationFrame(render);
  }
  function start(){
    if(started||reduce.matches)return;
    started=true;video.muted=true;video.defaultMuted=true;video.playsInline=true;
    video.preload='auto';
    video.src=video.dataset.src;
    video.load();
  }
  video.addEventListener('loadedmetadata',()=>{
    if(!Number.isFinite(video.duration)||video.duration<=0){fallback();return;}
    ready=true;video.pause();schedule();
  });
  video.addEventListener('loadeddata',()=>{
    if(failed||reduce.matches)return;
    ready=true;panel.classList.add('video-ready');schedule();
  });
  video.addEventListener('seeked',()=>{
    if(!failed&&!reduce.matches&&video.readyState>=2)panel.classList.add('video-ready');
    // A newer scroll target may have arrived while the decoder was seeking.
    schedule();
  });
  video.addEventListener('error',fallback);
  video.addEventListener('play',()=>video.pause());
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  if('ResizeObserver'in window)new ResizeObserver(schedule).observe(section);
  let near=false;
  if('IntersectionObserver'in window){
    new IntersectionObserver(entries=>{
      near=entries[0].isIntersecting;
      if(near){start();schedule();}
    },{rootMargin:'800px'}).observe(section);
  }else{near=true;start();}
  reduce.addEventListener?.('change',()=>{
    if(reduce.matches){
      if(frame)cancelAnimationFrame(frame);
      frame=0;video.pause();panel.classList.remove('video-ready');
    }else{
      if(near)start();
      if(ready&&!failed&&video.readyState>=2)panel.classList.add('video-ready');
      schedule();
    }
  });
})();

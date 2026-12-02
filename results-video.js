// Proven Results: looping autoplay, 2x forward on down-scroll, 2x reverse on up-scroll.
(()=>{
  const section=document.querySelector('#results'),panel=section?.querySelector('.results-panel');
  const video=panel?.querySelector('.results-scroll-video');
  if(!video)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const IDLE_MS=260,REVERSE_RATE=2;
  let started=false,ready=false,failed=false,near=false,visible=false;
  let mode='paused',direction=0,idleTimer=0,frame=0,lastY=window.scrollY;
  let reverseStart=0,reverseTime=0,reverseLastSeek=0,playPending=false,blocked=false;
  const wrap=(n,d)=>((n%d)+d)%d;
  const allowed=()=>ready&&!failed&&!reduce.matches&&visible&&!document.hidden;
  function stopReverse(){if(frame)cancelAnimationFrame(frame);frame=0;}
  function reverseTick(now){
    frame=0;
    if(mode!=='reverse'||!allowed())return;
    const duration=video.duration;
    if(Number.isFinite(duration)&&duration>.05&&!video.seeking&&now-reverseLastSeek>=40){
      const target=Math.min(duration-.034,wrap(reverseTime-(now-reverseStart)/1000*REVERSE_RATE,duration));
      if(Math.abs(video.currentTime-target)>.015){
        try{video.currentTime=target;reverseLastSeek=now;}catch(e){console.warn('Reverse seek:',e);}
      }
    }
    frame=requestAnimationFrame(reverseTick);
  }
  function play(){
    if(playPending||blocked||!video.paused)return;
    playPending=true;
    Promise.resolve(video.play()).catch(e=>{
      if(e.name==='NotAllowedError')blocked=true;
    }).finally(()=>{
      playPending=false;
      if(mode==='paused'||mode==='reverse'||!allowed())video.pause();
    });
  }
  function setMode(next){
    if(next===mode){
      if(next==='normal'||next==='fast')play();
      return;
    }
    stopReverse();mode=next;panel.dataset.videoMode=next;
    if(next==='paused'){video.pause();return;}
    if(next==='reverse'){
      video.pause();reverseTime=video.currentTime;reverseStart=performance.now();reverseLastSeek=0;
      frame=requestAnimationFrame(reverseTick);return;
    }
    video.playbackRate=next==='fast'?2:1;
    play();
  }
  function sync(){
    if(!allowed()){setMode('paused');return;}
    setMode(direction<0?'reverse':direction>0?'fast':'normal');
  }
  function resetDirection(){clearTimeout(idleTimer);direction=0;sync();}
  function onScroll(){
    const y=window.scrollY,delta=y-lastY;lastY=y;
    if(!allowed()||Math.abs(delta)<.5)return;
    direction=delta>0?1:-1;sync();
    clearTimeout(idleTimer);idleTimer=setTimeout(resetDirection,IDLE_MS);
  }
  function fallback(){
    failed=true;ready=false;setMode('paused');panel.classList.remove('video-ready');
  }
  function start(){
    if(started||reduce.matches)return;
    started=true;video.muted=true;video.defaultMuted=true;video.playsInline=true;
    video.loop=true;video.preload='auto';video.src=video.dataset.src;video.load();
  }
  function updateVisibility(){
    const rect=section.getBoundingClientRect();
    visible=rect.bottom>0&&rect.top<window.innerHeight;
    if(!visible){clearTimeout(idleTimer);direction=0;}
    sync();
  }
  video.addEventListener('loadedmetadata',()=>{
    if(!Number.isFinite(video.duration)||video.duration<=0){fallback();return;}
    ready=true;sync();
  });
  video.addEventListener('loadeddata',()=>{
    if(failed||reduce.matches)return;
    ready=true;panel.classList.add('video-ready');sync();
  });
  video.addEventListener('play',()=>{if(mode==='reverse'||mode==='paused'||!allowed())video.pause();});
  video.addEventListener('error',fallback);
  window.addEventListener('scroll',()=>{onScroll();if(!('IntersectionObserver'in window))updateVisibility();},{passive:true});
  window.addEventListener('resize',updateVisibility,{passive:true});
  window.addEventListener('pageshow',()=>{lastY=window.scrollY;updateVisibility();});
  document.addEventListener('visibilitychange',()=>{lastY=window.scrollY;resetDirection();});
  // A real user gesture allows retry on browsers that disallow muted autoplay.
  document.addEventListener('pointerdown',()=>{blocked=false;sync();},{passive:true});
  if('IntersectionObserver'in window){
    new IntersectionObserver(entries=>{near=entries[0].isIntersecting;if(near)start();},{rootMargin:'800px'}).observe(section);
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;lastY=window.scrollY;
      if(!visible){clearTimeout(idleTimer);direction=0;}
      if(visible)start();sync();
    }).observe(section);
  }else{near=true;start();updateVisibility();}
  reduce.addEventListener?.('change',()=>{
    if(reduce.matches){
      resetDirection();panel.classList.remove('video-ready');
    }else{
      if(near||visible)start();
      if(ready&&!failed&&video.readyState>=2)panel.classList.add('video-ready');
      sync();
    }
  });
})();

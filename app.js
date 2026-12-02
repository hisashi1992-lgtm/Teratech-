"use strict";
const menu=document.querySelector(".menu-toggle");
const panel=document.querySelector("#nav-panel");
const closeMenu=()=>{panel.classList.remove("open");menu.setAttribute("aria-expanded","false");};
menu.addEventListener("click",()=>{const open=panel.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
panel.addEventListener("click",event=>{if(event.target.closest("a,button[data-dialog]"))closeMenu();});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu();});
const dialog=document.querySelector("#action-dialog");
const title=document.querySelector("#dialog-title");
const content=document.querySelector("#dialog-content");
const labels={login:"Log In",contact:"Contact Sales",careers:"Careers",privacy:"Privacy Policy",terms:"Terms of Service",pdpa:"PDPA Compliance",demo:"AI Demo"};
const descriptions={login:"Account sign-in is not connected yet. This is the website design preview.",contact:"Sales enquiries are not connected to a CRM or email address yet.",careers:"Current vacancies have not been configured.",privacy:"A published privacy policy has not been supplied.",terms:"Published terms of service have not been supplied.",pdpa:"PDPA compliance documentation has not been supplied."};
const replies={channels:"A unified inbox can bring customer conversations from supported channels into one workflow.",handover:"A complex request can be escalated to a human agent according to your configured rules.",knowledge:"A knowledge base can support answers based on the documentation your team provides."};
function openDialog(kind){title.textContent=labels[kind]||"TeraTech";content.replaceChildren();const p=document.createElement("p");p.textContent=kind==="demo"?"Explore a few example AI customer service capabilities.":descriptions[kind]||"This page is not connected yet.";content.append(p);
if(kind==="demo"){const options=document.createElement("div");options.className="demo-options";const output=document.createElement("div");output.className="demo-output";output.setAttribute("aria-live","polite");output.textContent="Select an example to explore.";for(const [key,label] of Object.entries({channels:"Omnichannel inbox",handover:"Human handover",knowledge:"Knowledge base"})){const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",()=>{output.textContent=replies[key];});options.append(b);}content.append(options,output);const note=document.createElement("p");note.className="dialog-note";note.textContent="Illustrative demo only. No AI service or customer data is connected.";content.append(note);}
if(!dialog.open)dialog.showModal();}
document.querySelectorAll("[data-dialog]").forEach(b=>b.addEventListener("click",()=>openDialog(b.dataset.dialog)));
dialog.querySelector(".close-dialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});

// 3D globe: load once near viewport, and provide explicit captured mouse-drag orbit.
(()=>{
  const stage=document.querySelector('[data-globe-stage]');
  const viewer=document.getElementById('neon-globe');
  if(!stage||!viewer)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let started=false,ready=false,drag=null,resumeTimer=0;
  const sync=()=>{viewer.toggleAttribute('auto-rotate',!motion.matches&&!drag);};
  const pause=()=>{clearTimeout(resumeTimer);viewer.removeAttribute('auto-rotate');};
  const resume=()=>{clearTimeout(resumeTimer);if(!motion.matches)resumeTimer=setTimeout(sync,2500);};
  sync();
  motion.addEventListener?.('change',()=>{clearTimeout(resumeTimer);sync();});
  viewer.addEventListener('load',()=>{ready=true;stage.classList.add('is-ready');stage.dataset.state='ready';});
  viewer.addEventListener('error',()=>{ready=false;stage.classList.remove('is-ready');stage.dataset.state='fallback';});
  // Capture desktop mouse input at the outer stage, before shadow-DOM handlers.
  // Native model-viewer controls remain available for touch and keyboard.
  stage.addEventListener('pointerdown',event=>{
    if(!ready||event.pointerType!=='mouse'||event.button!==0||drag)return;
    const orbit=viewer.getCameraOrbit();
    if(!Number.isFinite(orbit.theta)||!Number.isFinite(orbit.phi)||!Number.isFinite(orbit.radius))return;
    event.preventDefault();event.stopImmediatePropagation();
    pause();
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,theta:orbit.theta,phi:orbit.phi,radius:orbit.radius};
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('is-dragging');
  },true);
  stage.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    event.preventDefault();event.stopImmediatePropagation();
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    const radiansPerPixel=2*Math.PI/Math.max(stage.clientWidth,220);
    const theta=drag.theta-dx*radiansPerPixel;
    const phi=Math.max(0.01,Math.min(Math.PI-0.01,drag.phi-dy*radiansPerPixel));
    viewer.cameraOrbit=theta+'rad '+phi+'rad '+drag.radius+'m';
    viewer.jumpCameraToGoal();
  },true);
  const end=event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const id=drag.id;drag=null;
    stage.classList.remove('is-dragging');
    if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
    resume();
  };
  stage.addEventListener('pointerup',end,true);
  stage.addEventListener('pointercancel',end,true);
  stage.addEventListener('lostpointercapture',end,true);
  stage.addEventListener('dragstart',event=>event.preventDefault());
  async function start(){
    if(started)return;started=true;stage.dataset.state='loading';
    try{
      try{await import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.2.0/dist/model-viewer.min.js');}
      catch{if(!customElements.get('model-viewer'))await import('https://unpkg.com/@google/model-viewer@4.2.0/dist/model-viewer.min.js');}
      await customElements.whenDefined('model-viewer');
      viewer.setAttribute('src',viewer.dataset.src);
    }catch{stage.dataset.state='fallback';stage.classList.remove('is-ready');}
  }
  if('IntersectionObserver'in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}
    },{rootMargin:'300px'});
    observer.observe(stage);
  }else start();
})();

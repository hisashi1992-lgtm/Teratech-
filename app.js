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


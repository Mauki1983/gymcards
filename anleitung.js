'use strict';
let guideFrame69=null,guideShown69=false,guideReady69=false,guideFirst69=false;
function presentGuide69(){
 if(guideReady69&&guideShown69){
  guideFrame69.contentWindow.postMessage({guide69:'show',lang:language,light:theme==='pink',first:guideFirst69},location.origin);
  guideFirst69=false
 }
}
function showGuide69(first){
 guideFirst69=first;
 if(!guideFrame69){
  guideFrame69=document.createElement('iframe');guideFrame69.id='guide69';
  guideFrame69.src='guide.html?v=3.0.75';document.body.append(guideFrame69)
 }
 guideFrame69.title=uiText('Anleitung','User guide');
 guideFrame69.hidden=false;guideShown69=true;book69.hidden=true;
 document.documentElement.classList.add('guideShown69');document.getElementById('app').inert=true;
 presentGuide69()
}
function hideGuide69(){
 guideShown69=false;guideFrame69.hidden=true;
 document.documentElement.classList.remove('guideShown69');document.getElementById('app').inert=false
}
function closeGuide69(){
 if(guideShown69)hideGuide69();
 book69.hidden=true;stepBook69=0;fromBook69=null;
 guideFrame69?.remove();guideFrame69=null;guideReady69=false;
}
window.addEventListener('message',e=>{
 if(!guideFrame69||e.source!==guideFrame69.contentWindow||e.origin!==location.origin||!guideShown69)return;
 const {guide69,section}=e.data||{};
 if(guide69==='ready'){guideReady69=true;presentGuide69()}
 if(guide69==='close')closeGuide69();
 if(guide69==='practice'&&[1,2,3,4,5,6,7,10,11,12,13,14,15,16].includes(section)){
  hideGuide69();book69.hidden=false;startGuide69(section,language,theme==='pink');paintBook69()
 }
});
function welcome69(){
 const title=uiText('Willkommen bei GymCards','Welcome to GymCards');
 const body=uiText('Möchtest du GymCards in sieben kurzen Schritten kennenlernen? Du findest das Tutorial jederzeit im Menü unter „Anleitung“.','Would you like to explore GymCards in seven quick steps? You can always open the tutorial from the menu under User guide.');
 const begin=uiText('Tutorial starten','Start tutorial'),skip=uiText('Überspringen','Skip');
 const dlg=document.createElement('dialog');
 if(typeof dlg.showModal!=='function'){if(confirm(body))showGuide69(true);return}
 dlg.className='backupPrompt modal58';dlg.setAttribute('aria-label',title);
 dlg.innerHTML='<h2>'+title+'</h2><p>'+body+'</p><button class="btn full">'+begin+'</button><button class="btn secondary full">'+skip+'</button>';
 dlg.firstElementChild.nextElementSibling.nextElementSibling.onclick=()=>{dlg.close();showGuide69(true)};
 dlg.lastElementChild.onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()
}

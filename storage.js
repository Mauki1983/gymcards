'use strict';
const vault58='gymcards-v1-data';
let firstInstall69=false;
let connection58, loaded58, channel58;
function storageError58(e){
 alert((e?.name==='QuotaExceededError'?'Speicherlimit erreicht. Bitte Backup erstellen und Fotos verkleinern.':'Speichern oder Laden fehlgeschlagen ('+(e?.name||'Datenfehler')+').')+' Änderungen sind möglicherweise nicht gespeichert. Bitte vor dem Schließen ein Backup erstellen.');
}
function transaction58(write,value,erase=false){
 return new Promise((resolve,reject)=>{
  const tx=connection58.transaction('app',write?'readwrite':'readonly'),store=tx.objectStore('app');
  const req=write?store.put(value,'state'):store.get('state');
  if(erase)store.delete("beforeMigration70");
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error||req.error||Error('Abbruch'));
 });
}
function validate70(data){
 const strings=a=>Array.isArray(a)&&a.every(s=>typeof s==='string');
 const validId=n=>Number.isSafeInteger(n)&&n>=0;
 const fail=()=>{throw Error('Ungültige GymCards-Daten')};
 if(data?.version!==1||!['plans','muscles','studios'].every(k=>strings(data[k]))||
    !data.orders||typeof data.orders!=='object'||Array.isArray(data.orders)||
    !Array.isArray(data.cards)||!Array.isArray(data.devices)||!Array.isArray(data.pastVariants??[]))fail();
 const cards=new Set(),variants=new Set();
 for(const c of data.cards){
  if(!validId(c?.id)||cards.has(c.id)||typeof c.name!=='string'||!strings(c.muscles)||!strings(c.plans))fail();
  cards.add(c.id)
 }
 for(const rows of [data.devices,data.pastVariants||[]])for(const d of rows){
  if(!validId(d?.id)||variants.has(d.id)||!validId(d.card)||!Array.isArray(d.history)||
     (rows===data.devices&&!cards.has(d.card)))fail();
  variants.add(d.id);
  for(const h of d.history){
   if(typeof h?.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(h.date)||!Number.isFinite(Date.parse(h.date))||
      new Date(h.date).toISOString().slice(0,10)!==h.date)fail();
  }
 }
 return data
}
// Keep the previous state in the same atomic transaction as the upgrade.
// A failed read or a full disk must never trigger initialization with seed data.
async function openState70(){
 const existing=await transaction58(false);
 const legacy=existing===undefined?localStorage.getItem(vault58):null;
 let source=existing;
 const fresh=existing===undefined&&legacy===null;
 if(fresh){
  const res=await fetch('./standardwerte.json?v=3.0.75');
  if(!res.ok)throw Error('Standardwerte');
  source=await res.json();
  if(source.cards?.length!==4||source.devices?.length!==13||source.devices.some(d=>d.history.length)||source.pastVariants?.length)throw Error('Standardwerte')
 }else if(legacy!==null)source=JSON.parse(legacy);
 validate70(source);
 await new Promise((ok,no)=>{
  const tx=connection58.transaction('app','readwrite'),store=tx.objectStore('app');
  const marker=store.get('schema70');
  tx.onabort=()=>no(tx.error||Error('Migration'));
  tx.oncomplete=ok;
  marker.onsuccess=()=>{
   if(marker.result===true){
    if(existing===undefined)tx.abort();
    return
   }
   const read=store.get('state');
   read.onsuccess=()=>{
    const current=read.result;
    if(current===undefined&&existing!==undefined){tx.abort();return}
    const prior=current===undefined?source:current;
    try{
     validate70(prior);
     firstInstall69=fresh&&current===undefined;
     if(!firstInstall69)store.put(prior,'beforeMigration70');
     if(current===undefined)store.put(prior,'state');
     store.put(true,'schema70')
    }catch{tx.abort()}
   }
  }
 });
 const saved=validate70(await transaction58(false));
 if(legacy!==null&&JSON.stringify(saved)===JSON.stringify(source)&&localStorage.getItem(vault58)===legacy)localStorage.removeItem(vault58);
 return saved
}
async function start58(){
 const request=indexedDB.open(vault58,1);
 request.onupgradeneeded=()=>request.result.createObjectStore('app');
 connection58=await new Promise((ok,no)=>{request.onsuccess=()=>ok(request.result);request.onerror=()=>no(request.error)});
 loaded58=await openState70();
 if(typeof BroadcastChannel!=='undefined')channel58=new BroadcastChannel(vault58);
 const app=document.createElement('script');app.src='app.js?v=3.0.75';app.onerror=()=>{document.getElementById('app').textContent='GymCards konnte die App-Datei nicht laden. Bitte Internetverbindung und Update prüfen. Website-Daten nicht löschen.'};document.body.append(app);
}
start58().catch(e=>{document.getElementById('app').textContent='Daten konnten nicht sicher geladen werden. Bitte Website-Daten nicht löschen. Speicherplatz und Browserzugriff prüfen.';storageError58(e)});

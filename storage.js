'use strict';
const vault58='gymcards-preview-designv2';
let connection58, loaded58, channel58;
function storageError58(e){
 alert((e?.name==='QuotaExceededError'?'Speicherlimit erreicht. Bitte Backup erstellen und Fotos verkleinern.':'Speichern oder Laden fehlgeschlagen ('+(e?.name||'Datenfehler')+').')+' Änderungen sind möglicherweise nicht gespeichert. Bitte vor dem Schließen ein Backup erstellen.');
}
function transaction58(write,value){
 return new Promise((resolve,reject)=>{
  const tx=connection58.transaction('app',write?'readwrite':'readonly'),store=tx.objectStore('app');
  const req=write?store.put(value,'state'):store.get('state');
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error||req.error||Error('Abbruch'));
 });
}
async function start58(){
 const request=indexedDB.open(vault58,1);
 request.onupgradeneeded=()=>request.result.createObjectStore('app');
 connection58=await new Promise((ok,no)=>{request.onsuccess=()=>ok(request.result);request.onerror=()=>no(request.error)});
 loaded58=await transaction58(false);
 if(!loaded58){
  const legacy=localStorage.getItem(vault58);
  if(legacy){
   const data=JSON.parse(legacy);
   if(data?.version!==1||!Array.isArray(data.devices)||!Array.isArray(data.cards))throw Error('Backup prüfen');
   await transaction58(true,data);
   loaded58=await transaction58(false);
   if(JSON.stringify(data)!==JSON.stringify(loaded58))throw Error('Migration');
   localStorage.removeItem(vault58);
  }
 }
 if(typeof BroadcastChannel!=='undefined')channel58=new BroadcastChannel(vault58);
 const app=document.createElement('script');app.src='app.js?v=3.0.65';app.onerror=()=>{document.getElementById('app').textContent='GymCards konnte die App-Datei nicht laden. Bitte Internetverbindung und Update prüfen. Website-Daten nicht löschen.'};document.body.append(app);
}
start58().catch(e=>{document.getElementById('app').textContent='Lokale Datenbank nicht verfügbar. Bitte im normalen Browser öffnen und Website-Speicher erlauben.';storageError58(e)});

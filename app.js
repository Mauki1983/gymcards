'use strict';
let draft69=null;
if(navigator.standalone===true&&(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)))document.documentElement.classList.add('iosInstalled63');
// A derived plan. No tags or order entries are added to user plans.
const SMART='\u0000gymcards-smart';
const inSmart=()=>state.category===SMART&&state.tab==='plans';
let previousList=null;
let snapshot74=null,filter74=0;
function resetSelection74(){snapshot74=null;filter74=0}
function excluded74(c){return c.plans.filter(p=>db.plans.includes(p)&&smart().offPlans.includes(p))}
function assigned74(c){const s=smart();return !s.omit.includes(c.id)&&(!excluded74(c).length||s.exceptions.includes(c.id))}
function toggle74(name){
 const s=smart();
 if(state.screen==='smartGyms'){s.gyms=toggle(s.gyms,name);return}
 if(state.screen==='smartPlans'){
  s.offPlans=toggle(s.offPlans,name);
  s.exceptions=s.exceptions.filter(id=>{const c=card(id);return c&&excluded74(c).length&&!(s.offPlans.includes(name)&&c.plans.includes(name))});
  return
 }
 const id=+name,c=card(id),on=assigned74(c),blocked=excluded74(c).length;
 s.exceptions=s.exceptions.filter(k=>k!==id);
 s.omit=s.omit.filter(k=>k!==id);
 if(!on&&blocked)s.exceptions.push(id);
 if(on&&!blocked)s.omit.push(id)
}
function selection74(){
 const s=smart(),gyms=state.screen==='smartGyms',plans=state.screen==='smartPlans',ex=!gyms&&!plans;
 const items=gyms?smartStudios():plans?db.plans:liveCards().slice().sort((a,b)=>exerciseLabel(a).localeCompare(exerciseLabel(b),'de'));
 const key=c=>ex?c.id:c,active=c=>ex?assigned74(c):!(gyms?s.gyms:s.offPlans).includes(c);
 if(filter74&&!snapshot74)snapshot74=new Set(items.filter(c=>active(c)===(filter74===1)).map(key));
 const tabs=(language==='en'?['All','Assigned','Unassigned']:['Alle','Zugeordnet','Nicht zugeordnet']).map((v,i)=>`<button data-action="smartFilter74" data-id="${i}" aria-pressed="${filter74===i}">${v}</button>`).join('');
 const search=ex?`<div class="exerciseSearchRow compactAllActions smartSearch search74"><div class="searchField">${glyph('search')}<input class="field" id="exerciseSearch" placeholder="${uiText('Übung suchen','Search exercises')}" aria-label="${uiText('Übung suchen','Search exercises')}" value="${attr(state.searchText)}">${state.searchText?'<button class="compactClearSearch" data-action="clearExerciseSearch">×</button>':''}</div></div>`:'';
 const head=`<div class="sectionSticky assignSticky assign72"><div class="title72"><h1>${screenLabels()[state.screen]}</h1><span>${items.filter(active).length} / ${items.length}</span></div><div class="seg72" role="group" aria-label="Zuordnung">${tabs}</div>${search}</div>`;
 const rows=items.filter(c=>!filter74||snapshot74.has(key(c))).filter(c=>!ex||exerciseLabel(c).toLowerCase().includes(state.searchText.trim().toLowerCase())).map(c=>{
 const name=ex?exerciseLabel(c):gyms?studioLabel(c):categoryLabel(c,'plans'),on=active(c);
 const members=ex?[]:plans?liveCards().filter(x=>x.plans.includes(c)):[...new Set(liveDevices().filter(d=>d.studio===c).map(d=>d.card))];
 const label=members.length+' '+exerciseCountLabel(members.length);
 const reason=ex?[s.omit.includes(c.id)?uiText('Manuell deaktiviert','Manually excluded'):excluded74(c).length?(on?uiText('Manuell aktiviert','Manually included'):uiText('Über Plan ausgeschlossen','Excluded by plan'))+' · '+excluded74(c).join(', '):'',!liveDevices().some(d=>d.card===c.id&&available(d))?uiText('Keine verfügbare Variante','No available variant'):c&&c.plans.length===0?uiText('Ohne Plan','No plan'):''].filter(Boolean).join(' · '):label;
 return `<div class="panel row assignRow72">${ex?thumb(c.photo,true):''}<div class="grow"><strong>${esc(name)}</strong>${ex?'<span class="tags">'+tags(c)+'</span>':''}${reason?'<div class="small muted reason74">'+esc(reason)+'</div>':''}</div><button class="pick72" data-action="smartSelect" data-name="${attr(key(c))}" aria-label="${attr(name)}" aria-pressed="${on}">${mark72(on?1:0)}</button></div>`
 }).join('');
 return head+(plans?'<p class="small muted note74">'+uiText('Entferne den Haken, um alle Übungen eines Plans auszuschließen. Unter „Übungen“ kannst du einzelne wieder aktivieren.','Uncheck a plan to exclude its exercises. Re-enable individual ones under Exercises.')+'</p>':'')+(rows||'<div class="empty">'+uiText('Keine Treffer in dieser Auswahl.','No matches.')+'</div>')
}
const moves74=new WeakMap();
function beginMove74(d){
 const draft={name:'',muscles:[],secondaryMuscles:[],plans:[],photo:null};
 moves74.set(draft,{d,origin:d.card,variant:{...state.deviceDraft}});
 state.cardDraft=draft;state.editing=false;state.openLog=null;show('cardForm')
}
function finishMove74(move,target,create=false){
 const {d,origin,variant}=move;
 if(!target||target.id===origin||device(d.id)!==d||d.card!==origin||target.archived)return;
 if(create){
  db.cards.push(target);
  for(const p of target.plans)(db.orders[p]??=[]).push(target.id)
 }
 if(variant.name.trim()!==variantLabel68(d)){delete d.defaultName68;d.name=variant.name.trim()}
 Object.assign(d,{studio:variant.studio,photo:variant.photo,unit:variant.unit,assisted:!!variant.assisted,card:target.id});
 delete smart().session;
 if(create)moves74.delete(state.cardDraft);
 state.cardId=target.id;state.deviceId=d.id;state.screen='card';state.editing=false;state.openLog=null;
 state.notice=uiText('Variante nach „'+exerciseLabel(target)+'“ verschoben.','Variant moved to '+exerciseLabel(target)+'.');
 save();render(true);window.scrollTo(0,0)
}
function relocate74(d){
 if(!state.deviceDraft.name.trim()){state.notice=uiText('Bitte einen Variantennamen eingeben.','Enter a variant name.');render();return}
 const targets=liveCards().filter(c=>c.id!==d.card).sort((a,b)=>exerciseLabel(a).localeCompare(exerciseLabel(b),language));
 const title=uiText('Variante verschieben','Move variant'),add=uiText('Neue Übung anlegen','Create exercise');
 const dlg=document.createElement('dialog');dlg.className='moveList74';dlg.setAttribute('aria-label',title);
 dlg.innerHTML='<div class="stackItems" tabindex="-1" autofocus><h2>'+title+'</h2><button type="button" class="stackItem newTarget74"><span>＋ '+add+'</span></button>'+targets.map(c=>'<button type="button" class="stackItem" data-dest="'+c.id+'"><span>'+esc(exerciseLabel(c))+'</span></button>').join('')+'<button type="button" class="stackItem cancel74">'+uiText('Abbrechen','Cancel')+'</button></div>';
 dlg.onclose=()=>dlg.remove();dlg.querySelector('.cancel74').onclick=()=>dlg.close();
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
 document.body.append(dlg);dlg.showModal();
 dlg.querySelector('.newTarget74').onclick=()=>{dlg.close();beginMove74(d)};
 for(const btn of dlg.querySelectorAll('[data-dest]'))btn.onclick=()=>{
  const target=card(+btn.dataset.dest),move={d,origin:d.card,variant:{...state.deviceDraft}};
  dlg.close();
  modal58(title,'<p>'+esc(move.variant.name)+' → <strong>'+esc(exerciseLabel(target))+'</strong></p><p class="small muted">'+uiText('Foto, Notizen und alle Aufzeichnungen ziehen mit.','The photo, notes and workout history move with the variant.')+'</p>',[[uiText('Verschieben','Move'),()=>finishMove74(move,target)]])
 }
}
function smart(){
 const s=db.smart??={};
 if(typeof s.on!=='boolean')s.on=true;
 if(!Number.isInteger(s.amount)||s.amount<1||s.amount>20)s.amount=6;
 if(![7,14,28].includes(s.days))s.days=14;
 if(!Array.isArray(s.exceptions))s.exceptions=[];if(!Array.isArray(s.offPlans))s.offPlans=[];
 if(!Array.isArray(s.omit))s.omit=[];
 if(!Array.isArray(s.gyms))s.gyms=[];
 if(!s.priorities||typeof s.priorities!=='object'||Array.isArray(s.priorities))s.priorities={};
 return s;
}
const priority=n=>{const p=smart().priorities['m:'+n];return [0,1,2,3].includes(p)?p:2};
function archived75(n){return (db.archivedGyms||[]).includes(n)}
function gyms75(){return db.studios.filter(n=>!archived75(n))}
function review75(){return state.tab==='log'||state.screen==='stats'}
function filterGyms75(){return review75()?[universalGym,...db.studios]:smartStudios()}
function gymChange75(n,on){
 const rows=db.devices.filter(d=>d.studio===n);
 const run=()=>{
 const was=defaultStudio()===n;
 db.archivedGyms=on?[...new Set([...(db.archivedGyms||[]),n])]:db.archivedGyms.filter(x=>x!==n);
 if(on){
 if(was)db.defaultStudio=universalGym;
 listGyms=listGyms.filter(x=>x!==n);
 if(listGyms.length===1&&listGyms[0]===universalGym)listGyms=[];
 smart().gyms=smart().gyms.filter(x=>x!==n);
 if(training75)training75.gyms=training75.gyms.filter(x=>x!==n);
 }
 save();render()
 };
 if(!on)return run();
 modal58(uiText('Studio archivieren?','Archive gym?'),'<p>'+esc(n)+uiText(' und die zugehörigen Varianten werden ausgeblendet. Alle Trainingsdaten bleiben erhalten.',' and its variants will be hidden. Your training data is kept.')+'</p><p>'+uiText('Varianten: ','Variants: ')+rows.length+'</p>',[[uiText('Archivieren','Archive'),run]])
}
const available=d=>!archived75(d.studio)&&!d.archived&&!smart().gyms.includes(d.studio);
const smartStudios=()=>['Studioübergreifend',...gyms75()];
const allowedGroup=c=>c.muscles.length===0||c.muscles.some(m=>priority(m)>0);
function smartCards(){
 const s=smart(),day=today(),now=Date.parse(day),byCard=new Map();
 for(const d of db.devices){if(!byCard.has(d.card))byCard.set(d.card,[]);byCard.get(d.card).push(d)}
 const variants=c=>(byCard.get(c.id)||[]).filter(available);
 const eligible=c=>!c.archived&&assigned74(c)&&allowedGroup(c)&&variants(c).length;
 if(s.session?.date===day&&Array.isArray(s.session.ids))return s.session.ids.map(card).filter(c=>c&&eligible(c));
 const stats=new Map(),pool=[];
 const group=m=>{if(!stats.has(m))stats.set(m,{name:m,sets:0,planned:0,age:s.days,priority:priority(m)});return stats.get(m)};
 const ages=new Map();
 for(const {h,c} of journal()){
  const n=(now-Date.parse(h.date))/86400000;
  if(!Number.isFinite(n)||n<0||n>=s.days)continue;
  ages.set(c.id,Math.min(n,ages.get(c.id)??s.days));
  const historyGroups=(c.muscles.length?c.muscles:['']).filter(m=>priority(m)>0).map(group);
  for(const g of historyGroups){
   g.age=Math.min(g.age,n);
   if(validSets(h.sets))g.sets+=Number(h.sets)*roleWeight(c,g.name)
  }
 }
 for(const c of liveCards()){
 const groups=(c.muscles.length?c.muscles:['']).filter(m=>priority(m)>0).map(group);
 const age=ages.get(c.id)??s.days;
 if(!groups.length||age===0||!eligible(c))continue;
 const devices=variants(c);
 pool.push({c,age,groups,sets:devices.reduce((sum,d)=>sum+setsOf(d),0)/devices.length});
 }
 const all=[...stats.values()],total=all.reduce((a,g)=>a+g.sets,0),weights=all.reduce((a,g)=>a+g.priority,0);
 const result=[];
 function score(x){
 return x.groups.reduce((value,g)=>{
 const target=weights?total*g.priority/weights:0;
 const deficit=(target-g.sets-g.planned+g.priority)/(target+g.priority+g.planned+2);
 return value+roleWeight(x.c,g.name)*(.5*deficit+.3*g.age/s.days+.2*x.age/s.days);
 },0)/x.groups.length;
 }
 while(pool.length&&result.length<s.amount){
 pool.sort((a,b)=>score(b)-score(a)||a.c.id-b.c.id);
 const x=pool.shift();result.push(x.c);
 for(const g of x.groups)g.planned+=x.sets*roleWeight(x.c,g.name);
 }
 return result;
}
function freezeSmart(){
 if(!inSmart())return;
 const s=smart();if(s.session?.date!==today())s.session={date:today(),ids:smartCards().map(c=>c.id)};
}
const smartIcon='<svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="21" height="24" rx="3"/><rect x="10" y="2" width="9" height="6" rx="2" fill="var(--lime)"/><path d="m9 15 2 2 4-5m-6 11 2 2 4-5M19 23h2"/><path d="M24 9Q24.5 15 30 15.5Q24.5 16 24 22Q23.5 16 18 15.5Q23.5 15 24 9Z" fill="var(--lime)"/></svg>';
const smartGear=()=>`<button class="focusRound smartGear" data-action="smartConfig" aria-label="Smart Training · ${uiText('Einstellungen','Settings')}">${glyph('settings')}</button>`;
const smartLogo68='<span class="smartLogo68"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M10 3 Q11.3 11 19 12 Q11.3 13 10 21 Q8.7 13 1 12 Q8.7 11 10 3M19 0 Q19.5 4 24 5 Q19.5 6 19 10 Q18 6 14 5 Q18 4 19 0M19 16 Q20 19 23 20 Q20 21 19 24 Q18 21 15 20 Q18 19 19 16"/></svg><span class="smartWords68"><span>Smart</span> Training</span></span>';
function smartTile(){
 if(key()!=='plans'||!smart().on)return '';
 renderedSmartDay=today();const n=filteredCardsV2(smartCards(),true).length;
 return `<div class="panel row smartTile"><div class="smartOpen row grow"><span class="thumb small">${smartIcon}</span><span class="grow"><span class="smartTitle70"><button class="smartLaunch70" data-action="smartOpen"><strong>${smartLogo68}</strong></button>${settingHelpButton("smartInfo")}</span><span class="small muted">${n} ${exerciseCountLabel(n)}</span></span></div>${smartGear()}</div>`;
}
const screenLabels=()=>({smartConfig:uiText('Smart Training Einstellungen','Smart Training Settings'),smartPriority:uiText('Muskelgruppenprioritäten','Muscle group priorities'),smartOmit:uiText('Übungen','Exercises'),smartPlans:uiText('Trainingspläne','Workout plans'),smartGyms:uiText('Studios','Gyms')});
function smartHead(title,extra='',below=''){return `<div class="sectionSticky allExerciseHead scopedExerciseHead smartHead"><div class="row"><button class="back roundBack" data-action="back" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button><h2 class="grow">${title}</h2>${extra}</div>${below}</div>`}
function smartPane(){
 const s=smart(),labels=screenLabels(),head=smartHead(labels[state.screen]),t=uiText;
 const link=(key,text='')=>`<button class="smartRow" data-action="${key}"><span>${labels[key]}</span><span class="smartEnd">${text}<span class="chev">${backGlyph()}</span></span></button>`;
 const step=(delta)=>`<button data-action="smartStep" data-delta="${delta}" ${(delta<0?s.amount<=1:s.amount>=20)?'disabled':''} aria-label="${delta<0?t('Weniger','Less'):t('Mehr','More')}">${delta<0?'−':'+'}</button>`;
 if(state.screen==='smartConfig')return head+`<div class="panel smartPanel"><div class="smartRow smartPriorityLink"><button data-action="smartPriority">${labels.smartPriority}<span class="chev">${backGlyph()}</span></button>${settingHelpButton('smartPriority')}</div><div class="smartRow smartTime"><span><span class="periodLong">${t('Berechnungszeitraum (Tage)','Calculation period (days)')}</span><span class="periodShort">${t('Zeitraum (Tage)','Period (days)')}</span>${settingHelpButton('smartDays')}</span><div class="smartPeriods" role="group" aria-label="${t('Berechnungszeitraum in Tagen','Calculation period in days')}">${[7,14,28].map(n=>`<button type="button" data-action="smartDays" data-id="${n}" aria-pressed="${s.days===n}" aria-label="${n} ${t('Tage','days')}">${n}</button>`).join('')}</div></div><div class="smartRow"><span>${t('Übungen pro Training','Exercises per workout')}</span><div class="smartSteps">${step(-1)}<b>${s.amount}</b>${step(1)}</div></div></div><div class="panel smartPanel">${link('smartGyms',chosen(true))}${link('smartPlans',db.plans.filter(p=>!s.offPlans.includes(p)).length+uiText(' von ',' of ')+db.plans.length)}${link('smartOmit',chosen(false))}</div><button class="btn full" data-action="smartOpen">${t('Trainingsplan anzeigen','View workout plan')} (${smartCards().length})</button>`;
 if(state.screen==='smartPriority'){
 const levels=[t('Aus','Off'),t('Niedrig','Low'),t('Normal','Normal'),t('Hoch','High')];
 return head+'<div class="panel smartPanel">'+db.muscles.map(m=>{
 const p=priority(m),label=esc(categoryLabel(m,'muscles'));
 return `<button class="smartRow smartPriority" data-action="smartSetPriority" data-name="${attr(m)}"><span>${label}</span><span class="smartLevel">${levels[p]}<span class="smartBars" aria-hidden="true">${[1,2,3].map(i=>'<i class="'+(p>=i?'on':'')+'"></i>').join('')}</span></span></button>`
 }).join('')+'</div><div class="small muted smartHint">'+t('Antippen, um die Priorität zu ändern.','Tap to change priority.')+'</div>';
 }
 return selection74()
}
function chosen(gyms){
 const list=gyms?smartStudios():liveCards();
 return list.filter(x=>gyms?!smart().gyms.includes(x):assigned74(x)).length+uiText(' von ',' of ')+list.length
}
let renderedSmartDay='';
function smartList(){
 renderedSmartDay=today();
 const items=filteredCardsV2(smartCards(),true),count=items.length+' '+exerciseCountLabel(items.length);
 const summary=`<div class="small muted allSortStatus"><span class="v2count">${count}${filterButtonV2()}</span><span>${uiText('Basis: letzte ','Based on the last ')}${smart().days}${uiText(' Tage',' days')}</span></div>`;
 return smartHead(smartLogo68,smartGear(),summary+filtersUI())+(items.map((c,i)=>exerciseCard(c,i,items.length)).join('')||`<div class="panel muted">${uiText('Keine weiteren passenden Übungen für heute. Prüfe bei Bedarf die Auswahl und Prioritäten.','No more matching exercises today. Check your selections and priorities.')}</div>`);
}
function smartBack(){
 if(state.screen==='smartConfig'){
 Object.assign(state,previousList||{screen:'home',category:null});previousList=null;
 }else {state.screen='smartConfig';state.searchText='';state.filterOpen=false}
 render();window.scrollTo(0,0);
}
function smartAction(a,el){
 state.notice='';state.noticeDeviceId=null;const s=smart(),id=+el.dataset.id,name=el.dataset.name;const old=JSON.stringify(s);
 if(a==='smartSwitch'){
 s.on=!s.on;
 if(!s.on&&(inSmart()||settingsReturn.startsWith('smart'))){settingsReturn='home';state.category=null;state.searchText='';state.filterOpen=false;previousList=null}
 }else if(a==='smartOpen'){
 state.screen='home';state.tab='plans';state.categorySortEditing=false;state.menuOpen=false;previousList=null;action('category',{dataset:{name:SMART}});window.scrollTo(0,0);return;
 }else if(a==='smartConfig'){
 previousList={screen:state.screen,category:state.category,searchText:state.searchText,filterOpen:state.filterOpen};
 state.categorySortOpen=false;state.categorySortEditing=false;state.menuOpen=false;show('smartConfig');return;
 }else if(screenLabels()[a]){resetSelection74();
 state.searchText='';state.filterOpen=false;show(a);return;
 }else if(a==='smartSetPriority'){s.priorities['m:'+name]=(priority(name)+1)%4}
 else if(a==='smartStep')s.amount=Math.min(20,Math.max(1,s.amount+Number(el.dataset.delta)));
 else if(a==='smartDays'&&[7,14,28].includes(id))s.days=id;
 else if(a==='smartFilter74'){if(id!==filter74){filter74=id;snapshot74=null;render(true);window.scrollTo(0,0)}return}
 else if(a==='smartSelect')toggle74(name);
 if(a!=='smartSwitch'&&JSON.stringify(s)!==old)delete s.session;if(!save())db.smart=JSON.parse(old);render();
}

// Simple Mode keeps improvements separate from recorded workouts.
function simpleMode(){return db.simpleMode===true}
function switchSimple(){
 const was=simpleMode(),s=smart(),oldOn=s.on,restore=db.restoreSmart;
 db.simpleMode=!was;
 if(was){s.on=restore===true;delete db.restoreSmart}
 else{db.restoreSmart=s.on;s.on=false}
 if(!save()){db.simpleMode=was;s.on=oldOn;db.restoreSmart=restore;render();return}
 if(!was&&(state.tab==='log'||inSmart()||settingsReturn.startsWith('smart')||['stats','logPlan'].includes(settingsReturn))){
  settingsReturn='home';previousList=null;
  Object.assign(state,{tab:'all',category:null,cardOrigin:null,searchText:'',filterOpen:false,logPlan:null});
 }
 changeEdit=null;state.editDate=null;state.openLog=null;rowEdit=null;focusBuffers.clear();focus.drafts.clear();
 render()
}
function simpleChanges(d){return Array.isArray(d.valueChanges)?d.valueChanges:[]}
function isImprovement(p,v,d){if(d?.assisted)return +v.weight<+p.weight||(+v.weight===+p.weight&&+v.reps>+p.reps);
 return +v.weight>+p.weight||(+v.weight===+p.weight&&+v.reps>+p.reps)
}
function storeSimple(d,rows,perSet){
 const old={trainingValues:d.trainingValues,satzwerte:d.satzwerte,plannedNext:d.plannedNext,valueChanges:d.valueChanges,dayBase58:d.dayBase58};
 const before=perSet?working(d):[trainingValues(d)],unit=unitOf(d);
 const prior=simpleChanges(d).filter(h=>h.date===today()&&h.unit===unit);
 const base=d.dayBase58?.date===today()&&d.dayBase58.unit===unit?d.dayBase58.rows.map(copyPair):before.map(copyPair);
 if(!d.dayBase58||d.dayBase58.date!==today())for(const h of prior.slice().reverse())for(const change of h.changed)base[(change.set||1)-1]=copyPair(change.from);
 const changed=[];
 rows.forEach((v,i)=>{
  if(!usableRow(base[i]))base[i]=copyPair(usableRow(before[i])?before[i]:v);
  const p=base[i];
  if(usableRow(p)&&usableRow(v)&&isImprovement(p,v,d))changed.push({set:perSet?i+1:null,from:normalized([p])[0],to:normalized([v])[0]});
 });
 d.dayBase58={date:today(),unit,rows:base};
 d.trainingValues=copyPair(rows[0]);
 if(perSet)d.satzwerte=rows.map(copyPair);
 d.valueChanges=simpleChanges(d).filter(h=>h.date!==today());
 if(changed.length){
  d.valueChanges.push({date:today(),recordedAt:Date.now(),unit,changed,values:rows.map(copyPair)});d.plannedNext=false
 }
 const changedValues=rows.some((v,i)=>['weight','reps'].some(k=>String(v[k]??'')!==String(before[i]?.[k]??'')));
 if(save(changedValues))return true;
 Object.assign(d,old);state.noticeDeviceId=d.id;
 return false
}
function commitSimpleField(input){
 if(!simpleMode()||!input?.dataset)return;
 const f=input.dataset,perSet=f.rowmode==='focus';
 if(!perSet&&!f.focusValue)return;
 const d=device(f.rowid||f.focusId),key=perSet?f.rowkey:f.focusValue,n=Number(input.value);
 if(!d||input.value.trim()===''||!Number.isFinite(n)||(key==='weight'?n<0:!Number.isInteger(n)||n<1))return;
 const rows=perSet?working(d):[trainingValues(d)];
 rows[perSet?+f.rowindex:0][key]=n;
 for(const r of rows)for(const k of ['weight','reps'])if(r[k]!=='')r[k]=+r[k];
 if(!storeSimple(d,rows,perSet)){focusBuffers.delete(d.id);focus.drafts.delete(d.id);render();return}
 const btn=input.closest('.focusEntry')?.querySelector('[data-action="toggleNextPlanned"]');
 if(btn&&!d.plannedNext){btn.setAttribute('aria-checked','false');btn.querySelector('.focusTrack')?.classList.remove('on')}
}
let changeEdit=null;
function changePanel(d,entry){
 const index=simpleChanges(d).indexOf(entry),editing=changeEdit?.entry===entry;
 const summary=entry.changed.map(x=>'<div class="status">'+(x.set?uiText('Satz ','Set ')+Number(x.set)+' · ':'')+formattedPair(x.from,unitOf(entry))+' → <strong>'+formattedPair(x.to,unitOf(entry))+'</strong></div>').join('');
 return `<div class="panel"><div class="row"><div class="grow"><div class="small muted">${dateFmt(entry.date)} · Simple Mode</div>${summary}</div>
 <button class="iconBtn" data-action="editChange" data-id="${index}" aria-expanded="${editing}" aria-label="${uiText('Steigerung bearbeiten','Edit increase')}">${glyph('edit')}</button></div>
 ${editing?changeForm(d,entry):''}</div>`
}
function changeForm(d,entry){
 const t=uiText,unit=unitOf(entry);
 const fields=changeEdit.rows.map((x,i)=>{
  const set=x.set?t('Satz ','Set ')+Number(x.set):'';
  const pair=(side,label)=>['weight','reps'].map(k=>{
   const weight=k==='weight',name=weight?t('Gewicht','Weight')+' ('+unit+')':t('Wdh.','Reps');
   return `<input class="field" type="number" aria-label="${attr([set,label,name].filter(Boolean).join(' '))}" data-rowid="${d.id}" data-change-row="${i}" data-side="${side}" data-rowkey="${k}" min="${weight?0:1}" step="${weight?'any':1}" inputmode="${weight?'decimal':'numeric'}" value="${attr(x[side][k])}">`
  }).join('');
  return `<div class="line"></div><div class="rowFields changeFields"><strong>${set}</strong><span>${t('Gewicht','Weight')} (${unit})</span><span>${t('Wdh.','Reps')}</span>
  <span>${t('Vorher','Before')}</span>${pair('from',t('Vorher','Before'))}
  <span>${t('Nachher','After')}</span>${pair('to',t('Nachher','After'))}</div>`
 }).join('');
 return fields+`<div class="changeButtons">${changeEdit.error?'<div role="alert">'+esc(changeEdit.error)+'</div>':''}
 ${button(t('Änderungen speichern','Save changes'),'saveChange','full')}
 ${button(t('Eintrag löschen','Delete entry'),'deleteChange','danger full')}</div>`
}
function toggleChange(index){
 const d=device(state.deviceId),entry=d&&simpleChanges(d)[index];
 if(state.screen!=='history'||!entry)return;
 state.editDate=null;rowEdit=null;
 changeEdit=changeEdit?.entry===entry?null:{entry,rows:entry.changed.map(x=>({set:x.set,from:copyPair(x.from),to:copyPair(x.to)}))};
 render()
}
function applyChange(remove=false){
 const draft=changeEdit,d=device(state.deviceId);
 if(state.screen!=='history'||!draft||!d||!simpleChanges(d).includes(draft.entry))return;
 const {entry,rows}=draft;
 if(!remove){
  if(rows.some(x=>!usableRow(x.from)||!usableRow(x.to))){
   draft.error=uiText('Bitte prüfe Gewicht und Wiederholungen.','Check the weight and repetitions.');render();return
  }
  if(rows.some(x=>!isImprovement(x.from,x.to,d))){
   draft.error=d.assisted?uiText('Reduziere die Unterstützung oder erhöhe bei gleicher Unterstützung die Wiederholungen.','Reduce assistance or increase reps at the same assistance.'):uiText('Erhöhe das Gewicht oder bei gleichem Gewicht die Wiederholungen.','Increase the weight or do more reps at the same weight.');render();return
  }
 }
 const old={valueChanges:d.valueChanges,trainingValues:d.trainingValues,satzwerte:d.satzwerte};
 let edited=remove;
 if(remove){
  if(entry.date===today())delete d.dayBase58;
  d.valueChanges=d.valueChanges.filter(x=>x!==entry)
 }else{
  const changed=rows.map(x=>({set:x.set,from:normalized([x.from])[0],to:normalized([x.to])[0]}));
  edited=JSON.stringify(entry.changed)!==JSON.stringify(changed);
  const values=entry.values.map(copyPair);if(entry.date===today()&&d.dayBase58?.date===today())for(const x of changed)d.dayBase58.rows[(x.set||1)-1]=copyPair(x.from);
  const latest=d.valueChanges.at(-1)===entry&&unitOf(d)===unitOf(entry)&&!d.history.some(h=>byNewest(h,entry)<0);
  const current=working(d,values.length);
  for(const x of changed){
   const i=(x.set||1)-1;
   if(latest&&sameRows([current[i]],[values[i]])){
    if(i===0)d.trainingValues=copyPair(x.to);
    if(x.set&&d.satzwerte?.[i])d.satzwerte=d.satzwerte.map((row,j)=>j===i?copyPair(x.to):row)
   }
   values[i]=copyPair(x.to)
  }
  d.valueChanges=d.valueChanges.map(x=>x===entry?{...entry,changed,values}:x)
 }
 if(!save(edited)){Object.assign(d,old);draft.error=state.notice;state.notice='';render();return}
 if(state.statsMetric==='gains'&&!db.devices.some(v=>simpleChanges(v).length))state.statsMetric='trainings';
 changeEdit=null;focusBuffers.delete(d.id);focus.drafts.delete(d.id);render()
}
function byNewest(a,b){return b.date.localeCompare(a.date)||(b.recordedAt||0)-(a.recordedAt||0)}
function variantTimeline(d){
 const gains=simpleChanges(d);
 return [...(simpleMode()?[]:d.history),...gains].sort(byNewest)
}
function asPrior(entry){
 if(!entry?.changed)return entry;
 const values=entry.values;
 return {...values[0],unit:entry.unit,date:entry.date,rows:values.every(usableRow)?values:undefined}
}
function priorWithChanges(d,h,previous){
 const entry=[...simpleChanges(d)].reverse().find(x=>byNewest(h,x)<0);
 return entry&&(!previous||byNewest(entry,previous)<0)?asPrior(entry):previous
}
function lastImprovement(d,allSets){
 const entries=variantTimeline(d);
 let since=0;
 for(let i=0;i<entries.length;i++){
  const h=entries[i],prior=asPrior(entries[i+1])??h.start08;
  if(h.changed){
   const gain=allSets?h.changed[0]:h.changed.find(x=>!x.set||x.set===1);
   if(gain){
    const heavier=d.assisted?gain.to.weight<gain.from.weight:gain.to.weight>gain.from.weight;
    return {since,amount:heavier?gain.to.weight-gain.from.weight:gain.to.reps-gain.from.reps,unit:heavier?unitOf(h):uiText('Wdh.','reps')}
   }
   continue
  }
  if(!prior||unitOf(h)!==unitOf(prior))break;
  if(progress(h,prior).some(Boolean))return {since,amount:h.weight-prior.weight,unit:unitOf(h)};
  since++
 }
 return null
}
function gainEvents(){

 const gains=[],raised=new Set();
 for(const d of [...db.devices,...(db.pastVariants||[])]){
  const entries=variantTimeline(d);
  entries.forEach((h,i)=>{
   if(h.changed){const c=card(d.card);if(c)gains.push({h,c})}
   else if(progress(h,asPrior(entries[i+1])).some(Boolean))raised.add(h)
  })
 }
 return gains.concat(journal().filter(({h})=>raised.has(h)))
}

function markInput69(d){
 if(!focus.active||deck48.cards||state.screen!=='focus'||active69===d.card)return;
 active69=d.card;
 document.querySelector('.focusRows.activeExercise69')?.classList.remove('activeExercise69');
 document.querySelector('.trainingToggle68[data-id="'+active69+'"]')?.closest('.focusRows')?.classList.add('activeExercise69')
}
function storeFocusInput(d,key,value){
 markInput69(d);
 if(!simpleMode()&&!focus.drafts.has(d.id))rememberStart08(d,[trainingValues(d)]);
 const draft={...focusValues(d),[key]:value};
 focus.drafts.set(d.id,draft);
 if(simpleMode())return;
 const n=Number(value);
 if(!value.trim()||!Number.isFinite(n)||(key==='weight'?n<0:!Number.isInteger(n)||n<1))return;
 const prev=d.trainingValues,v=trainingValues(d);
 const prepared={};
 for(const k of ['weight','reps'])if(v[k]!=='')prepared[k]=Number(v[k]);
 prepared[key]=n;
 d.trainingValues=prepared;
 if(!save()){if(prev)d.trainingValues=prev;else delete d.trainingValues;focus.drafts.delete(d.id);state.noticeDeviceId=d.id;render()}
}

const globalSets58=false;
const individual58=d=>d.setOverride58??(globalSets58&&!!db.separateSets);
const multi=d=>individual58(d)&&setsOf(d)>1;
const usableRow=r=>r&&String(r.weight??'').trim()!==''&&Number.isFinite(+r.weight)&&+r.weight>=0&&Number.isInteger(+r.reps)&&+r.reps>=1;
const normalized=rows=>rows.map(r=>({weight:+r.weight,reps:+r.reps}));
const copyPair=r=>({weight:r?.weight??'',reps:r?.reps??''});
const historical=h=>Array.isArray(h?.rows)&&h.rows.length&&h.rows.length<=10&&h.rows.every(usableRow);
const pastRows=h=>!h?[]:historical(h)?normalized(h.rows):Array.from({length:validSets(h.sets)?Number(h.sets):1},()=>copyPair(h));
function working(d,n=setsOf(d)){
 const v=d.trainingValues||last(d);
 const existing=d.satzwerte||v?.rows||[];
 return Array.from({length:n},(_,i)=>copyPair(i===0?v:existing[i]||existing[existing.length-1]||v));
}
const sameRows=(a,b)=>a.length===b.length&&a.every((r,i)=>usableRow(r)&&+r.weight===+b[i].weight&&+r.reps===+b[i].reps);
// Keep the first complete set of values when there is no previous workout.
// Never use intermediate keystrokes or create an extra training day.
function rememberStart08(d,rows){
 if(d.history.length||simpleChanges(d).length||d.start08)return;
 if(rows.length&&rows.every(usableRow))d.start08={unit:unitOf(d),rows:normalized(rows)};
}
function attachStart08(d,h,existing){
 const base=existing?.start08??existing??d.start08;
 if(base&&!priorFor(d,h)&&unitOf(base)===unitOf(h)&&pastRows(base).every(usableRow)){
  const rows=pastRows(base);
  if(rows.length)h.start08={unit:unitOf(base),...rows[0],rows};
 }
 delete d.start08;
}
function progress(current,prior,variant){
 prior??=current.start08;
 const prev=unitOf(current)===unitOf(prior)?pastRows(prior):[];
 const assisted=variant?.assisted??current.assisted74??db.devices.some(x=>x.assisted&&x.history.includes(current));
 const single=!historical(current);
 const best=single&&historical(prior)&&prev.length?prev.reduce((a,b)=>{
  const change=(b.weight-a.weight)*(assisted?-1:1);
  return change>0||(change===0&&b.reps>a.reps)?b:a
 }):null;
 return (single?[copyPair(current)]:pastRows(current)).map((r,i)=>{
  const p=best??prev[i];if(!p)return '';
  const extra=Number(((assisted?-1:1)*(r.weight-p.weight)).toFixed(4));
  if(extra>0)return (assisted?'−':'+')+extra.toLocaleString(language==='de'?'de-AT':'en-US',{maximumFractionDigits:4})+' '+unitOf(current);
  if(extra===0&&Number(r.reps)>Number(p.reps))return '+'+(r.reps-p.reps)+uiText(' Wdh.',' reps');
  return ''
 })
}
function measure(d){
 if(simpleMode())return {since:null,delta:[],latest:[]};
 if(simpleChanges(d).length){
  const entries=variantTimeline(d),latest=entries[0];
  return {since:lastImprovement(d,true)?.since??null,delta:latest.changed?[]:progress(latest,asPrior(entries[1])),latest:pastRows(asPrior(latest))}
 }
 const h=[...d.history].sort((a,b)=>b.date.localeCompare(a.date));
 let since=null;
 for(let i=0;i<h.length;i++){
  const prior=h[i+1]??h[i].start08;
  if(!prior||unitOf(h[i])!==unitOf(prior))break;
  if(progress(h[i],prior).some(Boolean)){since=i;break}
 }
 return {since,delta:h.length?progress(h[0],h[1]):[],latest:pastRows(h[0])}
}
const setBubble=i=>'<span class="setBubble">'+(i+1)+'</span>';
function formattedPair(r,u){
 const fmt=v=>String(v??'')===''?'–':String(v).replace('.',language==='de'?',':'.');
 return esc(fmt(r.weight))+' '+u+' × '+esc(fmt(r.reps))+uiText(' Wdh.',' reps')
}
function setSummary(d){
 const {since,delta,latest}=measure(d);
 const html=working(d).map((r,i)=>{
  const gain=rowGain(d,r,i,{delta,latest});
  const base=setBubble(i)+'<span class="setNumber">'+formattedPair(r,unitOf(d))+'</span>';
  return gain?'<button class="pairLine raised" data-action="displayGain" aria-pressed="false" aria-label="'+attr(uiText('Satz ','Set ')+(i+1)+', '+gain)+'">'+base+'<span class="setDelta">'+esc(gain)+'</span></button>':'<div class="pairLine">'+base+'</div>'
 }).join('');
 return '<div class="variantValues multiRead"><div class="small muted">'+uiText('Trainingswerte','Workout values')+'</div>'+html+'<div class="status tiny">'+counter03(d,since)+'</div></div>'
}
function loggedPairs(h,prev){
 const delta=progress(h,prev);
 return '<span class="loggedPairs">'+pastRows(h).map((r,i)=>'<span class="loggedPair">'+setBubble(i)+'<strong>'+formattedPair(r,unitOf(h))+'</strong>'+(delta[i]?'<span class="tiny status">↗ '+esc(delta[i])+'</span>':'')+'</span>').join('')+'<span class="small muted">'+setCountLabel(h.rows.length)+'</span></span>'
}
function priorFor(d,h){return priorWithChanges(d,h,[...d.history].filter(x=>x.date<h.date).sort(byNewest)[0])}
let rowEdit=null;
const focusBuffers=new Map();
function rowGain(d,r,i,{delta,latest}){
 return last(d)?.date===today()&&unitOf(d)===unitOf(last(d))&&delta[i]&&sameRows([r],[latest[i]])?delta[i]:''
}
function focusBubble(i,gain){
 if(!gain)return setBubble(i);
 return '<button type="button" class="focusGain raised" data-action="focusGain" aria-pressed="false" aria-label="'+attr(uiText('Satz ','Set ')+(i+1)+', '+gain)+'">'+setBubble(i)+'<span class="focusDelta">'+esc(gain)+'</span></button>'
}
function completedLabel(d,h){
 const label=uiText('✓ Heute erledigt','✓ Completed today');
 if(!h||multi(d)||(historical(h)&&h.rows.length>1))return label;
 const gain=progress(h,priorFor(d,h),d)[0];
 if(!gain)return label;
 return label+'<button type="button" class="focusGain todayGain" data-action="focusGain" aria-pressed="false" aria-label="'+attr(uiText('Steigerung ','Increase ')+gain)+'"><span aria-hidden="true">↗</span><span class="todayDelta">'+esc(gain)+'</span></button>'
}
let gainTimer;
function toggleFocusGain(el){
 const open=el.getAttribute('aria-pressed')!=='true';
 clearTimeout(gainTimer);
 document.querySelectorAll('.focusGain[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));
 el.setAttribute('aria-pressed',String(open));
 if(open)gainTimer=setTimeout(()=>el.setAttribute('aria-pressed','false'),2400)
}
function rowFields(d,mode,h,deck=false){
 const result=mode==='focus'?measure(d):null;
 const rows=mode==='focus'?focusBuffers.get(d.id)||working(d):rowEdit.rows;
 const input=(i,k)=>{
  const wt=k==='weight',label=uiText('Satz ','Set ')+(i+1)+' '+(wt?uiText('Gewicht','Weight'):uiText('Wiederholungen','Reps'));
  return '<input class="field" aria-label="'+label+'" type="number" min="'+(wt?0:1)+'" step="'+(wt?'any':'1')+'" inputmode="'+(wt?'decimal':'numeric')+'" data-rowmode="'+mode+'" data-rowid="'+d.id+'" data-rowindex="'+i+'" data-rowkey="'+k+'" value="'+attr(rows[i][k])+'">'
 };
 const headings='<span></span><span>'+uiText('Gewicht','Weight')+' ('+unitOf(h||d)+')</span><span>'+uiText('Wdh.','Reps')+'</span>';
 const cells=rows.map((r,i)=>(result?focusBubble(i,rowGain(d,r,i,result)):setBubble(i))+input(i,'weight')+input(i,'reps')).join('');
 if(deck)return '<div class="deckSetFields48"><div class="rowFields deckSetHead48">'+headings+'</div><div class="rowFields deckSetRows48">'+cells+'</div></div>';
 return '<div class="rowFields">'+headings+cells+'</div>'
}
function handleRowInput(input){
 const {rowmode,rowid,rowindex,rowkey}=input.dataset,d=device(+rowid);
 if(rowmode!=='focus'){if(rowEdit)rowEdit.rows[+rowindex][rowkey]=input.value;return}
 markInput69(d);
 if(!simpleMode()&&!focusBuffers.has(d.id))rememberStart08(d,working(d));
 const rows=focusBuffers.get(d.id)||working(d);rows[+rowindex][rowkey]=input.value;focusBuffers.set(d.id,rows);
 if(simpleMode())return;
 const n=Number(input.value);
 if(input.value!==''&&Number.isFinite(n)&&(rowkey==='weight'?n>=0:Number.isInteger(n)&&n>=1)){
  const old=d.satzwerte,training=d.trainingValues,base=working(d);
  base[+rowindex][rowkey]=n;
  d.satzwerte=base;d.trainingValues=copyPair(base[0]);
  if(!save()){d.satzwerte=old;d.trainingValues=training;focusBuffers.delete(d.id);render();return}
 }
 const index=+rowindex, grid=input.closest('.rowFields'), badge=grid?.children[(grid.classList.contains('deckSetRows48')?0:3)+3*index];
 if(badge)badge.outerHTML=focusBubble(index,rowGain(d,rows[index],index,measure(d)));
 const mark=input.closest('.focusEntry')?.querySelector('.focusRecord');
 if(mark)mark.innerHTML=focusRecorded(d.history.find(x=>x.date===today()),{},d)?'✓':'<i></i>'
}
function storeRows(d,record,fromFocus){
 if(record&&simpleMode())return;
 const rows=fromFocus?focusBuffers.get(d.id)||working(d):state.openLog===d.id&&rowEdit?.id===d.id?rowEdit.rows:working(d);
 if(!rows.every(usableRow)||rows.length!==setsOf(d)){
  if(!fromFocus&&state.openLog!==d.id){state.openLog=d.id;rowEdit={id:d.id,rows:working(d)}}
  state.notice=uiText('Bitte alle Satzwerte prüfen.','Check all set values.');state.noticeDeviceId=d.id;render();return
 }
 const next=normalized(rows),old={trainingValues:d.trainingValues,satzwerte:d.satzwerte,history:d.history,plannedNext:d.plannedNext};
 if(simpleMode()){
  if(storeSimple(d,next,true)){state.openLog=null;rowEdit=null;state.notice='';state.noticeDeviceId=null}
  render();return
 }
 if(record)freezeSmart();
 if(!fromFocus)rememberStart08(d,working(d));
 d.trainingValues=copyPair(next[0]);d.satzwerte=next;
 if(record){
  const day=today(),existing=d.history.find(x=>x.date===day);
  const h={date:day,recordedAt:existing?existing.recordedAt:Date.now(),recorded:existing?.recorded,unit:unitOf(d),sets:next.length,...next[0],rows:next.map(copyPair),planned:existing?!!existing.planned:!!d.plannedNext};
  attachStart08(d,h,existing);
  if(progress(h,priorFor(d,h),d).some(Boolean))d.plannedNext=false;
  d.history=[...d.history.filter(x=>x.date!==day),h];
 }
 if(!save()){Object.assign(d,old);state.noticeDeviceId=d.id;render();return}
 if(record)afterRecorded48(d);
 focusBuffers.delete(d.id);focus.drafts.delete(d.id);state.openLog=null;rowEdit=null;
 state.notice=record?'Training für heute aufgezeichnet.':'';state.noticeDeviceId=record?d.id:null;render()
}
function saveRowHistory(){
 const d=device(state.deviceId),h=d.history.find(x=>x.date===state.editDate);
 if(!rowEdit.rows.every(usableRow)){state.notice=uiText('Bitte alle Satzwerte prüfen.','Check all set values.');render();return}
 const rows=normalized(rowEdit.rows),follow=h===last(d)&&sameRows(working(d),pastRows(h)),old={...d};
 if(h===last(d)&&progress({...h,rows,assisted74:!!d.assisted},priorFor(d,h)).some(Boolean))d.plannedNext=false;
 d.history=d.history.map(x=>x===h?{...x,...rows[0],sets:rows.length,rows}:x);
 if(follow){d.trainingValues=copyPair(rows[0]);d.satzwerte=rows.map(copyPair)}
 if(!save()){Object.assign(d,old);render();return}
 state.editDate=null;rowEdit=null;focusBuffers.delete(d.id);render()
}
function fitSetNumbers(){
 document.querySelectorAll('.setNumber').forEach(n=>{
  if(!n.clientWidth)return;
  n.style.fontSize='';
  if(n.scrollWidth>n.clientWidth)n.style.fontSize=Math.max(10,parseFloat(getComputedStyle(n).fontSize)*n.clientWidth/n.scrollWidth-.3)+'px'
 })
}

const THEME_KEY='gymcards-theme';
let theme='dark';try{if(localStorage.getItem(THEME_KEY)==='pink')theme='pink'}catch{}
function applyTheme(){document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=theme==='pink'?'#E2E4E8':'#111318'}
applyTheme();
const KEY='gymcards-v1-data';
const initial=()=>({version:1,muscles:['Brust','Rücken','Schultern','Bizeps','Trizeps','Beine','Bauch'],plans:['Push-Tag','Pull-Tag','Oberkörper','Unterkörper','Plan A','Plan B'],studios:['FitInn','Clever Fit'],cards:[{id:1,name:'Brustpresse',muscles:['Brust'],plans:['Push-Tag','Oberkörper','Plan A'],photo:null},{id:2,name:'Bizeps Curls',muscles:['Bizeps'],plans:['Pull-Tag','Plan B'],photo:null},{id:3,name:'Latzug',muscles:['Rücken'],plans:['Pull-Tag','Oberkörper','Plan B'],photo:null},{id:4,name:'Schulterdrücken',muscles:['Schultern'],plans:['Push-Tag','Oberkörper','Plan A'],photo:null},{id:5,name:'Beinpresse',muscles:['Beine'],plans:['Plan A'],photo:null},{id:6,name:'Trizepsdrücken',muscles:['Trizeps'],plans:['Push-Tag'],photo:null},{id:7,name:'Seitheben',muscles:['Schultern'],plans:['Push-Tag'],photo:null},{id:8,name:'Rudern',muscles:['Rücken'],plans:['Pull-Tag'],photo:null}],devices:[{id:1,card:1,name:'Technogym Brustpresse',studio:'FitInn',photo:null,notes:'',history:[]},{id:2,card:1,name:'Hammer Strength Brustpresse',studio:'FitInn',photo:null,notes:'',history:[]},{id:3,card:1,name:'Brustpresse',studio:'Clever Fit',photo:null,notes:'',history:[]},{id:4,card:2,name:'Kurzhanteln',studio:'Studioübergreifend',photo:null,notes:'',history:[]},{id:5,card:3,name:'Latzug',studio:'FitInn',photo:null,notes:'',history:[]},{id:6,card:4,name:'Schulterpresse',studio:'Clever Fit',photo:null,notes:'',history:[]},{id:7,card:5,name:'Beinpresse',studio:'FitInn',photo:null,notes:'',history:[]}],orders:{'Push-Tag':[1,4,6,7],'Pull-Tag':[2,3,8],'Oberkörper':[1,3,4],'Unterkörper':[],'Plan A':[1,4,5],'Plan B':[2,3]}});
const presetCards03=initial().cards;
const presetNames03=['Chest Press','Biceps Curls','Lat Pulldown','Shoulder Press','Leg Press','Triceps Pushdown','Lateral Raise','Row'];
function identifyPresets03(data){
 if(data.presetVersion03)return;
 for(const c of data.cards){
  const n=presetCards03.findIndex(x=>x.id===c.id&&x.name===c.name);
  if(n>=0)c.preset03=n+1
 }
 data.presetVersion03=1
}
const names68=new Map(Object.entries({"Brustpresse": "Chest Press", "Bizeps Curls": "Biceps Curls", "Schulterpresse": "Shoulder Press", "Geführte Stange": "Smith Machine", "Kurzhantel": "Dumbbell", "Gerät#1": "Machine #1", "Langhantel": "Barbell", "Maschine A": "Machine A", "Kurzhantel Schrägbank": "Incline Dumbbell Press", "Kurzhantel stehend": "Standing Dumbbell Curl", "Langhantel stehend": "Standing Barbell Curl"}));
function variantLabel68(d){
 return language==='en'&&d?.defaultName68===d?.name?names68.get(d?.name)??d?.name:d?.name
}
function note68(d){return language==='en'&&d.defaultNote68&&d.notes==='Je seite'?'Per side':d.notes}
function exerciseLabel(c){
 if(!c)return '';
 if(c.defaultName68)return variantLabel68(c);
 const i=c.preset03-1;
 return language==='en'&&presetCards03[i]?.name===c.name?presetNames03[i]:c.name
}
let db=loaded58;
db.muscleRoles??=true;
const categoryTranslations={muscles:{Schulter:'Shoulders',Gluteus:'Glutes',Unterarme:'Forearms','Rücken oben':'Upper Back','Rücken unten':'Lower Back',Waden:'Calves',Oberschenkel:'Thighs',Hamstrings:'Hamstrings',Adduktoren:'Adductors',Latissimus:'Lats',Brust:'Chest',Rücken:'Back',Schultern:'Shoulders',Bizeps:'Biceps',Trizeps:'Triceps',Beine:'Legs',Bauch:'Abs'},plans:{'Push-Tag':'Push Day','Pull-Tag':'Pull Day',Oberkörper:'Upper Body',Unterkörper:'Lower Body','Plan A':'Plan A','Plan B':'Plan B'}};
function initCategoryDefaults(data){identifyPresets03(data);if(!data.categoryDefaults){data.categoryDefaults={};for(const k of ['muscles','plans'])data.categoryDefaults[k]=data[k].filter(n=>Object.hasOwn(categoryTranslations[k],n));}}
const validSets=n=>Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=10;
const defaultSets=()=>validSets(db.defaultSets)?Number(db.defaultSets):3;
const setsOf=d=>validSets(d?.sets)?Number(d.sets):3;
function initSetDefaults(data){
 data.defaultSets=validSets(data.defaultSets)?Math.min(9,+data.defaultSets):3;
 for(const d of data.devices){
 d.sets=validSets(d.sets)?Math.min(9,+d.sets):data.defaultSets;
 if(typeof d.separateSets==='boolean'&&d.separateSets!==!!data.separateSets&&d.setOverride58==null)d.setOverride58=d.separateSets;
 if(!globalSets58&&d.setOverride58==null&&data.separateSets)d.setOverride58=true;
 delete d.separateSets;
 }
 if(!globalSets58)data.separateSets=false;
}
initCategoryDefaults(db);initSetDefaults(db);
const categoryLabel=(n,k)=>n===SMART?'Smart Training':language==='en'&&db.categoryDefaults[k]?.includes(n)?categoryTranslations[k][n]||n:n;
const unitOf=x=>x?.unit==='lb'?'lb':'kg';
const defaultUnit=()=>db.defaultUnit==='lb'?'lb':'kg';
const statsView={overview:false,load:false};
const state={loadSort:0,primaryOnly:false,loadDetail:null,loadEdit:false,categorySortOpen:false,allSortOpen:false,allSortDraft:null,tab:'all',category:null,screen:'home',manage:false,addingCategory:false,filterOpen:false,filters:[],searchOpen:false,searchText:'',sorting:false,cardId:null,deviceId:null,cardDraft:null,deviceDraft:null,editing:false,editingName:null,categoryName:'',studioName:'',openLog:null,logWeight:'',logReps:'',logPlanned:false,editDate:null,notes:'',confirm:null,notice:'',noticeDeviceId:null,photoTarget:null,zoomPhoto:null,menuOpen:false,cardOrigin:null,expandedLogDays:[],statsMode:'week',statsYear:new Date().getFullYear(),statsSelected:null,statsMetric:'trainings',statsFilterOpen:false,statsAutoScroll:true};
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),attr=esc;
const auto74=(()=>{
 const pref='gymcards-auto-v1',name='gymcards-backups-v1';
 let enabled=false,conn,opening,job,baseline,timer,error='',dialog,revision=0,writing=0;
 try{enabled=localStorage.getItem(pref)==='1'}catch{}
 const open=()=>conn?Promise.resolve(conn):opening??=new Promise((resolve,reject)=>{
  const req=indexedDB.open(name,1);
  req.onupgradeneeded=()=>{req.result.createObjectStore('copies');req.result.createObjectStore('index')};
  req.onsuccess=()=>{conn=req.result;conn.onversionchange=()=>{conn.close();conn=null;opening=null};resolve(conn)};
  req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('blocked'))
 }).catch(e=>{opening=null;throw e});
 function tx(mode,fn){
  return new Promise((resolve,reject)=>{
   const t=conn.transaction(['copies','index'],mode),data=t.objectStore('copies'),meta=t.objectStore('index');
   let result;t.oncomplete=()=>resolve(result);t.onabort=()=>reject(t.error||Error('aborted'));
   try{fn(data,meta,v=>result=v)}catch(e){t.abort();reject(e)}
  })
 }
 function write(x){
  const payload=new Blob([JSON.stringify({app:'GymCards',exportedAt:x.at,data:validate70(JSON.parse(x.json))})],{type:'application/json'});
  const meta={id:x.id,at:x.at,size:payload.size};
  const go=()=>tx('readwrite',(data,index)=>{
   const r=index.getAllKeys();
   r.onsuccess=()=>{
    const days=[...new Set([...r.result,meta.id])].filter(k=>k.startsWith('day:')).sort();
    for(const k of days.slice(0,-7)){index.delete(k);data.delete(k)}
    if(!meta.id.startsWith('day:')||days.slice(-7).includes(meta.id)){data.put(payload,meta.id);index.put(meta,meta.id)}
   }
  });
  return conn?go():open().then(go)
 }
 const warning=()=>uiText('Lokale Sicherung fehlgeschlagen. Prüfe den freien Speicher und exportiere ein manuelles Backup.','Backup failed. Check free space and export a manual backup.');
 function fail(){error=warning();state.notice=error;refresh();if(!dialog?.open)render()}
 async function flush(){
  if(!job)return;
  clearTimeout(timer);
  const x=job;job=null;writing++;
  try{await write(x);error=''}catch{if(!job&&enabled&&x.rev===revision)job=x;fail()}finally{writing--;refresh()}
 }
 function changed(json,day){
  if(!enabled)return;
  if(!json||json===baseline)return;
  const id='day:'+day;if(job&&job.id!==id)flush();
  baseline=json;job={json,id,at:new Date().toISOString(),rev:++revision};
  clearTimeout(timer);timer=setTimeout(flush,30000);refresh()
 }
 function start(){
  if(enabled){baseline=JSON.stringify(db);open().catch(fail)}
 }
 async function toggleAuto(){
  try{
   if(!enabled)await open();
   if(enabled&&job)await flush();
   if(job&&error)return;
   localStorage.setItem(pref,enabled?'0':'1');enabled=!enabled;error='';baseline=enabled?JSON.stringify(db):null;
   render();refresh()
  }catch{fail()}
 }
 async function before(id){
  if(!enabled)return;
  try{
   const json=JSON.stringify(db);
   await write({id,at:new Date().toISOString(),json});
   clearTimeout(timer);job=null;revision++;baseline=json
  }catch(e){fail();throw e}
 }
 function switchUI(){return unitSwitch(uiText('Auto-Backup','Auto backup'),uiText('Aus','Off'),uiText('Ein','On'),enabled,'autoSwitch74')}
 const labels=()=>language==='en'?{import:'Before import',reset:'Before reset',restore:'Before restore'}:{import:'Vor Import',reset:'Vor Zurücksetzen',restore:'Vor Wiederherstellung'};
 async function load(id){
  const blob=await tx('readonly',(data,index,done)=>{const r=data.get(id);r.onsuccess=()=>done(r.result)});
  if(!blob)throw Error('missing');return blob
 }
 async function use(meta,restore){
  try{
   const blob=await load(meta.id);
   if(!restore){
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='GymCards-'+meta.id.replace(':','-')+'-'+meta.at.slice(0,10)+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
   }
   const incoming=validate70(JSON.parse(await blob.text()).data);
   initCategoryDefaults(incoming);initSetDefaults(incoming);captureSessions(incoming);reserveIds(incoming);
   if(!confirm(uiText('Sicherung vom '+stamp(meta.at)+' laden? Die aktuellen Daten werden ersetzt.'+(enabled?' Der bisherige Stand wird vorher separat gesichert.':''),'Restore '+stamp(meta.at)+'? This replaces your current data.'+(enabled?' A separate copy will be saved first.':''))))return;
   const box=dialog;box.inert=true;
   try{await before('restore');await auto74.saveState(incoming)}finally{box.inert=false}
   box.close();db=incoming;focus.active=false;resetTrainingSwaps();clearWorkout70();focus.expanded.clear();extras69=[];added69.clear();focusBuffers.clear();focus.drafts.clear();listGyms=[];state.filters=[];state.primaryOnly=false;state.openLog=null;state.allSortDraft=null;
   previousList=null;menuOriginV2=null;state.menuOpen=false;state.category=null;state.tab='all';state.screen='home';state.confirm=null;state.editDate=null;state.allSortOpen=false;state.loadDetail=null;state.expandedLogDays=[];rowEdit=changeEdit=null;
   channel58?.postMessage('resetAll68');state.notice=uiText('Sicherung wiederhergestellt.','Backup restored.');render(true);window.scrollTo(0,0)
  }catch{fail()}
 }
 const stamp=value=>new Date(value).toLocaleString('de-AT',{dateStyle:'medium',timeStyle:'short'});
 async function refresh(){
  const box=dialog;if(!box?.open)return;
  const token=++box.serial;
  const content=box.querySelector('.autoContent');
  const status=error||(writing?uiText('Sicherung läuft …','Saving …'):job?uiText('Änderungen werden gleich gesichert.','Backup pending.'):'');
  content.innerHTML=status?'<p class="small">'+esc(status)+'</p>':'';
  try{
   await open();
   const list=await tx('readonly',(d,i,done)=>{const r=i.getAll();r.onsuccess=()=>done(r.result)});
   if(!box.open||box.serial!==token)return;
   for(const meta of list.sort((a,b)=>b.at.localeCompare(a.at))){
    const row=document.createElement('section');row.innerHTML='<strong>'+esc(labels()[meta.id]||uiText('Tagessicherung','Daily backup'))+'</strong><div class="small muted">'+esc(stamp(meta.at))+' · '+Math.ceil(meta.size/1024)+' KB</div><div><button>Export</button><button>'+uiText('Wiederherstellen','Restore')+'</button></div>';
    row.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>use(meta,!!i));content.append(row)
   }
   if(!list.length)content.insertAdjacentHTML('beforeend','<section class="small muted">'+uiText('Noch keine Sicherung vorhanden.','No backups yet.')+'</section>')
  }catch{content.insertAdjacentHTML('beforeend','<p>'+uiText('Lokaler Speicher ist hier nicht verfügbar.','Local storage is unavailable.')+'</p>')}
 }
 function showList(){
  const box=modal58(uiText('Automatische Sicherungen','Automatic backups'),'<div class="autoContent"></div><p class="small">'+uiText('Nur auf diesem Gerät. Für eine Kopie außerhalb der App nutze „Export“.','Stored on this device only. Use Export to keep a separate copy.')+'</p>',[],'autoList74');
  dialog=box;box.serial=0;box.querySelector('.btn').textContent=uiText('Schließen','Close');refresh()
 }
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
 window.addEventListener('pagehide',flush);
 function saveState(value){
  let copy,day;
  if(enabled){try{day=today();copy=JSON.stringify(value)}catch{fail()}}
  return transaction58(true,value).then(()=>{if(copy)try{changed(copy,day);if(document.hidden)flush()}catch{fail()}})
 }
 return {start,saveState,before,showList,toggleAuto,switchUI}
})();

const save=(simpleValuesChanged=false)=>{try{
 captureSessions();
 const token=simpleValuesChanged===true&&simpleMode()&&reminder().enabled!==false?{day:today(),generation:backupGeneration}:null;
 auto74.saveState(db).then(()=>{
  if(token&&token.generation===backupGeneration)noteRecording(token.day);
  channel58?.postMessage('update')
 }).catch(storageError58);return true}catch(e){storageError58(e);return false}};
if(channel58)channel58.onmessage=async event=>{try{if(event.data==='resetAll68'){focus.active=false;sessionStorage.removeItem(filterKeyV2);location.reload();return}db=validate70(await transaction58(false));db.muscleRoles??=true;initSetDefaults(db);initCategoryDefaults(db);focusBuffers.clear();focus.drafts.clear();render()}catch(e){storageError58(e)}};
let displayDay;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dateFmt=v=>v?(language==='en'?new Intl.DateTimeFormat('en-GB').format(new Date(v+'T12:00:00')):v.split('-').reverse().join('.')):'–';
const card=id=>draft69?.c.id===Number(id)?draft69.c:db.cards.find(c=>c.id===Number(id)),device=id=>db.devices.find(d=>d.id===Number(id));
const liveCards=()=>db.cards.filter(c=>!c.archived);
const liveDevices=()=>{const ids=new Set(liveCards().map(c=>c.id));return db.devices.filter(d=>!archived75(d.studio)&&!d.archived&&ids.has(d.card))};
function captureSessions(data=db){
 const parents=new Map(data.cards.map(c=>[c.id,c]));
 for(const d of data.devices){
  const c=parents.get(d.card);if(!c)continue;
  for(const h of d.history)if(!h.recorded)h.recorded={exercise:c.name,defaultName68:c.defaultName68,preset03:c.preset03,variant:d.name,studio:d.studio,muscles:[...c.muscles],secondaryMuscles:[...(c.secondaryMuscles||[])],plans:[...c.plans]}
 }
}
function journal(){
 captureSessions();
 const items=[];
 for(const d of [...db.devices,...(db.pastVariants||[])]){
  for(const h of d.history){
   const r=h.recorded;if(!r)continue;
   const current=card(d.card),roles=current||r;
   items.push({h,d:{...d,name:r.variant,studio:r.studio},c:{id:d.card,name:r.exercise,defaultName68:r.defaultName68??current?.defaultName68,preset03:r.preset03??current?.preset03,photo:current?.photo,muscles:roles.muscles,secondaryMuscles:roles.secondaryMuscles,plans:r.plans}})
  }
 }
 return items
}
function reserveIds(data=db){
 const past=data.pastVariants||[];
 data.cardSequence=Math.max(data.cardSequence||0,...data.cards.map(c=>c.id),...past.map(d=>d.card));
 data.variantSequence=Math.max(data.variantSequence||0,...data.devices.map(d=>d.id),...past.map(d=>d.id))
}
function newItemId(isCard){reserveIds();return isCard?++db.cardSequence:++db.variantSequence}
function preserveDeleted(kind,id){
 captureSessions();reserveIds();
 for(const d of db.devices.filter(d=>kind==='card'?d.card===id:d.id===id)){
  if(d.history.length)(db.pastVariants??=[]).push({id:d.id,card:d.card,history:d.history,unit:d.unit,assisted:d.assisted});
  focusBuffers.delete(d.id);focus.drafts.delete(d.id)
 }
}
const archiveIcon=(undo=false)=>glyph(undo?'restore':'archive');
const vaultOptions=()=>({muscles:[],plans:[],studios:[],primary:false});
const vault={tab:'card',query:'',past:null,panel:'',filters:vaultOptions(),moving:false};
const vaultCount=()=>vault.filters.muscles.length+vault.filters.plans.length+vault.filters.studios.length;
function vaultItems(items,variant){
 const f=vault.filters,mode=db.archiveSort?.[vault.tab]||'manual',order=db.archiveOrder?.[vault.tab]||[];
 const related=item=>variant?[item]:db.devices.filter(d=>d.card===item.id);
 const date=item=>related(item).reduce((s,d)=>latestDate(d)>s?latestDate(d):s,'');
 const rank=item=>{const i=order.indexOf(item.id);return i<0?Infinity:i};
 return items.filter(item=>{
  const c=variant?card(item.card):item;
  return c&&(!f.muscles.length||f.muscles.some(m=>c.muscles.includes(m)&&!(f.primary&&isSecondary(c,m))))&&
   (!f.plans.length||f.plans.some(p=>c.plans.includes(p)))&&
   (!f.studios.length||related(item).some(d=>f.studios.includes(d.studio)))
 }).sort((a,b)=>{
  if(mode==='az'||mode==='za')return (mode==='az'?1:-1)*exerciseLabel(a).localeCompare(exerciseLabel(b),language);
  if(mode==='new')return b.id-a.id;
  if(mode==='recent'||mode==='old'){
   const x=date(a),y=date(b);return !x||!y?Number(!!y)-Number(!!x):(mode==='recent'?1:-1)*y.localeCompare(x)
  }
  return rank(a)-rank(b)
 })
}
function vaultToolbar(){
 const t=uiText,n=vaultCount(),mode=db.archiveSort?.[vault.tab]||'manual';
 const filter=vault.panel==='filter',sort=vault.panel==='sort';
 if(vault.moving)return '<div class="allEditActions">'+button(t('Abbrechen','Cancel'),'vaultCancel','secondary')+button(t('Speichern','Save'),'vaultFinish')+'</div>';
 const groups=[['muscles',t('Muskelgruppen','Muscle groups'),db.muscles],['plans',t('Trainingspläne','Workout plans'),db.plans],['studios',t('Studios','Gyms'),smartStudios()]];
 const panel=filter?'<div class="filterContent expanded"><div class="panel">'+groups.map(([k,label,options])=>
 '<div class="small muted roleHeading"><span>'+label+'</span>'+(k==='muscles'?roleFilter(false,true):'')+'</div><div class="tags">'+options.map(v=>{
 const on=vault.filters[k].includes(v);
 return `<button class="tag choose ${on?'on':''}" data-action="vaultTag" data-key="${k}" data-name="${attr(v)}" aria-pressed="${on}">${esc(k==='studios'?studioLabel(v):categoryLabel(v,k))}</button>`
 }).join('')+'</div>').join('<div class="space"></div>')+filterActions('vaultClear','vaultClose')+'</div></div>':
 sort?'<div class="panel allSortMenu">'+compactSortRows('vaultMode',mode,false,true)+'</div>':'';
 return `<div class="exerciseSearchRow compactAllActions"><div class="searchField inlineSearchActions"><span aria-hidden="true">${glyph('search')}</span><input id="vaultSearch" class="field" type="search" placeholder="${t('Übung suchen','Search exercises')}" aria-label="${t('Suchen','Search')}" value="${attr(vault.query)}"><button class="focusRound ${n?'selected':''}" data-action="vaultFilter" aria-label="Filter" aria-expanded="${filter}">${glyph('filter')}${n?`<span class="focusFilterCount">${n}</span>`:''}</button><button class="focusRound" data-action="vaultSort" aria-label="${t('Sortieren','Sort')}" aria-expanded="${sort}">${sortGlyph()}</button></div></div>${panel}`
}
function vaultEdit(a,el){
 const k=vault.tab;
 if(a==='vaultFilter'||a==='vaultSort'){
  const next=a==='vaultFilter'?'filter':'sort';vault.panel=vault.panel===next?'':next
 }else if(a==='vaultClose')vault.panel='';
 else if(a==='vaultTag'){const key=el.dataset.key;vault.filters[key]=toggle(vault.filters[key],el.dataset.name)}
 else if(a==='vaultPrimary')vault.filters.primary=!vault.filters.primary;
 else if(a==='vaultClear')vault.filters=vaultOptions();
 else if(a==='vaultMode'){(db.archiveSort??={})[k]=el.dataset.mode;save()}
 else if(a==='vaultOrder'){
  vault.panel='';vault.query='';vault.filters=vaultOptions();
  const items=k==='card'?db.cards.filter(c=>c.archived):db.devices.filter(d=>archived75(d.studio)||d.archived||card(d.card)?.archived);
  vault.moving=vaultItems(items,k==='device').map(x=>x.id)
 }else if(a==='vaultMove'){
  const ids=vault.moving,i=ids.indexOf(+el.dataset.id),j=i+Number(el.dataset.delta);
  if(i>=0&&j>=0&&j<ids.length)[ids[i],ids[j]]=[ids[j],ids[i]]
 }else if(a==='vaultFinish'||a==='vaultCancel'){
  if(a==='vaultFinish'){(db.archiveOrder??={})[k]=vault.moving;(db.archiveSort??={})[k]='manual';save()}
  vault.moving=false
 }else return false;
 render();return true
}
function archiveUI(){
 const t=uiText,cs=db.cards.filter(c=>c.archived),ds=db.devices.filter(d=>archived75(d.studio)||d.archived||card(d.card)?.archived),variant=vault.tab==='device';
 const tabs=[['card',t('Übungen','Exercises'),cs.length],['device',t('Varianten','Variants'),ds.length],['gym',t('Studios','Gyms'),(db.archivedGyms||[]).length]].map(([k,label,n])=>`<button data-action="vaultTab" data-kind="${k}" aria-pressed="${vault.tab===k}">${label} (${n})</button>`).join('');
 if(vault.tab==='gym'){
 const list=db.studios.filter(archived75);
 return '<div class="sectionSticky vaultHead allExerciseHead"><div class="row">'+backUI()+'<h1>'+t('Archiv','Archive')+'</h1>'+settingHelpButton('archiveInfo')+'</div><div class="vaultTabs">'+tabs+'</div></div>'+(list.map(n=>{
 const rows=db.devices.filter(d=>d.studio===n),count=new Set(rows.map(d=>d.card)).size;
 return '<div class="panel vaultItem"><div class="row">'+glyph('gym')+'<div class="grow"><strong>'+esc(n)+'</strong><div class="small muted">'+rows.length+t(' Varianten · ',' variants · ')+count+t(' Übungen',' exercises')+'</div></div></div><div class="vaultActions"><button class="formRound deleteFormIcon" data-action="deleteStudio" data-name="'+attr(n)+'" aria-label="'+t('Löschen','Delete')+'">'+trashGlyph()+'</button><button class="vaultRestore" data-action="gymRestore75" data-name="'+attr(n)+'">'+archiveIcon(true)+t('Wiederherstellen','Restore')+'</button></div></div>'
 }).join('')||'<div class="empty">'+t('Keine archivierten Studios','No archived gyms')+'</div>')
 }
 const all=variant?ds:cs;
 const filtered=vault.moving?vault.moving.map(variant?device:card).filter(Boolean):vaultItems(all,variant);
 const rows=filtered.map((item,index)=>{
  if(vault.moving)return `<div class="panel row"><strong class="grow">${esc(exerciseLabel(item))}</strong><div class="planArrow">${[-1,1].map(delta=>`<button data-action="vaultMove" data-id="${item.id}" data-delta="${delta}" ${index+delta<0||index+delta>=filtered.length?'disabled':''}>${delta<0?'↑':'↓'}</button>`).join('')}</div></div>`;
  const c=variant?card(item.card):item,locked=variant&&(c?.archived||archived75(item.studio));
  const n=variant?item.history.length:db.devices.filter(d=>d.card===item.id).length;
  const info=variant?esc(exerciseLabel(c))+' · '+esc(studioLabel(item.studio)):n+' '+t(n===1?'Variante':'Varianten',n===1?'variant':'variants');
  const label=t('Wiederherstellen','Restore'),remove=t('Endgültig löschen','Permanently delete');
  const args=' data-id="'+item.id+'" data-kind="'+vault.tab+'"';
  return `<div class="panel vaultItem" data-match="${attr([exerciseLabel(item),exerciseLabel(c),item.studio].join(' ').toLocaleLowerCase())}"><div class="row">${thumb(item.photo,true,true,variant)}<div class="grow"><div class="cardname">${esc(exerciseLabel(item))}</div><div class="small muted">${info}</div>${locked?'<div class="small muted">'+(archived75(item.studio)?t('Studio archiviert','Gym archived'):t('Zuerst Übung wiederherstellen','Restore exercise first'))+'</div>':''}</div></div><div class="vaultActions"><button class="formRound deleteFormIcon" data-action="vaultDelete"${args} aria-label="${remove}">${trashGlyph()}</button><button class="vaultRestore" data-action="vaultRestore"${args} ${locked?'disabled':''}>${archiveIcon(true)}${label}</button></div></div>`
 }).join('');
 return `<div class="sectionSticky vaultHead allExerciseHead"><div class="row">${backUI()}<h1>${t('Archiv','Archive')}</h1>${settingHelpButton('archiveInfo')}</div><div class="vaultTabs">${tabs}</div>${vaultToolbar()}</div>${rows}<div class="empty" id="vaultEmpty">${all.length?t('Keine Treffer','No matches'):variant?t('Keine archivierten Varianten','No archived variants'):t('Keine archivierten Übungen','No archived exercises')}</div>`
}
function searchArchive(){
 const empty=$('vaultEmpty');if(!empty)return;
 let count=0;for(const row of document.querySelectorAll('.vaultItem')){row.hidden=!row.dataset.match.includes(vault.query.trim().toLocaleLowerCase());if(!row.hidden)count++}
 empty.hidden=count>0||!!vault.moving
}
function vaultAction(a,el){
 const kind=el.dataset.kind,id=Number(el.dataset.id),item=kind==='card'?card(id):device(id);
 state.notice='';
 if(vaultEdit(a,el))return;
 if(a==='vaultOpen'){vault.panel='';vault.moving=false;vault.filters=vaultOptions();state.menuOpen=false;state.noticeDeviceId=null;state.allSortDraft=null;state.categorySortEditing=false;state.openLog=null;vault.query='';vault.tab='card';show('archive');return}
 if(a==='vaultTab'){vault.panel='';vault.moving=false;vault.filters=vaultOptions();vault.tab=kind;vault.query='';render();window.scrollTo(0,0);return}
 if(a==='vaultPast'){chart74.open=false;vault.past=id;show('past');return}
 if(a==='vaultRemoveEntry'){state.confirm={kind:'pastEntry',id,date:el.dataset.date,name:dateFmt(el.dataset.date)};render();return}
 if(!item)return;
 if(a==='vaultDelete'){state.confirm={kind,id,name:exerciseLabel(item)};render();return}
 if(a==='vaultStore'){state.confirm={kind:'archiving',target:kind,id,name:exerciseLabel(item)};render();return}
 if(a==='vaultRestore'&&!(kind==='device'&&(card(item.card)?.archived||archived75(item.studio)))){
  item.archived=false;if(!save())item.archived=true;
  render()
 }
}
function storeArchived(c){
 const item=c.target==='card'?card(c.id):device(c.id);
 state.confirm=null;if(!item)return;
 item.archived=true;
 if(!save()){item.archived=false;render();return}
 state.openLog=null;state.editing=false;state.noticeDeviceId=null;
 if(state.cardOrigin==='training'){
  const affected=c.target==='card'?db.devices.filter(d=>d.card===c.id):[item];
  for(const d of affected){focusBuffers.delete(d.id);focus.drafts.delete(d.id)}
 }else{focusBuffers.clear();focus.drafts.clear()}
 rowEdit=null;
 state.screen=c.target==='card'?'home':'card';
 if(c.target==='card'&&state.cardOrigin==='training'){state.screen='focus';state.cardOrigin=null}
 state.notice=uiText('Im Archiv gespeichert.','Saved to archive.');render();restoreScroll()
}
function archivePrompt(c){
 const t=uiText;
 return `<div class="modalBack"><div class="modal"><h2>${t('Archivieren?','Archive?')}</h2><p>„${esc(c.name)}“</p><p class="small muted hint">${c.target==='card'?t('Alle zugehörigen Varianten werden ausgeblendet. ','All variants will be hidden. '):''}${t('Trainingsdaten bleiben erhalten. Im Archiv kannst du den Eintrag wiederherstellen.','Workout data is preserved. Restore this item from the archive at any time.')}</p><div class="actions">${button(t('Abbrechen','Cancel'),'cancelDelete','secondary')}${button(t('Archivieren','Archive'),'confirmDelete')}</div></div></div>`
}
function pastUI(){
 const entries=journal().filter(x=>x.d.id===vault.past).sort((a,b)=>b.h.date.localeCompare(a.h.date));
 return (entries.length?historyChart74({...entries[0].d,unit:entries[0].h.unit}):'')+entries.map(({h,c,d})=>{
 const prev=priorFor(d,h),gain=progress(h,prev)[0];
 return `<div class="panel"><div class="row"><strong class="grow">${esc(exerciseLabel(c))}</strong><button class="formRound deleteFormIcon" aria-label="${uiText('Trainingseintrag löschen','Delete workout record')}" data-action="vaultRemoveEntry" data-id="${d.id}" data-date="${attr(h.date)}">${trashGlyph()}</button></div><div class="small muted">${esc(variantLabel68(d))} · ${esc(studioLabel(d.studio))}</div><p class="small muted">${dateFmt(h.date)}</p>${historical(h)?loggedPairs(h,prev):'<strong>'+formattedPair(h,unitOf(h))+'</strong>'+historySets(h)+(gain?'<div class="status">↗ '+esc(gain)+'</div>':'')}<div class="tags">${tags(c)}</div></div>`
 }).join('')||'<div class="empty">'+uiText('Keine Einträge','No records')+'</div>'
}
function logLink(x){
 const current=device(x.d.id);
 return current&&!archived75(current.studio)&&!current.archived&&!card(current.card)?.archived?'data-action="openCard" data-id="'+x.c.id+'"':'data-action="vaultPast" data-id="'+x.d.id+'"'
}

captureSessions();reserveIds();
const key=()=>state.tab==='muscles'?'muscles':'plans';
const tags=(c)=>[...c.muscles.map(t=>`<span class="tag muscle ${db.muscleRoles?(isSecondary(c,t)?'roleSecondary':'roleMain'):''}">${esc(categoryLabel(t,'muscles'))}</span>`),...c.plans.map(t=>`<span class="tag planTag73">${esc(categoryLabel(t,'plans'))}</span>`)].join('');
const placeholderGlyph=variant=>variant?'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 20 V28 H12 Q9 28 9 32 V40 M32 28 V40 M32 28 H52 Q55 28 55 32 V40"/><circle cx="32" cy="13" r="7"/><circle cx="9" cy="48" r="6"/><circle cx="32" cy="48" r="6"/><circle cx="55" cy="48" r="6"/></svg>':'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 25 L18 15 Q16 5 26 5 H38 Q48 5 46 15 L42 25" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><circle cx="32" cy="39" r="22" fill="currentColor"/></svg>';
// One image per visible occurrence (the same exercise can appear on several days).
// Keep the source out of HTML parsing, and keep decoded images across list rebuilds.
const photoSlots=[];
let visiblePhotos=new Map();
const sparePhotos=new Map();
const spareLimit=18;
function photoSlot(source){
 const index=photoSlots.push(source)-1;
 return '<img alt="" data-photo-slot="'+index+'">';
}
function createPhoto(source){
 const img=document.createElement('img');
 img.alt='';
 img.decoding='sync';
 img.loading='eager';
 img.src=source;
 return img;
}
function mountPhotos(root){
 const next=new Map();
 for(const slot of root.querySelectorAll('img[data-photo-slot]')){
  const src=photoSlots[Number(slot.dataset.photoSlot)];
  if(!src)continue;
  const previous=visiblePhotos.get(src);
  let img=previous?.pop()||sparePhotos.get(src);
  sparePhotos.delete(src);
  if(!img||(img.complete&&!img.naturalWidth))img=createPhoto(src);
  slot.replaceWith(img);
  if(!next.has(src))next.set(src,[]);
  next.get(src).push(img);
 }
 photoSlots.length=0;
 // Do not retain old DOM trees, deleted pictures or discarded form previews.
 const saved=new Set();
 for(const group of [db.cards,db.devices])for(const item of group)if(item.photo)saved.add(item.photo);
 for(const src of sparePhotos.keys())if(!saved.has(src))sparePhotos.delete(src);
 let remaining=spareLimit;
 for(const [src,images] of visiblePhotos){
  if(next.has(src)||!saved.has(src)||!images.length)continue;
  const img=images[0];
  img.remove();
  sparePhotos.set(src,img);
  if(--remaining===0)break;
 }
 while(sparePhotos.size>spareLimit)sparePhotos.delete(sparePhotos.keys().next().value);
 visiblePhotos=next;
}
const thumb=(photo,small=false,zoom=false,deviceFallback=false)=>`<div class="thumb ${photo?'uploadedPhoto':'photoPlaceholder '+(deviceFallback?'variantPlaceholder':'exercisePlaceholder')} ${small?'small':''} ${zoom&&photo?'zoomable':''}" ${zoom&&photo?'data-action="zoomPhoto" role="button" tabindex="0" aria-label="'+uiText('Gerätefoto vergrößern','Enlarge machine photo')+'"':''}>${photo?photoSlot(photo):placeholderGlyph(deviceFallback)}</div>`;
const button=(text,action,cl='')=>`<button class="btn ${cl}" data-action="${action}">${text}</button>`;
const last=d=>[...d.history].sort((a,b)=>b.date.localeCompare(a.date))[0];
function counter03(d,since=measure(d).since){
 if(simpleMode())return '';
 const n=since??d.history.length;
 return n+' '+(since==null?uiText(n===1?'Training ohne Steigerung':'Trainings ohne Steigerung',n===1?'workout without an increase':'workouts without an increase'):uiText(n===1?'Training seit Steigerung':'Trainings seit Steigerung',n===1?'workout since increase':'workouts since increase'))
}
const toggle=(a,x)=>a.includes(x)?a.filter(y=>y!==x):[...a,x];

const allSortOptions=()=>[['manual',uiText("Individuelle Reihenfolge","Custom order")],['az',uiText("Alphabetisch A–Z","Alphabetical A–Z")],['za',uiText("Alphabetisch Z–A","Alphabetical Z–A")],['recent',uiText("Zuletzt trainiert","Most recently trained")],['old',uiText("Am längsten nicht trainiert","Least recently trained")],['new',uiText("Zuletzt erstellt","Recently created")]];
const secondaries=c=>Array.isArray(c.secondaryMuscles)?c.secondaryMuscles:[];
const isSecondary=(c,m)=>db.muscleRoles===true&&secondaries(c).includes(m);
const roleWeight=(c,m)=>isSecondary(c,m)?0.5:1;
function cycleMuscle(d,m){
 const selected=d.muscles.includes(m);
 if(selected&&db.muscleRoles&&!secondaries(d).includes(m)){
  d.secondaryMuscles=[...secondaries(d),m];
 }else{
  d.muscles=toggle(d.muscles,m);
  d.secondaryMuscles=secondaries(d).filter(t=>t!==m);
 }
}
function roleFilter(stats=false,archive=false){
 if(!db.muscleRoles)return '';
 const on=archive?vault.filters.primary:!!state.primaryOnly;
 return '<button type="button" class="roleFilter small muted" role="switch" aria-checked="'+on+'" data-action="'+(archive?'vaultPrimary':stats?'statsPrimary':'primaryOnly')+'">'+uiText('Nur Hauptmuskeln','Primary muscles only')+'<span class="focusTrack '+(on?'on':'')+'"><i></i></span></button>';
}
function roleLegend(){
 return '<div class="roleLegend small muted"><span>'+uiText('1× Hauptmuskel','1× Primary')+'</span><span>'+uiText('2× Nebenmuskel','2× Secondary')+'</span><span>'+uiText('3× Abwählen','3× Remove')+'</span></div>';
}
function draftMuscle(t){
 const d=state.cardDraft,active=d.muscles.includes(t),secondary=isSecondary(d,t);
 const label=esc(categoryLabel(t,'muscles'));
 return '<button class="tag choose '+(active?secondary?'roleSecondary':'on':'')+'" data-action="draftTag" data-key="muscles" data-name="'+attr(t)+'" aria-pressed="'+active+'" aria-label="'+label+(active?' · '+(secondary?uiText('Nebenmuskel','Secondary muscle'):uiText('Hauptmuskel','Primary muscle')):'')+'">'+label+'</button>';
}
function volumeDate63(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const n=Date.parse(value);return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value;
}
function volumeRange63(v){
 const end=v.days===0?v.to:today(),start=v.days===0?v.from:new Date(Date.parse(end)-(v.days-1)*86400000).toISOString().slice(0,10);
 return {start,end,length:(Date.parse(end)-Date.parse(start))/86400000+1};
}
function volumeConfig(){
 const x=db.volumeSettings||{};
 const min=Number.isInteger(x.min)&&x.min>=0&&x.min<99?x.min:10;
 return {min,max:Number.isInteger(x.max)&&x.max>min&&x.max<=99?x.max:Math.max(20,min+1),days:x.days===0&&volumeDate63(x.from)&&volumeDate63(x.to)&&x.from<=x.to&&x.to<=today()?0:[7,14,28].includes(x.days)?x.days:14,
 sum:x.sum===true,from:x.from,to:x.to};
}
function loadWithoutTarget65(v){return v.sum&&![7,14].includes(v.days)}
function volumeAction(a,n){
 if(a==='loadGear'){if(!loadWithoutTarget65(volumeConfig()))state.loadEdit=!state.loadEdit;}
 else if(a==='loadRow')state.loadDetail=state.loadDetail===db.muscles[n]?null:db.muscles[n];
 else{
  const v=volumeConfig(),old=db.volumeSettings;
  if(a==='loadView63')v.sum=n===1;
  if(a==='loadDays'){
   if(n===0&&v.days!==0){
    const range=volumeRange63(v);
    if(v.days===28||!volumeDate63(v.from)||!volumeDate63(v.to)||v.from>v.to||v.to>today()){v.from=range.start;v.to=range.end}
   }
   v.days=n;
  }
  if(a==='loadMin'&&loadWithoutTarget65(v))return;
  if(a==='loadMax'&&loadWithoutTarget65(v))return;
  if(a==='loadMin')v.min=Math.max(0,Math.min(v.max-1,v.min+n));
  if(a==='loadMax')v.max=Math.min(99,Math.max(v.min+1,v.max+n));
  db.volumeSettings=v;
  if(!save())db.volumeSettings=old;
 }
 renderStatsFilter();
}
document.addEventListener('change',e=>{
 if(!e.target.matches('.loadDates63 input'))return;
 const from=$('loadFrom63'),to=$('loadTo63'),hint=$('loadError63');
 if(!from||!to||!hint)return;
 const valid=volumeDate63(from.value)&&volumeDate63(to.value)&&from.value<=to.value&&to.value<=today();
 hint.hidden=valid;
 if(!valid)return;
 const old=db.volumeSettings;
 db.volumeSettings={...volumeConfig(),days:0,from:from.value,to:to.value};
 if(!save())db.volumeSettings=old;
 renderStatsFilter();
});
function volumeRows(days,end){
 const now=Date.parse(end),rows=new Map(db.muscles.map(m=>[m,new Map()]));
 for(const {h,c} of filteredJournalV2()){
  const age=(now-Date.parse(h.date))/86400000;
  if(!(age>=0&&age<days&&validSets(h.sets)))continue;
  for(const m of new Set(c.muscles)){
   const map=rows.get(m);if(!map)continue;
   map.set(exerciseLabel(c),(map.get(exerciseLabel(c))||0)+Number(h.sets)*roleWeight(c,m))
  }
 }
 return [...rows.values()].map(m=>[...m.entries()]);
}
function statsHeading(panel,title,subtitle,controls){
 const open=statsView[panel];
 return `<div class="statsHead"><button type="button" class="statsFold" data-action="statsFold" data-panel="${panel}" aria-expanded="${open}"><span><strong>${title}</strong><span class="small muted">${subtitle}</span></span>${expandChevron(open)}</button>${open||(panel==='overview'&&listFilterCount())?controls:''}</div>`;
}
function loadUI(){
 const t=uiText,v63=volumeConfig(),range=volumeRange63(v63),loadDays=range.length,sum=v63.sum;
 const noTarget=loadWithoutTarget65(v63),loadEdit=!noTarget&&state.loadEdit,detailIndex=db.muscles.indexOf(state.loadDetail),totals=volumeRows(loadDays,range.end);
 const fmt63=n=>String(n).replace('.',language==='de'?',':'.');
 const countLabel=n=>sum?fmt63(n)+' '+t(n===1?'Satz':'Sätze',n===1?'set':'sets'):setCountLabel(Math.ceil(n));

 const loSets=noTarget?null:sum?Math.ceil(v63.min*loadDays/7):v63.min,hiSets=noTarget?null:sum?Math.max(loSets,Math.floor(v63.max*loadDays/7)):v63.max;
 const avg=totals.map(rows=>{const n=rows.reduce((s,x)=>s+x[1],0);return sum?n:Math.ceil(n*7/loadDays)});
 const peak=Math.max(0,...avg);
 // No extrapolation of weekly training targets in a custom total.
 // Choose a readable axis from the actually recorded values.
 const rough=Math.max(1,peak/5),power=10**Math.floor(Math.log10(rough));
 const niceStep=([1,2,2.5,5,10].find(n=>n*power>=rough)||10)*power;
 const max=noTarget?(peak?Math.ceil(peak/niceStep)*niceStep:5):5*Math.ceil(Math.max(hiSets+4,...avg)/5);
 const tickStep=noTarget?(peak?niceStep:1):5*Math.ceil(max/30),pct=v=>100*v/max+'%';
 const dayText=loadDays+t(loadDays===1?' Tag':' Tage',loadDays===1?' day':' days');
 const custom=![7,14].includes(v63.days);
 const switch63=(action,id,active,label,name)=>'<button type="button" data-action="'+action+'" data-id="'+id+'" aria-pressed="'+active+'" aria-label="'+name+'">'+label+'</button>';
 const mode63='<div class="loadSwitch63"><div class="loadMode63">'+switch63('loadView63',0,!sum,'Ø',t('Durchschnitt pro Woche','Average per week'))+switch63('loadView63',1,sum,'∑',t('Gesamt','Total'))+'</div><i></i><div class="loadPeriod63">'+[7,14,0].map(n=>{const label=n?n+t(' Tage',' days'):t('Individuell','Custom');return switch63('loadDays',n,n===0?custom:n===v63.days,label,label)}).join('')+'</div></div>';
 const dates63=custom?`<div class="loadDates63"><input type="date" id="loadFrom63" aria-label="${t('Von','From')}" value="${range.start}" max="${today()}"><span>–</span><input type="date" id="loadTo63" aria-label="${t('Bis','To')}" value="${range.end}" max="${today()}"></div><div id="loadError63" role="alert" hidden>${t('Bitte einen gültigen Zeitraum bis heute wählen.','Choose a valid date range ending today or earlier.')}</div>`:'';
const step=(key,label,num)=>'<span>'+label+'</span>'+[-1,1].map(n=>(n===1?'<b>'+num+'</b>':'')+'<button data-action="load'+key+'" data-id="'+n+'" aria-label="'+label+' '+(n>0?'+1':'−1')+'">'+(n>0?'+':'−')+'</button>').join('');
const order=avg.map((_,i)=>i);
 const alpha65=(a,b)=>categoryLabel(db.muscles[a],'muscles').localeCompare(categoryLabel(db.muscles[b],'muscles'),language==='en'?'en':'de',{sensitivity:'base'});
 order.sort((a,b)=>(state.loadSort===1?avg[b]-avg[a]:state.loadSort===2?avg[a]-avg[b]:0)||alpha65(a,b));
 const sortNames=[t('A–Z','A–Z'),t('Höchste zuerst','Highest first'),t('Niedrigste zuerst','Lowest first')];
 const sortIcon=state.loadSort===0?'<span class="loadAZ65" aria-hidden="true">A–Z</span>':'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(state.loadSort===1?'<path d="M7 4v16m-4-4 4 4 4-4M14 5h7m-7 6h5m-5 6h3"/>':'<path d="M7 20V4m-4 4 4-4 4 4M14 5h3m-3 6h5m-5 6h7"/>')+'</svg>';
 const target=noTarget?0:avg.filter(n=>n>=loSets&&n<=hiSets).length;
 const summary=target+t(' von ',' of ')+avg.length+t(' im Zielbereich · ',' in range · ')+loadDays+t(' Tage',' days');
 const subtitle=statsView.load||noTarget?(sum?t('Sätze gesamt','Total sets'):t('Ø Sätze pro Woche','Avg. sets per week'))+' · '+dayText:summary;
 const controls=`<button class="focusRound ${state.loadSort?'selected':''}" data-action="loadSort" aria-label="${t('Sortierung','Order')}: ${sortNames[state.loadSort]}. ${t('Wechseln zu','Switch to')} ${sortNames[(state.loadSort+1)%3]}">${sortIcon}</button><button class="focusRound ${loadEdit?'selected':''}" data-action="loadGear" ${noTarget?'disabled':''} aria-expanded="${loadEdit}" aria-label="${noTarget?t('Kein Zielbereich für individuelle Summe','No target for custom total'):t('Grenzen einstellen','Adjust range')}">${glyph('settings')}</button>`;
 const start='<section class="panel statsPanel load">'+statsHeading('load',t('Muskelgruppenbelastung','Muscle group volume'),subtitle,controls);
 if(!statsView.load)return start+'</section>';
 return start+
(loadEdit?'<div class="small muted">'+t('Zielbereich pro Woche','Weekly target range')+'</div><div class="limits">'+step('Min','Min.',v63.min)+'<i></i>'+step('Max','Max.',v63.max)+'</div>':'')+
mode63+dates63+
'<div class="loadAxis"><span></span><div>'+Array.from({length:(noTarget?Math.round(max/tickStep):Math.floor(max/tickStep))+1},(_,i)=>{const tick=i*tickStep;return '<small style="left:'+pct(tick)+'">'+fmt63(tick)+'</small>'}).join('')+'</div></div>'+
(!avg.length?'<div class="small muted">'+t('Noch keine Muskelgruppen','No muscle groups yet')+'</div>':'')+order.map(i=>{const v=avg[i];return '<button class="loadRow" data-action="loadRow" data-id="'+i+'" aria-expanded="'+(detailIndex===i)+'"><span>'+esc(categoryLabel(db.muscles[i],'muscles'))+'</span><span class="loadPlot">'+(noTarget?'':'<i style="left:'+pct(loSets)+';width:'+pct(hiSets-loSets)+'"></i>')+'<b style="width:'+pct(v)+';background:var(--'+(noTarget?'lime':v<loSets?'low':v>hiSets?'high':'lime')+')"></b></span><strong>'+fmt63(v)+'</strong></button>'+
(detailIndex===i?'<div class="loadDetail">'+(totals[i].length?totals[i].map(([name,num])=>'<div><span>'+esc(name)+'</span><b>'+countLabel(num)+'</b></div>').join('')+'<div>'+t('Gesamt in ','Total in ')+loadDays+t(loadDays===1?' Tag':' Tagen',loadDays===1?' day':' days')+'<b>'+countLabel(totals[i].reduce((s,r)=>s+r[1],0))+'</b></div>':t('Keine Sätze im Zeitraum','No sets in this period'))+'</div>':'')}).join('')+
(noTarget?'':'<div class="loadLegend"><span>'+t('Unter ','Below ')+loSets+'</span><span>'+loSets+'–'+hiSets+'</span><span>'+t('Über ','Above ')+hiSets+'</span></div>')+'</section>'
}

const filterTag=(k,t)=>k+':'+t;
const matchesTags=(c,selected,muscle=state.tab==='muscles'?state.category:null)=>{
 const primary=db.muscleRoles&&state.primaryOnly;
 if(primary&&muscle&&isSecondary(c,muscle))return false;
 return ['muscles','plans'].every(k=>{
  const group=selected.filter(t=>t.startsWith(k+':'));
  return !group.length||(c[k]||[]).some(t=>group.includes(filterTag(k,t))&&!(k==='muscles'&&primary&&isSecondary(c,t)))
 })
};
const exerciseCountLabel=n=>uiText(n===1?'Übung':'Übungen',n===1?'exercise':'exercises');
const exerciseCountText=(shown,total,active)=>active?shown+uiText(' von ',' of ')+total+' '+exerciseCountLabel(total):total+' '+exerciseCountLabel(total);
const sortStatus=(count,mode,active=false,ex=false)=>{
 const filter=ex||state.screen==='home'&&['muscles','plans'].includes(state.tab);
 return `<div class="small muted allSortStatus"><span class="v2count ${active?'filteredCount':''}">${count}${filter?filterButtonV2():''}</span><button class="v2sort" data-action="${ex?'allSortOpen':'categorySortToggle'}" aria-expanded="${!!(ex?state.allSortOpen:state.categorySortOpen)}">${uiText('Sortierung: ','Sort order: ')}${mode==='manual'?uiText('individuell','Custom'):allSortOptions().find(([k])=>k===mode)[1]}</button></div>`
};
const listScoped=()=>['muscles','plans'].includes(state.tab)&&!!state.category;
const scoped=()=>!focus.active&&listScoped();
const scopeData=()=>{db.categoryExerciseSort??={muscles:{},plans:{}};return db.categoryExerciseSort[key()][state.category]??={mode:key()==='plans'?'manual':'az',order:[]}};
const allSortMode=()=>simpleMode()&&['recent','old'].includes(listScoped()?scopeData().mode:db.allSortMode)?'manual':listScoped()?scopeData().mode:allSortOptions().some(([k])=>k===db.allSortMode)?db.allSortMode:'manual';
function persistExerciseOrder(order){const old=JSON.stringify(db);if(scoped()){scopeData().order=[...order];scopeData().mode='manual';if(key()==='plans')db.orders[state.category]=[...order]}else{db.allOrder=[...order];db.allSortMode='manual'}if(save())return true;db=JSON.parse(old);return false}
const allOrder=()=>{const ids=liveCards().filter(c=>!listScoped()||c[key()].includes(state.category)).map(c=>c.id),saved=listScoped()?(scopeData().order.length?scopeData().order:key()==='plans'?(db.orders[state.category]||[]):[]):Array.isArray(db.allOrder)?db.allOrder:[];return [...new Set([...saved.filter(id=>ids.includes(id)),...ids])]};
const latestDate=d=>last(d)?.date||'';
const sortEntries=(items,variants=false)=>{if(inSmart())return items;const mode=allSortMode(),order=allOrder(),rank=new Map(order.map((id,i)=>[id,i])),dates=new Map();if(!variants)for(const d of liveDevices()){const date=latestDate(d);if(date>(dates.get(d.card)||''))dates.set(d.card,date)}const name=x=>exerciseLabel(variants?card(x.card):x),date=x=>variants?latestDate(x):dates.get(x.id)||'',manual=(a,b)=>(rank.get(variants?a.card:a.id)??Infinity)-(rank.get(variants?b.card:b.id)??Infinity);return [...items].sort((a,b)=>{let n=0;if(mode==='az'||mode==='za')n=(mode==='az'?1:-1)*(name(a).localeCompare(name(b),'de')||(variants?a.name.localeCompare(b.name,'de'):0));else if(mode==='recent')n=date(b).localeCompare(date(a));else if(mode==='old')n=date(a).localeCompare(date(b));else if(mode==='new')n=b.id-a.id;return n||manual(a,b)})};
const sortGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20V4m-4 4 4-4 4 4M17 4v16m-4-4 4 4 4-4"/></svg>';
const compactSortRows=(action,mode,category=false,archive=false)=>{const label=k=>allSortOptions().find(x=>x[0]===k)[1],row=(k,text,active=mode===k,direction='')=>`<button class="sortOption" data-action="${action}" data-mode="${k}" aria-label="${label(k)}" aria-pressed="${active}"><span>${text}</span>${direction?`<span class="sortDirection">${direction}</span>`:''}</button>`;return `<div class="sortManualRow">${row('manual',uiText('Individuell','Custom'))}<button class="sortEdit" data-action="${archive?'vaultOrder':category?'categorySortEdit':'allSortEdit'}">${uiText('Reihenfolge ändern','Edit order')}</button></div>`+row(mode==='az'?'za':'az',uiText('Alphabetisch','Alphabetical'),['az','za'].includes(mode),mode==='za'?'Z–A':'A–Z')+(category||simpleMode()?'':row(mode==='recent'?'old':'recent',uiText('Zuletzt trainiert','Last trained'),['recent','old'].includes(mode),mode==='old'?uiText('Alt–Neu','Old–New'):uiText('Neu–Alt','New–Old')))+row('new',label('new'))+`<button class="filterCollapse sortCollapse" data-action="${archive?'vaultClose':category?'categorySortToggle':'closeAllSort'}" aria-label="${uiText('Sortierung zuklappen','Collapse sorting')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button>`};
const allSortMenu=()=>state.allSortOpen?`<div class="panel allSortMenu">${compactSortRows('allSortSelect',allSortMode())}</div>`:'';
const hasStudioFilter=()=>filterGyms75().length-1>0;

const universalGym='Studioübergreifend';
const defaultStudio=()=>db.studios.includes(db.defaultStudio)?db.defaultStudio:universalGym;
function selectDefaultStudio(name){
 if((name!==universalGym&&!db.studios.includes(name))||defaultStudio()===name)return;
 const old=db.defaultStudio;db.defaultStudio=name;
 if(!save()){if(old===undefined)delete db.defaultStudio;else db.defaultStudio=old;}
}
let listGyms=[],training75=null;
function toggleGym(name){
 const before=focus.studios;
 let next=toggle(before,name);
 if(name!==universalGym){
  if(!before.length)next.push(universalGym);
  else if(next.length===1&&next[0]===universalGym)next=[];
 }
 focus.studios=next
}
const studioMatch=(d,selection)=>!selection.length||selection.includes(d.studio);
const listGymFilter=()=>hasStudioFilter()?listGyms:[];
const visibleVariant=d=>!archived75(d.studio)&&!d.archived&&!card(d.card)?.archived&&(!inSmart()||available(d))&&studioMatch(d,listGymFilter());
const listFilterCount=()=>state.filters.length+listGymFilter().length+Number(!!(db.muscleRoles&&state.primaryOnly));
const filterKeyV2='gymcards-v2-session-filter';
let cachedFilterV2='';
function restoreFilterV2(){
 try{
  const f=JSON.parse(sessionStorage.getItem(filterKeyV2));if(!f)return;
  const valid=new Set(['muscles','plans'].flatMap(k=>db[k].map(n=>filterTag(k,n))));
  state.filters=f.tags.filter(t=>valid.has(t));listGyms=f.gyms.filter(n=>smartStudios().includes(n));state.primaryOnly=!!(db.muscleRoles&&f.primary)
 }catch{}
}
function keepFilterV2(){
 if(review75()){
 if(!training75){training75={tags:state.filters,gyms:listGyms,primary:state.primaryOnly};state.filters=[];listGyms=[];state.primaryOnly=false}
 return
 }
 if(training75){state.filters=training75.tags;listGyms=training75.gyms.filter(n=>!archived75(n));state.primaryOnly=training75.primary;training75=null}

 const v=JSON.stringify({tags:state.filters,gyms:listGyms,primary:state.primaryOnly});
 if(v===cachedFilterV2)return;
 try{sessionStorage.setItem(filterKeyV2,v);cachedFilterV2=v}catch{}
}
function clearSharedV2(){state.filters=[];listGyms=[];state.primaryOnly=false;deck48.peek=null}
function filteredCardsV2(cards,smartOnly=false){
 const gyms=listGymFilter(),ids=gyms.length?new Set(liveDevices().filter(d=>studioMatch(d,gyms)&&(!smartOnly||available(d))).map(d=>d.card)):null;
 return cards.filter(c=>(!ids||ids.has(c.id))&&matchesTags(c,state.filters,null))
}
const filteredJournalV2=()=>journal().filter(({c,d})=>matchesTags(c,state.filters,null)&&studioMatch(d,listGymFilter()));
function filterButtonV2(){
 const n=listFilterCount();
 return `<button class="v2filter" data-action="filterOpen" aria-label="Filter" aria-expanded="${!!state.filterOpen}">${glyph('filter')}${n?`<span class="focusFilterCount">${n}</span>`:''}</button>`
}
function gymTags(){
 if(!hasStudioFilter())return '';
 return `<div class="space"></div><div class="small muted">${uiText('Studios','Gyms')}</div><div class="tags">${filterGyms75().map(n=>`<button class="tag choose ${listGyms.includes(n)?'on':''}" data-action="focusTag" data-key="studios" data-name="${attr(n)}" aria-pressed="${listGyms.includes(n)}">${(archived75(n)?archiveIcon():'')+esc(studioLabel(n))}</button>`).join('')}</div>`
}
const focus={active:false,expanded:new Set(),get search(){return state.searchText},set search(value){state.searchText=value},searchOpen:false,hideDone:localStorage.getItem('gymcards-focus-hide-done')!=='false',open:false,get tags(){return state.filters},set tags(value){state.filters=value},get studios(){return listGymFilter()},set studios(values){listGyms=hasStudioFilter()?values:[]},drafts:new Map(),y:0,returnState:null};
const focusAvailable=()=>focus.active?state.screen==='focus':state.screen==='home'&&(state.tab==='all'||listScoped())&&!state.allSortDraft&&!state.menuOpen&&!state.confirm;
const focusScopeCards=()=>inSmart()?smartCards():liveCards().filter(c=>!listScoped()||c[key()].includes(state.category));
const focusScopeName=()=>listScoped()?categoryLabel(state.category,key()):uiText('Alle Übungen','All exercises');
const deck48={cards:false,current:null,chosen:null,order:[],metrics:[false,false,true],complete:false,review:false};
let active69=null,direct69=null,fresh69=null,last69=null,added69=new Set();let extras69=[],pending69=null;
function switchTraining(n){
 if(!n){extras69=[];added69.clear();direct69=fresh69=last69=pending69=null}
 if(!focusAvailable()||![-1,0,1].includes(n))return;
 if(n===(focus.active?deck48.cards?1:-1:0))return;
 closeValuePicker();

 if(!focus.active){focus.returnState={...state};focus.normalY=window.scrollY}
 focus.open=focus.searchOpen=false;focus.expanded.clear();active69=null;
 deck48.peek=null;deck48.cards=n===1;deck48.current=deck48.chosen=null;deck48.order=[];deck48.complete=deck48.review=false;
 focus.active=n!==0;
 if(n)workoutDay70=today();else clearWorkout70();
 if(n){
  state.menuOpen=false;state.screen='focus';state.confirm=null;state.notice='';state.noticeDeviceId=null;


 }else{
  resetTrainingSwaps();focusBuffers.clear();focus.drafts.clear();
  Object.assign(state,focus.returnState,{filters:state.filters,searchText:state.searchText,primaryOnly:state.primaryOnly,menuOpen:false});
  focus.returnState=null;
 }
 render();window.scrollTo(0,n?0:focus.normalY)
}
function focusSwitch(){
 const n=focus.active?deck48.cards?1:-1:0,disabled=focusAvailable()?'':'disabled';
 const names=[uiText('Stapelmodus','Focus mode'),uiText('Bearbeitungsmodus','Edit mode'),uiText('Kartenmodus','Card mode')];
 const icons=["<g stroke=\"currentColor\" stroke-width=\"1.75\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9.75\"/><path d=\"M12 2.25V5M12 19v2.75M2.25 12H5M19 12h2.75\"/><circle cx=\"12\" cy=\"12\" r=\"5.1\"/><circle cx=\"12\" cy=\"12\" r=\"1.55\" fill=\"currentColor\" stroke=\"none\"/></g>","<path stroke-width=\"1.85\" d=\"M3 5h.6M7 5h13M3 11h.6M7 11h5M3 17h.6M7 17h2 M18.8 10.1a1.9 1.9 0 0 1 2.7 2.7L14 20.3l-3.5.8.8-3.5Z\"/>","<g stroke=\"currentColor\" stroke-width=\"1.55\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5.2 6.4 2.35 7.8Q.9 8.5 1.65 10l5.1 10.1q.74 1.42 2.15.74l1.8-.9M9.6 16.4H8.2q-1.6 0-1.6-1.6V3.9q0-1.6 1.6-1.6h7.1q1.6 0 1.6 1.6v1.3\"/><rect x=\"12.2\" y=\"7.5\" width=\"10.1\" height=\"13.8\" rx=\"1.65\" transform=\"rotate(29 17.25 14.4) translate(-1.3 .4)\"/></g>"];
 return `<div class="gcModes" role="group" aria-label="${uiText('Trainingsmodus','Training mode')}" style="--slot:${n+1}">${icons.map((icon,i)=>`<button type="button" data-action="mode48" data-id="${i-1}" aria-label="${names[i]}" title="${names[i]}" aria-pressed="${n===i-1}" ${disabled}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg></button>`).join('')}</div>`
}
function recap48(ongoing=false){
 const entries=journal().filter(x=>x.h.date===today());
 const changes=entries.map(x=>{
  const delta=progress(x.h,priorFor(x.d,x.h));
  const parts=(historical(x.h)?delta:delta.slice(0,1)).map((s,i)=>s?(historical(x.h)?uiText('Satz ','Set ')+(i+1)+' · ':'')+s:'').filter(Boolean);
  return {...x,parts}
 }).filter(x=>x.parts.length);
 const numbers=[new Set(entries.map(x=>x.c.id)).size,changes.length,entries.reduce((s,x)=>s+(validSets(x.h.sets)?+x.h.sets:pastRows(x.h).length),0)];
 const labels=[uiText(numbers[0]===1?'Übung':'Übungen',numbers[0]===1?'exercise':'exercises'),uiText(numbers[1]===1?'Steigerung':'Steigerungen',numbers[1]===1?'increase':'increases'),uiText(numbers[2]===1?'Satz':'Sätze',numbers[2]===1?'set':'sets')];
 const entriesUI=(items,title)=>'<div class="panel"><strong>'+title+'</strong>'+ (items.length?items.map(({c,d,h,parts})=>`<div class="recRow48"><b>${esc(exerciseLabel(c))}</b><div class="small muted">${esc(variantLabel68(d))} · ${esc(studioLabel(d.studio))}</div><div class="status">${parts?parts.map(s=>'↗ '+esc(s)).join('<br>'):historical(h)?loggedPairs(h,priorFor(d,h)):formattedPair(h,unitOf(h))+historySets(h)}</div></div>`).join(''):'<p class="small muted">'+(items===entries?uiText('Heute noch keine Übungen aufgezeichnet.','No exercises recorded today.'):uiText('Heute keine Steigerungen aufgezeichnet.','No increases today.'))+'</p>')+'</div>';
 const open=ongoing?progressMetrics:deck48.metrics;
 return `<div class="recap48">${ongoing?'<h2 id="progressTitle" tabindex="-1" autofocus>'+uiText('Aktueller Trainingsstand','Workout so far')+'</h2>':'<div class="ok48">✓</div><h2>'+uiText('Training abgeschlossen','Workout complete')+'</h2>'}<div class="small muted">${new Date().toLocaleDateString(language==='de'?'de-AT':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
 <div class="panel nums48">${numbers.map((n,i)=>`<button data-action="metric48" data-id="${i}" aria-expanded="${open[i]}"><b>${n}</b>${labels[i]}${expandChevron(open[i])}</button>`).join('')}</div>
 ${open[0]?entriesUI(entries,uiText('Trainingseinträge','Workout entries')):''}
 ${open[1]?entriesUI(changes,uiText('Steigerungen','Increases')):''}
 ${open[2]?'<div class="panel recapLoad48">'+sessionChart(entries,today())+'</div>':''}
 ${ongoing?'<button class="btn" data-action="resume48">'+uiText('Training fortsetzen','Continue workout')+'</button>':'<button class="btn" data-action="mode48" data-id="0">'+uiText('Training beenden','Finish workout')+'</button>'}</div>`
}
// The first recording establishes the card position. Older entries lack a timestamp.
function dailyOrder(groups,done){
 const times=new Map(),day=today();
 for(const d of db.devices){
  const h=d.history.find(x=>x.date===day);
  if(h)times.set(d.card,Math.min(times.get(d.card)??Infinity,Number(h.recordedAt)||0));
 }
 const ids=[...groups.keys()];
 const finished=ids.filter(id=>done.has(id)).sort((a,b)=>(times.get(a)||0)-(times.get(b)||0));
 return [...ids.filter(id=>!done.has(id)),...finished];
}
const swapGlyph='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h14m-3-3 3 3-3 3M17 14H3m3-3-3 3 3 3"/></svg>';
function training48(groups,done,head,regular){
 const z=deck48,ids=dailyOrder(groups,done),finished=ids.length>0&&ids.every(id=>done.has(id));
 if(!finished){z.review=false;z.complete=false}
 if(finished&&(z.justRecorded||z.complete)&&!z.review&&!focus.open&&!focus.searchOpen){
  if(!z.complete){z.metrics=[false,false,true];sessionView.detail='';z.complete=true}
  z.justRecorded=false;return recap48()
 }
 z.justRecorded=false;
 z.order=ids;
 if(!z.cards){
 if(!ids.includes(active69)||focus.hideDone&&done.has(active69))active69=ids.find(id=>!focus.hideDone||!done.has(id))??null;
 return regular()
 }
 const visible=z.visible=ids.filter(id=>!focus.hideDone||!done.has(id));
 // A temporary page sits just before the open exercise the user came from.
 if(z.peek&&focus.hideDone&&z.current===z.peek.id&&done.has(z.current)&&groups.has(z.current)){
  visible.splice(Math.max(0,visible.indexOf(z.peek.resume)),0,z.current);
 }else z.peek=null;
 if(!visible.includes(z.current)){z.current=visible.find(id=>!done.has(id))??visible[0];z.chosen=null}
 const pos=visible.indexOf(z.current);
 const bar=visible.map(id=>`<i class="${done.has(id)?'finished ':''}${id===z.current?'current':''}"></i>`).join('');
 const pages=visible.map((id,i)=>deckPage48(id,groups.get(id),i)).join('');
  const arrow=(next,off)=>`<button data-action="turn48" data-id="${next?1:-1}" ${off?'disabled':''} aria-label="${next?uiText('Weiter','Next'):uiText('Zurück','Back')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${next?'M9 5l7 7-7 7':'M15 5l-7 7 7 7'}"/></svg></button>`;
 const selected=device(z.chosen);
 const recorded=selected&&focusRecorded(selected.history.find(h=>h.date===today()),focusValues(selected),selected);
 return head()+`<div class="bar48">${bar}</div></div>`+(ids.length?`<div class="deckSurface"><div id="rail48">${pages||'<div class="empty dayEmpty">'+uiText('Keine offenen Übungen für diesen Filter.','No open exercises for this filter.')+'</div>'}</div><div class="fixedValues58">${pages?editor48(selected):''}</div></div><div class="controls48"><button class="jump48 stackLaunch" data-action="stackList" aria-haspopup="dialog" aria-label="${uiText('Übungsliste','Exercise list')}"><svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 5h14M3 10h14M3 15h14"/></svg></button>${arrow(false,pos<=0)}${simpleMode()?'':`<button id="record48" data-action="record48" aria-label="${uiText('Aufzeichnen','Record')}" ${!selected||recorded?'disabled':''}>${recorded?'✓':'<i></i>'}</button>`}${arrow(true,pos>=visible.length-1)}<button class="jump48 swapLaunch" data-action="swapExercise" aria-haspopup="dialog" aria-label="${uiText('Alternative Übung','Alternative exercise')}" ${alternativesFor(z.current,ids,done).length?'':'disabled'}>${swapGlyph}</button></div>`:'<div class="deckSurface">'+uiText('<div class="empty">Keine passenden Übungen.</div>','<div class="empty">No matching exercises.</div>')+'</div>')+'</div>'
}
function noteMarker(d){return String(d.notes??'').trim()?' noted':''}
function deckPage48(id,variants,index){
 const c=card(id),z=deck48,active=z.current===id;
 const selected=variants.length===1?variants[0]:active&&(variants.find(d=>d.id===z.chosen)||!simpleMode()&&variants.find(d=>d.history.some(h=>h.date===today())));
 if(active)z.chosen=selected?.id||null;
 const choices=variants.map(d=>{
  const h=!simpleMode()&&d.history.find(h=>h.date===today());
  const gain=counter03(d);

  return `<div class="choice48 ${selected===d?'chosen':''}"><button class="hit48" data-action="pick48" data-id="${d.id}" aria-pressed="${selected===d}" aria-label="${attr(variantLabel68(d))}"></button>${photoThumb72(d)}<div class="desc48"><b>${esc(variantLabel68(d))}</b><small>${esc(studioLabel(d.studio))}</small>${h?'<div class="status focusCompleted">'+completedLabel(d,h)+'</div>':''}${gain?'<div class="status">'+esc(gain)+'</div>':''}</div>
 <div class="tools48"><button class="iconBtn" data-action="focusHistory" data-id="${d.id}" aria-label="${uiText('Historie','History')}">${glyph('history')}</button><button class="iconBtn${noteMarker(d)}" data-action="focusNotes" data-id="${d.id}" aria-label="${uiText('Notizen','Notes')}">${glyph('notes')}</button></div></div>`
 }).join('');
 return `<section class="page48" data-id="${id}" data-index="${index}" ${active?'':'inert'}><div class="frame58"><div class="list48"><div class="exercise48">${thumb(c.photo,false,true)}<div><div class="trainingName68"><strong>${esc(exerciseLabel(c))}</strong></div><div class="tags">${tags(c)}</div></div></div><div class="variantTitle48">${uiText('Varianten','Variants')}</div><div class="variants61">${choices}</div></div></div></section>`
}
function editor48(d){
 if(!d){
  const blank=label=>`<label>${label}<span class="valuePickerField"><input class="field" disabled placeholder="–" aria-label="${label}"><span class="valuePickerArrow" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12"><path d="M3 5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></span></label>`;
  return `<div class="panel focusEntry edit48 noChoice61"><div class="set48"><span class="choose61">${uiText('Variante auswählen','Select variant')}</span><span class="setsControl">– ${uiText('Sätze','sets')}</span></div><div class="focusControls">${blank(uiText('Gewicht','Weight')+' (kg)')}${blank(uiText('Wdh.','Reps'))}<div class="focusActions"><button type="button" disabled role="switch" aria-checked="false">${uiText('Steigerung vormerken','Increase next time')}<span class="focusTrack"><i></i></span></button></div></div></div>`;
 }
 const v=focusValues(d);
 const field=(k,label)=>`<label>${label}<input class="field" type="number" inputmode="${k==='weight'?'decimal':'numeric'}" step="${k==='weight'?'any':'1'}" min="${k==='weight'?0:1}" data-focus-id="${d.id}" data-focus-value="${k}" value="${attr(v[k])}"></label>`;
 return `<div class="panel focusEntry edit48" style="--editorRows62:${multi(d)?Math.min(3,setsOf(d)):1}"><div class="set48">${setsControl(d)}</div><div class="focusControls ${multi(d)?'perSetFocus':''}">${multi(d)?rowFields(d,'focus',undefined,true):field('weight',uiText('Gewicht','Weight')+' ('+unitOf(d)+')')+field('reps',uiText('Wdh.','Reps'))}<div class="focusActions"><button data-action="toggleNextPlanned" data-id="${d.id}" role="switch" aria-checked="${!!d.plannedNext}">${uiText('Steigerung vormerken','Increase next time')}<span class="focusTrack ${d.plannedNext?'on':''}"><i></i></span></button></div></div>${state.noticeDeviceId===d.id?'<div class="small muted">'+esc(translateNotice(state.notice))+'</div>':''}</div>`
}
function refreshRecord48(chosen=deck48.chosen){
 const b=$('record48');if(!b)return;
 const d=device(chosen);
 const done=d&&focusRecorded(d.history.find(h=>h.date===today()),focusValues(d),d);
 b.disabled=!d||!!done;b.innerHTML=done?'✓':'<i></i>'
}
function position48(index,total){return uiText('Übung ','Exercise ')+(index+1)+uiText(' von ',' of ')+total}
function center59(smooth=true){
 const list=document.querySelector('.page48:not([inert]) .variants61'),row=list?.querySelector('.choice48.chosen');
 if(!row)return;
 const box=list.getBoundingClientRect(),r=row.getBoundingClientRect(),vv=window.visualViewport;
 const top=Math.max(box.top,vv?.offsetTop||0),bottom=Math.min(box.bottom,vv?vv.offsetTop+vv.height:innerHeight);
 if(bottom<=top)return;
 const delta=r.height>bottom-top?r.top-top:(r.top+r.bottom-top-bottom)/2;
 const target=Math.max(0,Math.min(list.scrollHeight-list.clientHeight,list.scrollTop+delta));
 if(Math.abs(target-list.scrollTop)>1)list.scrollTo({top:target,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
}
let centerTimer59;
function queueCenter59(){
 if(!document.getElementById('rail48'))return;
 clearTimeout(centerTimer59);centerTimer59=setTimeout(()=>center59(),145);
}
window.visualViewport?.addEventListener('resize',queueCenter59);
window.visualViewport?.addEventListener('scroll',queueCenter59);
window.addEventListener('resize',queueCenter59);
for(const event of ['focusin','input','change','click'])document.addEventListener(event,e=>{
 if(e.target.closest?.('.fixedValues58,.valuePickerMenu'))queueCenter59()
},true);
function bindEditor60(fixed){
 fixed.cleanEditor60?.();
 fixed.querySelectorAll('.edit48,.deckSetRows48').forEach(box=>box.addEventListener('scroll',positionValuePicker,{passive:true}));
 const rows=fixed.querySelector('.deckSetRows48');
 if(!rows)return;
 fixed.cleanEditor60=bindScroll63(rows,false);
}
function bindScroll63(rows,variants){
 const wrap=document.createElement('div');wrap.className=variants?'variantScroll63':'setScroll60';
 rows.before(wrap);wrap.append(rows);
 const track=document.createElement('div');track.className='setScrollTrack60';track.hidden=true;
 track.setAttribute('role','scrollbar');track.setAttribute('aria-label',variants?uiText('Varianten scrollen','Scroll variants'):uiText('Sätze scrollen','Scroll sets'));track.setAttribute('aria-orientation','vertical');track.tabIndex=0;
 const thumb=document.createElement('div');thumb.className='setScrollThumb60';track.append(thumb);wrap.append(track);
 const max=()=>Math.max(0,rows.scrollHeight-rows.clientHeight);
 const update=()=>{
  if(!rows.isConnected)return;
  const overflow=rows.clientHeight>0&&max()>1;
  wrap.classList.toggle('hasScroll60',overflow);track.hidden=!overflow;
  if(!overflow)return;
  const h=track.clientHeight,size=Math.min(h,Math.max(18,h*rows.clientHeight/rows.scrollHeight));
  const fraction=Math.max(0,Math.min(1,rows.scrollTop/max()));
  thumb.style.height=size+'px';thumb.style.top=(h-size)*fraction+'px';
  track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(Math.round(100*fraction)));
 };
 let grab=0;
 const move=e=>{
  const h=track.clientHeight-thumb.offsetHeight;
  if(h>0)rows.scrollTop=(e.clientY-track.getBoundingClientRect().top-grab)/h*max()
 };
 track.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();const y=e.clientY-track.getBoundingClientRect().top;
  grab=y>=thumb.offsetTop&&y<=thumb.offsetTop+thumb.offsetHeight?y-thumb.offsetTop:thumb.offsetHeight/2;
  track.setPointerCapture(e.pointerId);move(e)
 });
 track.addEventListener('pointermove',e=>{if(track.hasPointerCapture(e.pointerId))move(e)});
 track.addEventListener('keydown',e=>{
  const delta={ArrowUp:-40,ArrowDown:40,PageUp:-rows.clientHeight,PageDown:rows.clientHeight,Home:-max(),End:max()}[e.key];
  if(delta!==undefined){e.preventDefault();rows.scrollTop+=delta}
 });
 rows.addEventListener('scroll',update,{passive:true});
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(update):null;observer?.observe(rows);
 if(!observer)window.addEventListener('resize',update);
 update();requestAnimationFrame(update);
 return ()=>{observer?.disconnect();window.removeEventListener('resize',update);rows.removeEventListener('scroll',update);if(variants)wrap.replaceWith(rows)};

}
// Keep native scrolling and snapping, but expose only the current card and its
// immediate neighbours to the scroll container. Rebase once the gesture settles.
function deckRange60(rail,pages,initial){
 let start=0,end=0,touching=false,timer=0,dead=false,observer;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scrollbars=new Map();
 function show(index){
  start=Math.max(0,index-1);end=Math.min(pages.length-1,index+1);
  pages.forEach((p,i)=>{p.hidden=i<start||i>end});
  for(const [p,clean] of scrollbars)if(p.hidden){clean();scrollbars.delete(p)}
  for(let i=start;i<=end;i++){
   const p=pages[i],rows=p.querySelector('.variants61');
   if(rows&&!scrollbars.has(p))scrollbars.set(p,bindScroll63(rows,true));
  }
  rail.scrollTo({left:(index-start)*rail.clientWidth,behavior:'instant'});
 }
 function index(){return Math.max(start,Math.min(end,start+Math.round(rail.scrollLeft/rail.clientWidth)))}
 show(initial);
 return {index,bind(current,preview,commit){
  const nativeEnd='onscrollend' in rail;
  // Follow the midpoint visually, without rebasing or committing the
  // exercise until the native snap has really settled.
  function follow(){
   if(dead||!rail.isConnected||!rail.clientWidth)return;
   preview(index(),Math.abs(rail.scrollLeft-(current()-start)*rail.clientWidth)>1);
  }
  function settle(){
   clearTimeout(timer);
   if(dead||touching||!rail.isConnected||!rail.clientWidth)return;
   const target=index(),left=(target-start)*rail.clientWidth;
   if(Math.abs(rail.scrollLeft-left)>1){
    if(!nativeEnd){rail.scrollTo({left,behavior:reduced()?'instant':'smooth'});schedule()}
    return
   }
   follow();
   const changed=target!==current();
   commit(target);
   if(changed&&rail.isConnected)show(current());
  }
  function schedule(){clearTimeout(timer);if(!touching)timer=setTimeout(settle,180)}
  rail.addEventListener('scroll',()=>{follow();schedule()},{passive:true});
  rail.addEventListener('scrollend',settle,{passive:true});
  rail.addEventListener('touchstart',()=>{touching=true;clearTimeout(timer);closeValuePicker()},{passive:true});
  function touchEnd(e){if(e.touches.length)return;touching=false;schedule()}
  rail.addEventListener('touchend',touchEnd,{passive:true});rail.addEventListener('touchcancel',touchEnd,{passive:true});
  rail.turn60=dir=>{
   if(touching||Math.abs(rail.scrollLeft-(current()-start)*rail.clientWidth)>1)return;
   const target=Math.max(start,Math.min(end,current()+dir));
   rail.scrollTo({left:(target-start)*rail.clientWidth,behavior:reduced()?'instant':'smooth'});schedule()
  };
  let width=rail.clientWidth;
  const resize=()=>{if(width!==rail.clientWidth){width=rail.clientWidth;show(current());preview(current(),false)}};
  if(typeof ResizeObserver==='function'){observer=new ResizeObserver(resize);observer.observe(rail)}else window.addEventListener('resize',resize);
  rail.clean60=()=>{dead=true;for(const clean of scrollbars.values())clean();scrollbars.clear();clearTimeout(timer);observer?.disconnect();window.removeEventListener('resize',resize)};
 }}
}

function keepScroll48(){
 $('rail48')?.clean60?.();
 document.querySelector('.fixedValues58')?.cleanEditor60?.();
 const page=document.querySelector('.page48:not([inert])');
 if(page)deck48.offset={id:+page.dataset.id,list:page.querySelector('.variants61').scrollTop,editor:document.querySelector('.fixedValues58 .edit48')?.scrollTop||0,sets:document.querySelector('.fixedValues58 .deckSetRows48')?.scrollTop||0,chosen:deck48.chosen};
 else if(!focus.active)deck48.offset=null;
}
function mountDeck48(){
 const rail=$('rail48');if(!rail)return;
 const z=deck48, pages=Array.from(rail.children),steps=document.querySelectorAll('.bar48 i');
 const count=document.querySelector('.focusResultCount'),prev=document.querySelector('[data-action=turn48][data-id="-1"]'),next=document.querySelector('[data-action=turn48][data-id="1"]');
 let index=pages.findIndex(p=>+p.dataset.id===z.current);
 if(index<0)return;
 const range=deckRange60(rail,pages,index);
 const page=pages[index],list=page.querySelector('.variants61'),edit=document.querySelector('.fixedValues58 .edit48');
 if(list&&z.offset?.id===z.current){
  list.scrollTop=z.offset.list;
  if(edit&&z.offset.chosen===z.chosen){edit.scrollTop=z.offset.editor;const sets=edit.querySelector('.deckSetRows48');if(sets)sets.scrollTop=z.offset.sets||0;}
 }
 bindEditor60(rail.nextElementSibling);requestAnimationFrame(()=>center59());
 let displayed=index,locked=false;
 const editorOffsets=new Map();
 const fixed=rail.nextElementSibling,controls=fixed.parentElement.nextElementSibling;
 const selectedId=i=>Number(pages[i].querySelector('.chosen .hit48')?.dataset.id)||null;
 const lock=moving=>{
  if(locked===moving)return;
  locked=moving;
  // No input or recording against a transient preview. The selected card
  // and its stored values have not changed yet.
  fixed.inert=moving;controls.inert=moving;
  rail.dataset.swiping64=moving?'true':'false';
 };
 const preview=(i,moving)=>{
  if(!rail.isConnected||!rail.clientWidth)return;
  lock(moving);
  if(i===displayed)return;
  closeValuePicker();
  if(fixed.contains(document.activeElement))document.activeElement.blur();
  editorOffsets.set(displayed,{chosen:selectedId(displayed),edit:fixed.querySelector('.edit48')?.scrollTop||0,sets:fixed.querySelector('.deckSetRows48')?.scrollTop||0});
  displayed=i;
  const page=pages[i],chosen=selectedId(i),selected=device(chosen);
  fixed.cleanEditor60?.();
  fixed.innerHTML=editor48(selected);
  installValuePickers(fixed);
  bindEditor60(fixed);
  const old=editorOffsets.get(i);
  if(old&&old.chosen===chosen){
   const edit=fixed.querySelector('.edit48'),sets=fixed.querySelector('.deckSetRows48');
   if(edit)edit.scrollTop=old.edit;
   if(sets)sets.scrollTop=old.sets;
  }
  count.textContent=position48(+page.dataset.index,steps.length);
  steps.forEach((s,j)=>s.classList.toggle('current',j===+page.dataset.index));
  prev.disabled=i===0;next.disabled=i===pages.length-1;
  refreshSwapButton(+page.dataset.id);
  refreshRecord48(chosen);
 };
 const commit=i=>{
  preview(i,false);
  editorOffsets.clear();
  if(i===index)return;
  const old=pages[index],page=pages[i];index=i;
  old.inert=true;page.inert=false;
  if(old.querySelectorAll('.choice48').length>1){
   old.querySelector('.chosen')?.classList.remove('chosen');
   old.querySelector('[aria-pressed=true].hit48')?.setAttribute('aria-pressed','false');
  }
  z.current=+page.dataset.id;z.chosen=selectedId(i);queueMicrotask(rememberWorkout70);
  if(z.peek&&z.current!==z.peek.id){z.peek=null;render();return}
  requestAnimationFrame(()=>center59());
 };
 range.bind(()=>index,preview,commit);
}
function afterRecorded48(d){
 noteRecording();
 if(!focus.active||state.screen!=='focus')return;
 if(!deck48.cards){
 const ids=deck48.order,i=ids.indexOf(d.card),done=completedTodayIds();
 active69=focus.hideDone?(ids.slice(i+1).concat(ids.slice(0,i)).find(id=>!done.has(id))??null):d.card;
 focus.expanded.delete(d.card)
 }
 deck48.justRecorded=true;
 if(deck48.peek){deck48.current=deck48.peek.resume;deck48.chosen=null;deck48.peek=null;return}
 if(deck48.cards){
  const z=deck48,i=z.order.indexOf(d.card);
  const completed=new Set(liveDevices().filter(x=>x.history.some(h=>h.date===today())).map(x=>x.card));
  z.current=z.order.slice(i+1).concat(z.order.slice(0,i)).find(k=>!completed.has(k))??d.card;
  z.chosen=null;state.notice='';state.noticeDeviceId=null
 }
 const completedIds=new Set(liveDevices().filter(x=>x.history.some(h=>h.date===today())).map(x=>x.card));
 if(deck48.cards||focusItems().every(x=>completedIds.has(x.card)))window.scrollTo(0,0)
}

const unusedHeader=()=>`<header class="focusHeader"><div class="gcLogo"><svg viewBox="208 207 608 490" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="23" stroke-linecap="butt" stroke-linejoin="round">    <path d="M372 304 269 338 Q232 350 245 384 L325 603 Q337 634 372 619"/>    <path d="M651 304 754 338 Q791 350 778 384 L698 603 Q686 634 651 619"/>  </g>  <rect x="379" y="246" width="265" height="412" rx="44" fill="currentColor"/>  <g fill="var(--bg)">    <path fill-rule="evenodd" d="M453 449 C433 427 424 407 431 384 C440 356 465 343 493 343 H531 C560 343 586 359 592 383 C599 407 589 431 569 448 L548 424 C561 409 565 395 557 384 C552 377 541 374 530 374 H494 C481 374 470 377 466 385 C459 397 465 411 475 423 Z"/>    <path d="M511.5 415 C458 415 416 453 416 499 C416 542 448 574 486 574 H537 C575 574 607 542 607 499 C607 453 565 415 511.5 415Z"/>  </g></svg></div>${focusSwitch()}${focus.active?(state.screen==='focus'?`<button class="v2add plusOnly69" aria-label="${uiText('Übungsaktionen','Exercise actions')}" data-action="addTraining69"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18M12 3v18"/></svg></button>`:'<span></span>'):uiText("<button class=\"menuBtn\" data-action=\"menu\" aria-label=\"Menü\" aria-expanded=\"","<button class=\"menuBtn\" data-action=\"menu\" aria-label=\"Menu\" aria-expanded=\"")+state.menuOpen+'">'+'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M3 6H21M3 12H21M3 18H21"/></svg>'+'</button>'}</header>`;
// Temporary replacements map the original slot to an exercise, never to a device.
const trainingSwaps=new Map();
let swapDialog=null;
function resetTrainingSwaps(){
 trainingSwaps.clear();
 swapDialog?.close();
}
function mainMuscles(c){
 return [...new Set(c.muscles.filter(m=>!isSecondary(c,m)))].sort();
}
function muscleMatch(primary,c){
 const other=mainMuscles(c);
 if(!primary.some(m=>other.includes(m)))return 0;
 return primary.length===other.length&&primary.every((m,i)=>m===other[i])?2:1;
}
function eligibleSwapDevices(){
 const byCard=new Map(),gyms=focus.studios,smartMode=inSmart();
 for(const d of liveDevices()){
  if(!studioMatch(d,gyms)||(smartMode&&!available(d)))continue;
  if(!byCard.has(d.card))byCard.set(d.card,[]);
  byCard.get(d.card).push(d);
 }
 return byCard;
}
function swapPool(order,done){
 const devices=eligibleSwapDevices(),blocked=new Set([...order,...done]);
 const omitted=inSmart()?new Set(liveCards().filter(c=>!assigned74(c)).map(c=>c.id)):null;
 const options=liveCards().filter(c=>!blocked.has(c.id)&&!omitted?.has(c.id)&&devices.has(c.id));
 return {devices,options};
}
function alternativesFor(id,order,done=completedTodayIds()){
 const current=card(id);
 if(!current||current.archived||done.has(id)||!order.includes(id))return [];
 const primary=mainMuscles(current);
 if(!primary.length)return [];
 const {devices,options}=swapPool(order,done);
 return options.map(c=>({exercise:c,devices:devices.get(c.id),rank:muscleMatch(primary,c)}))
 .filter(x=>x.rank)
 .sort((a,b)=>b.rank-a.rank||exerciseLabel(a.exercise).localeCompare(exerciseLabel(b.exercise),language));
}
function swapSlot(id){
 for(const [slot,target] of trainingSwaps)if(target===id)return slot;
 return id;
}
function substituteTrainingItems(items){
 if(!trainingSwaps.size)return items;
 const devices=eligibleSwapDevices(),out=[],seen=new Set(),done=completedTodayIds();
 const swaps=new Map();
 for(const [slot,target] of trainingSwaps){
  if(!card(slot)||done.has(slot)||!devices.has(target))continue;
  swaps.set(slot,target);
 }
 // Resolve each slot once, even when another slot now uses its former exercise.
 for(const d of items){
  const target=swaps.get(d.card)??d.card;
  if(seen.has(target))continue;
  seen.add(target);
  out.push(...devices.get(target));
 }
 return out;
}
function replaceForTraining(id,target){
 if(!muscleMatch(mainMuscles(card(id)),card(target)))return;
 const slot=swapSlot(id);
 for(const [key,value] of trainingSwaps)if(value===target)trainingSwaps.delete(key);
 if(slot===target)trainingSwaps.delete(slot);
 else trainingSwaps.set(slot,target);
 deck48.current=target;deck48.chosen=null;deck48.peek=null;deck48.offset=null;
 focus.expanded.delete(id);active69=target;
}
function refreshSwapButton(current=deck48.current){
 const b=document.querySelector('[data-action="swapExercise"]');
 if(b)b.disabled=!alternativesFor(current,deck48.order).length;
}
function openSwapDialog(id=deck48.current){
 const choices=alternativesFor(id,deck48.order);
 if(!choices.length||swapDialog)return;
 closeValuePicker();
 const t=uiText,source=card(id),dialog=document.createElement('dialog');
 swapDialog=dialog;
 const muscles=mainMuscles(source).map(m=>categoryLabel(m,'muscles')).join(', ');
 dialog.className='swapDialog';
 dialog.setAttribute('aria-labelledby','swapTitle');
 dialog.innerHTML=`<form method="dialog"><div class="row"><h2 class="grow" id="swapTitle">${t('Alternative wählen','Choose alternative')}</h2><button class="iconBtn" type="submit" aria-label="${t('Schließen','Close')}">×</button></div>
 <div class="swapFrom">${esc(t(source.name+' ersetzen','Replace '+source.name))}</div><div class="swapMuscles">${esc(muscles)}</div>
 <div class="swapOptions">${choices.map(({exercise:c})=>{
 return `<label class="swapOption"><span><strong>${esc(exerciseLabel(c))}</strong></span><input type="radio" name="alternative" value="${c.id}"></label>`;
 }).join('')}</div>
 <p>${t('Dein Trainingsplan bleibt unverändert.','Your workout plan stays unchanged.')}</p>
 <button type="button" class="btn full" disabled>${t('Nur heute ersetzen','Replace for today')}</button></form>`;
 const confirm=dialog.querySelector('.btn');
 dialog.addEventListener('change',()=>{confirm.disabled=!dialog.querySelector('input:checked')});
 confirm.addEventListener('click',()=>{
  const target=Number(dialog.querySelector('input:checked')?.value);
  if(!focus.active||state.screen!=='focus'||(deck48.cards&&deck48.current!==id)||!alternativesFor(id,deck48.order).some(x=>x.exercise.id===target)){
   dialog.close();render();return;
  }
  replaceForTraining(id,target);dialog.close();render();
 });
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 });
 dialog.addEventListener('close',()=>{dialog.remove();swapDialog=null},{once:true});
 document.body.append(dialog);dialog.showModal();
}
const focusItems=()=>{const cards=sortEntries(focusScopeCards().filter(c=>exerciseLabel(c).toLocaleLowerCase().includes(focus.search.trim().toLocaleLowerCase())&&matchesTags(c,focus.tags))),rank=new Map(cards.map((c,i)=>[c.id,i]));const variants=sortEntries(liveDevices().filter(d=>rank.has(d.card)&&(!inSmart()||available(d))&&studioMatch(d,focus.studios)),true);return substituteTrainingItems(variants.sort((a,b)=>rank.get(a.card)-rank.get(b.card)))};
const trainingValues=d=>{const v=d.trainingValues||last(d);return {weight:String(v?.weight??''),reps:String(v?.reps??'')}};
const focusValues=d=>focus.drafts.get(d.id)||trainingValues(d);
const focusRecorded=(h,v,d)=>multi(d)?!!h&&unitOf(d)===unitOf(h)&&sameRows(focusBuffers.get(d.id)||working(d),pastRows(h)):!!h&&!historical(h)&&unitOf(h)===unitOf(d)&&String(v.weight).trim()!==''&&String(v.reps).trim()!==''&&Number(v.weight)===h.weight&&Number(v.reps)===h.reps&&(!validSets(h.sets)||Number(h.sets)===setsOf(d));
const setCountLabel=n=>n+' '+uiText(n===1?'Satz':'Sätze',n===1?'set':'sets');
const setOptions=n=>Array.from({length:9},(_,i)=>i+1).map(x=>`<option value="${x}" ${x===n?'selected':''}>${setCountLabel(x)}</option>`).join('');
const setsControl=d=>`<span class="setsControl"><span aria-hidden="true">${setCountLabel(setsOf(d))} <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m3 6 5 5 5-5"/></svg></span><button type="button" class="pick58" data-action="sets58" data-id="${d.id}" aria-label="${setCountLabel(setsOf(d))}"></button></span>`;
const historySets=h=>validSets(h.sets)?`<span class="historySets"> · ${setCountLabel(Number(h.sets))}</span>`:'';
const focusEntry=d=>{const v=focusValues(d),h=!simpleMode()&&d.history.find(h=>h.date===today()),recorded=focusRecorded(h,v,d);return `<div class="focusEntry"><div class="row">${photoThumb72(d)}<div class="grow focusName"><div class="row"><strong class="grow">${esc(variantLabel68(d))}</strong><button class="iconBtn" data-action="focusHistory" data-id="${d.id}${uiText("\" aria-label=\"Historie\">","\" aria-label=\"History\">")}${glyph('history')}</button><button class="iconBtn${noteMarker(d)}" data-action="focusNotes" data-id="${d.id}${uiText("\" aria-label=\"Notizen\">","\" aria-label=\"Notes\">")}${glyph('notes')}</button></div><div class="small muted focusStudioSets"><span>${esc(studioLabel(d.studio))}</span>${setsControl(d)}</div>${h?`<div class="status tiny focusCompleted">${completedLabel(d,h)}</div>`:''}${simpleMode()?'':'<div class="status tiny">'+counter03(d)+'</div>'}${multi(d)?`</div></div><div class="focusControls perSetFocus">${rowFields(d,'focus')}`:`${uiText("</div></div><div class=\"focusControls\"><label>Gewicht (","</div></div><div class=\"focusControls\"><label>Weight (")}${unitOf(d)})<input class="field" inputmode="decimal" type="number" min="0" step="any" data-focus-id="${d.id}" data-focus-value="weight" value="${attr(v.weight)}${uiText("\"></label><label>Wdh.<input class=\"field\" inputmode=\"numeric\" type=\"number\" min=\"1\" step=\"1\" data-focus-id=\"","\"></label><label>Reps<input class=\"field\" inputmode=\"numeric\" type=\"number\" min=\"1\" step=\"1\" data-focus-id=\"")}${d.id}" data-focus-value="reps" value="${attr(v.reps)}"></label>`}<div class="focusActions">${simpleMode()?'':`<button data-action="focusRecord" data-id="${d.id}${uiText("\">Aufzeichnen<span class=\"focusRecord\">","\">Record<span class=\"focusRecord\">")}${recorded?'✓':'<i></i>'}</span></button>`}<button data-action="toggleNextPlanned" data-id="${d.id}" role="switch" aria-checked="${!!d.plannedNext}${uiText("\">Steigerung vormerken<span class=\"focusTrack ","\">Increase next time<span class=\"focusTrack ")}${d.plannedNext?'on':''}"><i></i></span></button></div></div>${state.noticeDeviceId===d.id?`<div class="small muted">${esc(translateNotice(state.notice))}</div>`:''}</div>`};
const expandChevron=open=>`<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${open?'m3 10 5-5 5 5':'m3 6 5 5 5-5'}"/></svg>`;
// The daily count covers the same entries as the workout recap, independent of filters.
function completedTodayIds(){
 if(db.simpleMode)return new Set();
 const day=today(),ids=new Set();
 for(const variants of [db.devices,db.pastVariants||[]]){
  for(const d of variants)if(d.history.some(h=>h.date===day))ids.add(d.card);
 }
 return ids;
}

function focusTitleRow(done){
 const title=inSmart()?smartLogo68:esc(focusScopeName()),count=listFilterCount();
 const status=uiText('Heute erledigt','Completed today')+': '+done;
 const filterOn=state.primaryOnly&&state.tab==='muscles'&&state.category;
 const name=listScoped()?`<button class="focusContextName" data-action="showPlanName" aria-haspopup="dialog">${title}</button>`:`<strong class="focusContextName">${title}</strong>`;
 return `<div class="focusContextRow compactFocus">${name}<div class="focusUtilities">
 ${deck48.cards?'':`<button data-action="focusSearchToggle" class="${focus.search.trim()?'filtered':''}" aria-expanded="${focus.searchOpen}" aria-label="${uiText('Suche','Search')}">${glyph('search')}</button>`}
 <button data-action="focusFilter" class="${!count&&filterOn?'filtered':''}" aria-expanded="${focus.open}" aria-label="${uiText('Filter','Filter')}">${glyph('filter')}${count?`<span class="focusFilterCount">${count}</span>`:''}</button>
 ${simpleMode()?'':`<button data-action="progress48" class="statusButton" aria-haspopup="dialog" aria-label="${uiText('Aktueller Trainingsstand','Workout so far')}, ${status}">${glyph('distribution')}${status}</button>`}</div></div>`;
}
const focusList=()=>{
 const items=focusItems(),scopeIds=new Set(focusScopeCards().map(c=>trainingSwaps.get(c.id)??c.id)),doneIds=completedTodayIds(),groups=new Map();
 function addVariant(d){
  if(!groups.has(d.card))groups.set(d.card,[]);
  const variants=groups.get(d.card);
  if(!variants.includes(d))variants.push(d);
 }
 items.forEach(addVariant);for(const d of liveDevices())if(added69.has(d.id)&&groups.has(d.card))addVariant(d);
 for(const {id,after} of extras69){
  const ds=liveDevices().filter(d=>d.card===id);
  if(!card(id)||card(id).archived)continue;
  const rows=[...groups].filter(([key])=>key!==id);
  const pos=rows.findIndex(([key])=>key===after);
  rows.splice(pos<0?rows.length:pos+1,0,[id,ds]);groups.clear();
  for(const [key,value] of rows)groups.set(key,value);
  scopeIds.add(id)
 }
 // Only include variants actually logged today outside the current filter.
 const day=today();
 for(const d of liveDevices())if(doneIds.has(d.card)&&d.history.some(h=>h.date===day))addVariant(d);
 let availableKeys;
 const groupUI=([id,variants])=>{
  availableKeys??=new Set(swapPool(deck48.order,doneIds).options.flatMap(mainMuscles));
  const open=focus.expanded.has(id),primary=mainMuscles(card(id));
  const canSwap=!doneIds.has(id)&&primary.some(m=>availableKeys.has(m));
  return `<div class="panel focusRows${active69===id?' activeExercise69':''}"><div class="focusExerciseTitle ${open?'expanded':''}"><button class="trainingToggle68" aria-label="${uiText('Varianten ein- oder ausklappen','Expand or collapse variants')}"  data-action="focusGroupToggle" data-id="${id}" aria-expanded="${open}"></button><button class="focusExerciseName" data-action="focusGroupToggle" data-id="${id}">${esc(exerciseLabel(card(id)))}${doneIds.has(id)?' <span class="dayTick">✓</span>':''}</button><button class="focusSwap" data-action="swapFocus" data-id="${id}" aria-label="${uiText('Alternative für','Alternative for')} ${attr(exerciseLabel(card(id)))}" aria-haspopup="dialog" ${canSwap?'':'disabled'}>${swapGlyph}</button><span class="small muted focusVariantCount">${variants.length} ${uiText(variants.length===1?'Variante':'Varianten',variants.length===1?'variant':'variants')}</span>${expandChevron(open)}</div>${open?variants.map(focusEntry).join(''):''}</div>`};const visible=[...groups].filter(([id])=>!focus.hideDone||!doneIds.has(id)),active=!!(focus.tags.length||focus.studios.length||focus.search.trim()),total=new Set(liveDevices().filter(d=>(scopeIds.has(d.card)||doneIds.has(d.card))).map(d=>d.card)).size,showRatio=active||visible.length!==total;const heading=()=>`<div class="focusList"><div class="sectionSticky">${focus.searchOpen?`<div class="exerciseSearchRow focusSearchPanel"><div class="searchField"><span>${glyph('search')}${uiText("</span><input id=\"focusSearch\" class=\"field\" type=\"search\" placeholder=\"Übung suchen\" value=\"","</span><input id=\"focusSearch\" class=\"field\" type=\"search\" placeholder=\"Search exercises\" value=\"")}${attr(focus.search)}"></div></div>`:''}${focus.open?`<div class="panel">${[[uiText("Muskelgruppen","Muscle groups"),db.muscles,'tags','muscles'],[uiText("Trainingspläne","Workout plans"),db.plans,'tags','plans'],[uiText("Studios","Gyms"),smartStudios(),'studios']].filter(([, ,k])=>k!=='studios'||hasStudioFilter()).map(([label,values,k,categoryKind])=>`<div class="formlabel${categoryKind==='muscles'?' roleHeading':''}"><span>${label}</span>${categoryKind==='muscles'?roleFilter():''}</div><div class="tags">${values.map(t=>`<button class="tag choose ${focus[k].includes(k==='studios'?t:filterTag(categoryKind,t))?'on':''}" data-action="focusTag" data-key="${k}" data-name="${attr(k==='studios'?t:filterTag(categoryKind,t))}">${esc(k==='studios'?studioLabel(t):categoryLabel(t,categoryKind))}</button>`).join('')}</div>`).join('')}${filterActions('focusReset','focusApplyFilters')}</div>`:''}${focusTitleRow(doneIds.size)}<div class="focusDoneRow"><span class="small muted focusResultCount ${active?'filteredCount':''}">${deck48.cards&&deck48.peek?uiText("Einzelansicht","Single exercise"):deck48.cards&&deck48.visible?.length?position48(deck48.visible.indexOf(deck48.current),deck48.visible.length):exerciseCountText(visible.length,total,showRatio)}</span>${simpleMode()?'':`<button class="focusHideDone" data-action="focusDoneToggle" role="switch" aria-checked="${focus.hideDone}"><span>${uiText('Erledigte Übungen ausblenden','Hide completed exercises')}</span><span class="focusTrack ${focus.hideDone?'on':''}"><i></i></span></button>`}</div>`;
 function focusSections(){
  const open=visible.filter(([id])=>!doneIds.has(id));
  const finished=focus.hideDone?[]:dailyOrder(groups,doneIds).filter(id=>doneIds.has(id)).map(id=>[id,groups.get(id)]);
  const section=(label,rows)=>rows.length?`<h3 class="dayHeading">${label}</h3>${rows.map(groupUI).join('')}`:'';
  return heading()+'</div><div class="trainingSurface">'+(visible.length?
   section(uiText('Heute erledigt','Completed today'),finished)+open.map(groupUI).join(''):
   '<div class="empty">'+uiText('Keine offenen Übungen für diesen Filter.','No open exercises for this filter.')+'</div>')+'</div></div>';
 }
 return training48(groups,doneIds,heading,focusSections);
};
function categoryIcon69(name){
 if(name==='biceps')return glyph(name);
 const drawing='<path d="M8.2 4.4H6.5A2.5 2.5 0 0 0 4 6.9v12A2.5 2.5 0 0 0 6.5 21.4h11a2.5 2.5 0 0 0 2.5-2.5v-12a2.5 2.5 0 0 0-2.5-2.5h-1.7"/><rect x="8.2" y="2.1" width="7.6" height="4.3" rx="1.7"/><path d="m8.3 13.4 2.5 2.5 5.1-5.3"/>';
 return '<svg class="glyph categoryIcon69" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+drawing+'</svg>'
}
const glyph=(name)=>{if(name==='biceps')return '<span class="muscleGlyph" aria-hidden="true"></span>';const shapes={gym:'<path d="M1.5 8 12 2l10.5 6"/><rect x="4" y="10.5" width="4" height="10.5" rx="1.3"/><rect x="16" y="10.5" width="4" height="10.5" rx="1.3"/><path d="M1.5 14v3.5M22.5 14v3.5M8 15.75h8"/>',backup:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 4 16 4 16 0v-13M4 12c0 4 16 4 16 0"/>',distribution:'<path stroke-width="3.6" d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5M19.7 15.6A8.5 8.5 0 0 1 6 18M4 14.9A8.5 8.5 0 0 1 8.3 4.35" stroke-linecap="butt"/>',archive:'<rect x="2" y="3" width="20" height="5" rx="1.5"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M9 12h6"/>',restore:'<path d="M4 10V4m0 6h6M4 10a8.6 8.6 0 1 1 .8 7"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/><circle cx="12" cy="12" r="7"/>',chart:'<rect x="4" y="13" width="3.5" height="7" rx="0.8" stroke-width="1.5"/><rect x="10.25" y="8.5" width="3.5" height="11.5" rx="0.8" stroke-width="1.5"/><rect x="16.5" y="4" width="3.5" height="16" rx="0.8" stroke-width="1.5"/>' ,filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',search:'<circle cx="10.8" cy="10.8" r="6.7"/><path d="m16 16 5 5"/>',grid:'<rect x="4" y="4" width="6" height="6" rx="1.7"/><rect x="14" y="4" width="6" height="6" rx="1.7"/><rect x="4" y="14" width="6" height="6" rx="1.7"/><rect x="14" y="14" width="6" height="6" rx="1.7"/>',biceps:'<image href="muscle-icon.png" x="1" y="1" width="22" height="22"/>',book:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1z"/><path d="M12 6v14"/>',menu:'<path d="M4 7h16M4 12h12M4 17h8"/>',dumbbell:'<path d="M3 9v6M6 6v12M9 8v8M15 8v8M18 6v12M21 9v6M3 12h18"/>',clipboard:'<rect x="5" y="5" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1"/><path d="M9 12h1m3 0h3M9 16h1m3 0h3"/>',upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',download:'<path d="M12 3v13m-5-5 5 5 5-5M4 20h16"/>',house:'<path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-7h6v7"/>',history:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',notes:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h6"/>',edit:'<path d="M4 20l4.5-1 11-11a2 2 0 0 0-3-3l-11 11L4 20zM14.5 7.5l3 3"/>'};return `<svg class="glyph" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]||''}</svg>`};
const nav=()=>`<div class="navTop"><div class="tabs">${[['all','grid',uiText("Alle Übungen","All exercises")],['plans','clipboard',uiText("Trainingspläne","Workout plans")],['muscles','biceps',uiText("Muskelgruppen","Muscle groups")],['log','book',uiText("Logbuch","Logbook")]].filter(([id])=>id!=='log'||!simpleMode()).map(([id,ico,name])=>`${id==='log'?'</div><div class="tabs">':''}<button class="tab ${state.tab===id?'active':''}" data-action="tab" data-id="${id}"><span>${id==='plans'||id==='muscles'?categoryIcon69(ico):glyph(ico)}</span>${id==='log'?'<b class="logCaption">'+name+'</b>':name}</button>`).join('')}</div></div>`;
const backGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
function pageBackBar(){if(state.screen==='about')return '';
 // These views already include navigation in their own sticky toolbar.
 if(state.screen.startsWith('smart')||['home','focus','assign','card','logPlan','archive'].includes(state.screen))return '';
 const title={
  cardForm:state.editing?uiText('Übung bearbeiten','Edit exercise'):uiText('Neue Übung','New exercise'),
  deviceForm:state.editing?uiText('Variante bearbeiten','Edit variant'):uiText('Neue Variante','New variant'),
  history:simpleMode()?uiText('Steigerungen','Increases'):uiText('Trainingsverlauf','Workout history'),
  notes:uiText('Notizen','Notes'),
  settings:uiText('Einstellungen','Settings'),
  past:uiText('Trainingsverlauf','Workout history'),studios:uiText('Studios verwalten','Manage gyms'),
  stats:uiText('Trainingsübersicht','Workout overview'),
  guide:uiText('Anleitung','User guide')
 }[state.screen];
 const exerciseTitle=['cardForm','deviceForm','history','past','notes'].includes(state.screen);
 return '<div class="sectionSticky pageBack'+(exerciseTitle?' exerciseHeading':'')+'">'+backUI()+(title?'<h1>'+esc(title)+'</h1>':'')+(state.screen==='studios'?studioField():'')+'</div>'
}
const backUI=()=>state.screen!=='home'?`<button class="back roundBack" data-action="back" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button>`:'';
let unfold74=false;
const menuUI=()=>{
 if(!state.menuOpen)return '';
 const studios=`<button data-action="studios">${glyph('gym')}${uiText('Studios verwalten','Manage gyms')}</button>`,settings=`<button data-action="settings">${glyph('settings')}${uiText('Einstellungen','Settings')}</button>`;

 const choices=`<div class="backupChoices"><button data-action="import">Import</button><button data-action="export">Export</button></div>`;
 return `<div class="mainMenu compactMenu styleB">
${settings}${studios}<div class="backupRow archiveMenuRow"><button data-action="vaultOpen">${archiveIcon()}${uiText('Archiv','Archive')}</button>${settingHelpButton('archiveInfo')}</div>
<div class="backupBlock74">
<button type="button" class="backupRow foldBackup74" aria-controls="backupDetails74" aria-expanded="${unfold74}" data-action="unfold74">${glyph('backup')}<span>Backup</span><svg width="18" height="18" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7 4 6 6-6 6"/></svg></button>
<div id="backupDetails74" ${unfold74?'':'hidden'}>
<div class="backupRow files74"><span>${uiText('Datei','File')}</span>${settingHelpButton('backupInfo')}${choices}</div>
${auto74.switchUI()}
${unitSwitch(uiText("Backup-Erinnerung","Backup reminder"),uiText("Aus","Off"),uiText("Ein","On"),reminder().enabled!==false,"backupSwitch")}
<button type="button" class="copies74" data-action="autoList74">${uiText('Sicherungen anzeigen','View backups')}<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
</div></div>
<button data-action="guide">${glyph('help')}${uiText('Anleitung','User guide')}</button>
<button data-action="about"><svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/></svg>${uiText('Über die App','About the app')}</button></div>`;
};
const isoWeekInfo=date=>{const d=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()));d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));const y=d.getUTCFullYear(),first=new Date(Date.UTC(y,0,1));return {year:y,week:Math.ceil((((d-first)/86400000)+1)/7)}};
const weekCount=y=>isoWeekInfo(new Date(Date.UTC(y,11,28))).week;
const statsUI=days=>{
 const t=uiText,open=statsView.overview;
 const subtitle=[t('Wochen','Weeks'),t('Monate','Months'),t('Jahre','Years')][['week','month','year'].indexOf(state.statsMode)]+(state.statsMode==='year'?'':' · '+state.statsYear);
 const filterCount=listFilterCount();
 const control=`<button class="focusRound ${filterCount||state.primaryOnly||state.statsFilterOpen?'selected':''}" data-action="statsFilterOpen" aria-expanded="${state.statsFilterOpen}" aria-label="${t('Filter','Filter')}">${glyph('filter')}${filterCount?'<span class="focusFilterCount">'+filterCount+'</span>':''}</button>`;
 const start='<section class="panel statsPanel">'+statsHeading('overview',t('Trainingsaktivität','Workout activity'),subtitle,control);
 if(!open)return start+'</section>';
 const mode=state.statsMode,year=state.statsYear,exerciseMetric=state.statsMetric==='exercises',setsMetric=state.statsMetric==='sets';
 const counts=new Map(),seen=new Set(),gains=[],gainMetric=false;

 if(exerciseMetric||setsMetric||gainMetric){for(const {c,h} of (gainMetric?gains:filteredJournalV2())){if(!/^\d{4}-\d{2}-\d{2}$/.test(h.date))continue;const unique=h.date+':'+c.id;if(exerciseMetric){if(seen.has(unique))continue;seen.add(unique)}else if(setsMetric&&!validSets(h.sets))continue;const w=isoWeekInfo(new Date(h.date+'T12:00:00Z'));const k=mode==='week'?w.year+'-'+w.week:mode==='month'?h.date.slice(0,7):h.date.slice(0,4);counts.set(k,(counts.get(k)||0)+(setsMetric?Number(h.sets):1))}}
 else {
 const visibleDays=days;
 for(const day of visibleDays){if(!/^\d{4}-\d{2}-\d{2}$/.test(day))continue;const w=isoWeekInfo(new Date(day+'T12:00:00Z'));const k=mode==='week'?w.year+'-'+w.week:mode==='month'?day.slice(0,7):day.slice(0,4);counts.set(k,(counts.get(k)||0)+1)}
 }
 const years=[...new Set([...days.concat(gainMetric?gains.map(x=>x.h.date):[]).map(d=>Number(d.slice(0,4))),new Date().getFullYear()])].filter(Number.isFinite).sort((a,b)=>a-b);const minYear=years[0]||year,maxYear=Math.max(years[years.length-1]||year,year);let items=[];
 if(mode==='week')items=Array.from({length:weekCount(year)},(_,i)=>({key:year+'-'+(i+1),label:uiText('KW ','W ')+(i+1),n:counts.get(year+'-'+(i+1))||0}));
 else if(mode==='month')items=Array.from({length:12},(_,i)=>({key:year+'-'+String(i+1).padStart(2,'0'),label:(language==='en'?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']:['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'])[i],n:counts.get(year+'-'+String(i+1).padStart(2,'0'))||0}));
 else items=Array.from({length:maxYear-minYear+1},(_,i)=>({key:String(minYear+i),label:String(minYear+i),n:counts.get(String(minYear+i))||0}));
 const max=Math.max(1,...items.map(x=>x.n)),selected=items.find(x=>x.key===state.statsSelected),unit=gainMetric?uiText('Steigerungen','Increases'):setsMetric?uiText("Sätze","Sets"):exerciseMetric?uiText("Übungen","Exercises"):uiText("Trainingstage","Workout days");
 const bars=items.map(x=>`<button class="statsBar" data-action="statsSelect" data-key="${attr(x.key)}" aria-label="${esc(x.label)}: ${x.n} ${unit}" aria-pressed="${state.statsSelected===x.key}"><span class="statsValue">${x.n}</span><span class="statsTrack"><span class="statsFill" style="height:${x.n?Math.max(3,100*x.n/max):0}%"></span></span><span class="statsLabel">${esc(x.label)}</span></button>`).join('');
 const filters=state.statsFilterOpen?`<div class="statsFilterInner"><div class="small muted roleHeading"><span>${uiText("Muskelgruppen","Muscle groups")}</span>${roleFilter(true)}</div><div class="tags">${db.muscles.map(t=>`<button class="tag choose ${state.filters.includes(filterTag('muscles',t))?'on':''}" data-action="statsFilter" data-name="${attr(filterTag('muscles',t))}">${esc(categoryLabel(t,'muscles'))}</button>`).join('')}${uiText("</div><div class=\"small muted\">Trainingspläne</div><div class=\"tags\">","</div><div class=\"small muted\">Workout plans</div><div class=\"tags\">")}${db.plans.map(t=>`<button class="tag choose ${state.filters.includes(filterTag('plans',t))?'on':''}" data-action="statsFilter" data-name="${attr(filterTag('plans',t))}">${esc(categoryLabel(t,'plans'))}</button>`).join('')}</div>${gymTags()}${filterActions('statsClearFilters','statsApplyFilters')}</div>`:'';
 return `${start}${filters}<div class="statsModes">${[['week',uiText("Wochen","Weeks")],['month',uiText("Monate","Months")],['year',uiText("Jahre","Years")]].map(([m,t])=>`<button class="${mode===m?'active':''}" data-action="statsMode" data-mode="${m}" aria-pressed="${mode===m}">${t}</button>`).join('')}</div><div class="statsMetrics">${[['trainings',uiText('# Trainings','# Workouts')],['exercises',uiText('# Übungen','# Exercises')],['sets',uiText('# Sätze','# Sets')]].map(([m,t])=>`<button data-action="statsMetric" data-metric="${m}" class="${state.statsMetric===m?'active':''}">${t}</button>`).join('')}</div><div class="statsScroll" id="statsScroll" role="region" aria-label="${t('Trainingsdiagramm, horizontal scrollbar','Workout chart, horizontally scrollable')}" tabindex="0"><div class="statsBars ${mode==='week'?'byWeek':mode==='month'?'byMonth':'byYear'}">${bars}</div></div><div class="statsPeriod">${mode==='year'?'':`<button class="focusRound" data-action="statsYear" data-delta="-1" aria-label="${t('Vorheriges Jahr','Previous year')}">${backGlyph()}</button>`}<div class="statsFoot">${selected?`<strong>${esc(selected.label)}: ${selected.n} ${unit}</strong>`:mode==='week'?uiText('← Wische, um alle Kalenderwochen zu sehen →','← Swipe to view all weeks →'):uiText("Tippe auf einen Balken für Details","Tap a bar for details")}</div>${mode==='year'?'':`<button class="focusRound forwardYear" data-action="statsYear" data-delta="1" aria-label="${t('Nächstes Jahr','Next year')}">${backGlyph()}</button>`}</div></section>`;
};
const sessionView={opened:new Set(),sort:1,detail:''};
function sessionRows(group){
 return db.muscles.map(m=>{
 const parts=group.filter(x=>x.c.muscles.includes(m)&&validSets(x.h.sets)).map(x=>({name:exerciseLabel(x.c),n:+x.h.sets,weight:roleWeight(x.c,m)}));
 const sum=w=>parts.reduce((s,p)=>s+(p.weight===w?p.n*w:0),0),a=sum(1),b=sum(.5);
 return {m,parts,a,b,total:a+b}
 }).filter(r=>r.total)
}
function sessionChart(group,day){
 const rows=sessionRows(group),t=uiText,fmt=x=>String(x).replace('.',language==='de'?',':'.');
 if(!rows.length)return '<div class="sessionChart small muted">'+t('Keine Sätze mit Muskelzuordnung','No sets with muscle assignments')+'</div>';
 const n=Math.max(...rows.map(r=>r.total)),split=rows.some(r=>r.b>0);
 const btn=(act,body,more='')=>'<button data-action="session'+act+'" data-date="'+day+'" '+more+'>'+body+'</button>';
 const heading='<div class="sessionTitle"><div><strong>'+t('Muskelgruppenbelastung','Muscle group volume')+'</strong><small>'+(split?t('Gewichtete Sätze','Weighted sets'):t('Sätze','Sets'))+'</small></div>'+btn('Sort',sortGlyph(),'class="focusRound" aria-label="'+t('Sortierung wechseln','Change order')+'"')+'</div>';
 const legend=split?'<div class="keySplit"><span>'+t('Hauptmuskel','Primary')+'</span><span>'+t('Nebenmuskel × 0,5','Secondary × 0.5')+'</span></div>':'';
 if(sessionView.sort)rows.sort((x,y)=>(y.total-x.total)*(sessionView.sort===1?1:-1));
 return '<section class="load sessionChart">'+heading+legend+rows.map(r=>{
 const expanded=sessionView.detail===day+r.m;
 const segment='<span style="width:'+100*r.a/r.total+'%"></span>'+(r.b?'<em style="width:'+100*r.b/r.total+'%"></em>':'');
 const bar='<span class="loadPlot"><b style="width:'+100*r.total/n+'%">'+segment+'</b></span>';
 const detail=expanded?'<div class="loadDetail">'+r.parts.map(p=>'<div><span>'+esc(p.name)+'</span><b>'+p.n+(p.weight===.5?' × '+fmt(.5)+' = '+fmt(p.n*.5):'')+'</b></div>').join('')+'<div>'+t('Gesamt','Total')+'<b>'+fmt(r.total)+'</b></div></div>':'';
 return btn('Row','<span>'+esc(categoryLabel(r.m,'muscles'))+'</span>'+bar+'<strong>'+fmt(r.total)+'</strong>','class="loadRow" data-name="'+attr(r.m)+'" aria-expanded="'+expanded+'"')+detail
 }).join('')+'</section>'
}
function sessionClick(a,el,refresh=render){
 const v=sessionView,d=el.dataset.date;
 if(a==='sessionToggle')v.opened.has(d)?v.opened.delete(d):v.opened.add(d);
 if(a==='sessionSort')v.sort=(v.sort+1)%3;
 if(a==='sessionRow')v.detail=v.detail===d+el.dataset.name?'':d+el.dataset.name;
 refresh()
}
const periodStateV2=new Map();
const unitCountV2=n=>n+' '+(n===1?uiText('Einheit','session'):uiText('Einheiten','sessions'));
function logDayV2(day,group){
 const count=new Set(group.map(x=>x.c.id)).size,open=state.expandedLogDays.includes(day),chartOpen=sessionView.opened.has(day),label=new Intl.DateTimeFormat(uiText('de-AT','en-GB'),{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(day+'T12:00:00'));return `<section class="logGroup"><div class="logDayHeader"><button class="logDayToggle" data-action="toggleLogDay" data-date="${attr(day)}" aria-expanded="${open}"><span class="logDayText"><strong>${esc(label)}</strong><small>${count} ${count===1?uiText('Übung','exercise'):uiText('Übungen','exercises')}</small></span><span class="logChevron">${expandChevron(open)}</span></button><button class="focusRound dayChart" data-action="sessionToggle" data-date="${attr(day)}" aria-expanded="${chartOpen}" aria-label="${uiText('Muskelgruppenbelastung','Muscle group volume')} · ${attr(label)}">${glyph('distribution')}</button><button class="focusRound dayPlan" data-action="logPlan" data-date="${attr(day)}" aria-label="${uiText('Trainingsplan anlegen','Create workout plan')}">${glyph('clipboard')}</button></div>${chartOpen?sessionChart(group,day):''}${open?`<div class="logDayEntries">${group.map(x=>`<button class="panel logEntry" ${logLink(x)}>${thumb(x.c.photo,true)}<span class="grow"><strong>${esc(exerciseLabel(x.c))}</strong><span class="small muted">${esc(variantLabel68(x.d))} · ${esc(studioLabel(x.d.studio))}</span>${historical(x.h)?loggedPairs(x.h,priorFor(x.d,x.h)):`<span class="status">${esc(x.h.weight)} ${unitOf(x.h)} × ${esc(x.h.reps)}${uiText(' Wdh.',' Reps')}${historySets(x.h)}</span>`}</span><span class="muted">›</span></button>`).join('')}</div>`:''}</section>`
}
function periodOpenV2(key){return periodStateV2.get(key)??today().startsWith(key)}
function logPeriodV2(key,label,n,content){
 const open=periodOpenV2(key);
 return `<button class="logPeriod ${key.length===4?'year':'month'}" data-action="logPeriod" data-period="${attr(key)}" aria-expanded="${open}">${esc(label)}<small>${unitCountV2(n)}</small>${expandChevron(open)}</button>`+(open?content():'')
}
function logbookUI(){
 const years=new Map(),days=new Map();
 for(const row of filteredJournalV2().sort((a,b)=>b.h.date.localeCompare(a.h.date)||exerciseLabel(a.c).localeCompare(exerciseLabel(b.c)))){
  const day=row.h.date,y=day.slice(0,4),m=day.slice(0,7);
  if(!days.has(day)){
   days.set(day,[]);
   if(!years.has(y))years.set(y,{months:new Map(),n:0});
   const year=years.get(y);year.n++;
   if(!year.months.has(m))year.months.set(m,[]);
   year.months.get(m).push(day)
  }
  days.get(day).push(row)
 }
 let html=`<div class="row small muted logFilterV2"><span class="grow">${unitCountV2(days.size)}</span>${filterButtonV2()}</div>${filtersUI()}`;
 if(!days.size)return html+'<div class="panel empty">'+(listFilterCount()?uiText('Keine passenden Einheiten.','No matching sessions.'):uiText('Noch keine Trainingseinheiten vorhanden.','No workouts yet.'))+'</div>';
 const format=new Intl.DateTimeFormat(uiText('de-AT','en-GB'),{month:'long'});
 for(const [y,year] of years)html+=logPeriodV2(y,y,year.n,()=>Array.from(year.months,([m,dates])=>
  logPeriodV2(m,format.format(new Date(m+'-01T12:00:00')),dates.length,()=>dates.map(d=>logDayV2(d,days.get(d))).join(''))).join(''));
 return html
}
const statsPageUI=()=>{const days=[...new Set(filteredJournalV2().map(x=>x.h.date))];return statsUI(days)+loadUI()};
const categoryMode=()=>['manual','az','za','new'].includes(db.categoryModes?.[key()])?db.categoryModes[key()]:'manual';
const categoryItems=()=>{const k=key(),mode=categoryMode(),a=[...db[k]],date=n=>liveDevices().filter(d=>card(d.card)?.[k].includes(n)).reduce((v,d)=>latestDate(d)>v?latestDate(d):v,'');return a.sort((x,y)=>mode==='az'||mode==='za'?(mode==='az'?1:-1)*categoryLabel(x,k).localeCompare(categoryLabel(y,k),language):mode==='recent'?date(y).localeCompare(date(x)):mode==='old'?date(x).localeCompare(date(y)):mode==='new'?(db.categoryCreated?.[k]?.[y]||0)-(db.categoryCreated?.[k]?.[x]||0):0)};
const categoryCanCreate=(name=state.categoryName)=>{const k=key(),n=String(name??'').trim().toLowerCase();return !!n&&!db[k].some(x=>x.toLowerCase()===n||categoryLabel(x,k).toLowerCase()===n)};
function manageActions(name,kind,swipe=false){
 const wrap=swipe?'categorySwipeActions':'categoryInline categoryManageInline';
 const action=(prefix,icon,label,extra='')=>`<button class="${swipe?'':'iconBtn'+extra}" data-action="${prefix+kind}" data-name="${attr(name)}" aria-label="${label}">${icon}${swipe?'<span>'+label+'</span>':''}</button>`;
 return `<div class="${wrap}">${action('rename',glyph('edit'),uiText('Bearbeiten','Edit'))}${action('delete',trashGlyph(),uiText('Löschen','Delete'),' categoryDelete')}</div>`
}
const categoryList=()=>{const k=key(),cards=filteredCardsV2(liveCards()),counts=new Map();
 for(const c of cards)for(const n of c[k])if(!(k==='muscles'&&db.muscleRoles&&state.primaryOnly&&isSecondary(c,n)))counts.set(n,(counts.get(n)||0)+1);
 const items=categoryItems().filter(n=>!listFilterCount()||state.manage||state.categorySortEditing||state.editingName||counts.has(n)),count=items.length+Number(k==='plans'&&smart().on),mode=categoryMode(),label=k==='muscles'?uiText('Muskelgruppe anlegen','Create muscle group'):uiText('Trainingsplan anlegen','Create workout plan');return `<div class="sectionSticky">${state.categorySortEditing?`<button class="back roundBack" data-action="categorySortDone" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button><div class="small muted">${uiText('Individuelle Reihenfolge anpassen','Edit custom order')}</div>`:`${state.editingName?`<div class="panel"><strong>${uiText('Kategorie umbenennen','Rename category')}</strong><div class="categoryCreateRow"><input id="categoryName" class="field" value="${attr(state.categoryName)}" placeholder="Name">${button(uiText('Speichern','Save'),'saveCategory')}${button(uiText('Abbrechen','Cancel'),'cancelCategory','secondary')}</div></div>`:``}${state.categorySortOpen&&!state.editingName?`<div class="panel categorySortPanel"><div class="allSortMenu">${compactSortRows('categorySort',mode,true)}</div></div>`:''}${sortStatus(count+' '+(k==='muscles'?uiText(items.length===1?'Muskelgruppe':'Muskelgruppen',items.length===1?'muscle group':'muscle groups'):uiText(count===1?'Trainingsplan':'Trainingspläne',count===1?'workout plan':'workout plans')),mode)}${filtersUI()}`}</div>${smartTile()}${items.map(n=>`<div class="categorySwipe" data-category-name="${attr(n)}" ${mode==='manual'?'data-exercise-drag':''} data-exercise-id="${attr(n)}">${manageActions(n,'Category',true)}<div class="panel row categorySwipeFront"><div class="grow cardtap row" data-action="category" data-name="${attr(n)}"><div class="thumb small categoryBadge69" style="width:54px;height:54px">${categoryIcon69(k==='muscles'?'biceps':'clipboard')}</div><div class="grow"><strong>${esc(categoryLabel(n,k))}</strong><div class="small muted">${counts.get(n)||0} ${exerciseCountLabel(counts.get(n)||0)}</div></div>${state.categorySortEditing||state.manage?'':'<span class="muted">›</span>'}</div>${state.categorySortEditing?`<div class="planArrow categoryInline ${state.categorySortEditing?'categoryReorder':'categoryManageInline'}">${state.categorySortEditing?`<button data-action="categoryMove" data-name="${attr(n)}" data-delta="-1" ${items.indexOf(n)===0?'disabled':''}>↑</button><button data-action="categoryMove" data-name="${attr(n)}" data-delta="1" ${items.indexOf(n)===items.length-1?'disabled':''}>↓</button>`:''}</div>`:state.manage?manageActions(n,'Category'):''}</div></div>`).join('')}`};
const clearFilterGlyph=()=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="10" fill="currentColor" fill-opacity=".09" stroke="none"/><path d="M3.5 4.8h12l-4.7 5.5v4.4H8.2v-4.4Z"/><circle cx="16.8" cy="16.8" r="4" fill="currentColor" stroke="none"/><path d="M15.2 15.2l3.2 3.2m0-3.2-3.2 3.2" stroke="var(--card)"/></svg>';
const variantFilter03=()=>'<svg aria-hidden="true" width="13" height="13" viewBox="2.5 3.5 18.5 17.5" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 4.8h12l-4.7 5.5v4.4H8.2v-4.4Z"/><circle cx="16.8" cy="16.8" r="4" fill="currentColor" stroke="none"/><path d="M15.2 15.2l3.2 3.2m0-3.2-3.2 3.2" stroke="var(--card)"/></svg>';
const filterActions=(reset,apply)=>{const selected=reset==='vaultClear'?vaultCount():listFilterCount();return `<div class="filterFooter"><button class="filterCollapse" data-action="${apply}" aria-label="${uiText('Filter zuklappen','Collapse filters')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button><button type="button" class="filterReset" data-action="${reset}" aria-label="${uiText('Filter löschen','Clear filters')}" ${selected||(reset==='vaultClear'?vault.filters.primary:reset==='statsClearFilters'?state.primaryOnly:state.primaryOnly)?'':'disabled'}>${clearFilterGlyph()}</button></div>`};
const filtersUI=()=>`<div class="filterContent ${state.filterOpen?'expanded':''}">${state.filterOpen?`<div class="panel"><div class="small muted roleHeading"><span>${uiText("Muskelgruppen","Muscle groups")}</span>${roleFilter()}</div><div class="tags">${db.muscles.map(t=>`<button class="tag choose ${state.filters.includes(filterTag('muscles',t))?'on':''}" data-action="filter" data-name="${attr(filterTag('muscles',t))}">${esc(categoryLabel(t,'muscles'))}</button>`).join('')}${uiText("</div><div class=\"space\"></div><div class=\"small muted\">Trainingspläne</div><div class=\"tags\">","</div><div class=\"space\"></div><div class=\"small muted\">Workout plans</div><div class=\"tags\">")}${db.plans.map(t=>`<button class="tag choose ${state.filters.includes(filterTag('plans',t))?'on':''}" data-action="filter" data-name="${attr(filterTag('plans',t))}">${esc(categoryLabel(t,'plans'))}</button>`).join('')}</div>${gymTags()}${filterActions('clearFilters','applyFilters')}</div>`:''}</div>`;
const exerciseCard=(c,index,count)=>`<div class="panel exercisePreview" data-exercise-id="${c.id}" ${canDragExercises()?'data-exercise-drag':''}><div class="row"><div class="row grow cardtap" ${state.allSortDraft?'':`data-action="openCard" data-id="${c.id}"`}>${thumb(c.photo)}<div class="grow"><div class="cardname">${esc(exerciseLabel(c))}</div><div class="tags">${tags(c)}</div></div>${!state.sorting&&!state.allSortDraft?'<span class="muted">›</span>':''}</div>${state.sorting||state.allSortDraft?`<div class="planArrow"><button data-action="${state.allSortDraft?'allSortMove':'movePlan'}" data-id="${c.id}" data-delta="-1" ${index===0?'disabled':''}>↑</button><button data-action="${state.allSortDraft?'allSortMove':'movePlan'}" data-id="${c.id}" data-delta="1" ${index===count-1?'disabled':''}>↓</button></div>`:''}</div>${!state.allSortDraft?`<span class="variantCount small muted">${liveDevices().filter(d=>d.card===c.id&&visibleVariant(d)).length} ${liveDevices().filter(d=>d.card===c.id&&visibleVariant(d)).length===1?uiText("Variante","variant"):uiText("Varianten","variants")}</span>`:''}</div>`;
const exerciseList=()=>{const inCat=scoped();const totalItems=liveCards().filter(c=>!inCat||c[key()].includes(state.category)),active=!!(listFilterCount()||(state.primaryOnly&&state.tab==='muscles'&&state.category)||state.searchText.trim());const matching=listGymFilter().length?new Set(liveDevices().filter(visibleVariant).map(d=>d.card)):null;let items=totalItems.filter(c=>(!matching||matching.has(c.id))&&exerciseLabel(c).toLocaleLowerCase().includes(state.searchText.trim().toLocaleLowerCase())&&matchesTags(c,state.filters));items=state.allSortDraft?state.allSortDraft.map(card).filter(Boolean):sortEntries(items);return `<div class="sectionSticky allExerciseHead${inCat?' scopedExerciseHead':''}">${state.allSortDraft?`${inCat?`<button class="back roundBack" data-action="${state.allSortDraft?'allSortCancel':'backCategory'}" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button><div class="scopedExerciseTitle"><h1>${esc(categoryLabel(state.category,key()))}</h1></div>`:`<button class="back roundBack" data-action="allSortCancel" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button>`}<div class="small muted">${uiText('Individuelle Reihenfolge anpassen','Edit custom order')}</div>`:`<div class="exerciseSearchRow compactAllActions">${inCat?`<button class="back roundBack" data-action="${state.allSortDraft?'allSortCancel':'backCategory'}" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button>`:''}<div class="searchField inlineSearchActions"><span aria-hidden="true">${glyph('search')}</span><input id="exerciseSearch" class="field" type="search" placeholder="${uiText('Übung suchen','Search exercises')}" aria-label="${uiText('Übung suchen','Search exercises')}" value="${attr(state.searchText)}">${state.searchText?`<button class="compactClearSearch" data-action="clearExerciseSearch" aria-label="${uiText('Suche löschen','Clear search')}">×</button>`:''}<button class="focusRound ${listFilterCount()||(state.primaryOnly&&state.tab==='muscles'&&state.category)?'selected':''}" data-action="filterOpen" aria-label="Filter" aria-expanded="${state.filterOpen}">${glyph('filter')}${listFilterCount()?`<span class="focusFilterCount">${listFilterCount()}</span>`:''}</button><button class="focusRound" data-action="allSortOpen" aria-label="${uiText('Sortieren','Sort')}" aria-expanded="${state.allSortOpen}">${sortGlyph()}</button></div>${inCat?`<button class="focusRound selected" data-action="assign" aria-label="${uiText('Übungen zuordnen','Assign exercises')}"><svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`:button(uiText('+Übung','＋ Exercise'),'newCard','addExercise')}</div>${inCat?`<div class="scopedExerciseTitle"><h1>${esc(categoryLabel(state.category,key()))}</h1></div>`:''}${sortStatus(exerciseCountText(items.length,totalItems.length,active),allSortMode(),active,true)}${allSortMenu()+filtersUI()}`}</div>${items.length?items.map((c,i)=>exerciseCard(c,i,items.length)).join(''):uiText('<div class="panel empty">Keine passenden Übungen.</div>','<div class="panel empty">No matching exercises.</div>')}`};
const assignChangesV2=new Map();
function assignmentRoleV2(c){
 return !c[key()].includes(state.category)?0:key()==='muscles'&&isSecondary(c,state.category)?2:1
}
function applyRoleV2(c,role){
 const k=key(),name=state.category;
 if(c[k].includes(name)!==!!role)c[k]=toggle(c[k],name);
 if(k==='muscles'&&secondaries(c).includes(name)!==(role===2))c.secondaryMuscles=toggle(secondaries(c),name)
}
function changeAssignmentV2(id){
 const initial=assignmentRoleV2(card(id)),next=((assignChangesV2.get(id)??initial)+1)%(key()==='muscles'&&db.muscleRoles?3:2);
 if(next===initial)assignChangesV2.delete(id);else assignChangesV2.set(id,next);
 render()
}
function exitAssignV2(commit,next){
 if(commit&&assignChangesV2.size){
  for(const [id,role] of assignChangesV2){
   const c=card(id);if(!c)continue;
   applyRoleV2(c,role);
   if(key()==='plans'){
    const order=(db.orders[state.category]||[]).filter(x=>x!==id);
    if(role)order.push(id);
    db.orders[state.category]=order
   }
  }
  if(!save())return
 }
 assignChangesV2.clear();state.screen='home';state.notice='';
 if(next)next();else{render();restoreScroll()}
}
function leaveAssignV2(next){
 if(!assignChangesV2.size)return exitAssignV2(false,next);
 if(document.querySelector('dialog[open]'))return;
 modal58(uiText('Zuordnungen übernehmen?','Apply assignments?'),'<p>'+uiText('Du hast die Zuordnung von Übungen geändert.','You changed exercise assignments.')+'</p>',[
  [uiText('Übernehmen','Apply'),()=>exitAssignV2(true,next)],
  [uiText('Verwerfen','Discard'),()=>exitAssignV2(false,next),'secondary']
 ])
}
let assignView72=0, visibleIds72=null;
function mark72(role){
 return '<span aria-hidden="true" class="mark72 r'+role+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="1" y="1" width="22" height="22" rx="6" stroke-width="1.35"/>'+(role?'<path d="M5.8 12.1 10 16.3 18.2 7.7" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>':'')+'</svg></span>'
}
function assignUI(){
 const roles=key()==='muscles'&&db.muscleRoles;
 const cards=liveCards().map(c=>{const copy={...c};if(assignChangesV2.has(c.id))applyRoleV2(copy,assignChangesV2.get(c.id));return copy});
 const assigned=cards.filter(c=>assignmentRoleV2(c)).length;
 const labels=[uiText('Alle','All'),uiText('Zugeordnet','Assigned'),uiText('Nicht zugeordnet','Unassigned')];
 const states=[labels[2],roles?uiText('Hauptmuskel','Primary'):labels[1],uiText('Nebenmuskel','Secondary')];
 if(assignView72 && !visibleIds72)visibleIds72=new Set(cards.filter(c=>!!assignmentRoleV2(c)===(assignView72===1)).map(c=>c.id));
 const visible=assignView72?cards.filter(c=>visibleIds72.has(c.id)):cards;
 const tabs=labels.map((v,i)=>'<button data-action="assignView72" data-id="'+i+'" aria-pressed="'+(assignView72===i)+'">'+v+'</button>').join('');
 const rows=visible.map(c=>{
  const role=assignmentRoleV2(c);
  return '<div class="panel row assignRow72">'+thumb(c.photo,true)+'<span class="grow"><strong>'+esc(exerciseLabel(c))+'</strong><span class="tags">'+tags(c)+'</span></span><button class="pick72" data-action="assignCard" data-id="'+c.id+'" aria-label="'+attr(exerciseLabel(c)+', '+states[role])+'">'+mark72(role)+'</button></div>'
 }).join('');
 const legend=roles?'<div class="legend72">'+[1,2].map(n=>'<span>'+mark72(n)+states[n]+'</span>').join('')+'</div>':'';
 return '<div class="sectionSticky assignSticky assign72"><div class="title72"><h1>'+esc(categoryLabel(state.category,key()))+'</h1><span>'+assigned+' / '+cards.length+'</span></div><div class="seg72" role="group" aria-label="'+uiText('Zuordnung','Assignment')+'">'+tabs+'</div>'+legend+'</div>'+(rows||'<div class="empty">'+uiText('Keine Übungen in dieser Auswahl.','No exercises in this view.')+'</div>')
}
function photoThumb72(d){
 return thumb(d.photo,false,true,true).replace('<div class="thumb','<div data-variant72="'+d.id+'" '+(d.photo?'':'role="button" tabindex="0" aria-label="'+uiText('Foto hinzufügen','Add photo')+'" ')+'class="thumb')
}
const iosVariant73=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function photoMenu72(id){
 const d=device(id);if(!d||!focus.active||state.screen!=='focus'||document.querySelector('dialog[open]'))return;
 const choose=camera=>{
  const el=document.createElement('input');el.type='file';el.accept='image/*';el.hidden=true;
  if(camera)el.setAttribute('capture','environment');
  document.body.append(el);
  el.oncancel=()=>el.remove();
  el.onchange=async()=>{
   const f=el.files?.[0];el.remove();if(!f)return;
   try{const photo=await downsize58(f);if(device(id)===d){d.photo=photo;save();render()}}
   catch{modal58(uiText('Foto nicht lesbar','Unable to open image'),'<p>'+uiText('Bitte wähle ein anderes Bild.','Please choose another image.')+'</p>',[])}
  };
  el.click()
 };

 const options=iosVariant73()?[[d.photo?uiText('Foto ersetzen','Replace photo'):uiText('Foto hinzufügen','Add photo'),()=>choose(false)]]:[[uiText('Kamera','Camera'),()=>choose(true)],[uiText('Mediathek','Photo library'),()=>choose(false),'secondary']];
 if(d.photo)options.push([uiText('Foto entfernen','Remove photo'),()=>modal58(uiText('Foto entfernen?','Remove photo?'),'<p>'+esc(variantLabel68(d))+'</p>',[[uiText('Entfernen','Remove'),()=>{d.photo=null;save();render()},'danger']]),'danger']);
 modal58(iosVariant73()?uiText('Variantenfoto','Variant photo'):d.photo?uiText('Foto ersetzen','Replace photo'):uiText('Foto hinzufügen','Add photo'),'<p class="muted">'+esc(variantLabel68(d))+'</p>',options)
}
let hold72=null,block72=0;
function cancel72(){clearTimeout(hold72?.timer);hold72=null}
window.addEventListener('pointerdown',e=>{
 cancel72();block72=0;
 const t=e.target.closest('[data-variant72]');if(!t||!e.isPrimary||e.button!==0)return;
 hold72={x:e.clientX,y:e.clientY,id:e.pointerId,timer:setTimeout(()=>{
  cancel72();if(!t.isConnected)return;block72=performance.now()+900;photoMenu72(+t.dataset.variant72)
 },520)}
},true);
window.addEventListener('pointermove',e=>{if(hold72&&Math.hypot(e.clientX-hold72.x,e.clientY-hold72.y)>10)cancel72()},true);
window.addEventListener('pointerup',cancel72,true);
for(const event of ['pointercancel','scroll','blur','pagehide'])window.addEventListener(event,cancel72,true);
for(const event of ['dragstart','contextmenu'])window.addEventListener(event,e=>{if(e.target.closest('[data-variant72]'))e.preventDefault()},true);
window.addEventListener('click',e=>{
 if(performance.now()<block72&&!e.target.matches?.('input[type="file"]')){e.preventDefault();e.stopImmediatePropagation();block72=0;return}
 const t=e.target.closest('[data-variant72].photoPlaceholder');
 if(t&&deck48.cards){e.stopImmediatePropagation();action('pick48',{dataset:{id:t.dataset.variant72}})}
},true);
window.addEventListener('keydown',e=>{
 const t=e.target.closest('[data-variant72]');if(!t||!['Enter',' '].includes(e.key))return;
 e.preventDefault();e.stopImmediatePropagation();photoMenu72(+t.dataset.variant72)
},true);
function studioCanSave(name=state.studioName){
 const n=name.trim().toLowerCase();
 return !!n&&!['Studioübergreifend','All gyms',...db.studios].some(x=>x!==state.editingName&&x.toLowerCase()===n)
}
function studioField(){
 const label=uiText('Studio anlegen','Add gym'),valid=studioCanSave();
 if(state.editingName)return `<div class="studioEditor"><strong>${uiText('Studio umbenennen','Rename gym')}</strong><div class="categoryCreateRow"><input class="field" id="studioName" aria-label="${uiText('Studioname','Gym name')}" value="${attr(state.studioName)}">${button(uiText('Speichern','Save'),'saveStudio')}${button(uiText('Abbrechen','Cancel'),'cancelStudio','secondary')}</div></div>`;
 return `<div class="exerciseSearchRow compactAllActions categoryDirectCreate studioEditor"><div class="searchField"><input id="studioName" class="field" value="${attr(state.studioName)}" placeholder="${label}" aria-label="${label}"><button type="button" class="focusRound categoryAddInside ${valid?'selected':''}" data-action="saveStudio" aria-label="${label}" ${valid?'':'disabled'}>${plusGlyph()}</button></div></div>`
}
function studioCount(s){
 const n=db.devices.filter(d=>d.studio===s).length;
 return n+' '+uiText(n===1?'Variante zugeordnet':'Varianten zugeordnet',n===1?'variant assigned':'variants assigned')
}
const standardStudioBadge=s=>defaultStudio()===s?'<span class="standardStudioBadge">'+uiText('Standard','Default')+'</span>':'';
const studioStar=s=>{const active=defaultStudio()===s,label=active?uiText('Standardstudio','Default gym'):uiText('Als Standard auswählen','Set as default');
 return `<button type="button" class="iconBtn studioStar" data-action="defaultStudio" data-name="${attr(s)}" aria-label="${attr(label+': '+s)}" aria-pressed="${active}" title="${attr(label)}"><svg class="glyph" viewBox="0 0 24 24" fill="${active?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.7 6.3.9-4.55 4.45 1.08 6.3L12 17.18l-5.63 2.97 1.08-6.3L2.9 9.4l6.3-.9Z"/></svg></button>`};
const studiosUI=()=>`<div class="panel row"><div class="grow"><div class="studioTitleRow"><strong>🔒 ${esc(studioLabel(universalGym))}</strong>${standardStudioBadge(universalGym)}</div><div class="small muted">${uiText('Fester Eintrag, nicht bearbeitbar.','Fixed entry, cannot be edited.')}</div></div>${studioStar(universalGym)}</div>${gyms75().map(s=>`<div class="categorySwipe studioSwipe">${manageActions(s,'Studio',true)}<div class="panel row categorySwipeFront"><div class="grow"><div class="studioTitleRow"><strong>${esc(s)}</strong>${standardStudioBadge(s)}</div><div class="small muted">${studioCount(s)}</div></div><button class="formRound arch75" data-action="gymArchive75" data-name="${attr(s)}" aria-label="${uiText('Studio archivieren','Archive gym')}">${archiveIcon()}</button>${manageActions(s,'Studio')}${studioStar(s)}</div></div>`).join('')}`;
const plusGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const saveGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h14l4 4v14H3zM7 3v7h10V3M7 21v-7h10v7"/></svg>';
const trashGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg>';
const cameraGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4v15H3z"/><circle cx="12" cy="13" r="4"/></svg>';
const photoForm=(photo,target)=>`<div class="line compactFormLine"></div><div class="row compactPhotoRow">${thumb(photo,true,false,target==='device')}<div class="grow actions"><button class="btn secondary photoChooseBtn" data-action="photo:${target}">${cameraGlyph()}${uiText('Foto wählen','Choose photo')}</button>${photo?button(uiText('Entfernen','Remove'),'removePhoto:'+target,'danger'):''}</div></div><div class="line compactFormLine"></div>`;
const formActions=(target)=>`<div class="compactFormActions">${state.editing&&!draft69?`<button class="formRound deleteFormIcon" data-action="delete${target}" aria-label="${target==='Card'?uiText('Übung löschen','Delete exercise'):uiText('Variante löschen','Delete variant')}">${trashGlyph()}</button><button type="button" class="formRound" data-action="vaultStore" data-kind="${target==='Card'?'card':'device'}" data-id="${target==='Card'?state.cardId:state.deviceId}" aria-label="${uiText('Archivieren','Archive')}">${archiveIcon()}</button>${target==='Device'?`<button type="button" class="formRound" data-action="relocate74" aria-label="${uiText('Variante verschieben','Move variant')}" title="${uiText('Variante verschieben','Move variant')}"><svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9V4h7l3 3h8v13H3v-4M2 12h12m-4-4 4 4-4 4"/></svg></button>`:''}`:''}<button class="formRound formSaveIcon" data-action="save${target}" aria-label="${uiText('Speichern','Save')}">${saveGlyph()}</button></div>`;
const tagChooser=(label,k,selected)=>k==='muscles'&&db.muscleRoles?'<div class="formlabel">'+label+'</div><div class="tags">'+db.muscles.map(draftMuscle).join('')+'</div>'+roleLegend():`<div class="formlabel">${label}</div><div class="tags">${db[k].map(t=>`<button class="tag choose ${selected.includes(t)?'on':''}" data-action="draftTag" data-key="${k}" data-name="${attr(t)}">${esc(categoryLabel(t,k))}</button>`).join('')}</div>`;
const cardForm=()=>{const d=state.cardDraft;return `<div class="panel compactEditForm"><label class="formlabel" for="cardName">${uiText('Übungsname','Exercise name')}</label><input id="cardName" class="field" value="${attr(variantLabel68(d))}" placeholder="${uiText('z. B. Brustpresse','e.g. Chest press')}">${tagChooser(uiText('Muskelgruppen','Muscle groups'),'muscles',d.muscles)}${pending69?'':tagChooser(uiText('Trainingspläne','Workout plans'),'plans',d.plans)}${photoForm(d.photo,'card')}${formActions('Card')}</div>`};
const deviceForm=()=>{const d=state.deviceDraft;return `<div class="panel compactEditForm">${direct69?'<h3 style="margin:0 0 15px">'+esc(exerciseLabel(card(direct69)))+'</h3>':''}<label class="formlabel" for="deviceName">${uiText('Variantenname','Variant name')}</label><input id="deviceName" class="field" value="${attr(variantLabel68(d))}" placeholder="${uiText('Variantenname','Variant name')}"><label class="formlabel" for="deviceStudio">${uiText('Studio / Zuordnung','Gym / Assignment')}</label><select class="field" id="deviceStudio">${['Studioübergreifend',...gyms75()].map(s=>`<option value="${attr(s)}" ${d.studio===s?'selected':''}>${esc(studioLabel(s))}</option>`).join('')}</select><div class="weightOptions74">${unitSwitch(uiText('Gewichtseinheit','Weight unit'),'kg','lb',unitOf(d)==='lb','deviceUnit')}${assistSwitch74(d)}</div>${photoForm(d.photo,'device')}${formActions('Device')}</div>`};
const recordSymbol=done=>`<span class="focusRecord" aria-hidden="true">${done?'✓':'<i></i>'}</span>`;
const valueEditGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 6h7m4 0h7M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="12" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></svg>';
const deviceUI=d=>{const h=last(d),done=!simpleMode()&&d.history.some(x=>x.date===today()),editing=state.openLog===d.id,pending=!!d.plannedNext,v=trainingValues(d),recorded=focusRecorded(d.history.find(x=>x.date===today()),v,d);
const icon=(action,name,de,en)=>`<button class="iconBtn${action==='notes'?noteMarker(d):''}" title="${uiText(de,en)}" aria-label="${uiText(de,en)}" data-action="${action}" data-id="${d.id}">${glyph(name)}</button>`;
return `<div class="panel variantPanel"><div class="deviceTop"><div class="variantPhoto">${thumb(d.photo,true,true,true)}</div><div class="grow variantHeaderInfo"><div class="variantTitleRow"><div class="deviceName" title="${attr(variantLabel68(d))}">${esc(variantLabel68(d))}</div><div class="deviceIcons">${icon('history','history','Trainingsverlauf','Workout history')}${icon('notes','notes','Notizen','Notes')}${icon('editDevice','edit','Variante bearbeiten','Edit variant')}</div></div><div class="variantHeaderStatuses">${done?`<div class="status doneStatus">${completedLabel(d,d.history.find(x=>x.date===today()))}</div>`:''}${pending?`<div class="status variantPending">${uiText('↗ Steigerung vorgemerkt','↗ Increase planned')}</div>`:''}</div></div><div class="variantMetaRow"><div class="small muted variantLastWorkout">${simpleMode()?'':h?uiText('Letzte Einheit: ','Last workout: ')+dateFmt(h.date):uiText('Noch keine Einheit','No workout yet')}</div>${setsControl(d)}</div></div>
<div class="line variantLine"></div><div class="variantBottom">${multi(d)?setSummary(d):`<div class="variantValues"><div class="small muted">${uiText('Trainingswerte','Workout values')}</div><div class="variantWeight">${v.weight!==''||v.reps!==''?`${esc(v.weight||'–')} ${unitOf(d)} × ${esc(v.reps||'–')} ${uiText('Wdh.','Reps')}`:uiText('Noch keine Werte','No values yet')}</div><div class="status tiny variantIncrease">${counter03(d)}</div></div>`}<div class="variantActions focusActions variantControlPanel">${simpleMode()?'':`<button data-action="recordLog" data-id="${d.id}" aria-label="${uiText('Aufzeichnen','Record')}" ${recorded?'disabled':''}>${uiText('Aufzeichnen','Record')}${recordSymbol(recorded)}</button>`}<button data-action="toggleNextPlanned" data-id="${d.id}" role="switch" aria-checked="${pending}">${uiText('Steigerung vormerken','Increase next time')}<span class="focusTrack ${pending?'on':''}"><i></i></span></button><button data-action="openLog" data-id="${d.id}" aria-expanded="${editing}">${uiText('Werte ändern','Edit values')}<span class="focusRecord editValueRound">${valueEditGlyph()}</span></button></div></div>
${editing?`<div class="line compactInputLine"></div>${multi(d)?`<div class="variantInputRow multiInput">${rowFields(d,'card')}`:`<div class="grid2 variantInputRow"><div><label class="formlabel" for="logWeight">${uiText('Gewicht','Weight')} (${unitOf(d)})</label><input id="logWeight" class="field" type="number" min="0" step="any" inputmode="decimal" value="${attr(state.logWeight)}"></div><div><label class="formlabel" for="logReps">${uiText('Wdh.','Reps')}</label><input id="logReps" class="field" type="number" min="1" step="1" inputmode="numeric" value="${attr(state.logReps)}"></div>`}<div class="logSaveRow"><button class="formRound formSaveIcon" data-action="saveTrainingValues" aria-label="${uiText('Werte speichern','Save values')}">${saveGlyph()}</button></div></div>`:''}</div>${state.notice&&state.noticeDeviceId===d.id?`<div class="notice variantNotice" role="status">${esc(translateNotice(state.notice))}</div>`:''}`};
const cardUI=()=>{const c=card(state.cardId);if(!c)return uiText('<div class="empty">Übung nicht gefunden.</div>','<div class="empty">Exercise not found.</div>');const studios=['Studioübergreifend',...gyms75()];
const variants=liveDevices().filter(d=>d.card===c.id);
const shown=variants.filter(visibleVariant).length;
const reduced=listGymFilter().length>0&&shown<variants.length;
const studioReset=reduced?`<button class="cardStudioReset" data-action="clearCardStudios" aria-label="${uiText('Studiofilter entfernen','Clear gym filter')}">${variantFilter03()}</button>`:'';
const count=`<span class="cardVariantCount">${shown} ${uiText('von','of')} ${variants.length}</span>`;
return `<div class="panel cardDetailSummary"><div class="row">${thumb(c.photo)}<div class="grow"><div class="row cardDetailName"><div class="cardname grow">${esc(exerciseLabel(c))}</div><button class="iconBtn" data-action="editCard" aria-label="${uiText('Übung bearbeiten','Edit exercise')}">${glyph('edit')}</button></div><div class="tags">${tags(c)}</div></div></div></div><div class="sectionSticky cardDetailSticky cardDetailNav">${backUI()}<div class="variantsHeading"><h2>${uiText('Varianten','Variants')}</h2>${count}${studioReset}<span class="small muted compactCardName">${esc(exerciseLabel(c))}</span><button class="glassAdd03" data-label="${uiText('Variante','Variant')}" data-action="newDevice" aria-label="${uiText('Variante hinzufügen','Add variant')}"><svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div></div>${studios.map(s=>{const a=liveDevices().filter(d=>d.card===c.id&&d.studio===s&&visibleVariant(d));return a.length?`<div class="sectionLabel">${esc(studioLabel(s))}</div>${a.map(deviceUI).join('')}`:''}).join('')}${liveDevices().some(d=>d.card===c.id)&&listGymFilter().length&&!liveDevices().some(d=>d.card===c.id&&visibleVariant(d))?uiText('<div class="panel empty">Keine Variante für den aktuellen Studiofilter.</div>','<div class="panel empty">No variants match your gym filter.</div>'):liveDevices().every(d=>d.card!==c.id)?uiText('<div class="panel empty">Noch keine Varianten. Füge die erste Variante hinzu.</div>','<div class="panel empty">No variants yet. Add your first variant.</div>'):''}`};
const historyIncrease=(h,previous)=>progress(h,previous)[0];
function calendarTicks74(from,to){
 const day=86400000,span=(to-from)/day,a=new Date(from),b=new Date(to),ticks=[];
 const month=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
 const months=language==='de'?month:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 if(span<=42){
  const first=from-((a.getUTCDay()+6)%7)*day;
  for(let m=first;m<=to;m+=7*day){
   const x=(Math.max(m,from)+Math.min(m+6*day,to))/2;
   ticks.push({time:x,label:(language==='de'?'KW ':'W ')+isoWeekInfo(new Date(m)).week})
  }
 }else{
  const begin=a.getUTCFullYear()*12+a.getUTCMonth(),end=b.getUTCFullYear()*12+b.getUTCMonth();
  const stride=span<=191?1:span<=375?3:span<=730?6:12*Math.ceil((end-begin)/60);
  for(let m=Math.ceil(begin/stride)*stride;m<=end;m+=stride){
   const year=Math.floor(m/12),time=Date.UTC(year,m%12,1);
   if(time<from)continue;
   ticks.push({time,label:stride>=12?String(year):months[m%12]+(stride===6||stride===3&&m%12===0?' '+String(year).slice(-2):'')})
  }
 }
 return ticks
}
const chart74={open:false,metric:0,period:2};
function start74(day,period){
 if(period===5)return '';
 if(!period)return day.slice(0,4)+'-01-01';
 const [y,m,d]=day.split('-').map(Number),month=m-1-[0,1,3,6,12][period];
 return new Date(Date.UTC(y,month,Math.min(d,new Date(Date.UTC(y,month+1,0)).getUTCDate()))).toISOString().slice(0,10)
}
function historyChart74(d){
 if(simpleMode())return '';
 const t=uiText,{open,period}=chart74,unit=unitOf(d),start=start74(today(),period);
 const title='<div class="statsHead"><button type="button" class="statsFold" data-action="progress74" aria-expanded="'+open+'"><span class="trend74"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18M6 15l5-6 4 3 6-8"/></svg><strong>'+t('Fortschritt','Progress')+'</strong></span>'+expandChevron(open)+'</button></div>';
 const wrap=body=>'<section class="panel statsPanel progress74">'+title+body+'</section>';
 if(!open)return wrap('');
 const usable=d.history.flatMap(h=>pastRows(h).filter(usableRow));
 const assisted=!!d.assisted,bodyweight=!assisted&&usable.length>0&&usable.every(r=>Number(r.weight)===0);
 const metric=bodyweight&&chart74.metric===0?2:chart74.metric;
 const switches=(items,selected,action)=>items.map((s,i)=>bodyweight&&action==='metric74'&&i===0?'':'<button type="button" data-action="'+action+'" data-id="'+i+'" class="'+(selected===i?'active':'')+'" aria-pressed="'+(selected===i)+'">'+s+'</button>').join('');
 const modes='<div class="statsModes'+(bodyweight?' repsOnly74':'')+'">'+switches([assisted?t('Unterstützung','Assistance'):t('Gewicht','Weight'),t('Wdh.','Reps'),t('Volumen','Volume')],metric,'metric74')+'</div>';
 const ranges='<div class="statsMetrics ranges74">'+switches(['YTD','1M','3M','6M',t('1J','1Y'),t('Gesamt','All')],period,'period74')+'</div>';
 const entries=d.history.filter(h=>h.date>=start&&h.date<=today()).sort((a,b)=>a.date.localeCompare(b.date));
 const points=[];
 for(const h of entries){
  const rows=pastRows(h).filter(usableRow);
  if(!rows.length)continue;
  const factor=unitOf(h)===unit?1:unit==='kg'?0.45359237:1/0.45359237;
  const reps=rows.reduce((n,r)=>n+Number(r.reps),0);
  const samples=rows.map(r=>metric===0?Number(r.weight)*factor:Number(r.reps));
  const val=metric===2?(bodyweight||assisted?reps:rows.reduce((n,r)=>n+r.weight*r.reps,0)*factor):samples.reduce((a,b)=>a+b,0)/samples.length;
  points.push({val,low:metric===2?val:Math.min(...samples),high:metric===2?val:Math.max(...samples),day:h.date,time:Date.parse(h.date)})
 }
 if(!points.length)return wrap(modes+'<p class="muted small empty74">'+t('Keine Aufzeichnungen im gewählten Zeitraum.','No entries in this period.')+'</p>'+ranges);
 const fmt=v=>v.toLocaleString(language==='de'?'de-DE':'en-GB',{maximumFractionDigits:2}),inverted=metric===0&&assisted,u=metric===1||bodyweight||(assisted&&metric===2)?t('Wdh.','reps'):unit;
 const last=points.at(-1),first=points[0],values=points.flatMap(p=>[p.low,p.high]),lo=Math.min(...values),hi=Math.max(...values);
 const approximate=Math.max((hi-lo)/4,metric===1?1:0.5),scale=10**Math.floor(Math.log10(approximate));
 const step=[1,1.5,2,2.5,3,4,5,6,8,10,15].map(n=>n*scale).find(n=>Math.floor(lo/n)*n+4*n>=hi);
 const min=Math.max(0,Math.floor(lo/step)*step-(hi===lo?step*2:0)),left=Math.max(34,fmt(min+4*step).length*6.4+7),width=312-left,axisStart=start?Date.parse(start):first.time,axisEnd=Date.parse(today()),span=axisEnd-axisStart;
 const py=v=>inverted?18+(v-min)*28/step:130-(v-min)*28/step;
 let svg='';
 for(let i=0;i<5;i++){
 const y=py(min+i*step);
 svg+='<path d="M'+left+' '+y+'H312" stroke="var(--muted)" opacity=".26" stroke-dasharray="3 4"/><text x="'+(left-6)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(min+i*step)+'</text>';
 }
 let prevX=-100;
 for(const tick of calendarTicks74(axisStart,axisEnd)){
  const x=left+(span?(tick.time-axisStart)/span:0.5)*width;
  if(x-prevX<35)continue;
  svg+='<text x="'+x+'" y="151" text-anchor="middle">'+tick.label+'</text>';prevX=x
 }
 const coords=points.map(p=>[left+width*(span?(p.time-axisStart)/span:0.5),py(p.val)]);
 const band=points.some(p=>p.low!==p.high);
 if(band){
 // Standard entries have low === high === val, so the band meets the average line.
 const edge=k=>points.map((p,i)=>coords[i][0]+','+py(p[k]));
 const perimeter=edge('low').concat(edge('high').reverse());
 svg+='<path class="band74" d="M'+perimeter.join(' L')+'Z" fill="var(--accent-ink)" fill-opacity=".19" stroke="var(--accent-ink)" stroke-opacity=".38" stroke-width="'+(points.length===1?6:1)+'" stroke-linejoin="round"/>';
 }
 if(points.length>1)svg+='<path d="M'+coords.map(p=>p.join(',')).join(' L')+'" stroke="var(--accent-ink)" stroke-width="2.4" fill="none" stroke-linejoin="round"/>';
 const details=points.map((p,i)=>{
 const diff=Number((p.val-first.val).toFixed(2));
 const range=p.low===p.high?'':fmt(p.low)+'–'+fmt(p.high)+' '+u;
 const change=inverted&&diff!==0?fmt(Math.abs(diff))+' '+u+(diff<0?t(' weniger',' less'):t(' mehr',' more')):(diff>0?'+':'')+fmt(diff)+' '+u;
 return {x:coords[i][0],y:coords[i][1],range,value:(range?'Ø ':'')+fmt(p.val)+' '+u,date:dateFmt(p.day),delta:i?change:'',since:i?t('seit ','since ')+dateFmt(first.day):''}
 });
 svg+=coords.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(coords.length>50?1.6:3.1)+'" stroke="var(--card)" fill="var(--accent-ink)"/>').join('');
 const item=details.at(-1);
 const hint=metric===2?(bodyweight||assisted?t('Wiederholungen gesamt über alle Sätze','Total reps across all sets'):t('Summe aus Gewicht × Wdh. aller Sätze','Sum of weight × reps across all sets')):(inverted?t('Weniger Unterstützung liegt weiter oben.','Less assistance appears higher.'):'');
 const legend=band?'<div class="key74"><i></i>'+t('Durchschnitt','Average')+'<i></i>Min–Max</div>':'';
 return wrap(modes+'<div class="row summary74"><div><b>'+item.delta+'</b><span class="small muted">'+item.since+'</span></div><div><strong>'+item.value+'</strong><span class="small muted">'+item.date+'</span></div></div><div class="rangeRow74">'+legend+'<b>'+item.range+'</b></div><svg class="plot74" viewBox="0 0 334 160" tabindex="0" role="slider" aria-label="'+t('Training auswählen','Select workout')+'" aria-valuemin="1" aria-valuemax="'+points.length+'" aria-valuenow="'+points.length+'" aria-valuetext="'+item.date+' '+item.value+' '+item.range+'" data-points="'+attr(JSON.stringify(details))+'">'+svg+'<circle class="marker74" cx="'+item.x+'" cy="'+item.y+'" r="5" stroke="var(--accent-ink)" stroke-width="3" fill="var(--card)"/></svg>'+ranges+'<div class="small muted hint74">'+hint+'</div>')
}
function select74(e){
 const graph=e.target.closest?.('.plot74');if(!graph)return;
 const pts=JSON.parse(graph.dataset.points);let index=Number(graph.getAttribute('aria-valuenow'))-1;
 if(e.type==='keydown'){
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();index=Math.min(pts.length-1,Math.max(0,index+(e.key==='ArrowRight'?1:-1)))
 }else{
 if(e.type==='pointerdown')graph.setPointerCapture(e.pointerId);else if(!graph.hasPointerCapture(e.pointerId))return;
 const rect=graph.getBoundingClientRect(),x=(e.clientX-rect.left)*334/rect.width;
 index=pts.reduce((a,p,i)=>Math.abs(p.x-x)<Math.abs(pts[a].x-x)?i:a,0)
 }
 const p=pts[index],marker=graph.querySelector('.marker74');
 marker.setAttribute('cx',p.x);marker.setAttribute('cy',p.y);
 graph.setAttribute('aria-valuenow',index+1);graph.setAttribute('aria-valuetext',p.date+' '+p.value+' '+p.range);
 graph.previousElementSibling.querySelector('b').textContent=p.range;
 graph.previousElementSibling.previousElementSibling.querySelectorAll('strong,span,b').forEach((el,i)=>el.textContent=[p.delta,p.since,p.value,p.date][i])
}
for(const type of ['pointerdown','pointermove','keydown'])document.addEventListener(type,select74)

const historyUI=()=>{const d=device(state.deviceId);if(!d)return '';return `${uiText("<p class=\"muted small\">","<p class=\"muted small\">")}${esc(variantLabel68(d))} · ${esc(studioLabel(d.studio))}</p>${historyChart74(d)}${variantTimeline(d).map((h,i,entries)=>h.changed?changePanel(d,h):`<div class="panel"><div class="row"><div class="grow"><div class="small muted">${dateFmt(h.date)}</div>${historical(h)?loggedPairs(h,asPrior(entries[i+1])):`<strong>${h.weight} ${unitOf(h)} × ${h.reps}${uiText(' Wdh.',' Reps')}</strong>${historySets(h)}${historyIncrease(h,asPrior(entries[i+1]))?`<div class="status tiny">↗ ${esc(historyIncrease(h,asPrior(entries[i+1])))}</div>`:''}`}</div><button class="iconBtn" data-action="editHistory" data-date="${h.date}" aria-label="${uiText('Bearbeiten','Edit')}">${glyph('edit')}</button></div>${state.editDate===h.date?`${historical(h)?`<div class="line"></div>${rowFields(d,'history',h)}`:`${uiText("<div class=\"line\"></div><div class=\"small muted\">Datum kann nicht verändert werden.</div><div class=\"grid2\"><div><label class=\"formlabel\">Gewicht (","<div class=\"line\"></div><div class=\"small muted\">The date cannot be changed.</div><div class=\"grid2\"><div><label class=\"formlabel\">Weight (")}${unitOf(h)})</label><input id="logWeight" class="field" type="number" min="0" step="any" value="${attr(state.logWeight)}${uiText("\"></div><div><label class=\"formlabel\">Wdh.</label><input id=\"logReps\" class=\"field\" type=\"number\" min=\"1\" step=\"1\" value=\"","\"></div><div><label class=\"formlabel\">Reps</label><input id=\"logReps\" class=\"field\" type=\"number\" min=\"1\" step=\"1\" value=\"")}${attr(state.logReps)}${uiText("\"></div></div>","\"></div></div>")}`}<div style="height:15px"></div>${button(uiText("Änderungen speichern","Save changes"),'saveHistory','full')}<div class="space"></div>${button(uiText("Eintrag löschen","Delete entry"),'deleteHistory','danger full')}`:''}</div>`).join('')||uiText("<div class=\"panel empty\">Noch keine Einträge.</div>","<div class=\"panel empty\">No entries yet.</div>")}${simpleMode()?uiText('<p class="small muted">Hier siehst du deine Steigerungen im Simple Mode.</p>','<p class="small muted">Your Simple Mode increases appear here.</p>'):uiText("<p class=\"small muted\">Neue Einträge sind nur für heute möglich. Das Datum vorhandener Einträge bleibt unverändert.</p>","<p class=\"small muted\">New entries can only be recorded for today. Existing entry dates remain unchanged.</p>")}`};
const notesUI=()=>{const d=device(state.deviceId);return `${uiText("<p class=\"small muted\">","<p class=\"small muted\">")}${esc(variantLabel68(d))} · ${esc(studioLabel(d.studio))}${uiText("</p><div class=\"panel\"><textarea id=\"notes\" class=\"field\" rows=\"8\" placeholder=\"Notizen ...\">","</p><div class=\"panel\"><textarea id=\"notes\" class=\"field\" rows=\"8\" placeholder=\"Notes ...\">")}${esc(state.notes)}</textarea><div class="space"></div>${button(uiText("Notizen speichern","Save notes"),'saveNotes','full')}</div>`};
const validLog=()=>state.logWeight.trim()!==''&&state.logReps.trim()!==''&&Number.isFinite(Number(state.logWeight))&&Number(state.logWeight)>=0&&Number.isInteger(Number(state.logReps))&&Number(state.logReps)>0;
// Device-local reminder state stays out of backup files. Dates use the local calendar.
const reminderKey='gymcards-backup-reminder-v1';
let reminderDialog=null,reminderState={};
function reminder(){
 try{const saved=JSON.parse(localStorage.getItem(reminderKey));if(saved&&typeof saved==='object')reminderState=saved}catch{}
 return reminderState;
}
function updateReminder(changes){
 const next={...reminder(),...changes};
 try{localStorage.setItem(reminderKey,JSON.stringify(next))}catch{return false}
 reminderState=next;return true;
}
let backupGeneration=0;
function noteRecording(day=today()){
 const r=reminder();
 if(r.enabled!==false&&!r.pending)updateReminder({pending:day});
}
function finishReminder(){
 backupGeneration++;
 updateReminder({pending:null});
 if(reminderDialog?.open)reminderDialog.close();
}
function exportBackup(){
 let url;
 try{
  const blob=new Blob([JSON.stringify({app:'GymCards',exportedAt:new Date().toISOString(),data:db},null,2)],{type:'application/json'});
  url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.download='GymCards-Backup-'+today()+'.json';
  document.body.append(link);
  try{link.click()}finally{link.remove()}
 }catch{
  alert(uiText('Der Export konnte nicht gestartet werden. Bitte versuche es erneut.','The export could not start. Please try again.'));
  return false;
 }finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),30000)}
 // Browsers report the download request, not completion of the file save.
 updateReminder({exportDate:today()});finishReminder();return true;
}
function checkBackupReminder(){
 if(guideShown69)return;
 if(document.hidden||reminderDialog?.open)return;
 const r=reminder(),day=today();
 if(r.enabled===false||!r.pending||r.pending>=day||r.asked===day)return;
 const heading=uiText('Backup erstellen?','Create a backup?');
 const body=uiText('Deine Trainingsdaten haben sich geändert. Möchtest du jetzt ein vollständiges Backup exportieren?','Your training data has changed. Would you like to export a full backup now?');
 const dialog=document.createElement('dialog');
 if(typeof dialog.showModal!=='function'){
  updateReminder({asked:day});
  if(confirm(heading+' '+body))exportBackup();
  return;
 }
 dialog.className='backupPrompt';dialog.setAttribute('aria-labelledby','backupHeading');dialog.setAttribute('aria-describedby','backupText');
 dialog.innerHTML='<h2 id="backupHeading">'+heading+'</h2><p id="backupText">'+body+'</p><div class="actions"><button type="button" class="btn secondary" autofocus>'+uiText('Später','Later')+'</button><button type="button" class="btn">'+uiText('Backup exportieren','Export backup')+'</button></div>';
 const [later,download]=dialog.querySelectorAll('button');
 later.onclick=()=>dialog.close();
 download.onclick=exportBackup;
 dialog.onclose=()=>{if(reminder().pending&&today()!==day)updateReminder({asked:today()});dialog.remove();if(reminderDialog===dialog)reminderDialog=null};
 document.body.append(dialog);reminderDialog=dialog;
 dialog.showModal();updateReminder({asked:day});
}
document.addEventListener('visibilitychange',checkBackupReminder);
window.addEventListener('pageshow',checkBackupReminder);
window.addEventListener('storage',e=>{
 if(e.key===reminderKey&&reminderDialog?.open){
  const r=reminder();if(!r.pending||r.enabled===false)reminderDialog.close();
 }
});

const modal=()=>state.confirm?.kind==='archiving'?archivePrompt(state.confirm):state.confirm?`${uiText("<div class=\"modalBack\"><div class=\"modal\"><h2>⚠ Endgültig löschen?</h2><p>„","<div class=\"modalBack\"><div class=\"modal\"><h2>⚠ Permanently delete?</h2><p>„")}${esc(state.confirm.kind==='category'?categoryLabel(state.confirm.name,state.confirm.key):state.confirm.name)}${uiText("“ wirklich löschen?</p><p class=\"muted small hint\">","“ really delete?</p><p class=\"muted small hint\">")}${state.confirm.kind==='simpleChange'?uiText('Die aktuellen Trainingswerte bleiben erhalten.','Current training values will be kept.'):state.confirm.kind==='category'?uiText('Nur die Zuordnung wird entfernt. Übungen und Trainingsdaten bleiben erhalten.','Only the assignment is removed. Exercises and workout data are kept.'):state.confirm.kind==='card'?uiText("Alle Varianten, auch archivierte, und Notizen werden gelöscht. Trainingsverlauf und Statistiken bleiben erhalten.","All variants, including archived ones, and notes will be deleted. Workout records and statistics are kept."):state.confirm.kind==='device'?uiText("Notizen werden gelöscht. Trainingsverlauf und Statistiken bleiben erhalten.","Notes will be deleted. Workout records and statistics are kept."):uiText("Diese Aktion kann nicht rückgängig gemacht werden.","This action cannot be undone.")}</p><div class="actions">${button(uiText("Abbrechen","Cancel"),'cancelDelete','secondary')}${button(uiText("Löschen","Delete"),'confirmDelete','danger')}</div></div></div>`:'';
function updatePhotoOverlay(){const overlay=$('photoOverlay');if(!overlay)return;if(!state.zoomPhoto){overlay.hidden=true;overlay.innerHTML='';document.body.classList.remove('photoOpen');return}const shown=overlay.querySelector('img');
 if(!overlay.hidden&&shown&&shown.src===state.zoomPhoto)return;
 overlay.hidden=false;overlay.innerHTML=`${uiText("<div class=\"photoLightbox\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Gerätefoto in Großansicht\"><button type=\"button\" class=\"photoClose\" data-action=\"closeZoom\" aria-label=\"Bild schließen\">×</button><img decoding=\"sync\" src=\"","<div class=\"photoLightbox\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Full-size machine photo\"><button type=\"button\" class=\"photoClose\" data-action=\"closeZoom\" aria-label=\"Close image\">×</button><img decoding=\"sync\" src=\"")}${attr(state.zoomPhoto)}" alt="${uiText('Gerätefoto vollständig vergrößert','Full-size machine photo')}"></div>`;document.body.classList.add('photoOpen');overlay.querySelector('.photoClose').focus({preventScroll:true})}
$('photoOverlay').addEventListener('click',e=>{if(e.target.closest('[data-action="closeZoom"]')||e.target.classList.contains('photoLightbox')){state.zoomPhoto=null;updatePhotoOverlay()}});
function settingHelp(key){
 if(key==='autoSwitch74')return ['Auto-Backup',uiText('An Tagen mit Änderungen sichert GymCards deine Daten automatisch auf diesem Gerät. Die letzten sieben Tagessicherungen bleiben erhalten.\n\nDas Auto-Backup ersetzt keine externe Datensicherung.','GymCards saves changes automatically on this device. It keeps the last seven days with changes.\n\nAuto backup does not replace an external backup.')];
 if(key==='assistance74')return [uiText('Gewicht als Unterstützung','Weight as assistance'),uiText('Bei unterstützenden Geräten, wie einer Klimmzugmaschine, entspricht das eingestellte Gewicht der Unterstützung. Je weniger Unterstützung du benötigst, desto mehr Kraft bringst du selbst auf.','Enable this when the machine assists you. At the same rep count, less assistance means more effort.')]
 if(key==='designB')return [uiText('Modusauswahl','Mode selector'),'']
 if(key==='smartInfo')return ['Smart Training',uiText(`Smart Training erstellt dir automatisch einen Trainingsplan auf Basis deiner bisherigen Aufzeichnungen.

Je regelmäßiger du dein Training aufzeichnest, desto besser kann Smart Training deinen Trainingsplan auf dich abstimmen.

Dabei werden drei Faktoren berücksichtigt:

• Muskelbelastung – Welche Muskelgruppen wurden im Verhältnis zu deinen Prioritäten zu wenig trainiert?

• Muskelgruppen – Wie lange liegt das letzte Training der jeweiligen Muskelgruppe zurück?

• Übungen – Wie lange hast du die jeweilige Übung nicht mehr ausgeführt?

Für die Muskelbelastung zählen die Sätze der letzten 7, 14 oder 28 Tage. Übungen und Muskelgruppen, die du innerhalb dieses Zeitraums nicht trainiert hast, erhalten die höchste Bewertung für die Trainingspause.`,`Smart Training automatically creates a workout plan based on your training history.

The more consistently you log your workouts, the better Smart Training can tailor your plan to you.

It considers three factors:

• Training volume – Which muscle groups have you trained too little relative to your priorities?

• Muscle groups – How long has it been since you last trained each muscle group?

• Exercises – How long has it been since you last performed each exercise?

Training volume includes sets from the last 7, 14 or 28 days. Exercises and muscle groups you haven’t trained during this period receive the maximum score for time since last training.`)]
 if(key==='defaultSets')return [uiText('Standardsatzanzahl','Default sets'),uiText('Hier legst du fest, wie viele Sätze bei neuen Varianten voreingestellt sind. Bestehende Varianten bleiben unverändert. Tippe in einer Variante auf die Satzanzahl, um sie anzupassen oder einzelne Sätze zu erfassen.','Choose the default number of sets for new variants. Existing variants stay unchanged. Tap the set count in a variant to change it or record individual sets.')];
 if(key==='edgeV2')return [uiText('Zurück-Button','Back button'),uiText('Links oder rechts\nWähle die Bildschirmseite und ziehe den Button am Rand auf die gewünschte Höhe.\n\nAus\nDer Button wird ausgeblendet.\n\nDu kannst bei allen drei Einstellungen vom linken Bildschirmrand nach rechts wischen, um zurückzugehen.','Left or right\nChoose a side and drag the button along the edge to adjust its height.\n\nOff\nThe button is hidden.\n\nYou can always swipe right from the left edge to go back.')];
 if(key==='archiveInfo')return [uiText('Archiv','Archive'),uiText('Archiviere Übungen, Varianten oder Studios, die du aktuell nicht benötigst. Deine Trainingsdaten bleiben erhalten.\n\nIm Archiv kannst du sie jederzeit wiederherstellen. Ist die zugehörige Übung oder das Studio archiviert, stelle sie zuerst wieder her.','Archive exercises, variants or gyms you no longer use. Your training data is preserved.\n\nRestore archived items at any time. Restore the exercise and gym first if either is archived.')];
 if(key==='backupInfo'){
  const last=reminder().exportDate;
  return ['Backup',uiText('GymCards speichert deine Daten auf diesem Gerät. Sichere sie regelmäßig über „Export“ außerhalb der App, beispielsweise in deiner Cloud.\n\nEin Import ersetzt alle aktuellen Daten.','GymCards stores your data on this device. Use Export regularly to save a copy outside the app. Import replaces all current data.\n\nAfter recording a workout or changing training values in Simple Mode, reminders appear at most once a day starting the next day. Turn them off in Settings.')+'\n\n'+uiText('Letzter Export: ','Last export: ')+(last?dateFmt(last):uiText('Noch kein Export erfasst','No export recorded yet'))]
 }
 switch(key){
  case 'backupSwitch':return [uiText('Backup-Erinnerung','Backup reminder'),uiText('Nach einer Trainingsaufzeichnung oder einer Änderung deiner Daten erinnert dich GymCards ab dem nächsten Tag beim Öffnen der App an ein Backup. Die Erinnerung erscheint höchstens einmal täglich, bis du ein Backup exportierst.','After recording a workout or changing your data, GymCards reminds you to back up when you open the app starting the next day. The reminder appears at most once a day until you export a backup.')];
  case 'simpleSwitch':return ['Simple Mode',uiText('Du änderst nur deine Trainingswerte. Steigerungen bei Gewicht oder Wiederholungen erscheinen im Trainingsverlauf der Variante. Logbuch, Statistik und Smart Training pausieren und werden nach dem Beenden des Simple Mode wieder aktiviert.','Edit values without logging workouts. More weight or more reps at the same weight appear in history. The logbook, statistics and Smart Training pause. Your previous Smart Training setting returns when you turn this mode off.')];
  case 'modeHelp':{
   const intro=deck48.cards?uiText('Wische zwischen Übungen und wähle eine Variante. Die Liste unten öffnet den Stapel. Mit den Wechselpfeilen tauschst du die aktuelle Übung für dieses Training.','Swipe through exercises and select a variant. Open the stack with the list button. Use the swap arrows to replace this exercise for the current workout.'):uiText('Tippe auf einen Übungsnamen, um die Varianten aufzuklappen. Nutze Suche und Filter für die Auswahl. Die Wechselpfeile neben dem Namen tauschen die Übung für dieses Training.','Tap an exercise name to expand its variants. Search or filter the list. The arrows beside the name replace the exercise for this workout.');
   return [deck48.cards?uiText('Kartenmodus','Card mode'):uiText('Stapelmodus','Focus mode'),intro+' '+(simpleMode()?uiText('Im Simple Mode werden Werte direkt gespeichert. Nur Steigerungen erscheinen im Verlauf.','Simple Mode saves values directly. Only increases appear in history.'):uiText('Passe Gewicht und Wiederholungen an. Mit der roten Taste zeichnest du auf. Das Diagramm zeigt deinen Trainingsstand.','Adjust weight and reps. Tap the red button to record. The chart shows your progress.'))]
  }
  case 'focusPlanName':return [uiText('Vollständiger Name','Full name'),focusScopeName()];
  case 'smartPriority':return [screenLabels().smartPriority,uiText('Je höher die Priorität, desto stärker berücksichtigt Smart Training die Muskelgruppe bei der Übungsauswahl. Bei „Aus“ kann eine Übung trotzdem vorgeschlagen werden, wenn sie auch eine andere aktive Muskelgruppe trainiert.','A higher priority gives the muscle group more weight when choosing exercises. With “Off”, an exercise can still be suggested if it also trains another active muscle group.')];
  case 'smartDays':return [uiText('Berechnungszeitraum','Calculation period'),uiText('Smart Training berücksichtigt die Sätze und Trainingstage der letzten 7, 14 oder 28 Tage einschließlich heute. Ein kurzer Zeitraum reagiert schneller auf dein letztes Training. Ein längerer bezieht auch ältere Einheiten ein.','Smart Training considers sets and workout dates from the last 7, 14 or 28 days, including today. A shorter period responds faster to recent workouts. A longer one includes older sessions.')];
  case 'separateSets':return [uiText('Einzelne Sätze erfassen','Record individual sets'),uiText('Gilt für alle Varianten ohne eigene Einstellung. Unter „Sätze“ kannst du den Standard wieder übernehmen. Ab zwei Sätzen kannst du Gewicht und Wiederholungen für jeden Satz getrennt eintragen. Ist die Option aus, gelten dieselben Werte für alle Sätze.','Applies to variants without an override. For two or more sets, you can enter weight and reps for each set separately. When this is off, the same values apply to all sets.')];
  case 'smartSwitch':return ['Smart Training',uiText('Unter „Trainingspläne“ schlägt dir GymCards Übungen für heute vor. Dabei zählen deine letzten Trainingseinheiten, die Belastung der Muskelgruppen und deine Prioritäten.','Under “Workout plans”, GymCards suggests exercises for today based on your recent workouts, muscle group volume and priorities.')];
  case 'muscleRoles':return [uiText('Nebenmuskeln','Secondary muscles'),uiText('Tippe beim Bearbeiten einer Übung zweimal auf eine Muskelgruppe, um sie als Nebenmuskel zu markieren. Jeder Satz zählt für den Hauptmuskel voll und für den Nebenmuskel zur Hälfte.','When editing an exercise, tap a muscle group twice to mark it as secondary. Each set counts in full for a primary muscle and as half a set for a secondary muscle.')];
 }
}
function settingHelpButton(key){
 const info=settingHelp(key);
 if(!info)return '';
 return `<button type="button" class="settingInfo" data-action="settingInfo" data-name="${key}" aria-label="${attr(uiText('Information zu ','About ')+info[0])}" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="8"/><circle cx="10" cy="6.4" r="1" fill="currentColor" stroke="none"/><path d="M10 9v5" stroke-linecap="round"/></svg></button>`;
}
function designInfoB(dialog){
 dialog.classList.add('designInfoB')
 const preview=document.createElement('div')
 preview.id='settingHelpText'
 preview.innerHTML=[false,true].map(slider=>{
  const label=slider?uiText('V2 · Schieber','V2 · Slider'):uiText('V1 · Fächer','V1 · Fan')
  return '<figure><div inert aria-hidden="true">'+(slider?sliderB(0,true):fanButtonB(true))+'</div><figcaption>'+label+'</figcaption></figure>'
 }).join('')
 dialog.querySelector('p').replaceWith(preview)
}
function showSettingInfo(key){
 const info=settingHelp(key);
 if(!info)return;
 const dialog=document.createElement('dialog');
 dialog.className='settingHelp'+(key==='focusPlanName'?' planName':'');
 dialog.setAttribute('aria-labelledby','settingHelpTitle');
 dialog.setAttribute('aria-describedby','settingHelpText');
 dialog.innerHTML=`<h2 id="settingHelpTitle">${esc(info[0])}</h2><p id="settingHelpText">${esc(info[1])}</p><form method="dialog"><button class="btn" autofocus>OK</button></form>`;
 if(key==='designB')designInfoB(dialog);
 if(key==='smartInfo'){
  dialog.classList.add('smartHelp70');
  dialog.querySelector('button').removeAttribute('autofocus');
  const title=dialog.querySelector('h2');
  title.tabIndex=-1;title.setAttribute('autofocus','');
  dialog.querySelector('p').innerHTML=esc(info[1]).replace(/^• (.+?) – /gm,'• <strong>$1</strong> – ');
 }
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 });
 document.body.append(dialog);
 dialog.showModal();
 if(key==='smartInfo'){
  dialog.querySelector('h2').focus({preventScroll:true});
  dialog.querySelector('p').scrollTop=0;
 }
 if(key==='smartInfo'||key==='designB')dialog.scrollTop=0;
}
const unitSwitch=(label,left,right,on,action,disabled=false)=>`<div class="settingRow${action==='separateSets'?' setsFollow':''}"><span class="settingLabel">${label}${settingHelpButton(action)}${disabled?'<small class="muted">'+uiText('Im Simple Mode deaktiviert','Disabled in Simple Mode')+'</small>':''}</span><button type="button" class="settingSwitch" data-action="${action}" role="switch" aria-label="${label}: ${on?right:left}" aria-checked="${on}" ${disabled?'disabled':''}><span class="${!on?'selected':''}">${left}</span><span class="focusTrack ${on?'on':''}"><i></i></span><span class="${on?'selected':''}">${right}</span></button></div>`;
const settingsUI=()=>`<div class="panel settingsPanel">
${unitSwitch(uiText("Farbschema","Color scheme"),uiText("Dunkel","Dark"),uiText("Hell","Light"),theme==='pink','themeSwitch')}
${unitSwitch(uiText('Sprache','Language'),'DE','EN',language==='en','language')}
${unitSwitch(uiText('Modusauswahl','Mode selector'),'V1','V2',useB,'designB')}
<div class="settingRow edgeRow68"><span class="settingLabel">${uiText('Zurück-Button','Back button')}${settingHelpButton('edgeV2')}</span><div class="settingSwitch edgeOptions68" role="group" aria-label="${uiText('Zurück-Button','Back button')}">${['left','right','off'].map((k,i)=>`<button class="${edge68===k?'selected':''}" data-action="edgeV2" data-edge="${k}" aria-pressed="${edge68===k}">${[uiText('Links','Left'),uiText('Rechts','Right'),uiText('Aus','Off')][i]}</button>`).join('')}</div></div>

${unitSwitch(uiText("Gewichtseinheit","Weight unit"),'kg','lb',defaultUnit()==='lb','defaultUnit')}
<div class="settingRow"><span class="settingLabel">${uiText('Standardsatzanzahl','Default sets')}${settingHelpButton('defaultSets')}</span><select class="field defaultSetsSelect" id="defaultSets" aria-label="${uiText('Standardsatzanzahl','Default sets')}">${Array.from({length:9},(_,i)=>i+1).map(n=>`<option value="${n}" ${n===defaultSets()?'selected':''}>${n}</option>`).join('')}</select></div>
${globalSets58&&unitSwitch(uiText("Einzelne Sätze erfassen","Record individual sets"),uiText("Aus","Off"),uiText("Ein","On"),!!db.separateSets,"separateSets")||""}
${unitSwitch("Simple Mode",uiText("Aus","Off"),uiText("Ein","On"),simpleMode(),"simpleSwitch")}
${unitSwitch("Smart Training",uiText("Aus","Off"),uiText("Ein","On"),smart().on,"smartSwitch",simpleMode())}
${unitSwitch(uiText("Nebenmuskeln","Secondary muscles"),uiText("Aus","Off"),uiText("Ein","On"),!!db.muscleRoles,"muscleRoles")}
</div><div class="panel"><button class="btn danger full" data-action="reset58">${uiText('Trainingsaufzeichnungen zurücksetzen','Reset workout history')}</button><button class="btn danger full photoDelete" data-action="photoDelete">${uiText('Alle Fotos löschen','Delete all photos')}</button><button class="btn danger full photoDelete" data-action="resetAll68">${uiText('App vollständig zurücksetzen','Reset entire app')}</button></div>`;
let settingsReturn='home';

// Quick selection is independent of training storage and never records a workout.
let valuePicker=null, weightStep=0.25;
try{const n=Number(localStorage.getItem('gymcards-weight-step'));if([0.25,0.5,1].includes(n))weightStep=n}catch{}
function closeValuePicker(){if(!valuePicker)return;valuePicker.button.setAttribute('aria-expanded','false');valuePicker.menu.remove();valuePicker=null}
function fitTrainingInput(input){if(!input||!input.isConnected)return;input.style.fontSize='';const cs=getComputedStyle(input),base=parseFloat(cs.fontSize)||16,available=input.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-2;if(available<=0||!input.value)return;const ctx=document.createElement('canvas').getContext('2d');if(!ctx)return;ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${base}px ${cs.fontFamily}`;const width=ctx.measureText(input.value.replace('.',language==='en'?'.':',')).width;if(width>available)input.style.fontSize=Math.max(9,Math.floor(base*available/width*10)/10)+'px'}
function installValuePickers(root){
  const fields=root.querySelectorAll('[data-rowkey],'+(state.screen==='card'?'#logWeight,#logReps':state.screen==='focus'?'[data-focus-value]':'[data-no-picker]'));
  fields.forEach(input=>{
    const wrap=document.createElement('span');wrap.className='valuePickerField';input.before(wrap);wrap.append(input);
    const button=document.createElement('button');button.type='button';button.className='valuePickerArrow';button.setAttribute('aria-label',uiText("Wert auswählen","Select value"));button.setAttribute('aria-expanded','false');button.innerHTML='<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';wrap.append(button);
    button.addEventListener('click',()=>{if(valuePicker?.button===button){closeValuePicker();return}closeValuePicker();document.activeElement?.blur();openValuePicker(input,button,wrap)});
    input.addEventListener('focus',closeValuePicker);fitTrainingInput(input);
  });
}
function openValuePicker(input,button,wrap){
  const weight=input.id==='logWeight'||input.dataset.focusValue==='weight'||input.dataset.rowkey==='weight';
  const d=device(input.dataset.rowid||input.dataset.focusId||state.openLog);const stepKey='weightStep';let selectedStep=weight?([0.25,0.5,1].includes(d?.[stepKey])?d[stepKey]:weightStep):1;
  const menu=document.createElement('div');menu.className='valuePickerMenu';menu.setAttribute('role','group');menu.setAttribute('aria-label',weight?uiText('Gewicht auswählen','Select weight'):uiText('Wiederholungen auswählen','Select reps'));document.body.append(menu);valuePicker={menu,button,wrap};button.setAttribute('aria-expanded','true');
  const fmt=n=>weight?(language==='en'?n.toFixed(2):n.toFixed(2).replace('.',',')):String(n);
  const current=input.value===''?NaN:Number(input.value);const center=Number.isFinite(current)?Math.max(weight?0:1,current):weight?0:1;
  const steps=document.createElement('div');steps.className='valuePickerSteps';if(weight)menu.append(steps);
  const list=document.createElement('div');list.className='valuePickerList';menu.append(list);
  function fill(){
    const step=selectedStep;const min=weight?0:1;let lo=Math.max(min,Math.floor(center/step)*step-40*step),hi=Math.max(lo+80*step,Math.ceil(center/step)*step+40*step);
    list.replaceChildren();let nearest=null,dist=Infinity;
    function row(n){const b=document.createElement('button');b.type='button';b.className='valuePickerOption';b.textContent=fmt(n);if(n===current)b.classList.add('selected');b.addEventListener('click',()=>{input.value=String(n);input.dispatchEvent(new Event('input',{bubbles:true}));commitSimpleField(input);closeValuePicker()});return b}
    for(let n=lo;n<=hi;n+=step){const b=row(n);list.append(b);if(Math.abs(n-center)<dist){nearest=b;dist=Math.abs(n-center)}}
    list.onscroll=()=>{if(list.scrollTop<36&&lo>min){const old=list.scrollHeight;const frag=document.createDocumentFragment();const start=Math.max(min,lo-40*step);for(let n=start;n<lo;n+=step)frag.append(row(n));lo=start;list.prepend(frag);list.scrollTop+=list.scrollHeight-old}else if(list.scrollTop+list.clientHeight>=list.scrollHeight-36){for(let i=0;i<40;i++){hi+=step;list.append(row(hi))}}};
    if(weight){steps.replaceChildren();for(const n of [0.25,0.5,1]){const b=document.createElement('button');b.type='button';b.textContent=fmt(n);b.setAttribute('aria-pressed',String(n===selectedStep));b.onclick=()=>{selectedStep=n;if(d){d[stepKey]=n;save()}fill()};steps.append(b)}}
    positionValuePicker();if(nearest)list.scrollTop=nearest.offsetTop-list.offsetTop-(list.clientHeight-nearest.offsetHeight)/2;
  }
  fill();
}
function positionValuePicker(){if(!valuePicker)return;const {menu,wrap}=valuePicker;if(!wrap.isConnected){closeValuePicker();return}const r=wrap.getBoundingClientRect(),vv=window.visualViewport,vw=vv?.width||document.documentElement.clientWidth,vy=vv?.offsetTop||0,vh=vy+(vv?.height||window.innerHeight);const width=Math.min(vw-16,Math.max(r.width,menu.querySelector('.valuePickerSteps')?150:84));menu.style.width=width+'px';menu.style.left=Math.max(8,Math.min(r.left,vw-width-8))+'px';const below=vh-r.bottom-8,above=r.top-vy-8;const up=below<190&&above>below;const available=Math.max(60,up?above:below);menu.querySelector('.valuePickerList').style.maxHeight=Math.max(36,Math.min(216,available-(menu.querySelector('.valuePickerSteps')?48:10)))+'px';menu.style.top=(up?Math.max(vy+8,r.top-menu.offsetHeight-3):r.bottom+3)+'px'}
document.addEventListener('pointerdown',e=>{if(valuePicker&&!valuePicker.menu.contains(e.target)&&!valuePicker.wrap.contains(e.target))closeValuePicker()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeValuePicker()});
window.addEventListener('scroll',positionValuePicker,{passive:true});window.addEventListener('resize',()=>{positionValuePicker();document.querySelectorAll('.valuePickerField>.field').forEach(fitTrainingInput)});
const headerResize=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{
 for(const {target} of entries)if(target.isConnected)measureMainHeader(target);
}):null;
function measureMainHeader(header){
 $('app').style.setProperty('--main-header-height',header.getBoundingClientRect().height+'px')
}
// Anchor the dock to the actual visual viewport instead of the current page height.
let appViewport=null;
function measureAppViewport(){
 const root=document.documentElement,vv=window.visualViewport;
 const layoutHeight=window.innerHeight||root.clientHeight;
 const width=root.clientWidth||window.innerWidth;
 const useVisual=navigator.standalone!==true&&vv&&vv.height>0&&Math.abs((vv.scale||1)-1)<.01;
 const height=Math.round(useVisual?vv.height:layoutHeight);
 const bottom=Math.round(height+(useVisual?vv.offsetTop||0:0));
 if(!Number.isFinite(height)||height<=0)return;
 const editing=!!document.activeElement?.matches?.('#app input:not([type=file]):not([type=range]):not([type=checkbox]):not([type=radio]),#app textarea,#app select');
 // iOS's keyboard can shrink and pan the visual viewport temporarily. Don't
 // move the navigation above it or change the full-page minimum height.
 if(appViewport&&Math.abs(width-appViewport.width)<2&&appViewport.height-height>120&&(editing||deckKeyboardGuard64(width,height)))return;
 if(navigator.standalone===true&&appViewport?.width===width&&Math.abs(appViewport.height-height)<80)return;
 if(appViewport?.width===width&&appViewport.height===height&&appViewport.bottom===bottom)return;
 appViewport={height,bottom,width};
 root.style.setProperty('--app-viewport-height',height+'px');
 root.style.setProperty('--app-viewport-bottom',bottom+'px');
}
let appViewportFrame=0;
function scheduleAppViewport(){
 if(appViewportFrame)return;
 appViewportFrame=requestAnimationFrame(()=>{appViewportFrame=0;measureAppViewport()});
}
measureAppViewport();
window.addEventListener('resize',scheduleAppViewport,{passive:true});
window.addEventListener('orientationchange',scheduleAppViewport,{passive:true});
window.addEventListener('pageshow',scheduleAppViewport);
window.visualViewport?.addEventListener('resize',scheduleAppViewport,{passive:true});
window.visualViewport?.addEventListener('scroll',scheduleAppViewport,{passive:true});
document.addEventListener('focusout',scheduleAppViewport);
// Preserve the full card-layout height throughout native keyboard transitions.
let deckInput64=null,deckRestore64=0,deckHeight64=null;
function deckField64(el){return !!el?.matches?.('.fixedValues58 input:not(:disabled)')}
function deckMetrics64(){
 const vv=window.visualViewport;
 return {height:vv?.height||innerHeight,width:document.documentElement.clientWidth,offset:vv?.offsetTop||0,scale:vv?.scale||1};
}
function deckKeyboardGuard64(width,height){
 return !!(deckHeight64&&$('rail48')&&Math.abs(width-deckHeight64.width)<2&&height<deckHeight64.visualHeight-120);
}
function clearDeck64(){
 clearTimeout(deckRestore64);deckInput64=null;deckHeight64=null;
 document.documentElement.style.removeProperty('--deck-edit-height64');
}
function beginDeck64(){
 if(!$('rail48'))return;
 const m=deckMetrics64(),root=$('app');
 if(deckHeight64&&Math.abs(m.width-deckHeight64.width)>=2)clearDeck64();
 if(!deckHeight64){
  const height=Math.round(root.getBoundingClientRect().height);
  deckHeight64={height,width:m.width,visualHeight:m.height};
  document.documentElement.style.setProperty('--deck-edit-height64',height+'px');
 }
 if(!deckInput64)deckInput64={shrunk:false,recovered:false,until:performance.now()+1800};
 deckInput64.until=performance.now()+1800;
 deckInput64.recovered=false;
}
function restoreDeck64(){
 if(!deckHeight64)return;
 clearTimeout(deckRestore64);
 const m=deckMetrics64(),root=$('app'),rail=$('rail48');
 if(!rail||Math.abs(m.width-deckHeight64.width)>=2){clearDeck64();return}
 if(Math.abs(m.scale-1)>.01)return;
 const active=deckField64(document.activeElement);
 const keyboard=m.height<deckHeight64.visualHeight-120;
 if(keyboard&&deckInput64){deckInput64.shrunk=true;deckInput64.recovered=false}
 const recovered=!!deckInput64?.shrunk&&!keyboard;
 if(recovered){deckInput64.shrunk=false;deckInput64.recovered=true}
 // A focusout may precede the final keyboard resize, or the native Done
 // button may dismiss the keyboard without dispatching focusout at all.
 if(!keyboard&&(!active||deckInput64?.recovered)){
  if(!document.querySelector('dialog[open]')&&!state.zoomPhoto&&!focus.open){
   const panned=Math.abs(window.scrollY)>0.5||Math.abs(window.scrollX)>0.5||root.scrollTop>0;
   if(panned)window.scrollTo({top:0,left:0,behavior:'instant'});
   if(root.scrollTop)root.scrollTop=0;
   if(document.scrollingElement?.scrollTop)document.scrollingElement.scrollTop=0;
   if(panned||recovered)queueCenter59();
  }
 }
 // Release the height only once the viewport has genuinely recovered.
 // A stale iOS dynamic viewport must not shrink the card after focusout.
 const until=deckInput64?.until||0;
 if(!keyboard&&!active&&performance.now()>=until&&Math.abs(m.offset)<2){
  const baseline=deckHeight64.height;
  const full=document.documentElement;
  full.style.removeProperty('--deck-edit-height64');
  if(root.getBoundingClientRect().height>=baseline-2){clearDeck64();return}
  full.style.setProperty('--deck-edit-height64',baseline+'px');
 }
 if(performance.now()<until)deckRestore64=setTimeout(restoreDeck64,100);
}
function deckEvent64(){
 if(!deckHeight64)return;
 if(deckInput64)deckInput64.until=performance.now()+1800;
 restoreDeck64();
}
document.addEventListener('pointerdown',e=>{if(deckField64(e.target))beginDeck64()},true);
document.addEventListener('focusin',e=>{if(deckField64(e.target)){beginDeck64();restoreDeck64()}});
document.addEventListener('focusout',e=>{if(deckField64(e.target)){if(deckInput64)deckInput64.until=performance.now()+2200;clearTimeout(deckRestore64);deckRestore64=setTimeout(restoreDeck64,70)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&deckField64(e.target)){e.preventDefault();e.target.blur()}});
window.addEventListener('resize',deckEvent64,{passive:true});
window.visualViewport?.addEventListener('resize',deckEvent64,{passive:true});
window.visualViewport?.addEventListener('scroll',deckEvent64,{passive:true});
window.addEventListener('scroll',()=>{if(deckHeight64&&(!deckField64(document.activeElement)||deckInput64?.recovered))deckEvent64()},{passive:true});
window.addEventListener('orientationchange',clearDeck64);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)deckEvent64()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleAppViewport()});
function renderBody(root,html,overlay){
 const dock=root.querySelector(':scope > .dock');
 if(!dock||focus.active){
  root.innerHTML=html+(focus.active?'':'<div class="dock" data-lang="'+language+'">'+nav()+'</div>')+overlay;
  return
 }
 // Leave the bottom navigation attached while updating the view and modal.
 // Install the next page before releasing the old one. Keep the dock mounted.
 const oldLast=dock.previousSibling;
 dock.insertAdjacentHTML('beforebegin',html);
 if(oldLast){
  while(oldLast.previousSibling)oldLast.previousSibling.remove();
  oldLast.remove();
 }
 while(dock.nextSibling)dock.nextSibling.remove();
 if(overlay)dock.insertAdjacentHTML('afterend',overlay);
 if(dock.dataset.lang!==language||dock.querySelectorAll('.tab').length!==(simpleMode()?3:4)){dock.innerHTML=nav();dock.dataset.lang=language}
 for(const btn of dock.querySelectorAll('[data-action="tab"]')){
  btn.classList.toggle('active',btn.dataset.id===state.tab)
 }
}
let searchV2=false;
const side=document.createElement('button'),fanV2=document.createElement('div');
side.id='v2back';side.setAttribute('aria-label','Zurück, vertikal verschiebbar');side.innerHTML=backGlyph();fanV2.id='v2fan';document.body.append(side,fanV2);
const cardMark="<g stroke=\"currentColor\" stroke-width=\"1.55\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5.2 6.4 2.35 7.8Q.9 8.5 1.65 10l5.1 10.1q.74 1.42 2.15.74l1.8-.9M9.6 16.4H8.2q-1.6 0-1.6-1.6V3.9q0-1.6 1.6-1.6h7.1q1.6 0 1.6 1.6v1.3\"/><rect x=\"12.2\" y=\"7.5\" width=\"10.1\" height=\"13.8\" rx=\"1.65\" transform=\"rotate(29 17.25 14.4) translate(-1.3 .4)\"/></g>";
const brandMark="<svg viewBox=\"208 207 608 490\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"23\" stroke-linecap=\"butt\" stroke-linejoin=\"round\">    <path d=\"M372 304 269 338 Q232 350 245 384 L325 603 Q337 634 372 619\"/>    <path d=\"M651 304 754 338 Q791 350 778 384 L698 603 Q686 634 651 619\"/>  </g>  <rect x=\"379\" y=\"246\" width=\"265\" height=\"412\" rx=\"44\" fill=\"currentColor\"/>  <g fill=\"var(--bell,var(--bg))\">    <path fill-rule=\"evenodd\" d=\"M453 449 C433 427 424 407 431 384 C440 356 465 343 493 343 H531 C560 343 586 359 592 383 C599 407 589 431 569 448 L548 424 C561 409 565 395 557 384 C552 377 541 374 530 374 H494 C481 374 470 377 466 385 C459 397 465 411 475 423 Z\"/>    <path d=\"M511.5 415 C458 415 416 453 416 499 C416 542 448 574 486 574 H537 C575 574 607 542 607 499 C607 453 565 415 511.5 415Z\"/>  </g></svg>";
const edgeKey68='gymcards-v2-edge';
let edge68=localStorage.getItem(edgeKey68)==='off'?'off':localStorage.getItem(edgeKey68)==='true'?'right':'left';
const modeV2=()=>focus.active?(deck48.cards?1:-1):0;
const iconV2=n=>!n?brandMark:'<svg class="trainingV2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">'+(n===1?cardMark:'<path d="M2 8 12 3 22 8 12 13Z M2 12l10 5 10-5 M2 16l10 5 10-5"/>')+'</svg>';
let menuOriginV2=null;
const modeDesignKey='gymcards-mode-design'
let useB=localStorage.getItem(modeDesignKey)==='V2'
function fanButtonB(preview=false){
 const n=preview?0:modeV2()
 return `<button class="fanButtonB" ${preview?'':'id="v2logo"'} data-pick="${n}" aria-label="${uiText('Trainingsmodus auswählen','Select training mode')}" ${preview||focusAvailable()?'':'disabled'} ${!preview&&searchV2?'inert':''}>${iconV2(n)}</button>`
}
function sliderB(current=modeV2(),active=focusAvailable()){
 return '<div class="sliderB" role="group" aria-label="'+uiText('Modusauswahl','Mode selector')+'" aria-disabled="'+!active+'">'+[-1,0,1].map(n=>{
 const pos=(n-current+4)%3-1
 return '<button type="button" data-choice="'+n+'" style="--pos:'+pos+'" aria-label="'+[uiText('Stapel','Stack'),'Standard',uiText('Karten','Cards')][n+1]+'" aria-pressed="'+(pos===0)+'" '+(active?'':'disabled')+'><span><i>'+iconV2(n)+'</i></span></button>'
 }).join('')+'</div>'
}
let gestureB,blockB=0
function cancelB(){
 const g=gestureB
 if(!g)return
 gestureB=null;clearTimeout(g.timer)
 if(g.panel){g.panel.remove();lockFanV2(false)}
}
function openRailB(g){
 if(gestureB!==g||!g.box.isConnected||!focusAvailable())return cancelB()
 const panel=g.panel=document.createElement('div')
 panel.className='modeRailB'
 const mid=modeV2()
 g.order=[-1,0,1].map(offset=>(mid+offset+4)%3-1)
 panel.innerHTML='<div class="railSheetB"><div class="railLineB"><i></i></div>'+g.order.map(n=>'<div class="railModeB" data-n="'+n+'"><b>'+iconV2(n)+'</b><small>'+ (n?uiText('Trainingsmodus','Training mode'):uiText('Bearbeitungsmodus','Edit mode'))+'</small><strong>'+[uiText('Stapel','Stack'),'Standard',uiText('Karten','Cards')][n+1]+'</strong></div>').join('')+'</div>'
 document.body.append(panel)
 lockFanV2(true)
 g.cells=Array.from(panel.querySelectorAll('.railModeB'))
 g.line=panel.querySelector('.railLineB')
 g.mid=panel.clientWidth/2
 g.step=g.line.getBoundingClientRect().width/2
 g.origin=g.btn?g.order.indexOf(+g.btn.dataset.choice)-1:0
 slideB(g,g.lastX,g.lastY)
}
function slideB(g,x,y){
 const dx=x-g.x
 const below=y>g.panel.querySelector('.railSheetB').getBoundingClientRect().bottom+36
 const offset=y>g.y+30?(x-g.mid)/g.step:g.origin+dx/g.step
 const t=Math.max(-1,Math.min(1,offset))
 const index=below?-1:t<-.43?0:t>.43?2:1
 g.index=index
 g.line.style.setProperty('--shift',((t+1)*50)+'%')
 for(const [i,c] of g.cells.entries())c.classList.toggle('picked',i===index)
 g.line.style.color=index<0?'var(--muted)':g.order[index]?'var(--fan-active)':'var(--fan-base)'
}
window.addEventListener('pointerdown',e=>{
 const box=e.target.closest('.sliderB')
 if(!box||!focusAvailable()||!e.isPrimary||e.button!==0||searchV2)return
 cancelB()
 const btn=e.target.closest('button')
 const g=gestureB={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,id:e.pointerId,btn,box}
 g.timer=setTimeout(()=>openRailB(g),200)
 try{(btn||box).setPointerCapture(e.pointerId)}catch{}
 e.stopImmediatePropagation()
},true)
window.addEventListener('pointermove',e=>{
 const g=gestureB;if(!g||g.id!==e.pointerId)return
 stopFanEvent(e)
 g.lastX=e.clientX;g.lastY=e.clientY
 if(g.panel)slideB(g,g.lastX,g.lastY)
},true)
for(const name of ['pointercancel','lostpointercapture'])window.addEventListener(name,e=>{if(gestureB?.id===e.pointerId)cancelB()},true)
window.addEventListener('contextmenu',e=>{if(gestureB||e.target.closest('.sliderB'))e.preventDefault()},true)
for(const name of ['blur','pagehide','orientationchange'])window.addEventListener(name,cancelB)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelB()})
window.addEventListener('keydown',e=>{if(gestureB&&e.key==='Escape'){stopFanEvent(e);cancelB()}},true)
window.addEventListener('pointerup',e=>{
 const g=gestureB;if(!g||g.id!==e.pointerId)return
 const dx=e.clientX-g.x
 stopFanEvent(e);blockB=Date.now()+320
 if(g.panel){
  slideB(g,e.clientX,e.clientY)
  const n=g.order[g.index];cancelB()
  if(n!==undefined&&n!==modeV2())pickV2(n)
  return
 }
 cancelB()
 if(Math.abs(e.clientY-g.y)>Math.max(28,Math.abs(dx)))return
 if(Math.abs(dx)>=19)pickV2((modeV2()-Math.sign(dx)+4)%3-1)
 else if(g.btn&&+g.btn.dataset.choice!==modeV2())pickV2(+g.btn.dataset.choice)
},true)
window.addEventListener('click',e=>{
 const b=e.target.closest('.sliderB button')
 if(b){e.stopImmediatePropagation();if(!b.disabled&&(!e.detail||Date.now()>blockB))pickV2(+b.dataset.choice)}
},true)
let aboutOrigin72='home';
const buildAbout72=new URL(document.currentScript?.src||location.href).searchParams.get('v')||'3.0.75';
function aboutUI72(){
 return `<article class="about72">
 <div class="brand72">${brandMark}<strong>GymCards</strong></div>
${language==='en'?`<h2>Hi, I’m Stefan! 👋</h2>
<p>I spent a long time looking for the perfect workout app. Then I thought, why not build one myself?</p>
<p>So I did. That’s how <b>GymCards</b> was born.</p>
<p>I train at several gyms. Same exercise, different machines, different weights. It gets hard to keep track. I wanted everything in one place without having to create the same exercise five times.</p>
<p>I like to keep my workouts flexible. Machine taken? Swap exercises. Feel like doing something different today? Go for it. And when I’m short on ideas, <b>Smart Training</b> suggests a workout based on my training history.</p>
<blockquote>I wanted a workout app that helps me train without keeping me busy using the app.</blockquote>
<p>I couldn’t find that combination in any of the apps I tried.</p><p>I hope GymCards turns out to be what you’ve been looking for, too.</p><p><b>Have fun training and getting stronger! 💪</b></p>`:` <h2>Servus, ich bin Stefan! 👋</h2>
 <p>Ich habe lange nach der perfekten Trainings-App gesucht. Irgendwann dachte ich mir – warum eigentlich nicht selbst eine entwickeln?</p>
 <p>Gesagt, getan. So ist <b>GymCards</b> entstanden.</p>
 <p>Da ich in mehreren Studios trainiere, kenne ich das Problem nur zu gut. Gleiche Übung, andere Geräte, unterschiedliche Gewichte und irgendwann verliert man den Überblick. Ich wollte alles an einem Ort, ohne dieselbe Übung fünfmal anlegen zu müssen.</p>
 <p>Beim Training selbst möchte ich flexibel bleiben. Gerät besetzt? Übung tauschen. Heute doch Lust auf etwas anderes? Kein Problem. Und wenn mir einmal die Inspiration fehlt, übernimmt <b>Smart Training</b> und erstellt mir einen persönlichen Trainingsvorschlag auf Basis meiner bisherigen Trainings.</p>
 <blockquote>Für mich war klar, eine Trainings-App soll mich beim Training unterstützen und mich nicht damit beschäftigen, sie zu bedienen.</blockquote>
 <p>Genau diese Kombination habe ich bei keiner anderen App gefunden.</p>
 <p>Ich hoffe, dass GymCards auch für dich das ist, wonach ich selbst so lange gesucht habe.</p>
 <p><b>Viel Spaß beim Training und vor allem beim Stärkerwerden! 💪</b></p>
`}
 <div class="sign72">Stefan</div>
 <section><h3>${glyph('backup')}${uiText('Datenschutz &amp; Speicherung','Privacy &amp; storage')}</h3>
 <p>${uiText('GymCards speichert deine Trainingsdaten und Fotos lokal auf deinem Gerät. Du brauchst kein Konto. Erstelle regelmäßig ein Backup und bewahre es auch außerhalb deines Geräts auf.','GymCards stores your workout data and photos on your device. No account is needed. Make regular backups and keep a copy on another device.')}</p>
</section>
 <footer><span>${uiText('Entwickelt von','Developed by')} <b>Mauki Labs</b></span><a href="mailto:mauki.labs@gmx.net">mauki.labs@gmx.net</a><span>Version ${esc(buildAbout72)}</span><div class="legalLinks72"><button data-action="imprint72">${uiText('Impressum','Legal notice')}</button><button data-action="privacy72">${uiText('Datenschutzerklärung','Privacy notice')}</button></div><span>© 2026 Mauki Labs</span></footer>
 </article>`
}
function headerV2(){
 if(state.screen==='about'){side.hidden=true;return `<header class="aboutBar72"><button data-action="back" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button><h1>${uiText('Über die App','About the app')}</h1></header>`}
 
 const cat=state.screen==='home'&&['muscles','plans'].includes(state.tab)&&!state.category&&!state.categorySortEditing&&!state.editingName;
 const group=state.tab==='muscles';
 const label=group?uiText('Muskelgruppe anlegen','Create muscle group'):uiText('Trainingsplan anlegen','Create workout plan');
 const editCat=cat?`<button class="categoryEditV2 ${state.manage?'selected':''}" data-action="manage" aria-label="${uiText('Verwalten','Manage')}" aria-pressed="${!!state.manage}">${glyph('edit')}</button>`:'';
 const createCat=cat&&state.addingCategory?`<div class="createV2"><input id="categoryName" placeholder="${label}" aria-label="${label}" value="${attr(state.categoryName)}"><button data-action="saveCategory" class="categoryAddInside ${categoryCanCreate()?'selected':''}" aria-label="${label}" ${categoryCanCreate()?'':'disabled'}>${plusGlyph()}</button><button data-action="cancelCategory" aria-label="Abbrechen">×</button></div>`:'';
 const list=state.screen==='home'&&(state.tab==='all'||listScoped())&&!state.allSortDraft&&!inSmart();
 if(!list||state.menuOpen)searchV2=false;
 const active=state.searchText;
 const modeLabel=`<div class="v2mode"><div class="small muted">${uiText('Trainingsmodus','Training mode')}</div><strong class="modeLine69">${deck48.cards?uiText('Karten','Cards'):uiText('Stapel','Stack')}${settingHelpButton('modeHelp')}</strong></div>`;
 const addLabel=text=>'<span class="v2plus">+</span><span class="caption68">'+text+'</span>';
 const right=state.screen==='assign'?`<button class="v2add v2apply" data-action="finishAssign" aria-label="${uiText('Übernehmen','Apply')}" ${assignChangesV2.size?'':'disabled'}><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg></button>`:focus.active?(state.screen==='focus'?`<button class="v2add plusOnly69" aria-label="${uiText('Übungsaktionen','Exercise actions')}" data-action="addTraining69"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18M12 3v18"/></svg></button>`:'<span></span>'):state.screen==='home'&&state.tab==='log'&&!simpleMode()?`<button class="v2add v2stats" data-action="openStats" aria-label="${uiText('Trainingsübersicht öffnen','Open workout overview')}" title="${uiText('Trainingsübersicht','Workout overview')}">${glyph('chart')}</button>`:cat?`<button class="v2add" data-action="addCategory">${addLabel(group?uiText('Muskel','Muscle'):uiText('Plan','Plan'))}</button>`:list?'<button class="v2add" data-action="'+(listScoped()?'assign':'newCard')+'">'+addLabel(listScoped()?uiText('Zuordnen','Assign'):uiText('Übung','Exercise'))+'</button>':'<span></span>';
 const menu='<button data-action="menu" aria-label="Menü"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"><path d="M3 5.5H21M3 12H21M3 18H21"/></svg></button>';
 side.classList.toggle('rightV2',edge68==='right');paintBook69();
 side.hidden=edge68==='off'||state.screen==='focus'||!state.addingCategory&&state.screen==='home'&&!state.category&&!state.menuOpen&&!searchV2&&!state.categorySortEditing&&!state.allSortDraft&&!state.editingName&&!state.filterOpen&&!state.allSortOpen&&!state.categorySortOpen&&!state.manage;
 side.setAttribute('aria-label','Zurück, vertikal verschiebbar');
 const left=list?`<div id="v2search" class="v2pill${searchV2?' open':''}">${menu}<button class="${active?'marked':''}" data-find aria-label="Suchen" aria-expanded="${searchV2}" aria-controls="queryV2">${glyph('search')}</button><div class="v2editor" ${searchV2?'':'inert'}><input id="queryV2" type="search" placeholder="${uiText('Übung suchen','Search exercises')}" aria-label="${uiText('Übung suchen','Search exercises')}" value="${attr(state.searchText)}"><button data-find aria-label="Suche schließen">×</button></div></div>`:focus.active?modeLabel:`<div class="v2pill">${menu}${editCat}</div>`;
 return `<header class="focusHeader"><div class="v2left">${left}</div>${useB?sliderB():fanButtonB()}${searchV2?right.replace('<button ','<button inert '):right}${createCat}</header>`

}
document.addEventListener('keydown',e=>{
 if(e.target.id!=='categoryName'||!state.addingCategory||e.isComposing)return;
 if(e.key==='Escape')action('cancelCategory',{dataset:{}});
 if(e.key==='Enter'&&categoryCanCreate(e.target.value)){e.preventDefault();action('saveCategory',{dataset:{}})}
});
function toggleSearchV2(){
 const box=$('v2search');if(!box)return;
 searchV2=!searchV2;
 box.classList.toggle('open',searchV2);
 box.querySelector('[data-find]').setAttribute('aria-expanded',String(searchV2));
 box.querySelector('.v2editor').toggleAttribute('inert',!searchV2);
 box.closest('header').querySelectorAll('#v2logo,.sliderB,.v2add').forEach(el=>el.toggleAttribute('inert',searchV2));
 if(searchV2){side.hidden=edge68==='off';$('queryV2').focus({preventScroll:true})}
 else{const q=$('queryV2');q.blur();if(q.value){q.value='';q.dispatchEvent(new Event('input',{bubbles:true}))}
 document.querySelector('.v2pill [data-find]')?.classList.remove('marked');
 side.hidden=edge68==='off'||!state.category&&!state.allSortOpen&&!state.filterOpen}
}

document.addEventListener('input',e=>{if(e.target.id==='queryV2'){const f=$('exerciseSearch');if(f){f.value=e.target.value;f.dispatchEvent(new Event('input',{bubbles:true}))}}});
document.addEventListener('click',e=>{if(e.target.closest('[data-find]'))toggleSearchV2();if(e.target.closest('[data-exit]'))switchTraining(0)});
function openFanV2(){
 const l=$('v2logo');if(!l||l.disabled)return;

 const current=modeV2();
 fanV2.innerHTML='<i class="arm" style="--angle:44deg"></i><i class="arm" style="--angle:-44deg"></i><span class="hub" data-pick="'+current+'">'+iconV2(current)+'</span>'+[-1,1].map(dir=>{
 const n=dir===current?0:dir;
 return `<button data-dir="${dir}" data-pick="${n}" style="--dx:${dir*Math.min(87,innerWidth*.235)}px"><b>${iconV2(n)}</b><small>${n?uiText('Trainingsmodus','Training mode'):uiText('Bearbeitungsmodus','Edit mode')}</small><strong>${n===1?uiText('Karten','Cards'):n?uiText('Stapel','Stack'):'Standard'}</strong></button>`}).join('');
 lockFanV2(true);void fanV2.offsetWidth;fanV2.classList.add('open')
}
let gestureV2=null,timerV2,ignoreFanClickUntil=0;
function lockFanV2(on){
 document.documentElement.classList.toggle('choosingV2',on)
}
function closeFanV2(){
 clearTimeout(timerV2);gestureV2=null;
 fanV2.classList.remove('open');lockFanV2(false)
}
function pickV2(n){
 closeFanV2()
 // Drop the previous icon before the overlay's background finishes fading.
 fanV2.replaceChildren()
 searchV2=false
 switchTraining(n)
}
function tapModeV2(){if(modeV2())pickV2(0);else openFanV2()}
function stopFanEvent(e){
 if(e.cancelable)e.preventDefault();
 e.stopImmediatePropagation()
}
function fanTargetV2(e){
 // Use the final target positions even during the opening animation.
 const hub=fanV2.querySelector('.hub').getBoundingClientRect();
 const x=e.clientX-(hub.left+hub.width/2),y=e.clientY-(hub.top+hub.height/2)-51;
 let hit=null;
 for(const b of fanV2.querySelectorAll('button')){
  const dx=x-parseFloat(b.style.getPropertyValue('--dx'));
  const inside=Math.hypot(dx,y-30.5)<=42||(y>=60&&y<=b.offsetHeight+6&&Math.abs(dx)<=b.offsetWidth/2);
  b.classList.toggle('hot',inside);
  if(inside)hit=b
 }
 return hit
}
function trackFanV2(e){
 const g=gestureV2;
 if(!g.held&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>10){
  clearTimeout(timerV2);g.held=true;openFanV2()
 }
 return g.held?fanTargetV2(e):null
}
window.addEventListener('pointerdown',e=>{
 if(gestureV2){stopFanEvent(e);return}
 ignoreFanClickUntil=0;
 if(fanV2.classList.contains('open'))return;
 const logo=e.target.closest('#v2logo');
 if(!logo||logo.disabled||!focusAvailable()||!e.isPrimary||e.button!==0)return;
 stopFanEvent(e);closeValuePicker();
 const g=gestureV2={x:e.clientX,y:e.clientY,id:e.pointerId,held:false};
 lockFanV2(true);
 try{logo.setPointerCapture(e.pointerId)}catch{}
 timerV2=setTimeout(()=>{if(gestureV2===g){g.held=true;openFanV2()}},200)
},true);
window.addEventListener('pointermove',e=>{
 if(!gestureV2)return;
 stopFanEvent(e);
 if(e.pointerId===gestureV2.id)trackFanV2(e)
},true);
window.addEventListener('pointerup',e=>{
 const g=gestureV2;if(!g)return;
 stopFanEvent(e);if(g.id!==e.pointerId)return;
 clearTimeout(timerV2);
 const hit=trackFanV2(e);
 gestureV2=null;ignoreFanClickUntil=Date.now()+650;
 if(!g.held)tapModeV2();
 else if(hit)pickV2(+hit.dataset.pick);
 else closeFanV2()
},true);
function cancelGestureV2(e){
 if(gestureV2&&e.pointerId===gestureV2.id){ignoreFanClickUntil=Date.now()+650;closeFanV2()}
}
window.addEventListener('pointercancel',cancelGestureV2,true);
window.addEventListener('lostpointercapture',cancelGestureV2,true);
window.addEventListener('blur',closeFanV2);
document.addEventListener('visibilitychange',()=>{if(document.hidden)closeFanV2()});
window.addEventListener('click',e=>{
 if(gestureV2||Date.now()<ignoreFanClickUntil&&e.detail!==0){stopFanEvent(e);return}
 if(fanV2.classList.contains('open')){
  stopFanEvent(e);
  const b=e.target.closest('#v2fan button');
  if(b)pickV2(+b.dataset.pick);else closeFanV2();
 }else if(e.target.closest('#v2logo')&&focusAvailable()){
  stopFanEvent(e);tapModeV2()
 }
},true);
window.addEventListener('touchmove',e=>{
 if(gestureV2||fanV2.classList.contains('open'))stopFanEvent(e)
},{capture:true,passive:false});
window.addEventListener('wheel',e=>{
 if(gestureV2||fanV2.classList.contains('open'))stopFanEvent(e)
},{capture:true,passive:false});
window.addEventListener('contextmenu',e=>{
 if(gestureV2||e.target.closest('#v2fan,#v2logo'))stopFanEvent(e)
},true);
function goV2(){
 if(fanV2.classList.contains('open'))return closeFanV2();
 if(state.confirm)return back();
 if(state.screen==='home'&&state.addingCategory)return action('cancelCategory',{dataset:{}});
 if(state.screen==='home'&&(state.filterOpen||state.allSortOpen||state.categorySortOpen)){state.filterOpen=state.allSortOpen=state.categorySortOpen=false;render();return}
 if(state.editingName&&state.screen==='home')return action('cancelCategory',{dataset:{}});
 if(searchV2)return toggleSearchV2();
 if(state.menuOpen){state.menuOpen=false;menuOriginV2=null;render();return}
 if(state.screen==='home'&&state.manage){state.manage=false;render();return}
 if(state.screen==='focus'){if(focus.open||focus.searchOpen){focus.open=focus.searchOpen=false;render()}else switchTraining(0);return}
 const b=document.querySelector('#app button.back,#app .roundBack');if(b){b.click();return}
 if(state.screen==='home'&&!state.category){return}
 back()
}
let draggingV2;
function placeV2(y){side.style.top=Math.max(8,Math.min(innerHeight-62,y))+'px'}
function restoreV2(){const f=localStorage.getItem('gymcards-v2-height');if(f)placeV2(Number(f)*innerHeight)}
restoreV2();window.addEventListener('resize',restoreV2);
side.oncontextmenu=e=>e.preventDefault();
side.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 side.setPointerCapture(e.pointerId);
 draggingV2={id:e.pointerId,start:e.clientY,top:side.offsetTop,moved:false,time:e.timeStamp}
};
side.onpointermove=e=>{
 const g=draggingV2;if(!g||g.id!==e.pointerId)return;
 const dy=e.clientY-g.start;
 if(!g.moved&&Math.abs(dy)<5)return;
 g.moved=true;side.classList.add('drag');placeV2(g.top+dy)
};
function releaseV2(e){
 const g=draggingV2;if(!g||g.id!==e.pointerId)return;
 draggingV2=null;side.classList.remove('drag');return g
}
side.onpointerup=e=>{
 const g=releaseV2(e);if(!g)return;
 const dy=e.clientY-g.start;
 if(g.moved||Math.abs(dy)>=5){placeV2(g.top+dy);localStorage.setItem('gymcards-v2-height',String(side.offsetTop/innerHeight))}
 else if(e.timeStamp-g.time<550)goV2()
};
side.onlostpointercapture=side.onpointercancel=e=>{const g=releaseV2(e);if(g)placeV2(g.top)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(fanV2.classList.contains('open'))closeFanV2();else if(searchV2)toggleSearchV2()}if(e.target===side&&e.key==='Enter')goV2()});

const header=headerV2;
function create69(include){
 if(!pending69)return;
 const {plan,after}=pending69;
 const c={...state.cardDraft,id:newItemId(true),plans:include&&plan?[plan]:[]};
 draft69={c,after};pending69=null;fresh69=c.id;last69=null;
 state.cardId=c.id;state.screen='card';state.editing=false;state.openLog=null;state.notice='';render(true)
}
function commit69(){
 const {c,after}=draft69;
 db.cards.push(c);
 for(const plan of c.plans){
  const order=db.orders[plan]??=[];if(!order.includes(c.id))order.push(c.id);
  const extra=db.categoryExerciseSort?.plans?.[plan]?.order;if(extra&&!extra.includes(c.id))extra.push(c.id)
 }
 extras69.push({id:c.id,after});draft69=null
}
function prompt69(title,body,options,discard=false){
 return modal58(title,body,options,discard?'discard69':'prompt69')
}
function warn69(after){
 if(document.querySelector('dialog.discard69[open]'))return;
 prompt69(uiText('Übung verwerfen?','Discard exercise?'),uiText('<p>Du hast noch keine Variante angelegt. Wenn du jetzt zurückgehst, wird die Übung nicht gespeichert.</p>','<p>You haven’t created a variant yet. Going back now will discard this exercise.</p>'),[
 [uiText('Variante anlegen','Create variant'),()=>action('newDevice',{dataset:{}})],
 [uiText('Übung verwerfen','Discard exercise'),()=>{
  draft69=fresh69=last69=state.cardDraft=state.deviceDraft=state.cardId=null;
  state.screen='focus';state.cardOrigin=null;state.notice='';state.editing=false;
  if(after)return after();
  render();window.scrollTo(0,focus.y)
 },'danger']],true)
}
function return69(id,variant){
 direct69=fresh69=last69=null;state.screen='focus';state.cardOrigin=null;state.notice='';state.openLog=null;
 if(variant){active69=id;focus.expanded.add(id);deck48.current=id;deck48.chosen=variant;deck48.offset=null;deck48.peek=null}

 render();window.scrollTo(0,focus.y);
 if(variant&&!deck48.cards)requestAnimationFrame(()=>document.querySelector('.trainingToggle68[data-id="'+id+'"]')?.scrollIntoView({block:'center'}))
}
function newVariant69(id){
 direct69=id;focus.y=window.scrollY;state.cardOrigin='training';state.cardId=id;action('newDevice',{dataset:{}})
}
function current69(){
 if(deck48.complete&&!deck48.review)return null;
 return deck48.cards?(deck48.visible?.includes(deck48.current)?deck48.current:null):active69
}
function plan69(){return state.tab==='plans'&&!inSmart()?state.category:null}
function candidates69(){
 const excluded=new Set([...deck48.order,...extras69.map(e=>e.id),...completedTodayIds()]);
 return liveCards().filter(c=>!excluded.has(c.id)).sort((a,b)=>exerciseLabel(a).localeCompare(exerciseLabel(b),'de'))
}
function insert69(c,plan){
 if(!candidates69().some(x=>x.id===c.id))return;
 if(plan&&!c.plans.includes(plan)){
  c.plans.push(plan);
  const order=db.orders[plan]??=[];if(!order.includes(c.id))order.push(c.id);
  const custom=db.categoryExerciseSort?.plans?.[plan]?.order;if(custom&&!custom.includes(c.id))custom.push(c.id);
  save()
 }
 extras69.push({id:c.id,after:current69()});
 active69=deck48.current=c.id;deck48.peek=deck48.chosen=deck48.offset=null;
 focus.expanded.add(c.id);focus.open=focus.searchOpen=false;

 render();
 if(!deck48.cards)requestAnimationFrame(()=>document.querySelector('.trainingToggle68[data-id="'+c.id+'"]')?.scrollIntoView({block:'center'}))
}
function choose69(c){
 const plan=plan69();
 if(!plan||c.plans.includes(plan))return insert69(c,null);
 planPrompt69(exerciseLabel(c),plan,include=>insert69(c,include?plan:null))
}
function search69(){
 const list=candidates69();
 const dlg=prompt69(uiText('Übung hinzufügen','Add exercise'),list.length?'<input type="search" class="field" placeholder="'+uiText('Übung suchen','Search exercises')+'" aria-label="'+uiText('Übung suchen','Search exercises')+'" ><div class="results69"></div>':uiText('<p>Alle Übungen sind bereits im Training oder heute erledigt.</p>','<p>All exercises are already in this workout or completed today.</p>'),[]);
 if(!list.length)return;
 const input=dlg.querySelector('input'),rows=dlg.querySelector('.results69');
 input.oninput=()=>{
  const q=input.value.trim().toLocaleLowerCase();
  rows.replaceChildren();
  for(const c of list.filter(c=>exerciseLabel(c).toLocaleLowerCase().includes(q))){
   const b=document.createElement('button');b.type='button';b.textContent=exerciseLabel(c);
   b.onclick=()=>{dlg.close();choose69(c)};rows.append(b)
  }
  if(!rows.childElementCount)rows.textContent=uiText('Keine passende Übung gefunden.','No exercises found.');
  rows.scrollTop=0
 };input.oninput()
}
function actions69(el){
 const id=current69(),c=card(id);
 const name=c?exerciseLabel(c):'';
 const opts=[
 [uiText('Neue Übung erstellen','Create new exercise'),()=>{
  pending69={plan:plan69(),after:id};focus.y=window.scrollY;state.cardOrigin='training';action('newCard',el)
 }],
 [uiText('Bestehende Übung hinzufügen','Add existing exercise'),search69],
 [c?uiText(name+' bearbeiten','Edit '+name):uiText('Übung bearbeiten','Edit exercise'),c?()=>action('trainingDetails',{dataset:{id:String(id)}}):null],
 [c?uiText('Variante für '+name+' erstellen','Create variant for '+name):uiText('Variante erstellen','Create variant'),c?()=>newVariant69(id):null]];
 modal58(uiText('Übungsaktionen','Exercise actions'),'',opts,'actions69')
}
function planPrompt69(name,plan,fn){
 const label=esc(categoryLabel(plan,'plans')),n=esc(name);
 prompt69(uiText('Übung auch zum Trainingsplan hinzufügen?','Add exercise to the workout plan too?'),'<p>'+uiText('„'+n+'“ auch für „'+label+'“ speichern?','Save “'+n+'” to “'+label+'” too?')+'</p>',[
 [uiText('Auch zum Plan','Add to plan'),()=>fn(true)],[uiText('Nur dieses Training','This workout only'),()=>fn(false),'secondary']])
}
function render(resetScroll=false){
 if(focus.active)queueMicrotask(rememberWorkout70);
 keepFilterV2();
 if(/Android/i.test(navigator.userAgent)&&!history.state?.gym58&&(state.screen!=='home'||state.category))history.pushState({gym58:true},'');
 if(simpleMode()){
  smart().on=false;
  if(state.tab==='log'||inSmart()||state.screen.startsWith('smart')||['logPlan','stats'].includes(state.screen)){
   focus.active=false;state.tab='all';state.screen='home';state.category=null;previousList=null
  }
 }
 document.documentElement.dataset.training=focus.active?'yes':'no';
 keepScroll48();displayDay=today();photoSlots.length=0;closeValuePicker();const previousY=resetScroll===true?0:window.scrollY;const root=$('app');root.classList.toggle('simpleMode',simpleMode());const portrait=$('portraitNotice');if(portrait)portrait.textContent=uiText('Bitte drehe dein Gerät ins Hochformat.','Please rotate your device to portrait mode.');let content='';if(state.screen.startsWith('smart'))content=smartPane();else if(state.screen==='home'&&inSmart())content=smartList();else if(focus.active&&state.screen==='focus')content=focusList();else if(state.screen==='home')content=state.tab==='log'?logbookUI():state.tab!=='all'&&!state.category?categoryList():exerciseList();else if(state.screen==='about')content=aboutUI72();else if(state.screen==='settings')content=settingsUI();else if(state.screen==='assign')content=assignUI();else if(state.screen==='archive')content=archiveUI();else if(state.screen==='past')content=pastUI();else if(state.screen==='studios')content=studiosUI();else if(state.screen==='card')content=cardUI();else if(state.screen==='cardForm')content=cardForm();else if(state.screen==='deviceForm')content=deviceForm();else if(state.screen==='history')content=historyUI();else if(state.screen==='notes')content=notesUI();else if(state.screen==='logPlan')content=logPlanUI();else if(state.screen==='stats')content=statsPageUI();renderBody(root,`<div class="stickyHeader">`+header()+(focus.active?'<div class="navDivider"></div>':menuUI()+'<div class="navDivider"></div>')+`</div>`+pageBackBar()+(state.notice&&!state.noticeDeviceId?`<div class="notice">${esc(translateNotice(state.notice))} <button class="iconBtn" data-action="clearNotice">×</button></div>`:'')+content,modal());if(state.screen==='archive')searchArchive();mountPhotos(root);if(!$('rail48')&&deckHeight64)clearDeck64();mountDeck48();if(theme==='pink')root.querySelectorAll('img[alt="GymCards Kettlebell-Logo"]').forEach(img=>img.src='icon-pink.png');installValuePickers(root);fitSetNumbers();updatePhotoOverlay();const headerEl=root.querySelector('.stickyHeader');headerResize?.disconnect();if(headerEl){measureMainHeader(headerEl);headerResize?.observe(headerEl)}if(!resetScroll||window.scrollY!==0||window.scrollX)window.scrollTo(0,previousY);updateCompactCardName();if(state.screen==='stats'&&state.statsAutoScroll){const sc=$('statsScroll');if(sc){const w=isoWeekInfo(new Date());const key=state.statsMode==='month'?today().slice(0,7):state.statsMode==='year'?today().slice(0,4):w.year+'-'+w.week;const bar=[...sc.querySelectorAll('.statsBar')].find(x=>x.dataset.key===key);if(bar)sc.scrollLeft=Math.max(0,bar.offsetLeft-sc.offsetLeft-sc.clientWidth/2+bar.clientWidth/2)}state.statsAutoScroll=false}}
function updateCompactCardName(){const summary=document.querySelector('.cardDetailSummary'),head=document.querySelector('.stickyHeader'),name=document.querySelector('.compactCardName');if(summary&&head&&name)name.classList.toggle('visible',summary.getBoundingClientRect().bottom<=head.getBoundingClientRect().bottom+3)}
window.addEventListener('scroll',updateCompactCardName,{passive:true});window.addEventListener('resize',updateCompactCardName);
const scrollMemory=new Map();const viewKey=()=>[state.screen,state.tab,state.category||'',state.screen==='home'?'':state.cardId||'', ['history','notes','deviceForm'].includes(state.screen)?state.deviceId||'':''].join('|');
function show(screen){scrollMemory.set(viewKey(),window.scrollY);state.screen=screen;state.notice='';render();window.scrollTo(0,0)}
function restoreScroll(){const y=scrollMemory.get(viewKey());if(y!==undefined){window.scrollTo(0,y);requestAnimationFrame(()=>window.scrollTo(0,y))}else window.scrollTo(0,0)}
function back(){
 if(state.screen==='cardForm'&&!state.confirm&&moves74.has(state.cardDraft)){
 const move=moves74.get(state.cardDraft);moves74.delete(state.cardDraft);
 state.cardDraft=null;state.deviceDraft=move.variant;state.editing=true;state.deviceId=move.d.id;state.cardId=move.origin;state.screen='deviceForm';state.notice='';render();restoreScroll();return
 }
 if(state.screen==='about'){state.screen=aboutOrigin72;state.menuOpen=true;render(true);return}if(state.screen==='assign')return leaveAssignV2();if(state.screen==='archive'&&vault.moving&&!state.confirm){vault.moving=false;render();return}if(!state.confirm&&['archive','past'].includes(state.screen)){state.notice='';state.screen='home';state.menuOpen=false;render();restoreScroll();return}if(state.screen==='logPlan'&&!state.confirm){state.logPlan=null;state.screen='home';state.notice='';render();restoreScroll();return}if(state.screen.startsWith('smart'))return smartBack();if(state.categorySortEditing){state.categorySortEditing=false;render();return}if(state.allSortDraft){state.allSortDraft=null;render();return}if(focus.active&&!state.confirm&&state.cardOrigin==='training'){
 state.notice='';state.noticeDeviceId=null;state.openLog=null;state.editDate=null;
 if(state.screen==='card'&&draft69)return warn69();
 if(state.screen==='card'&&fresh69)return return69(fresh69,last69);
 if(state.screen==='card'||pending69||direct69){direct69=pending69=null;state.screen='focus';state.cardOrigin=null;render();window.scrollTo(0,focus.y)}
 else {state.screen='card';render();restoreScroll()}return
}if(focus.active&&!state.confirm){if(state.screen!=='focus'){focus.drafts.delete(state.deviceId);state.screen='focus';state.notice='';state.noticeDeviceId=null;render();window.scrollTo(0,focus.y)}return}if(state.screen==='settings'){state.screen=settingsReturn;render();restoreScroll();return}if(state.confirm){state.confirm=null;render();return}if(state.screen==='stats'){state.screen='home';state.notice='';render();restoreScroll();return}if(state.screen==='cardForm'&&!state.editing){state.screen='home';state.tab='all';state.category=null;state.cardId=null;state.cardOrigin=null;state.notice='';state.noticeDeviceId=null;render();restoreScroll();return}if(state.screen==='home'&&state.category&&['muscles','plans'].includes(state.tab)){action('backCategory',{dataset:{}});return}if(['history','notes','deviceForm','cardForm'].includes(state.screen)){state.screen='card';state.notice='';render();restoreScroll();return}if(state.screen==='card'){state.openLog=null;state.screen='home';state.notice='';render();restoreScroll();return}state.screen='home';state.notice='';render();restoreScroll()}
// Keep the live search node and its ancestors mounted, including during composition.
function refreshSearch(input){
 photoSlots.length=0;
 const root=$('app'), next=document.createElement('div');
 next.innerHTML=state.screen==='focus'?focusList():state.screen==='smartOmit'?smartPane():exerciseList();
 const field=next.querySelector('#'+input.id);
 if(!field)return;
 // The search lives in a sticky title bar. Replace its results and accessory
 // controls only. Never detach or refocus the native editor.
 const oldBar=input.closest('.sectionSticky'),newBar=field.closest('.sectionSticky');
 if(!oldBar||!newBar)return;
 function patchAround(live,fresh,stop){
  while(live!==stop){
   const parent=live.parentNode;
   while(live.previousSibling)parent.removeChild(live.previousSibling);
   while(live.nextSibling)parent.removeChild(live.nextSibling);
   while(fresh.previousSibling)parent.insertBefore(fresh.previousSibling,parent.firstChild);
   while(fresh.nextSibling)parent.appendChild(fresh.nextSibling);
   live=parent;fresh=fresh.parentNode;
  }
 }
 patchAround(input,field,oldBar);
 const results=document.createDocumentFragment();
 while(newBar.nextSibling)results.appendChild(newBar.nextSibling);
 // A focus list has its own wrapper. Other lists sit directly in #app.
 let tail=oldBar.nextSibling;
 while(tail&&!tail.classList?.contains('dock')){const node=tail;tail=tail.nextSibling;node.remove()}
 oldBar.parentNode.insertBefore(results,tail);
 mountPhotos(root);
 const f=root.querySelector('[data-action="focusSearchToggle"]');
 if(f)f.classList.toggle('filtered',!!focus.search.trim());
 if(state.screen==='focus'){installValuePickers(root);mountDeck48()}
}
function inputBounds(field){
 const vv=window.visualViewport;
 let top=vv?.offsetTop||0;
 let bottom=top+(vv?.height||window.innerHeight);
 const dock=document.querySelector?.('#app>.dock .tabs,.controls48')?.getBoundingClientRect?.();
 if(dock&&dock.top>top)bottom=Math.min(bottom,dock.top);
 for(const bar of document.querySelectorAll('.stickyHeader,.sectionSticky')){
  if(bar.contains(field))continue;
  const r=bar.getBoundingClientRect();
  if(r.top<=top+5&&r.bottom>top&&r.bottom<bottom-50)top=r.bottom;
 }
 return {top:top+8,bottom:bottom-8};
}
function revealInput(field){
 if(!field?.isConnected||field.id==='queryV2')return;
 if(deckField64(field)&&deckHeight64&&!deckKeyboardGuard64(deckMetrics64().width,deckMetrics64().height))return;
 const {top,bottom}=inputBounds(field),rect=field.getBoundingClientRect();
 if(!(bottom>top))return;
 let delta=0;
 if(rect.height>bottom-top){
  if(rect.top>top||rect.bottom<top)delta=rect.top-top;
 }else if(rect.top<top)delta=rect.top-top;
 else if(rect.bottom>bottom)delta=rect.bottom-bottom;
 if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
}
function pendingField(id){
 const field=$(id);
 requestAnimationFrame(()=>revealInput(field));
}
let inputTimer;
function settleField(){
 clearTimeout(inputTimer);
 const field=document.activeElement;
 if(!field?.matches?.('#app input:not([type=file]),#app textarea,#app select'))return;
 // Wait for the operating system to finish resizing and panning the keyboard.
 inputTimer=setTimeout(()=>{if(field===document.activeElement)revealInput(field)},120);
}
document.addEventListener('focusin',settleField);
document.addEventListener('touchmove',()=>clearTimeout(inputTimer),{passive:true});
window.addEventListener('resize',settleField);
window.visualViewport?.addEventListener('resize',()=>{settleField();positionValuePicker()});
window.visualViewport?.addEventListener('scroll',positionValuePicker);
function updateSetsField(el){
 syncInputs();
 if(!applySetSelection(el)){
  el.value=String(el.id==='defaultSets'?defaultSets():setsOf(device(el.dataset.setsDevice)));
  render();return;
 }
 if(el.id==='defaultSets')return;
 if(el.dataset.setsDevice){
  const item=device(el.dataset.setsDevice);
  focusBuffers.delete(item.id);focus.drafts.delete(item.id);
  if(state.openLog===item.id){
   if(multi(item)){
    const old=rowEdit?.id===item.id?rowEdit.rows:[{weight:state.logWeight,reps:state.logReps}];
    rowEdit={id:item.id,rows:working(item).map((r,i)=>old[i]||r)};
   }else{const v=rowEdit?.rows[0]||trainingValues(item);state.logWeight=String(v.weight);state.logReps=String(v.reps);rowEdit=null}
  }
  render();return
 }
 const d=device(el.dataset.setsDevice),cell=el.closest('.setsControl');
 if(cell)cell.firstElementChild.firstChild.nodeValue=setCountLabel(setsOf(d))+' ';
 const box=el.closest('.focusEntry,.variantPanel');
 if(!box)return;
 const done=focusRecorded(d.history.find(h=>h.date===today()),box.classList.contains('focusEntry')?focusValues(d):trainingValues(d),d);
 const record=box.querySelector('[data-action="recordLog"]'),mark=box.querySelector('.focusRecord');
 if(record)record.disabled=done;
 if(mark)mark.innerHTML=done?'✓':'<i></i>';
}
function loggedCards(day){
 const ids=new Set(journal().filter(x=>x.h.date===day).map(x=>x.c.id));
 return liveCards().filter(c=>ids.has(c.id)).sort((a,b)=>exerciseLabel(a).localeCompare(exerciseLabel(b)));
}
function validLogPlan(){
 const name=state.logPlan.name.trim().toLowerCase();
 return !!name&&name!=='smart training'&&name!==SMART.toLowerCase()&&!db.plans.some(p=>[p,categoryLabel(p,'plans')].some(s=>s.toLowerCase()===name));
}
function logPlanUI(){
 const draft=state.logPlan,n=draft.ids.length,label=uiText('Trainingsplan anlegen','Create workout plan'),ok=validLogPlan()&&n;
 const title='<div class="row">'+backUI()+'<h2>'+label+'</h2></div>';
 const field='<div class="exerciseSearchRow compactAllActions categoryDirectCreate"><div class="searchField"><input class="field" id="logPlanName" aria-label="'+label+'" placeholder="'+label+'" value="'+attr(draft.name)+'"><button class="focusRound categoryAddInside '+(ok?'selected':'')+'" data-action="saveLogPlan" aria-label="'+label+'" '+(ok?'':'disabled')+'>'+plusGlyph()+'</button></div></div>';
 const count='<div class="small muted allSortStatus">('+n+' '+(n===1?uiText('Übung zugeordnet','exercise assigned'):uiText('Übungen zugeordnet','exercises assigned'))+')</div>';
 return '<div class="sectionSticky smartHead">'+title+field+'<div id="logPlanError" class="small muted" role="status">'+logPlanError()+'</div>'+count+'</div>'+loggedCards(draft.day).map(c=>{
  const on=draft.ids.includes(c.id),v=liveDevices().filter(d=>d.card===c.id).length;
  return '<div class="panel row smartChoice assignRow72">'+thumb(c.photo,true)+'<span class="grow"><strong>'+esc(exerciseLabel(c))+'</strong><span class="small muted">'+v+' '+(v===1?uiText('Variante','variant'):uiText('Varianten','variants'))+'</span></span><button type="button" class="pick72" data-action="pickLogCard" data-id="'+c.id+'" aria-label="'+attr(exerciseLabel(c))+'" aria-pressed="'+on+'">'+mark72(on?1:0)+'</button></div>';
 }).join('');
}
function logPlanError(){
 return state.logPlan.name.trim()&&!validLogPlan()?uiText('Name bereits vorhanden.','Name already in use.'):'';
}
function syncLogPlan(){
 const field=$('logPlanName');
 if(!field||!state.logPlan)return;
 state.logPlan.name=field.value;
 const button=field.nextElementSibling;
 button.disabled=!validLogPlan()||!state.logPlan.ids.length;
 button.classList.toggle('selected',!button.disabled);
 $('logPlanError').textContent=logPlanError();
}
function saveLogPlan(){
 const draft=state.logPlan;
 if(!draft||!validLogPlan())return;
 const name=draft.name.trim(),ids=loggedCards(draft.day).map(c=>c.id).filter(id=>draft.ids.includes(id));
 if(!ids.length)return;
 const old=db;
 // One save, with existing exercise IDs, photos and variant histories intact.
 db={...old,plans:[...old.plans,name],cards:old.cards.map(c=>ids.includes(c.id)?{...c,plans:[...c.plans,name]}:c),
 orders:{...old.orders,[name]:ids},categoryCreated:{...old.categoryCreated,plans:{...old.categoryCreated?.plans,[name]:Date.now()}},
 categoryExerciseSort:{...old.categoryExerciseSort,muscles:old.categoryExerciseSort?.muscles||{},plans:{...old.categoryExerciseSort?.plans,[name]:{mode:'manual',order:[...ids]}}}};
 if(!save()){db=old;render();return}
 state.logPlan=null;state.screen='home';state.tab='plans';state.menuOpen=false;
 action('category',{dataset:{name}});window.scrollTo(0,0);
}
function renderStatsFilter(){const sc=$('statsScroll');const left=sc?sc.scrollLeft:null;state.statsAutoScroll=false;render();const next=$('statsScroll');if(next&&left!==null)next.scrollLeft=left;}
function action(a,el){
 if(a==='unfold74'){unfold74=!unfold74;el.setAttribute('aria-expanded',String(unfold74));$('backupDetails74').hidden=!unfold74;return}

 if(a==='autoSwitch74'){auto74.toggleAuto();return}
 if(a==='autoList74'){state.menuOpen=false;render();auto74.showList();return}
 if(a==='designB'){useB=!useB;localStorage.setItem(modeDesignKey,useB?'V2':'V1');render();return}
 if(state.screen==='assign'&&['tab','menu'].includes(a)&&assignChangesV2.size)return leaveAssignV2(()=>action(a,el));
 if(a==='tab'||(menuOriginV2&&state.screen===menuOriginV2.screen&&!state.menuOpen&&a!=='menu'))menuOriginV2=null;
 if(['tab','menu','openCard','category','settings','newCard','assign','allSortEdit'].includes(a))searchV2=false;
 if(a==='simpleSwitch'){switchSimple();return}
 if(simpleMode()&&(/^(smart|session|stats|load)/.test(a)||['recordLog','saveLog','focusRecord','record48','progress48','focusDoneToggle','openStats','editHistory','deleteHistory','saveHistory','logPlan','saveLogPlan','toggleLogDay','vaultRemoveEntry'].includes(a)||(a==='tab'&&el.dataset.id==='log')))return;
 if(a.startsWith('vault'))return vaultAction(a,el);if(a.startsWith("session"))return sessionClick(a,el);if(a.startsWith("smart"))return smartAction(a,el);if(!['recordLog','saveLog','clearNotice','toggleNextPlanned'].includes(a)){state.noticeDeviceId=null;state.notice=''}const id=Number(el.dataset.id),name=el.dataset.name,delta=Number(el.dataset.delta);switch(a){
case 'sets58':editSets58(device(id));break;case 'resetAll68':resetAll68();break;case 'photoDelete':deleteAllPhotos();break;case 'reset58':reset58();break;case 'compress58':compress58();break;case 'focusMode':switchTraining(focus.active?0:-1);break;
case 'mode48':switchTraining(id);break;
case 'pick48':if(device(id)?.card===deck48.current){
 deck48.chosen=id;render();
 center59();
}break;
case 'swapFocus':openSwapDialog(id);break;
case 'swapExercise':openSwapDialog();break;
case 'stackList':openStack();break;
case 'progress48':openProgress();break;
case 'turn48':{if(deck48.peek){
 const next=deck48.visible[deck48.visible.indexOf(deck48.current)+id];
 if(next!=null){deck48.peek=null;deck48.current=next;deck48.chosen=null;render()}
 break
}const rail=$('rail48');rail?.turn60?.(id);break}
case 'record48':if(deck48.chosen&&device(deck48.chosen)?.card===deck48.current)action('focusRecord',{dataset:{id:deck48.chosen}});break;
case 'metric48':deck48.metrics[id]=!deck48.metrics[id];render();break;
case 'focusGroupToggle':if(focus.expanded.has(id))focus.expanded.delete(id);else {active69=id;focus.expanded.add(id)}render();break;
case 'showPlanName':showSettingInfo('focusPlanName');break;
case 'focusFilter':focus.open=!focus.open;focus.searchOpen=false;render();break;
case 'focusSearchToggle':focus.searchOpen=!focus.searchOpen;focus.open=false;render();if(focus.searchOpen)$('focusSearch')?.focus({preventScroll:true});break;
case 'focusDoneToggle':focus.hideDone=!focus.hideDone;localStorage.setItem('gymcards-focus-hide-done',String(focus.hideDone));render();break;
case 'focusTag':deck48.peek=null;if(el.dataset.key==='studios')toggleGym(name);else focus[el.dataset.key]=toggle(focus[el.dataset.key],name);render();break;
case 'focusApplyFilters':focus.open=false;render();break;
case 'focusReset':clearSharedV2();render();break;
case 'focusHistory':case 'focusNotes':focus.y=window.scrollY;state.cardId=device(id).card;action(a==='focusHistory'?'history':'notes',el);break;
case 'settingInfo':showSettingInfo(name);break;
case 'separateSets':if(!globalSets58)break;db.separateSets=!db.separateSets;focusBuffers.clear();focus.drafts.clear();rowEdit=null;state.openLog=null;if(!save())db.separateSets=!db.separateSets;render();break;
case 'focusGain':toggleFocusGain(el);return;
case 'displayGain':el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'));fitSetNumbers();break;
case 'focusRecord':{if(multi(device(id))){storeRows(device(id),true,true);break}const d=device(id),v=focusValues(d);if(focusRecorded(d.history.find(h=>h.date===today()),v,d))break;state.openLog=id;state.logWeight=v.weight;state.logReps=v.reps;if(!validLog()){state.openLog=null;state.notice='Bitte gültige Werte eingeben.';state.noticeDeviceId=id;render();break}focus.drafts.delete(id);action('saveLog',el);break}

case 'imprint72':case 'privacy72':{
 const privacy=a==='privacy72';
 const title=privacy?uiText('Datenschutzerklärung','Privacy notice'):uiText('Impressum','Legal notice');
 const details=privacy?uiText('GymCards speichert deine Übungen, Trainingswerte, Notizen und Fotos im lokalen App-Speicher. Wenn du ein Backup exportierst, enthält es auch deine Fotos und Aufzeichnungen. Bewahre die Datei sicher auf.','GymCards stores your exercises, training data, notes and photos locally. Exported backups include your photos and records. Keep them safe.'):uiText('Entwicklung und Kontakt','Development and contact');
 modal58(title,'<p><b>'+uiText('Entwurf für die Testversion','Draft for the test version')+'</b></p><p>'+details+'</p><p>Stefan Maurek · Mauki Labs<br><a style="color:var(--accent-ink)" href="mailto:mauki.labs@gmx.net">mauki.labs@gmx.net</a></p><p class="muted">'+uiText('Die Angaben sind noch unvollständig und werden vor dem kommerziellen Vertrieb ergänzt.','These details are incomplete and will be updated before commercial distribution.')+'</p>',[[uiText('Schließen','Close'),null]],'discard69');break}
case 'about':aboutOrigin72=state.screen;state.menuOpen=false;menuOriginV2=null;show('about');break;
case 'guide':state.menuOpen=false;menuOriginV2=null;render();showGuide69(false);break;

case 'language':setLanguage(language==='de'?'en':'de');render();break;
case 'settings':settingsReturn=state.screen;state.menuOpen=false;show('settings');break;
case 'defaultUnit':db.defaultUnit=defaultUnit()==='kg'?'lb':'kg';save();render();break;
case 'deviceUnit':state.deviceDraft.unit=unitOf(state.deviceDraft)==='kg'?'lb':'kg';render();break;
case 'themeSwitch':el={dataset:{id:theme==='pink'?'dark':'pink'}};
case 'theme':theme=el.dataset.id==='pink'?'pink':'dark';try{localStorage.setItem(THEME_KEY,theme)}catch{}applyTheme();render();break;
case 'menu':{unfold74=false;
 if(menuOriginV2&&state.screen!==menuOriginV2.screen){
  const origin=menuOriginV2;menuOriginV2=null;
  state.menuOpen=false;state.confirm=null;state.screen=origin.screen;
  if(origin.screen==='home'&&state.tab!==origin.tab){state.tab=origin.tab;state.category=origin.category}
  if(state.screen.startsWith('smart')&&!smart().on){state.screen='home';state.category=null}
  render();window.scrollTo(0,origin.y);break
 }
 state.menuOpen=!state.menuOpen;
 menuOriginV2=state.menuOpen?{screen:state.screen,tab:state.tab,category:state.category,y:window.scrollY}:null;
 render();break
}
case 'edgeV2':edge68=el.dataset.edge;localStorage.setItem(edgeKey68,edge68==='off'?'off':String(edge68==='right'));render();break;
case 'backupSwitch':{
 const enabled=reminder().enabled===false;
 backupGeneration++;
 if(!updateReminder({enabled,pending:null}))state.notice=uiText('Einstellung konnte nicht gespeichert werden.','Unable to save this setting.');
 render();break}
case 'muscleRoles':{
 const old=db.muscleRoles;db.muscleRoles=!old;
 if(!save())db.muscleRoles=old;
 if(!db.muscleRoles){state.primaryOnly=false}
 render();break}
case 'primaryOnly':state.primaryOnly=!state.primaryOnly;render();break;
case 'statsPrimary':state.primaryOnly=!state.primaryOnly;renderStatsFilter();break;
case 'loadView63':case 'loadRow':case 'loadDays':case 'loadGear':case 'loadMin':case 'loadMax':volumeAction(a,id);break;
case 'statsFold':{
 const panel=el.dataset.panel;
 if(panel!=='overview'&&panel!=='load')break;
 statsView[panel]=!statsView[panel];
 if(panel==='overview'){if(!statsView.overview)state.statsFilterOpen=false;state.statsAutoScroll=statsView.overview;render()}else renderStatsFilter();
 break
}
case 'loadSort':state.loadSort=(state.loadSort+1)%3;renderStatsFilter();break;
case 'openStats':state.statsFilterOpen=state.filterOpen=false;
 statsView.overview=false;statsView.load=false;
 state.loadEdit=false;state.loadDetail=null;state.statsAutoScroll=false;show('stats');break;
case 'statsMode':state.statsMode=el.dataset.mode;state.statsSelected=null;state.statsAutoScroll=true;render();break;
case 'statsMetric':state.statsMetric=el.dataset.metric;state.statsSelected=null;state.statsAutoScroll=true;render();break;
case 'statsFilterOpen':state.statsFilterOpen=!statsView.overview||!state.statsFilterOpen;statsView.overview=true;renderStatsFilter();break;
case 'statsFilter':state.filters=toggle(state.filters,name);renderStatsFilter();break;
case 'statsApplyFilters':state.statsFilterOpen=false;renderStatsFilter();break;
case 'statsClearFilters':clearSharedV2();renderStatsFilter();break;
case 'statsYear':state.statsYear+=delta;state.statsSelected=null;state.statsAutoScroll=true;render();break;
case 'statsSelect':{const sc=$('statsScroll'),left=sc?sc.scrollLeft:0;state.statsSelected=el.dataset.key;render();if($('statsScroll'))$('statsScroll').scrollLeft=left;break}
case 'logPlan':{
 const day=el.dataset.date,ids=loggedCards(day).map(c=>c.id);if(!ids.length){state.noticeDeviceId=null;state.notice=uiText('Keine aktiven Übungen für diesen Plan.','No active exercises for this plan.');render();break}
 state.logPlan={day,ids,name:uiText('Training ','Workout ')+dateFmt(day)};show('logPlan');break}
case 'pickLogCard':state.logPlan.ids=toggle(state.logPlan.ids,id);render();break;
case 'saveLogPlan':saveLogPlan();break;
case 'logPeriod':{const k=el.dataset.period;periodStateV2.set(k,!periodOpenV2(k));render();break}
case 'toggleLogDay':{const date=el.dataset.date;state.expandedLogDays=state.expandedLogDays.includes(date)?state.expandedLogDays.filter(d=>d!==date):[...state.expandedLogDays,date];render();break}
case 'tab':state.filterOpen=false;state.logPlan=null;state.categorySortOpen=false;state.editingName=null;state.categoryName='';state.allSortDraft=null;state.allSortOpen=false;if(el.dataset.id==='log'&&state.tab!=='log'){state.expandedLogDays=[];periodStateV2.clear()}state.screen='home';state.cardOrigin=null;state.menuOpen=false;state.tab=el.dataset.id;state.statsAutoScroll=true;state.category=null;state.manage=false;state.categorySortEditing=false;state.addingCategory=false;state.sorting=false;state.notice='';render(true);break;
case 'back':back();break;
case 'zoomPhoto':{const img=el.querySelector('img');if(img){state.zoomPhoto=img.src;updatePhotoOverlay()}break}
case 'closeZoom':state.zoomPhoto=null;updatePhotoOverlay();break;
case 'studios':state.menuOpen=false;state.editingName=null;state.studioName='';show('studios');break;
case 'addCategory':state.manage=false;state.filterOpen=state.menuOpen=state.categorySortOpen=false;state.addingCategory=true;state.editingName=null;state.categoryName='';render();$('categoryName')?.focus({preventScroll:true});break;
case 'categorySortToggle':state.filterOpen=false;state.manage=false;state.categorySortOpen=!state.categorySortOpen;render();break;
case 'categorySortEdit':state.categorySortOpen=false;state.categorySortEditing=true;db.categoryModes??={};db.categoryModes[key()]='manual';save();render();break;
case 'categorySortDone':state.categorySortEditing=false;render();break;
case 'categorySort':state.categorySortEditing=false;db.categoryModes??={};db.categoryModes[key()]=el.dataset.mode;save();render();break;
case 'categoryMove':{const a=db[key()],i=a.indexOf(name),j=i+delta;if(i>=0&&j>=0&&j<a.length){[a[i],a[j]]=[a[j],a[i]];if(!save())[a[i],a[j]]=[a[j],a[i]];render()}break}
case 'manage':state.filterOpen=state.categorySortOpen=false;state.categorySortEditing=false;state.addingCategory=false;state.manage=!state.manage;state.editingName=null;state.categoryName='';render();break;
case 'category':if(state.categorySortEditing)break;state.categorySortOpen=false;state.editingName=null;state.categoryName='';state.searchText='';state.allSortDraft=null;state.allSortOpen=false;state.filterOpen=false;state.category=name;state.manage=false;state.categorySortEditing=false;state.addingCategory=false;state.sorting=false;state.notice='';render();break;
case 'backCategory':state.searchText='';state.allSortDraft=null;state.allSortOpen=false;state.filterOpen=false;state.category=null;state.sorting=false;render();break;
case 'clearExerciseSearch':{const f=$('exerciseSearch');state.searchText='';if(f){f.value='';f.focus({preventScroll:true});refreshSearch(f)}break}
case 'toggleSearch':state.searchOpen=!state.searchOpen;state.searchText='';render();if(state.searchOpen)$('exerciseSearch')?.focus({preventScroll:true});break;
case 'filterOpen':state.categorySortOpen=false;state.allSortOpen=false;state.filterOpen=!state.filterOpen;render();break;
case 'filter':state.filters=toggle(state.filters,name);render();break;
case 'applyFilters':state.filterOpen=false;render();break;
case 'clearCardStudios':if(state.screen==='card'){listGyms=[];render()}break;
case 'clearFilters':clearSharedV2();render();break;
case 'allSortOpen':state.allSortOpen=!state.allSortOpen;state.filterOpen=false;render();break;
case 'allSortSelect':{const mode=el.dataset.mode;if(allSortOptions().some(([k])=>k===mode)){if(scoped()){scopeData().mode=mode;save()}else{const old=db.allSortMode;db.allSortMode=mode;if(!save())db.allSortMode=old}}render();break}
case 'closeAllSort':state.allSortOpen=false;render();break;
case 'allSortEdit':state.allSortDraft=allOrder();if(!persistExerciseOrder(state.allSortDraft)){state.allSortDraft=null;}state.allSortOpen=false;state.filterOpen=false;render();break;
case 'allSortMove':{const o=state.allSortDraft;if(!o)break;const i=o.indexOf(id),j=i+delta;if(i>=0&&j>=0&&j<o.length){[o[i],o[j]]=[o[j],o[i]];if(!persistExerciseOrder(o))[o[i],o[j]]=[o[j],o[i]];render()}break}
case 'allSortCancel':state.allSortDraft=null;render();break;
case 'allSortSave':{if(!state.allSortDraft)break;if(scoped()){scopeData().order=[...state.allSortDraft];scopeData().mode='manual';if(key()==='plans')db.orders[state.category]=[...state.allSortDraft];save();state.allSortDraft=null;render();break}const old=db.allOrder,mode=db.allSortMode;db.allOrder=[...state.allSortDraft];db.allSortMode='manual';if(save())state.allSortDraft=null;else{db.allOrder=old;db.allSortMode=mode}render();break}
case 'sort':state.sorting=!state.sorting;render();break;
case 'movePlan':{const o=[...(db.orders[state.category]||[])],i=o.indexOf(id),j=i+delta;if(i>=0&&j>=0&&j<o.length){[o[i],o[j]]=[o[j],o[i]];db.orders[state.category]=o;save();render()}break}
case 'assignView72':if(id===assignView72)break;visibleIds72=null;assignView72=id;render(true);window.scrollTo(0,0);break;case 'assign':visibleIds72=null;assignView72=0;assignChangesV2.clear();show('assign');break;
case 'finishAssign':exitAssignV2(true);break;
case 'assignCard':changeAssignmentV2(id);break;
case 'addTraining69':{
 if(!focus.active||state.screen!=='focus')break;
 actions69(el);break}
case 'newCard':state.openLog=null;state.editing=false;state.cardDraft={name:'',muscles:[],plans:[],photo:null};show('cardForm');break;
case 'editCard':{state.openLog=null;const c=card(state.cardId);state.editing=true;state.cardDraft={name:exerciseLabel(c),muscles:[...c.muscles],secondaryMuscles:[...secondaries(c)],plans:[...c.plans],photo:c.photo};show('cardForm');break}
case 'trainingDetails':
 if(focus.active&&state.screen==='focus'&&card(id)){
  focus.y=window.scrollY;state.cardOrigin='training';state.cardId=id;state.openLog=null;show('card')
 }
 break;
case 'openCard':state.cardOrigin=state.tab==='log'?'log':null;state.cardId=id;state.openLog=null;show('card');break;
case 'draftTag':if(el.dataset.key==='muscles'){cycleMuscle(state.cardDraft,name);render();break}state.cardDraft[el.dataset.key]=toggle(state.cardDraft[el.dataset.key],name);render();break;
case 'saveCard':{state.cardDraft.name=($('cardName')?.value||'').trim();if(!state.cardDraft.name){state.notice='Bitte einen Übungsnamen eingeben.';render();break}const move=moves74.get(state.cardDraft);
 if(move){
 if(liveCards().some(c=>exerciseLabel(c).trim().toLowerCase()===state.cardDraft.name.toLowerCase())){state.notice=uiText('Diese Übung gibt es bereits.','This exercise already exists.');render();break}
 finishMove74(move,{id:newItemId(true),...state.cardDraft},true);break
 }
 if(pending69){

 if(pending69.plan)planPrompt69(state.cardDraft.name,pending69.plan,create69);
 else create69(false);
 break}
if(state.editing&&draft69){Object.assign(draft69.c,state.cardDraft);state.editing=false;state.screen='card';render();restoreScroll();break}
if(state.editing){const c=card(state.cardId);if(state.cardDraft.name===exerciseLabel(c))state.cardDraft.name=c.name;else {delete c.preset03;delete c.defaultName68;}Object.assign(c,state.cardDraft);for(const p of db.plans){const o=db.orders[p]||[];db.orders[p]=c.plans.includes(p)?o.includes(c.id)?o:[...o,c.id]:o.filter(x=>x!==c.id)}}else{const c={id:newItemId(true),...state.cardDraft};db.cards.push(c);state.cardId=c.id;for(const p of c.plans)(db.orders[p]??=[]).push(c.id)}save();state.screen='card';render();restoreScroll();break}
case 'newDevice':state.openLog=null;state.editing=false;state.deviceDraft={name:nextVariant58(),setOverride58:false,studio:defaultStudio(),photo:null,unit:defaultUnit(),sets:defaultSets()};show('deviceForm');break;
case 'editDevice':{state.openLog=null;const d=device(id);state.deviceId=id;state.editing=true;state.deviceDraft={assisted:!!d.assisted,name:variantLabel68(d),studio:d.studio,photo:d.photo,unit:unitOf(d)};show('deviceForm');break}
case 'saveDevice':{const n=($('deviceName')?.value||'').trim(),s=$('deviceStudio')?.value;if(!n){state.notice='Bitte einen Variantennamen eingeben.';render();break}if(state.editing){
 const d=device(state.deviceId),same=n===variantLabel68(d);
 if(!same)delete d.defaultName68;
 Object.assign(d,{...state.deviceDraft,name:same?d.name:n,studio:s});
}else {const added={id:newItemId(false),card:state.cardId,...state.deviceDraft,name:n,studio:s,notes:'',history:[]};
 if(draft69&&added.card===draft69.c.id)commit69();
 db.devices.push(added);
 if(direct69){added69.add(added.id);save();return69(direct69,added.id);break}
 if(fresh69)last69=added.id;
 }save();state.screen='card';render();restoreScroll();break}
case 'moveDevice':{const a=db.devices,i=a.findIndex(d=>d.id===id);if(i<0)break;const peers=a.map((d,k)=>({d,k})).filter(x=>x.d.card===a[i].card&&x.d.studio===a[i].studio),pos=peers.findIndex(x=>x.d.id===id),j=pos+delta;if(j>=0&&j<peers.length){[a[i],a[peers[j].k]]=[a[peers[j].k],a[i]];save();render()}break}
case 'toggleNextPlanned':{const d=device(id);d.plannedNext=!d.plannedNext;save();render();break}
case 'recordLog':{if(multi(device(id))){storeRows(device(id),true,false);break}const d=device(id),v=trainingValues(d);if(focusRecorded(d.history.find(h=>h.date===today()),v,d))break;if(v.weight===''||v.reps===''||!Number.isInteger(Number(v.reps))||Number(v.reps)<1){if(state.openLog!==id)action('openLog',el);break}state.openLog=id;state.logWeight=v.weight;state.logReps=v.reps;action('saveLog',el);break}
case 'openLog':{if(multi(device(id))){state.openLog=state.openLog===id?null:id;rowEdit=state.openLog===id?{id,rows:working(device(id))}:null;render();break}if(state.openLog===id){state.openLog=null;render();break}const d=device(id),v=trainingValues(d);state.openLog=id;state.logWeight=v.weight;state.logReps=v.reps;render();pendingField('logWeight');break}
case 'saveTrainingValues':{if(multi(device(state.openLog))){storeRows(device(state.openLog),false,false);break}const d=device(state.openLog);if(!d)break;if(!validLog()){state.notice='Bitte gültige Werte für Gewicht und Wiederholungen eingeben.';state.noticeDeviceId=d.id;render();break}if(simpleMode()){if(storeSimple(d,[{weight:Number(state.logWeight),reps:Number(state.logReps)}],false)){state.openLog=null;state.notice='';state.noticeDeviceId=null}render();break}const old=d.trainingValues;rememberStart08(d,[trainingValues(d)]);d.trainingValues={weight:Number(state.logWeight),reps:Number(state.logReps)};if(!save()){if(old)d.trainingValues=old;else delete d.trainingValues;state.noticeDeviceId=d.id;render();break}focus.drafts.delete(d.id);state.openLog=null;state.notice='';state.noticeDeviceId=null;render();break}
case 'closeLog':state.openLog=null;render();break;
case 'togglePlanned':state.logPlanned=!state.logPlanned;render();break;
case 'saveLog':{
 const d=device(state.openLog);
 if(!d||simpleMode())break;
 if(!validLog()){state.notice='Bitte gültige Werte für Gewicht und Wiederholungen eingeben.';state.noticeDeviceId=d.id;render();break}
 const old={history:d.history,satzwerte:d.satzwerte,trainingValues:d.trainingValues,plannedNext:d.plannedNext,start08:d.start08};
 const day=today(),existing=d.history.find(x=>x.date===day);
 freezeSmart();
 const h={...(existing||{date:day,recordedAt:Date.now()}),unit:unitOf(d),weight:Number(state.logWeight),reps:Number(state.logReps),sets:setsOf(d),planned:existing?!!existing.planned:!!d.plannedNext};
 delete h.rows;
 delete h.start08;
 attachStart08(d,h,existing);
 const increased=!!progress(h,priorFor(d,h),d)[0];
 d.trainingValues=copyPair(h);
 d.satzwerte=Array.from({length:Math.max(setsOf(d),d.satzwerte?.length||0)},()=>copyPair(h));
 focusBuffers.delete(d.id);focus.drafts.delete(d.id);
 d.history=existing?d.history.map(x=>x===existing?h:x):[...d.history,h];
 if(increased&&(!existing||unitOf(existing)!==h.unit||Number(existing.weight)!==h.weight||Number(existing.reps)!==h.reps))d.plannedNext=false;
 state.openLog=null;state.notice=increased?uiText('Steigerung gespeichert.','Increase saved.'):'Training für heute aufgezeichnet.';state.noticeDeviceId=d.id;
 if(save())afterRecorded48(d);else Object.assign(d,old);
 render();break
}
case 'editChange':toggleChange(id);break;
case 'saveChange':applyChange();break;
case 'deleteChange':{
 if(!changeEdit)break;
 const entry=changeEdit.entry;
 state.confirm={kind:'simpleChange',entry,name:uiText('Steigerung vom ','Increase on ')+dateFmt(entry.date)+' · '+variantLabel68(device(state.deviceId))};
 render();break
}
case 'relocate74':syncInputs();relocate74(device(state.deviceId));break;case 'assistance74':{syncInputs();const d=state.deviceDraft;d.assisted=!d.assisted;render();break}case 'progress74':chart74.open=!chart74.open;render();break;
case 'period74':chart74.period=id;render();break;
case 'metric74':chart74.metric=id;render();break;
case 'history':chart74.open=false;changeEdit=null;state.deviceId=id;state.editDate=null;show('history');break;
case 'notes':state.deviceId=id;state.notes=note68(device(id));show('notes');break;
case 'saveNotes':{const d=device(state.deviceId),v=$('notes').value;if(v!==note68(d)){delete d.defaultNote68;d.notes=v}}save();back();break;
case 'editHistory':{changeEdit=null;const h=device(state.deviceId).history.find(h=>h.date===el.dataset.date);rowEdit=historical(h)?{id:state.deviceId,rows:pastRows(h)}:null;state.editDate=state.editDate===h.date?null:h.date;state.logWeight=String(h.weight);state.logReps=String(h.reps);state.logPlanned=h.planned;render();if(state.editDate)pendingField('logWeight');break}
case 'saveHistory':{if(historical(device(state.deviceId).history.find(h=>h.date===state.editDate))){saveRowHistory();break}if(!validLog()){state.notice='Bitte gültige Werte eingeben.';render();break}const h=device(state.deviceId).history.find(x=>x.date===state.editDate);const d=device(state.deviceId);const prior=priorFor(d,h);const followsLatest=last(d)===h&&d.trainingValues&&Number(d.trainingValues.weight)===Number(h.weight)&&Number(d.trainingValues.reps)===Number(h.reps);Object.assign(h,{weight:Number(state.logWeight),reps:Number(state.logReps),planned:state.logPlanned});if(followsLatest)d.trainingValues={weight:h.weight,reps:h.reps};if(h===last(d)&&progress(h,prior).some(Boolean)&&d.plannedNext)d.plannedNext=false;state.editDate=null;save();render();break}
case 'deleteHistory':state.confirm={kind:'history',id:state.deviceId,date:state.editDate,name:dateFmt(state.editDate)};render();break;
case 'deleteCard':state.confirm={kind:'card',id:state.cardId,name:exerciseLabel(card(state.cardId))};render();break;
case 'deleteDevice':state.confirm={kind:'device',id:state.deviceId,name:variantLabel68(device(state.deviceId))};render();break;
case 'deleteCategory':{state.confirm={kind:'category',key:key(),name};render();break}
case 'renameCategory':state.categorySortOpen=false;state.editingName=name;state.categoryName=categoryLabel(name,key());render();pendingField('categoryName');break;
case 'cancelCategory':state.addingCategory=false;state.editingName=null;state.categoryName='';render();break;
case 'saveCategory':{const k=key(),entered=($('categoryName')?.value||'').trim(),old=state.editingName,n=old&&entered===categoryLabel(old,k)?old:entered;if(!n||db[k].some(x=>(x.toLowerCase()===n.toLowerCase()||categoryLabel(x,k).toLowerCase()===entered.toLowerCase())&&x!==old)){state.notice='Name leer oder bereits vorhanden.';render();break}if(old){if(k==='plans'&&n!==old&&db.smart)smart().offPlans=smart().offPlans.map(p=>p===old?n:p);if(entered!==categoryLabel(old,k))db.categoryDefaults[k]=db.categoryDefaults[k].filter(x=>x!==old);if(k==='muscles'&&n!==old&&db.smart){const p=smart().priorities;p['m:'+n]=priority(old);delete p['m:'+old]}if(n!==old&&db.categoryCreated?.[k]?.[old]){db.categoryCreated[k][n]=db.categoryCreated[k][old];delete db.categoryCreated[k][old]}if(n!==old&&db.categoryExerciseSort?.[k]?.[old]){db.categoryExerciseSort[k][n]=db.categoryExerciseSort[k][old];delete db.categoryExerciseSort[k][old]}if(n!==old)db.categoryDefaults[k]=db.categoryDefaults[k].filter(x=>x!==old);db[k]=db[k].map(x=>x===old?n:x);db.cards.forEach(c=>{c[k]=c[k].map(x=>x===old?n:x);if(k==='muscles'&&c.secondaryMuscles)c.secondaryMuscles=secondaries(c).map(x=>x===old?n:x)});state.filters=state.filters.map(t=>t===filterTag(k,old)?filterTag(k,n):t);if(k==='plans'){db.orders[n]=db.orders[old]||[];if(n!==old)delete db.orders[old]}}else{db.categoryCreated??={muscles:{},plans:{}};db.categoryCreated[k][n]=Date.now();db[k].push(n);if(k==='plans')db.orders[n]=[]}state.addingCategory=false;state.editingName=null;state.categoryName='';save();render();break}
case 'renameStudio':state.editingName=name;state.studioName=name;render();pendingField('studioName');break;
case 'cancelStudio':state.editingName=null;state.studioName='';render();break;
case 'defaultStudio':selectDefaultStudio(name);render();break;
case 'saveStudio':{const n=($('studioName')?.value||'').trim(),old=state.editingName;if(!studioCanSave(n)){state.notice='Name leer oder bereits vorhanden.';render();break}if(old){if(defaultStudio()===old)db.defaultStudio=n;listGyms=listGyms.map(x=>x===old?n:x);if(db.smart)smart().gyms=smart().gyms.map(x=>x===old?n:x);db.studios=db.studios.map(x=>x===old?n:x);db.devices.forEach(d=>{if(d.studio===old)d.studio=n})}else db.studios.push(n);state.editingName=null;state.studioName='';save();render();break}
case 'gymArchive75':gymChange75(name,true);break;case 'gymRestore75':gymChange75(name,false);break;case 'deleteStudio':if(db.devices.some(d=>d.studio===name)){state.notice=uiText('Diesem Studio sind noch Varianten zugeordnet. Bitte ordne sie zuerst einem anderen Studio zu.','Variants are still assigned to this gym. Please reassign them before deleting it.');render();break}state.confirm={kind:'studio',name};render();break;
case 'cancelDelete':state.confirm=null;render();break;
case 'confirmDelete':{const c=state.confirm;if(!c)break;
if(c.kind==='simpleChange'){
 state.confirm=null;
 if(c.entry===changeEdit?.entry)applyChange(true);else render();
 break
}
if(c.kind==='archiving'){storeArchived(c);break}
const beforeDelete=JSON.stringify(db),oldScreen=state.screen;
if(c.kind==='pastEntry'){
 const target=device(c.id)||db.pastVariants?.find(v=>v.id===c.id);
 if(target){target.history=target.history.filter(h=>h.date!==c.date);if(!target.history.length)state.screen='home'}
}
if(c.kind==='card'||c.kind==='device')preserveDeleted(c.kind,c.id);
if(db.smart){const s=smart();if(c.kind==='category'&&c.key==='plans'){s.offPlans=s.offPlans.filter(p=>p!==c.name);s.exceptions=s.exceptions.filter(id=>card(id)&&excluded74(card(id)).length)}if(c.kind==='category'&&c.key==='muscles')delete s.priorities['m:'+c.name];if(c.kind==='studio')s.gyms=s.gyms.filter(x=>x!==c.name);if(c.kind==='card'){s.omit=s.omit.filter(id=>id!==c.id);if(s.session?.ids)s.session.ids=s.session.ids.filter(id=>id!==c.id)}}if(c.kind==='card'){if(Array.isArray(db.allOrder))db.allOrder=db.allOrder.filter(id=>id!==c.id);db.cards=db.cards.filter(x=>x.id!==c.id);db.devices=db.devices.filter(d=>d.card!==c.id);Object.keys(db.orders).forEach(k=>db.orders[k]=db.orders[k].filter(id=>id!==c.id));state.screen='home'}if(c.kind==='device'){db.devices=db.devices.filter(d=>d.id!==c.id);state.screen='card'}if(c.kind==='history'){device(c.id).history=device(c.id).history.filter(h=>h.date!==c.date);state.editDate=null}if(c.kind==='category'){if(db.categoryCreated?.[c.key])delete db.categoryCreated[c.key][c.name];db.cards.forEach(x=>{x[c.key]=x[c.key].filter(n=>n!==c.name);if(c.key==='muscles'&&x.secondaryMuscles)x.secondaryMuscles=secondaries(x).filter(n=>n!==c.name)});if(db.categoryExerciseSort?.[c.key])delete db.categoryExerciseSort[c.key][c.name];state.filters=state.filters.filter(n=>n!==filterTag(c.key,c.name));db.categoryDefaults[c.key]=db.categoryDefaults[c.key].filter(x=>x!==c.name);db[c.key]=db[c.key].filter(x=>x!==c.name);if(c.key==='plans')delete db.orders[c.name]}if(c.kind==='studio'){if(defaultStudio()===c.name)db.defaultStudio=universalGym;db.archivedGyms=(db.archivedGyms||[]).filter(n=>n!==c.name);db.studios=db.studios.filter(x=>x!==c.name);listGyms=hasStudioFilter()?listGyms.filter(x=>x!==c.name):[];}if(oldScreen==='archive')state.screen='archive';state.confirm=null;if(!save()){db=JSON.parse(beforeDelete);state.screen=oldScreen}else if(c.kind==='card'&&state.cardOrigin==='training'){state.screen='focus';state.cardOrigin=null}render();break}
case 'photo:card':case 'photo:device':{state.photoTarget=a.split(':')[1];photo58();break}
case 'removePhoto:card':state.cardDraft.photo=null;render();break;
case 'removePhoto:device':state.deviceDraft.photo=null;render();break;
case 'export':state.menuOpen=false;render();exportBackup();break;
case 'import':state.menuOpen=false;render();$('importFile').value='';$('importFile').click();break;
case 'clearNotice':state.notice='';state.noticeDeviceId=null;render();break;
}}
function syncInputs(){syncLogPlan();if($('cardName')&&state.cardDraft)state.cardDraft.name=$('cardName').value;if($('deviceName')&&state.deviceDraft){state.deviceDraft.name=$('deviceName').value;state.deviceDraft.studio=$('deviceStudio').value}if($('logWeight'))state.logWeight=$('logWeight').value;if($('logReps'))state.logReps=$('logReps').value;if($('notes'))state.notes=$('notes').value;if($('categoryName')){state.categoryName=$('categoryName').value;const add=document.querySelector('.categoryAddInside');if(add){const valid=categoryCanCreate();add.disabled=!valid;add.classList.toggle('selected',valid)}}if($('studioName')){
 state.studioName=$('studioName').value;
 const add=document.querySelector('.studioEditor .categoryAddInside');
 if(add){const valid=studioCanSave();add.disabled=!valid;add.classList.toggle('selected',valid)}
}}
$('app').addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el)return;if($('rail48')?.dataset.swiping64==='true'&&el.closest('.page48,.fixedValues58,.controls48'))return;syncInputs();action(el.dataset.action,el)});
function applySetSelection(el){const n=Number(el.value);if(!validSets(n)||n>9)return false;if(el.id==='defaultSets'){const old=db.defaultSets;db.defaultSets=n;if(!save()){db.defaultSets=old;return false}return true}if(el.dataset.setsDevice){const d=device(el.dataset.setsDevice);if(!d)return false;const old=d.sets,changed=setsOf(d)!==n;d.sets=n;if(!save(changed)){d.sets=old;return false}return true}return false}
$('app').addEventListener('change',e=>{commitSimpleField(e.target);if(e.target.id==='switch48'){switchTraining(+e.target.value);return}if(e.target.id!=='defaultSets'&&!e.target.dataset.setsDevice)return;updateSetsField(e.target);refreshRecord48()});
$('app').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.zoomable')){e.preventDefault();e.target.click()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.zoomPhoto){state.zoomPhoto=null;updatePhotoOverlay()}});
$('app').addEventListener('input',e=>{if(e.target.id==='vaultSearch'){vault.query=e.target.value;searchArchive();return}if(e.target.closest('.valuePickerField'))fitTrainingInput(e.target);if(e.target.dataset.changeRow!==undefined){
 const {changeRow,side,rowkey}=e.target.dataset;
 if(changeEdit)changeEdit.rows[+changeRow][side][rowkey]=e.target.value;
 return
}if(e.target.dataset.rowmode){handleRowInput(e.target);refreshRecord48();return}if(e.target.dataset.focusValue){const id=Number(e.target.dataset.focusId);const d=device(id);storeFocusInput(d,e.target.dataset.focusValue,e.target.value);refreshRecord48();const symbol=e.target.closest('.focusEntry')?.querySelector('.focusRecord');if(symbol)symbol.innerHTML=focusRecorded(d.history.find(h=>h.date===today()),focusValues(d),d)?'✓':'<i></i>';return}if(e.target.id==='focusSearch'||e.target.id==='exerciseSearch'){state.searchText=e.target.value;refreshSearch(e.target);return}if(e.target.matches('input,textarea,select'))syncInputs()});
$('photoFile').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith('image/')){state.notice='Bitte eine Bilddatei auswählen.';render();return}try{const data=await downsize58(f);if(state.photoTarget==='card')state.cardDraft.photo=data;else state.deviceDraft.photo=data;render()}catch{state.notice='Das Foto konnte nicht verarbeitet werden.';render()}});
$('importFile').addEventListener('change',async e=>{
 const f=e.target.files?.[0];if(!f)return;
 let incoming;
 try{
  const raw=JSON.parse(await f.text());
  incoming=validate70(raw.data??raw);
  incoming.muscleRoles??=true;
  initCategoryDefaults(incoming);initSetDefaults(incoming);captureSessions(incoming);reserveIds(incoming)
 }catch{state.notice=uiText('Backup konnte nicht gelesen werden.','Unable to read backup.');render();return}
 if(!confirm(translateNotice('Das Backup ersetzt alle derzeit gespeicherten GymCards-Daten. Fortfahren?')))return;
 const busy=document.createElement('dialog');busy.className='backupPrompt';busy.textContent=uiText('Bitte warten …','Please wait …');busy.oncancel=e=>e.preventDefault();document.body.append(busy);busy.showModal();
 try{await auto74.before("import");await auto74.saveState(incoming)}catch(err){storageError58(err);return}finally{busy.close();busy.remove()}
 db=incoming;focus.active=false;resetTrainingSwaps();clearWorkout70();focus.expanded.clear();extras69=[];added69.clear();
 state.primaryOnly=false;state.filters=[];state.loadDetail=null;finishReminder();state.allSortDraft=null;state.allSortOpen=false;state.category=null;state.tab='all';previousList=null;focusBuffers.clear();focus.drafts.clear();listGyms=[];
 channel58?.postMessage('resetAll68');show('home');alert(uiText('Backup erfolgreich geladen.','Backup restored successfully.'))
});
// iPhone-style edge swipe to go back in subviews only. Never intercept charts or controls.
let edgeSwipe=null;
document.addEventListener('touchstart',e=>{
 edgeSwipe=null;
 if(e.target.closest('#rail48')||e.touches.length!==1||(state.screen==='home'&&!(state.category&&['muscles','plans'].includes(state.tab)))||state.confirm||state.zoomPhoto||state.menuOpen)return;
 const t=e.touches[0];
 if(t.clientX>(/Android/i.test(navigator.userAgent)?65:26)||t.clientY>innerHeight-35||e.target.closest('input,textarea,select,button,a,[role=button],.statsScroll,.zoomable,[contenteditable]'))return;
 edgeSwipe={x:t.clientX,y:t.clientY,time:Date.now()};
},{passive:true});
document.addEventListener('touchmove',e=>{if(edgeSwipe&&e.touches.length!==1)edgeSwipe=null},{passive:true});
document.addEventListener('touchend',e=>{
 if(!edgeSwipe||e.changedTouches.length!==1)return;
 const t=e.changedTouches[0],dx=t.clientX-edgeSwipe.x,dy=t.clientY-edgeSwipe.y;
 if(dx>=85&&Math.abs(dy)<=Math.max(35,dx*.55)&&Date.now()-edgeSwipe.time<1000){
  edgeSwipe=null;back();return;
 }
 edgeSwipe=null;
},{passive:true});
document.addEventListener('touchcancel',()=>{edgeSwipe=null},{passive:true});
let dayTimer;
function scheduleDayCheck(){
 clearTimeout(dayTimer);
 const now=new Date(), next=new Date(now);
 next.setHours(24,0,0,0);
 dayTimer=setTimeout(checkLocalDay,Math.max(100,next-now+50))
}
function checkLocalDay(){
 scheduleDayCheck();
 if(document.hidden||(displayDay===today()&&(!focus.active||workoutDay70===today())))return;
 displayDay=today();
 if(focus.active&&workoutDay70!==today()&&state.screen==='focus'){switchTraining(0);return}
 resetTrainingSwaps();
 if(state.screen==='focus'&&deck48.cards){deck48.order=[];deck48.complete=false;refreshRecord48();document.querySelectorAll('.bar48 .finished').forEach(x=>x.classList.remove('finished'))}
 if(state.screen==='focus'||state.screen==='card'){
  state.notice='';state.noticeDeviceId=null;
  if(valuePicker||document.activeElement?.matches('input,textarea,select')){
   // Update daily indicators in place while the keyboard or picker is open.
   const root=$('app');
   root.querySelectorAll('.focusCompleted,.variantHeaderStatuses .doneStatus').forEach(el=>el.remove());
   root.querySelectorAll('.focusGain.raised').forEach(el=>el.replaceWith(el.querySelector('.setBubble')));
   root.querySelectorAll('.pairLine.raised').forEach(el=>{
    const row=document.createElement('div');row.className='pairLine';
    row.append(el.querySelector('.setBubble'),el.querySelector('.setNumber'));el.replaceWith(row)
   });
   root.querySelectorAll('[data-action=recordLog],[data-action=focusRecord]').forEach(btn=>{
    btn.disabled=false;const mark=btn.querySelector('.focusRecord');if(mark)mark.innerHTML='<i></i>'
   });
   const count=root.querySelector('.focusContextRow .status');
   if(count)count.textContent=uiText('Heute erledigt','Completed today')+': 0';
   return
  }
  syncInputs();render()
 }else if(renderedSmartDay&&renderedSmartDay!==today()&&state.tab==='plans'&&state.screen==='home'&&!state.editingName&&!state.categoryName&&!state.confirm&&!state.categorySortEditing){
  renderedSmartDay=today();render()
 }
}
scheduleDayCheck();
document.addEventListener('visibilitychange',()=>{if(document.hidden)commitSimpleField(document.activeElement)});
window.addEventListener('pagehide',()=>commitSimpleField(document.activeElement));
document.addEventListener('visibilitychange',checkLocalDay);
window.addEventListener('pageshow',checkLocalDay);
window.addEventListener('focus',checkLocalDay);
if('serviceWorker' in navigator && location.protocol==='https:'){
  // Check on launch, foreground and reconnection; never clear user storage.
  const sw=navigator.serviceWorker;
  let registration, checking=false;
  const checkUpdate=async()=>{
    if(checking || !navigator.onLine)return;
    checking=true;
    try{registration=registration||await sw.register('./sw.js',{updateViaCache:'none'});await registration.update();}catch(e){}finally{checking=false;}
  };
  // Do not reload a live workout or unsaved form. New assets apply on next launch.
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate();});
  window.addEventListener('pageshow',checkUpdate);
  window.addEventListener('online',checkUpdate);
  checkUpdate();
}
if(/Android/i.test(navigator.userAgent))window.addEventListener('popstate',()=>{
 if(guideShown69){closeGuide69();return}
 if(document.querySelector('dialog[open]')){document.querySelector('dialog[open]').close();render();return}
 if(state.screen==='focus')switchTraining(0);
 else if(state.screen!=='home'||state.category)back();
});
const book69=document.createElement('button');
book69.id='walkBook';book69.hidden=true;book69.type='button';book69.innerHTML=glyph('book');
document.body.append(book69);
let yBook69=Number(localStorage.getItem('guide-edge-y'))||.55,dragBook69=null,blockBook69=false,stepBook69=0,fromBook69=null;
function paintBook69(){
 book69.classList.toggle('rightV2',edge68!=='right');
 book69.style.top=Math.max(10,Math.min(innerHeight-65,yBook69*innerHeight))+'px';
 book69.title=uiText('Zurück zur Anleitung','Back to guide');
 book69.setAttribute('aria-label',book69.title)
}
function toGuide69(){
 syncInputs();document.activeElement?.blur();fromBook69=[state.screen,state.tab,state.category,state.cardId];
 showGuide69(false)
}
book69.onpointerdown=e=>{
 if(!e.isPrimary)return;
 blockBook69=false;dragBook69={y:e.clientY,top:book69.offsetTop};book69.setPointerCapture(e.pointerId)
};
book69.onpointermove=e=>{
 if(!dragBook69)return;const dy=e.clientY-dragBook69.y;
 if(!blockBook69&&Math.abs(dy)<5)return;
 blockBook69=true;book69.classList.add('drag');yBook69=Math.min(1,Math.max(0,(dragBook69.top+dy)/innerHeight));paintBook69()
};
book69.onpointerup=book69.onpointercancel=e=>{
 if(!dragBook69)return;
 dragBook69=null;book69.classList.remove('drag');if(blockBook69)localStorage.setItem('guide-edge-y',String(yBook69))
};
book69.onclick=e=>{e.preventDefault();e.stopPropagation();if(!blockBook69||!e.detail)toGuide69();blockBook69=false};
book69.oncontextmenu=e=>e.preventDefault();
addEventListener('resize',paintBook69);
function startGuide69(step,lang,light){
 if(draft69&&step!==stepBook69)return warn69(()=>startGuide69(step,lang,light));
 const same=stepBook69===step&&fromBook69&&fromBook69[0]===state.screen&&(
 (step===1&&state.screen==='home'&&state.tab==='all')||(step===2&&state.screen==='studios')||
 (step===3&&state.tab==='muscles')||(step===4&&state.screen==='cardForm')||
 (step===5&&['card','deviceForm'].includes(state.screen))||(step===6&&state.tab==='plans')||(step===7&&state.screen==='focus'));
 const changed=language!==lang||theme!==(light?'pink':'dark');
 language=lang;theme=light?'pink':'dark';document.documentElement.lang=lang;applyTheme();paintBook69();
 if(same||draft69){if(changed)render();return}
 const recent=liveCards().find(c=>c.id===state.cardId)||liveCards().at(-1);
 const latest=liveCards().filter(c=>!c.defaultName68&&!Number.isInteger(c.preset03)).at(-1);
 stepBook69=step;fromBook69=null;
 if(searchV2)toggleSearchV2();
 state.editingName=null;state.addingCategory=state.categorySortEditing=state.manage=state.editing=false;
 closeFanV2();
 if(focus.active){state.screen='focus';switchTraining(0)}
 state.menuOpen=state.filterOpen=state.allSortOpen=state.categorySortOpen=false;
 state.confirm=state.cardOrigin=state.openLog=state.category=menuOriginV2=null;
 state.screen='home';state.tab='all';state.searchText='';state.notice='';render(true);
 const act=(k,id)=>action(k,{dataset:{id}});
 if(step===11){const c=latest||liveCards().find(c=>c.id===1)||recent;if(c)act('openCard',c.id)}
 if(step===12&&focusItems().length)switchTraining(1);
 if(step===13){if(!simpleMode()&&smart().on){act('tab','plans')}else act('settings')}
 if(step===14){if(simpleMode())act('settings');else{act('tab','log');act('openStats');statsView.load=true;render()}}
 if(step===15)act('settings');
 if(step===16)act('menu');
 if(step===2)act('studios');
 if(step===3)act('tab','muscles');
 if(step===4)act('newCard');
 if(step===5){
 const c=latest||liveCards().find(c=>c.id===1)||recent;
 if(c)act('openCard',c.id);else act('newCard')
 }
 if(step===6)act('tab','plans');
 if(step===7&&simpleMode()){act('settings');return}
 if(step===7){
 const plan=db.plans.filter(n=>db.categoryCreated?.plans?.[n]&&liveCards().some(c=>c.plans.includes(n)&&liveDevices().some(d=>d.card===c.id))).sort((a,b)=>db.categoryCreated.plans[b]-db.categoryCreated.plans[a])[0];
 if(plan){act('tab','plans');action('category',{dataset:{name:plan}})}
 if(focusItems().length){switchTraining(1);const id=latest?.id;if(id!=null&&deck48.visible?.includes(id)){deck48.current=id;deck48.chosen=null;render()}}
 }
 window.scrollTo(0,0)
}
const workoutKey70='gymcards-workout-v70';
let workoutTimer70,workoutDay70=null;
function clearWorkout70(){
 clearTimeout(workoutTimer70);workoutDay70=null;
 try{localStorage.removeItem(workoutKey70)}catch{}
}
function rememberWorkout70(){
 if(!focus.active||state.screen!=='focus'||workoutDay70!==today())return;
 try{
  const page=document.querySelector('.page48:not([inert])'),z=deck48;
  const offset=page?{id:+page.dataset.id,list:page.querySelector('.variants61')?.scrollTop||0,
   editor:document.querySelector('.fixedValues58 .edit48')?.scrollTop||0,
   sets:document.querySelector('.fixedValues58 .deckSetRows48')?.scrollTop||0,chosen:z.chosen}:null;
  const {tab,category,filters,primaryOnly,searchText}=state;
  localStorage.setItem(workoutKey70,JSON.stringify({
   day:workoutDay70,tab,category,filters,primaryOnly,searchText,listGyms,
   normalY:focus.normalY,y:window.scrollY,expanded:[...focus.expanded],active69,hideDone:focus.hideDone,
   swaps:[...trainingSwaps],extras69,added:[...added69],mode:modeV2(),
   current:z.current,chosen:z.chosen,review:z.review,complete:z.complete,peek:z.peek,order:z.order,offset
  }))
 }catch{}
}
function restoreWorkout70(){
 try{
  const w=JSON.parse(localStorage.getItem(workoutKey70));
  if(!w)return;
  const {tab,category,searchText,mode}=w;
  if(w.day!==today()||![-1,1].includes(mode)||typeof searchText!=='string'||
    !(tab==='all'||(['muscles','plans'].includes(tab)&&(db[tab].includes(category)||
     (tab==='plans'&&category===SMART&&smart().on&&!simpleMode())))))return clearWorkout70();
  const ids=new Set(liveCards().map(c=>c.id)),valid=id=>ids.has(id);
  const expanded=new Set(w.expanded.filter(valid)),order=w.order.filter(valid);
  const swaps=w.swaps.filter(([a,b])=>valid(a)&&valid(b));
  const extras=w.extras69.filter(e=>valid(e.id)),added=new Set(w.added.filter(id=>device(id)));
  const tags=new Set(['muscles','plans'].flatMap(k=>db[k].map(n=>filterTag(k,n))));
  const filters=w.filters.filter(x=>tags.has(x)),gyms=w.listGyms.filter(x=>smartStudios().includes(x));
  Object.assign(state,{tab,category,filters,primaryOnly:!!(db.muscleRoles&&w.primaryOnly),searchText});
  listGyms=gyms;extras69=extras;added69=added;active69=valid(w.active69)?w.active69:null;
  for(const [a,b] of swaps)trainingSwaps.set(a,b);
  Object.assign(focus,{returnState:{...state},normalY:Number(w.normalY)||0,expanded,active:true,hideDone:!!w.hideDone});
  state.screen='focus';workoutDay70=w.day;
  Object.assign(deck48,{cards:mode===1,order,current:valid(w.current)?w.current:null,
   chosen:device(w.chosen)?.card===w.current?w.chosen:null,peek:w.peek,offset:w.offset,review:!!w.review,complete:!!w.complete});
  history.scrollRestoration='manual';
  requestAnimationFrame(()=>{if(focus.active&&!deck48.cards)window.scrollTo(0,Number(w.y)||0)})
 }catch{clearWorkout70()}
}
window.addEventListener('scroll',()=>{
 if(!focus.active)return;
 clearTimeout(workoutTimer70);workoutTimer70=setTimeout(rememberWorkout70,140)
},{passive:true,capture:true});
window.addEventListener('pagehide',rememberWorkout70);
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberWorkout70()});
restoreFilterV2();
if(firstInstall69)clearWorkout70();else restoreWorkout70();
render();
if(typeof firstInstall69!=='undefined'&&firstInstall69)welcome69();
else checkBackupReminder();

// v1.10.5: iOS Safari gesture zoom prevention. Single-finger scrolling and horizontal chart swipes remain enabled.
document.addEventListener('gesturestart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('gesturechange',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});

// Suppress vertical overscroll at the document boundary on older iOS versions.
let boundaryTouch=null;
document.addEventListener('touchstart',e=>{
  boundaryTouch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!boundaryTouch||e.touches.length!==1)return;
  const t=e.touches[0],dx=t.clientX-boundaryTouch.x,dy=t.clientY-boundaryTouch.y;
  if(Math.abs(dy)<5||Math.abs(dx)>=Math.abs(dy))return;
  const root=document.scrollingElement||document.documentElement;
  for(let el=e.target instanceof Element?e.target:null;el&&el!==root&&el!==document.body;el=el.parentElement){
    if(/auto|scroll/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+1){
      if(dy>0?el.scrollTop>1:el.scrollTop+el.clientHeight<el.scrollHeight-1)return;
    }
  }
  if((dy>0&&root.scrollTop<=1)||(dy<0&&root.scrollTop+root.clientHeight>=root.scrollHeight-1)){
    if(e.cancelable)e.preventDefault();
  }
},{passive:false});
for(const type of ['touchend','touchcancel'])document.addEventListener(type,()=>{boundaryTouch=null},{passive:true});


function canDragExercises(){return !inSmart()&&state.screen==='home'&&!focus.active&&!state.confirm&&!state.menuOpen&&((state.tab==='all'||scoped())&&(allSortMode()==='manual'||!!state.allSortDraft)||state.tab!=='all'&&!state.category&&state.tab!=='log'&&categoryMode()==='manual')}
function planOrder(name){const ids=liveCards().filter(c=>c.plans.includes(name)).map(c=>c.id);return [...new Set([...(db.orders[name]||[]).filter(id=>ids.includes(id)),...ids])]}
function reorderedVisible(order,visible){const set=new Set(visible);let i=0;return order.map(id=>set.has(id)?visible[i++]:id)}
let exerciseDrag=null, suppressExerciseClick=0;
function beginExerciseDrag(target,x,y,kind,id){if(exerciseDrag||!canDragExercises()||target.closest('button,input,textarea,select,a'))return;const el=target.closest('[data-exercise-drag]');if(!el)return;const d={el,x,y,startX:x,startY:y,kind,id,active:false,tab:state.tab,category:state.category};exerciseDrag=d;d.timer=setTimeout(()=>{if(exerciseDrag!==d||!el.isConnected||!canDragExercises())return cancelExerciseDrag();d.active=true;edgeSwipe=null;d.original=[...document.querySelectorAll('[data-exercise-drag]')];d.offset=y-el.getBoundingClientRect().top;d.ghost=el.cloneNode(true);d.ghost.removeAttribute('data-exercise-drag');d.ghost.removeAttribute('data-exercise-id');const r=el.getBoundingClientRect();Object.assign(d.ghost.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',margin:'0',pointerEvents:'none',zIndex:'1000',opacity:'.96',boxShadow:'0 8px 22px #0005'});document.body.append(d.ghost);el.style.opacity='.25';document.body.classList.add('exerciseDragging');d.frame=requestAnimationFrame(exerciseDragFrame)},500)}
function moveExerciseDrag(x,y){const d=exerciseDrag;if(!d)return;d.x=x;d.y=y;if(!d.active&&Math.hypot(x-d.startX,y-d.startY)>9)cancelExerciseDrag()}
function exerciseDragFrame(){const d=exerciseDrag;if(!d?.active)return;if(!d.el.isConnected||!canDragExercises())return cancelExerciseDrag();const top=Math.max(0,...[...document.querySelectorAll('.stickyHeader,.sectionSticky')].map(e=>e.getBoundingClientRect().bottom));const bottom=window.visualViewport?.height||window.innerHeight;const speed=d.y<top+48?-Math.min(18,Math.max(0,(top+48-d.y)/3)):d.y>bottom-48?Math.min(18,(d.y-bottom+48)/3):0;if(speed)window.scrollBy(0,speed);d.ghost.style.top=Math.max(top,Math.min(bottom-d.ghost.offsetHeight,d.y-d.offset))+'px';const peers=[...document.querySelectorAll('[data-exercise-drag]')].filter(e=>e!==d.el);const target=peers.find(e=>d.y<e.getBoundingClientRect().top+e.getBoundingClientRect().height/2);if(target){if(d.el.nextElementSibling!==target)target.before(d.el)}else if(peers.length&&peers.at(-1).nextElementSibling!==d.el)peers.at(-1).after(d.el);d.frame=requestAnimationFrame(exerciseDragFrame)}
function finishExerciseDrag(commit){const d=exerciseDrag;if(!d)return;exerciseDrag=null;clearTimeout(d.timer);if(!d.active)return;cancelAnimationFrame(d.frame);d.ghost.remove();d.el.style.opacity='';document.body.classList.remove('exerciseDragging');suppressExerciseClick=Date.now()+450;edgeSwipe=null;if(!d.el.isConnected)return;const visible=[...document.querySelectorAll('[data-exercise-drag]')].map(e=>d.category||d.tab==='all'?Number(e.dataset.exerciseId):e.dataset.exerciseId);if(commit&&canDragExercises()&&d.tab===state.tab&&d.category===state.category){if(d.tab!=='all'&&!d.category){db[key()]=reorderedVisible(db[key()],visible);save()}else if(state.allSortDraft){const next=reorderedVisible(state.allSortDraft,visible);if(persistExerciseOrder(next))state.allSortDraft=next}else if(d.tab==='all'){const old=db.allOrder;db.allOrder=reorderedVisible(allOrder(),visible);if(!save())db.allOrder=old}else{scopeData().order=reorderedVisible(allOrder(),visible);if(key()==='plans')db.orders[d.category]=[...scopeData().order];save()}}render()}
function cancelExerciseDrag(){finishExerciseDrag(false)}
document.addEventListener('touchstart',e=>{if(e.touches.length!==1){cancelExerciseDrag();return}const t=e.touches[0];beginExerciseDrag(e.target,t.clientX,t.clientY,'touch',t.identifier)},{passive:true});
document.addEventListener('touchmove',e=>{const d=exerciseDrag;if(d?.kind!=='touch')return;if(e.touches.length!==1){cancelExerciseDrag();return}const t=e.touches[0];moveExerciseDrag(t.clientX,t.clientY);if(exerciseDrag?.active&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('touchend',e=>{if(exerciseDrag?.kind==='touch'){if(exerciseDrag.active&&e.cancelable)e.preventDefault();finishExerciseDrag(true)}},{passive:false});
document.addEventListener('touchcancel',cancelExerciseDrag);
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)beginExerciseDrag(e.target,e.clientX,e.clientY,'mouse',e.pointerId)});
document.addEventListener('pointermove',e=>{if(exerciseDrag?.kind==='mouse'){moveExerciseDrag(e.clientX,e.clientY);if(exerciseDrag?.active)e.preventDefault()}});
document.addEventListener('pointerup',e=>{if(exerciseDrag?.kind==='mouse')finishExerciseDrag(true)});
document.addEventListener('pointercancel',e=>{if(exerciseDrag?.kind==='mouse')cancelExerciseDrag()});
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-exercise-drag]'))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest('[data-exercise-drag]'))e.preventDefault()});
document.addEventListener('click',e=>{if(Date.now()<suppressExerciseClick&&e.target.closest('#app')&&!e.target.closest('.categorySwipeActions')){e.preventDefault();e.stopImmediatePropagation()}},true);
window.addEventListener('blur',cancelExerciseDrag);

let categoryGesture=null;
function categoryStart(target,x,y,id){const el=target.closest('.categorySwipeFront');if(!el||edgeSwipe&&el.closest('.studioSwipe')&&!el.parentElement.classList.contains('swiped'))return;categoryGesture={el,x,y,id,active:false,wasOpen:el.parentElement.classList.contains('swiped')};}
function categoryMove(x,y,e){const g=categoryGesture;if(!g||exerciseDrag?.active)return;const dx=x-g.x,dy=y-g.y;if(!g.active){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){categoryGesture=null;return}if(Math.abs(dx)<10||Math.abs(dx)<=Math.abs(dy))return;g.active=true;g.el.parentElement.classList.add('dragging');cancelExerciseDrag();edgeSwipe=null;g.el.style.transition='none';}if(e.cancelable)e.preventDefault();const w=g.el.parentElement.querySelector('.categorySwipeActions').offsetWidth;g.el.style.transform=`translateX(${Math.max(-w,Math.min(0,(g.wasOpen?-w:0)+dx))}px)`;}
function categoryEnd(x,cancel=false){const g=categoryGesture;categoryGesture=null;if(!g?.active||!g.el.isConnected)return;const row=g.el.parentElement,dx=x-g.x;row.classList.remove('dragging');g.el.style.transition='';g.el.style.transform='';if(!cancel){document.querySelectorAll('.categorySwipe.swiped').forEach(el=>{if(el!==row)el.classList.remove('swiped')});row.classList.toggle('swiped',dx<-25||(g.wasOpen&&dx<25));suppressExerciseClick=Date.now()+350;}}
document.addEventListener('touchstart',e=>{if(e.touches.length===1){const t=e.touches[0];categoryStart(e.target,t.clientX,t.clientY,t.identifier)}},{passive:true});
document.addEventListener('touchmove',e=>{if(e.touches.length===1){const t=e.touches[0];categoryMove(t.clientX,t.clientY,e)}},{passive:false});
document.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(categoryGesture?.active&&e.cancelable)e.preventDefault();categoryEnd(t.clientX)},{passive:false});
document.addEventListener('touchcancel',()=>categoryEnd(0,true));
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)categoryStart(e.target,e.clientX,e.clientY,e.pointerId)});
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&categoryGesture?.id===e.pointerId)categoryMove(e.clientX,e.clientY,e)});
document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')categoryEnd(e.clientX)});
document.addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')categoryEnd(0,true)});

const picker=document.createElement('dialog');
picker.id='stackPicker';
document.body.append(picker);
function openStack(){
 closeValuePicker();
 const completed=completedTodayIds();
 picker.setAttribute('aria-label',uiText('Übungsliste','Exercise list'));
 const section=(title,ids)=>ids.length?'<h2>'+title+'</h2>'+ids.map(id=>{
 const done=completed.has(id),name=exerciseLabel(card(id));
 return `<button class="stackItem" data-card="${id}" aria-current="${id===deck48.current}" aria-label="${attr(name+(done?uiText(', erledigt',', completed'):''))}"><span>${esc(name)}</span>${done?'<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 4 4 10-10"/></svg>':''}</button>`
 }).join(''):'';
 picker.innerHTML=`<div class="stackItems" tabindex="-1" autofocus>${section(uiText('Aktueller Stapel','Current stack'),deck48.order.filter(id=>!completed.has(id)))}${section(uiText('Heute erledigt','Completed today'),deck48.order.filter(id=>completed.has(id)))}</div>`;
 picker.showModal();
 const active=picker.querySelector('[aria-current=true]');
 if(active)active.parentNode.scrollTop=active.offsetTop+(active.offsetHeight-active.parentNode.clientHeight)/2;
}
picker.addEventListener('click',e=>{
 const item=e.target.closest('.stackItem');
 if(item){
  const id=Number(item.dataset.card);picker.close();
  if(id===deck48.current)return;
  if(!deck48.order.includes(id))return;
  deck48.peek=focus.hideDone&&completedTodayIds().has(id)
   ?{id,resume:deck48.peek?.resume??deck48.current}:null;
  deck48.current=id;deck48.chosen=null;focus.open=false;render();
 }
 else if(e.target===picker){const r=picker.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)picker.close()}
});
const progressDialog=document.createElement('dialog');
progressDialog.id='workoutProgress';
progressDialog.setAttribute('aria-labelledby','progressTitle');
document.body.append(progressDialog);
let progressMetrics;
function refreshProgress(){
 const y=progressDialog.scrollTop;
 progressDialog.innerHTML=recap48(true);
 progressDialog.scrollTop=y;
}
function openProgress(){
 closeValuePicker();
 progressMetrics=[false,false,true];
 sessionView.detail='';
 refreshProgress();
 progressDialog.showModal();
 const title=progressDialog.querySelector('#progressTitle');
 if(document.activeElement!==title)title.focus({preventScroll:true});
 progressDialog.scrollTop=0;
}
progressDialog.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button){
  if(e.target===progressDialog){
   const r=progressDialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)progressDialog.close();
  }
  return;
 }
 const a=button.dataset.action;
 if(a==='resume48')return progressDialog.close();
 if(a==='metric48'){
  const i=button.dataset.id;
  progressMetrics[i]=!progressMetrics[i];
  refreshProgress();
 }else if(a==='sessionSort'||a==='sessionRow')sessionClick(a,button,refreshProgress);
 const next=[...progressDialog.querySelectorAll('button')].find(b=>b.dataset.action===a&&b.dataset.id===button.dataset.id&&b.dataset.name===button.dataset.name);
 next?.focus({preventScroll:true});
});

let slideA;
const hitSlot=(el,x)=>Math.min(2,Math.max(0,Math.floor((x-el.getBoundingClientRect().left)*3/el.clientWidth)));
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.gcModes');
 if(!el||!e.isPrimary||e.button!==0||el.querySelector(':disabled'))return;
 slideA={el,x:e.clientX,id:e.pointerId,drag:false};
});
document.addEventListener('pointermove',e=>{
 const s=slideA;
 if(!s||e.pointerId!==s.id)return;
 if(!s.drag&&Math.abs(e.clientX-s.x)>6){s.drag=true;s.el.setPointerCapture(e.pointerId)}
 if(s.drag)s.el.style.setProperty('--slot',hitSlot(s.el,e.clientX));
});
document.addEventListener('pointercancel',()=>{if(slideA)slideA.el.style.setProperty('--slot',Number(slideA.el.querySelector('[aria-pressed=true]').dataset.id)+1);slideA=null});
document.addEventListener('pointerup',e=>{
 const s=slideA;
 if(!s||e.pointerId!==s.id)return;
 slideA=null;
 if(s.drag){
 const slot=hitSlot(s.el,e.clientX);
 s.el.style.setProperty('--slot',slot);
 syncInputs();switchTraining(slot-1);
 }
});

function nextVariant58(){
 const variants=db.devices.filter(d=>d.card===state.cardId);
 let n=variants.length+1;
 const label=()=>uiText('Variante #','Variant #')+n;
 while(variants.some(d=>d.name===label()))n++;
 return label();
}
function actionIcon69(i){
 const path=['<path d="M3 12h18M12 3v18"/>','<circle cx="12" cy="12" r="9.5"/><path d="M7.5 12h9M12 7.5v9"/>','<path d="m3 21 4.7-1.1L20.4 7.2a2.6 2.6 0 0 0-3.6-3.6L4.1 16.3Z M14.8 5.6l3.6 3.6"/>','<path d="M5 3v10q0 3 3 3h3M5 6h6M17 11v10m-5-5h10"/><circle cx="15" cy="6" r="2.5"/>'];
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+path[i]+'</svg>'
}
function modal58(title,body,options,custom=''){
 const dlg=document.createElement('dialog');dlg.className='backupPrompt modal58 '+custom;
 const list=custom==='actions69';let row=0;
 dlg.innerHTML=list?'':'<h2>'+esc(title)+'</h2>'+body;
 for(const [caption,fn,style] of options.concat(custom==='discard69'?[]:[[uiText('Abbrechen','Cancel'),null,custom?'cancel69':'secondary']])){
  const b=document.createElement('button');b.type='button';b.className='btn full '+(style||'');b.textContent=caption;
  if(list&&row<4){
   if(row===2)dlg.append(document.createElement('hr'));
   b.className='actionRow69';b.disabled=!fn;b.innerHTML=actionIcon69(row++)+'<span>'+esc(caption)+'</span>'
  }
  b.onclick=()=>{dlg.close();fn?.(dlg)};dlg.append(b)
 }
 dlg.onclose=()=>dlg.remove();dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
 if(custom){dlg.tabIndex=-1;dlg.setAttribute('aria-label',title)}document.body.append(dlg);dlg.showModal();if(custom)dlg.focus({preventScroll:true});return dlg;
}
function editSets58(d){
 let override=d.setOverride58;
 const dlg=modal58(variantLabel68(d),'<div class="settingRow"><span>'+uiText('Einzelne Sätze erfassen','Record individual sets')+'</span><button type="button" class="switch58" role="switch" aria-label="'+uiText('Einzelne Sätze erfassen','Record individual sets')+'" aria-checked="'+individual58(d)+'"><span class="focusTrack '+(individual58(d)?'on':'')+'"><i></i></span></button></div><button type="button" class="inherit58">'+uiText('Standard übernehmen','Use default')+' · '+(db.separateSets?uiText('Ein','On'):uiText('Aus','Off'))+'</button><div class="numbers58">'+Array.from({length:9},(_,i)=>'<button type="button" aria-pressed="'+(i+1===setsOf(d))+'">'+(i+1)+'</button>').join('')+'</div>',[[uiText('Speichern','Save'),box=>{
 const n=Number(box.querySelector('[aria-pressed=true]').textContent);
  if(override==null)delete d.setOverride58;else d.setOverride58=override;
 updateSetsField({value:n,dataset:{setsDevice:String(d.id)},id:'',closest:()=>null});refreshRecord48();
 }]]);
 const sw=dlg.querySelector('[role=switch]');const inherit=dlg.querySelector('.inherit58');inherit.hidden=!globalSets58;
 const reflect=()=>{const on=override??!!db.separateSets;sw.firstChild.classList.toggle('on',on);sw.setAttribute('aria-checked',String(on));inherit.disabled=override==null};
 sw.onclick=()=>{override=!(override??!!db.separateSets);reflect()};
 inherit.onclick=()=>{override=undefined;reflect()};reflect();
 dlg.querySelectorAll('.numbers58 button').forEach(b=>b.onclick=()=>{dlg.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true')});
}
function photo58(){
 const open=camera=>{const el=$('photoFile');el.value='';if(camera)el.setAttribute('capture','environment');else el.removeAttribute('capture');el.click()};
 if(/iPhone|iPod/.test(navigator.userAgent))return open(false);
 modal58(uiText('Foto','Photo'),'',[[uiText('Foto aufnehmen','Take photo'),()=>open(true)],[uiText('Foto auswählen','Choose photo'),()=>open(false),'secondary']]);
}
async function downsize58(file){
 const img=await createImageBitmap(file);
 try{
 const scale=Math.min(1,900/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 return canvas.toDataURL('image/jpeg',.75);
 }finally{img.close()}
}
function backupThen58(action){
 if(!exportBackup())return;
 modal58(uiText('Backup gespeichert?','Backup saved?'),'<p>'+uiText('Prüfe zuerst, ob die JSON-Datei vollständig gespeichert wurde.','Check that the JSON file was saved first.')+'</p>',[[uiText('Ja, fortfahren','Yes, continue'),action]]);
}
async function applyData58(change){
 const copy=structuredClone(db),busy=document.createElement('dialog');busy.className='backupPrompt';busy.textContent=uiText('Bitte warten …','Please wait …');busy.oncancel=e=>e.preventDefault();document.body.append(busy);busy.showModal();
 try{
 await change(copy);await auto74.before("reset");await auto74.saveState(copy);db=copy;channel58?.postMessage('update');focusBuffers.clear();focus.drafts.clear();rowEdit=null;changeEdit=null;state.openLog=null;state.expandedLogDays=[];render();
 }catch(e){storageError58(e)}finally{busy.close();busy.remove()}
}
function deleteAllPhotos(){
 const photos=data=>[...data.cards,...data.devices,...(data.pastVariants||[])].filter(x=>x.photo);
 const n=photos(db).length;
 const title=uiText('Alle Fotos löschen','Delete all photos');
 if(!n){modal58(title,'<p>'+uiText('Keine Fotos vorhanden.','No photos available.')+'</p>',[]);return}
 const remove=async()=>{await applyData58(copy=>{for(const x of photos(copy))x.photo=null});if(!photos(db).length){state.notice=uiText('Alle Fotos wurden aus GymCards entfernt.','All photos removed from GymCards.');render()}};
 modal58(title+'?', '<p>'+uiText(''+n+' '+(n===1?'Foto':'Fotos')+' aus Übungen und Varianten einschließlich Archiv dauerhaft löschen? Übungen, Varianten und Trainingsaufzeichnungen bleiben erhalten.', 'Remove '+n+' photos, including archived photos? Exercises, variants and workout records will be kept.')+'</p>',[[uiText('Backup erstellen und löschen','Back up and delete'),()=>backupThen58(remove)],[uiText('Ohne Backup löschen','Delete without backup'),remove,'danger']])
}
function resetAll68(){
 const t=uiText;
 const erase=async()=>{
  const empty={version:1,muscles:[],plans:[],studios:[],cards:[],devices:[],orders:{},pastVariants:[],categoryDefaults:{muscles:[],plans:[]},presetVersion03:1};
  const busy=document.createElement('dialog');busy.className='backupPrompt';busy.textContent=t('Bitte warten …','Please wait …');busy.oncancel=e=>e.preventDefault();document.body.append(busy);busy.showModal();
  try{
   await auto74.before("reset");await transaction58(true,empty,true);db=empty;
   for(const k of [workoutKey70,modeDesignKey,THEME_KEY,KEY,reminderKey,edgeKey68,'guide-edge-y','gymcards-v2-height','gymcards-weight-step','gymcards-language','gymcards-focus-hide-done'])localStorage.removeItem(k);
   sessionStorage.removeItem(filterKeyV2);
   channel58?.postMessage('resetAll68');location.reload()
  }catch(e){busy.close();busy.remove();storageError58(e)}
 };
 const confirm=()=>modal58(t('🤔 Bist du dir zu 100 % sicher, dass du alles löschen möchtest?','🤔 Are you 100% sure you want to delete everything?'),'',[[t('Alles löschen','Delete everything'),erase,'danger']]);
 modal58(t('App vollständig zurücksetzen?','Reset entire app?'),'<p>'+t('Alle Übungen, Varianten, Muskelgruppen, Pläne, Studios, Aufzeichnungen, Fotos, Notizen und archivierten Inhalte werden dauerhaft gelöscht. Die Einstellungen werden zurückgesetzt. Die App startet leer.','All exercises, variants, muscle groups, plans, gyms, records, photos, notes and archived items will be permanently deleted. Settings will be reset. The app will start empty.')+'</p>',[[t('Backup erstellen und löschen','Back up and delete'),()=>backupThen58(confirm)],[t('Ohne Backup löschen','Delete without backup'),confirm,'danger']])
}
function reset58(){
 const remove=()=>applyData58(copy=>{
 for(const d of copy.devices){
 const original=device(d.id);
 if(!d.satzwerte&&last(original)?.rows)d.satzwerte=working(original);
 d.trainingValues=copyPair(trainingValues(original));d.history=[];d.valueChanges=[];delete d.start08;delete d.dayBase58;
 }
 copy.pastVariants=[];if(copy.smart)delete copy.smart.session;
 }).then(()=>finishReminder());
 modal58(uiText('Trainingsaufzeichnungen zurücksetzen','Reset workout history'),'<p>'+uiText('Alle Trainingseinheiten und Steigerungen unwiderruflich löschen? Übungen, Varianten, aktuelle Werte, Fotos und Einstellungen bleiben erhalten.','Permanently delete all workouts and increases? Exercises, variants, current values, photos and settings are kept.')+'</p>',[[uiText('Backup erstellen und löschen','Back up and delete'),()=>backupThen58(remove)],[uiText('Ohne Backup löschen','Delete without backup'),remove,'danger']]);
}
function compress58(){
 backupThen58(()=>applyData58(async copy=>{
 for(const row of [...copy.cards,...copy.devices]){
 if(!row.photo?.startsWith('data:image/'))continue;
 const [header,data]=row.photo.split(','),binary=atob(data),blob=new Blob([Uint8Array.from(binary,c=>c.charCodeAt(0))],{type:header.slice(5,header.indexOf(';'))});
 const result=await downsize58(blob);if(result.length<row.photo.length)row.photo=result;
 }
 }));
}

function assistSwitch74(d){
 return unitSwitch(uiText('Gewicht als Unterstützung','Weight as assistance'),uiText('Aus','Off'),uiText('Ein','On'),!!d.assisted,'assistance74')
}
auto74.start();

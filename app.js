'use strict';
// A derived plan. No tags or order entries are added to user plans.
const SMART='\u0000gymcards-smart';
const inSmart=()=>state.category===SMART&&state.tab==='plans';
let previousList=null;
function smart(){
 const s=db.smart??={};
 if(typeof s.on!=='boolean')s.on=true;
 if(!Number.isInteger(s.amount)||s.amount<1||s.amount>20)s.amount=6;
 if(![7,14,28].includes(s.days))s.days=14;
 if(!Array.isArray(s.omit))s.omit=[];
 if(!Array.isArray(s.gyms))s.gyms=[];
 if(!s.priorities||typeof s.priorities!=='object'||Array.isArray(s.priorities))s.priorities={};
 return s;
}
const priority=n=>{const p=smart().priorities['m:'+n];return [0,1,2,3].includes(p)?p:2};
const available=d=>!smart().gyms.includes(d.studio);
const smartStudios=()=>['Studioübergreifend',...db.studios];
const allowedGroup=c=>c.muscles.length===0||c.muscles.some(m=>priority(m)>0);
function smartCards(){
 const s=smart(),day=today(),now=Date.parse(day),byCard=new Map();
 for(const d of db.devices){if(!byCard.has(d.card))byCard.set(d.card,[]);byCard.get(d.card).push(d)}
 const variants=c=>(byCard.get(c.id)||[]).filter(available);
 const eligible=c=>!s.omit.includes(c.id)&&allowedGroup(c)&&variants(c).length;
 if(s.session?.date===day&&Array.isArray(s.session.ids))return s.session.ids.map(card).filter(c=>c&&eligible(c));
 const stats=new Map(),pool=[];
 const group=m=>{if(!stats.has(m))stats.set(m,{name:m,sets:0,planned:0,age:s.days,priority:priority(m)});return stats.get(m)};
 for(const c of db.cards){
 const groups=(c.muscles.length?c.muscles:['']).filter(m=>priority(m)>0).map(group);
 let age=s.days;
 // All studios and exercises contribute to the history, even when deselected.
 for(const d of byCard.get(c.id)||[])for(const h of d.history){
 const n=(now-Date.parse(h.date))/86400000;
 if(!Number.isFinite(n)||n<0||n>=s.days)continue;
 age=Math.min(age,n);
 for(const g of groups){g.age=Math.min(g.age,n);if(validSets(h.sets))g.sets+=Number(h.sets)*(db.muscleRoles?roleWeight(c,g.name):1/groups.length)}
 }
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
 for(const g of x.groups)g.planned+=x.sets*(db.muscleRoles?roleWeight(x.c,g.name):1/x.groups.length);
 }
 return result;
}
function freezeSmart(){
 if(!inSmart())return;
 const s=smart();if(s.session?.date!==today())s.session={date:today(),ids:smartCards().map(c=>c.id)};
}
const smartIcon='<svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="21" height="24" rx="3"/><rect x="10" y="2" width="9" height="6" rx="2" fill="var(--lime)"/><path d="m9 15 2 2 4-5m-6 11 2 2 4-5M19 23h2"/><path d="M24 9Q24.5 15 30 15.5Q24.5 16 24 22Q23.5 16 18 15.5Q23.5 15 24 9Z" fill="var(--lime)"/></svg>';
const smartGear=()=>`<button class="focusRound smartGear" data-action="smartConfig" aria-label="Smart Training · ${uiText('Einstellungen','Settings')}">${glyph('settings')}</button>`;
function smartTile(){
 if(key()!=='plans'||!smart().on)return '';
 renderedSmartDay=today();const n=smartCards().length;
 return `<div class="panel row smartTile"><button class="smartOpen row grow" data-action="smartOpen"><span class="thumb small">${smartIcon}</span><span class="grow"><strong>Smart Training</strong><span class="small muted">${n} ${exerciseCountLabel(n)}</span></span></button>${smartGear()}</div>`;
}
const screenLabels=()=>({smartConfig:'Smart Training',smartPriority:uiText('Muskelgruppenprioritäten','Muscle group priorities'),smartOmit:uiText('Übungen','Exercises'),smartGyms:uiText('Studios','Gyms')});
function smartHead(title,extra='',below=''){return `<div class="sectionSticky allExerciseHead scopedExerciseHead smartHead"><div class="row"><button class="back roundBack" data-action="back" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button><h2 class="grow">${title}</h2>${extra}</div>${below}</div>`}
function smartPane(){
 const s=smart(),labels=screenLabels(),head=smartHead(labels[state.screen]),t=uiText;
 const link=(key,text='')=>`<button class="smartRow" data-action="${key}"><span>${labels[key]}</span><span class="smartEnd">${text}<span class="chev">${backGlyph()}</span></span></button>`;
 const step=(delta)=>`<button data-action="smartStep" data-delta="${delta}" ${(delta<0?s.amount<=1:s.amount>=20)?'disabled':''} aria-label="${delta<0?t('Weniger','Less'):t('Mehr','More')}">${delta<0?'−':'+'}</button>`;
 if(state.screen==='smartConfig')return head+`<div class="panel smartPanel">${link('smartPriority')}<div class="smartRow"><span>${t('Übungen pro Training','Exercises per workout')}</span><div class="smartSteps">${step(-1)}<b>${s.amount}</b>${step(1)}</div></div><div class="smartRow smartTime"><span>${t('Berechnungszeitraum','Calculation period')}</span><div class="smartPeriods">${[7,14,28].map(n=>`<button data-action="smartDays" data-id="${n}" aria-pressed="${s.days===n}">${n} ${t('Tage','days')}</button>`).join('')}</div></div></div><div class="panel smartPanel">${link('smartOmit',chosen(false))}${link('smartGyms',chosen(true))}</div><button class="btn full" data-action="smartOpen">${t('Trainingsplan anzeigen','View workout plan')} (${smartCards().length})</button>`;
 if(state.screen==='smartPriority'){
 const levels=[t('Aus','Off'),t('Niedrig','Low'),t('Normal','Normal'),t('Hoch','High')];
 return head+'<div class="panel smartPanel">'+db.muscles.map(m=>{
 const p=priority(m),label=esc(categoryLabel(m,'muscles'));
 return `<button class="smartRow smartPriority" data-action="smartSetPriority" data-name="${attr(m)}"><span>${label}</span><span class="smartLevel">${levels[p]}<span class="smartBars" aria-hidden="true">${[1,2,3].map(i=>'<i class="'+(p>=i?'on':'')+'"></i>').join('')}</span></span></button>`
 }).join('')+'</div><div class="small muted smartHint">'+t('Antippen, um die Priorität zu ändern.','Tap to change priority.')+'</div>';
 }
 const gyms=state.screen==='smartGyms',items=gyms?smartStudios():db.cards.filter(c=>c.name.toLowerCase().includes(state.searchText.trim().toLowerCase())&&matchesTags(c,state.filters));
 const search=gyms?'':`<div class="exerciseSearchRow compactAllActions smartSearch"><div class="searchField">${glyph('search')}<input class="field" id="exerciseSearch" placeholder="${t('Suchen','Search')}" aria-label="${t('Suchen','Search')}" value="${attr(state.searchText)}">${state.searchText?'<button class="compactClearSearch" data-action="clearExerciseSearch">×</button>':''}</div><button data-action="filterOpen" class="focusRound ${state.filters.length||(state.primaryOnly&&state.tab==='muscles'&&state.category)?'selected':''}" aria-label="Filter">${glyph('filter')}${state.filters.length?'<span class="focusFilterCount">'+state.filters.length+'</span>':''}</button></div>${filtersUI()}`;
 return smartHead(labels[state.screen],'<span class="small muted">'+chosen(gyms)+'</span>',search)+(items.map(c=>{
 const value=gyms?c:c.id,selected=!(gyms?s.gyms:s.omit).includes(value);
 return `<button class="panel row smartChoice" data-action="smartSelect" data-name="${attr(value)}" aria-pressed="${selected}">${gyms?'':thumb(c.photo,true)}<span class="grow"><strong>${esc(gyms?studioLabel(c):c.name)}</strong>${gyms?'':'<span class="tags">'+tags(c)+'</span>'}</span><span class="check assignCheck ${selected?'assigned':'unassigned'}">${selected?'✓':'○'}</span></button>`
 }).join('')||'<p class="muted">'+t('Keine Treffer','No matches')+'</p>');
}
function chosen(gyms){
 const list=gyms?smartStudios():db.cards.map(c=>c.id),off=gyms?smart().gyms:smart().omit;
 return list.filter(x=>!off.includes(x)).length+uiText(' von ',' of ')+list.length;
}
let renderedSmartDay='';
function smartList(){
 renderedSmartDay=today();
 const items=smartCards(),count=items.length+' '+exerciseCountLabel(items.length);
 const summary=`<div class="small muted allSortStatus"><span>${count}</span><span>${uiText('Basis: letzte ','Based on the last ')}${smart().days}${uiText(' Tage',' days')}</span></div>`;
 return smartHead('Smart Training',smartGear(),summary)+(items.map((c,i)=>exerciseCard(c,i,items.length)).join('')||`<div class="panel muted">${uiText('Keine weiteren passenden Übungen für heute. Prüfe bei Bedarf die Auswahl und Prioritäten.','No more matching exercises today. Check your selections and priorities.')}</div>`);
}
function smartBack(){
 if(state.screen==='smartConfig'){
 Object.assign(state,previousList||{screen:'home',category:null});previousList=null;
 }else {state.screen='smartConfig';state.filters=[];state.primaryOnly=false;state.searchText='';state.filterOpen=false}
 render();window.scrollTo(0,0);
}
function smartAction(a,el){
 state.notice='';state.noticeDeviceId=null;const s=smart(),id=+el.dataset.id,name=el.dataset.name;const old=JSON.stringify(s);
 if(a==='smartSwitch'){
 s.on=!s.on;
 if(!s.on&&(inSmart()||settingsReturn.startsWith('smart'))){settingsReturn='home';state.category=null;state.searchText='';state.filters=[];state.primaryOnly=false;state.filterOpen=false;previousList=null}
 }else if(a==='smartOpen'){
 state.screen='home';state.tab='plans';state.categorySortEditing=false;state.menuOpen=false;previousList=null;focusOnlyGyms=[];action('category',{dataset:{name:SMART}});window.scrollTo(0,0);return;
 }else if(a==='smartConfig'){
 previousList={screen:state.screen,category:state.category,filters:state.filters,primaryOnly:state.primaryOnly,searchText:state.searchText,filterOpen:state.filterOpen};
 state.categorySortOpen=false;state.categorySortEditing=false;state.menuOpen=false;show('smartConfig');return;
 }else if(screenLabels()[a]){
 state.searchText='';state.filters=[];state.primaryOnly=false;state.filterOpen=false;show(a);return;
 }else if(a==='smartSetPriority'){s.priorities['m:'+name]=(priority(name)+1)%4}
 else if(a==='smartStep')s.amount=Math.min(20,Math.max(1,s.amount+Number(el.dataset.delta)));
 else if(a==='smartDays')s.days=id;
 else if(a==='smartSelect'){if(state.screen==='smartGyms')s.gyms=toggle(s.gyms,name);else s.omit=toggle(s.omit,+name)}
 if(a!=='smartSwitch'&&JSON.stringify(s)!==old)delete s.session;if(!save())db.smart=JSON.parse(old);render();
}

function storeFocusInput(d,key,value){
 const draft={...focusValues(d),[key]:value};
 focus.drafts.set(d.id,draft);
 const n=Number(value);
 if(!value.trim()||!Number.isFinite(n)||(key==='weight'?n<0:!Number.isInteger(n)||n<1))return;
 const prev=d.trainingValues,v=trainingValues(d);
 const prepared={};
 for(const k of ['weight','reps'])if(v[k]!=='')prepared[k]=Number(v[k]);
 prepared[key]=n;
 d.trainingValues=prepared;
 if(!save()){if(prev)d.trainingValues=prev;else delete d.trainingValues;focus.drafts.delete(d.id);state.noticeDeviceId=d.id;render()}
}

const multi=d=>!!db.separateSets&&setsOf(d)>1;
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
function progress(current,prior){
 const prev=unitOf(current)===unitOf(prior)?pastRows(prior):[];
 return pastRows(current).map((r,i)=>{
  const p=prev[i];if(!p)return '';
  const extra=Number((r.weight-p.weight).toFixed(4));
  if(extra>0)return '+'+extra.toLocaleString(language==='de'?'de-AT':'en-US',{maximumFractionDigits:4})+' '+unitOf(current);
  if(extra===0&&r.reps>p.reps)return '+'+(r.reps-p.reps)+uiText(' Wdh.',' reps');
  return ''
 })
}
function measure(d){
 const h=[...d.history].sort((a,b)=>b.date.localeCompare(a.date));
 let since=null;
 for(let i=0;i+1<h.length;i++){
  if(unitOf(h[i])!==unitOf(h[i+1]))break;
  if(progress(h[i],h[i+1]).some(Boolean)){since=i;break}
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
 return '<div class="variantValues multiRead"><div class="small muted">'+uiText('Trainingswerte','Workout values')+'</div>'+html+(since===null?'':'<div class="status tiny">'+since+uiText(since===1?' Training seit Steigerung':' Trainings seit Steigerung',since===1?' workout since increase':' workouts since increase')+'</div>')+'</div>'
}
function loggedPairs(h,prev){
 const delta=progress(h,prev);
 return '<span class="loggedPairs">'+pastRows(h).map((r,i)=>'<span class="loggedPair">'+setBubble(i)+'<strong>'+formattedPair(r,unitOf(h))+'</strong>'+(delta[i]?'<span class="tiny status">↗ '+esc(delta[i])+'</span>':'')+'</span>').join('')+'<span class="small muted">'+setCountLabel(h.rows.length)+'</span></span>'
}
function priorFor(d,h){return [...d.history].filter(x=>x.date<h.date).sort((a,b)=>b.date.localeCompare(a.date))[0]}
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
 const gain=progress(h,priorFor(d,h))[0];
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
function rowFields(d,mode,h){
 const result=mode==='focus'?measure(d):null;
 const rows=mode==='focus'?focusBuffers.get(d.id)||working(d):rowEdit.rows;
 const input=(i,k)=>{
  const wt=k==='weight',label=uiText('Satz ','Set ')+(i+1)+' '+(wt?uiText('Gewicht','Weight'):uiText('Wiederholungen','Reps'));
  return '<input class="field" aria-label="'+label+'" type="number" min="'+(wt?0:1)+'" step="'+(wt?'any':'1')+'" inputmode="'+(wt?'decimal':'numeric')+'" data-rowmode="'+mode+'" data-rowid="'+d.id+'" data-rowindex="'+i+'" data-rowkey="'+k+'" value="'+attr(rows[i][k])+'">'
 };
 return '<div class="rowFields"><span></span><span>'+uiText('Gewicht','Weight')+' ('+unitOf(h||d)+')</span><span>'+uiText('Wdh.','Reps')+'</span>'+rows.map((r,i)=>(result?focusBubble(i,rowGain(d,r,i,result)):setBubble(i))+input(i,'weight')+input(i,'reps')).join('')+'</div>'
}
function handleRowInput(input){
 const {rowmode,rowid,rowindex,rowkey}=input.dataset,d=device(+rowid);
 if(rowmode!=='focus'){if(rowEdit)rowEdit.rows[+rowindex][rowkey]=input.value;return}
 const rows=focusBuffers.get(d.id)||working(d);rows[+rowindex][rowkey]=input.value;focusBuffers.set(d.id,rows);
 const n=Number(input.value);
 if(input.value!==''&&Number.isFinite(n)&&(rowkey==='weight'?n>=0:Number.isInteger(n)&&n>=1)){
  const old=d.satzwerte,training=d.trainingValues,base=working(d);
  base[+rowindex][rowkey]=n;
  d.satzwerte=base;d.trainingValues=copyPair(base[0]);
  if(!save()){d.satzwerte=old;d.trainingValues=training;focusBuffers.delete(d.id);render();return}
 }
 const index=+rowindex, badge=input.closest('.rowFields')?.children[3+3*index];
 if(badge)badge.outerHTML=focusBubble(index,rowGain(d,rows[index],index,measure(d)));
 const mark=input.closest('.focusEntry')?.querySelector('.focusRecord');
 if(mark)mark.innerHTML=focusRecorded(d.history.find(x=>x.date===today()),{},d)?'✓':'<i></i>'
}
function storeRows(d,record,fromFocus){
 const rows=fromFocus?focusBuffers.get(d.id)||working(d):state.openLog===d.id&&rowEdit?.id===d.id?rowEdit.rows:working(d);
 if(!rows.every(usableRow)||rows.length!==setsOf(d)){
  if(!fromFocus&&state.openLog!==d.id){state.openLog=d.id;rowEdit={id:d.id,rows:working(d)}}
  state.notice=uiText('Bitte alle Satzwerte prüfen.','Check all set values.');state.noticeDeviceId=d.id;render();return
 }
 const next=normalized(rows),old={trainingValues:d.trainingValues,satzwerte:d.satzwerte,history:d.history,plannedNext:d.plannedNext};
 if(record)freezeSmart();
 d.trainingValues=copyPair(next[0]);d.satzwerte=next;
 if(record){
  const day=today(),existing=d.history.find(x=>x.date===day);
  const h={date:day,unit:unitOf(d),sets:next.length,...next[0],rows:next.map(copyPair),planned:existing?!!existing.planned:!!d.plannedNext};
  if(progress(h,priorFor(d,h)).some(Boolean))d.plannedNext=false;
  d.history=[...d.history.filter(x=>x.date!==day),h];
 }
 if(!save()){Object.assign(d,old);state.noticeDeviceId=d.id;render();return}
 if(record)noteRecording();
 focusBuffers.delete(d.id);focus.drafts.delete(d.id);state.openLog=null;rowEdit=null;
 state.notice=record?'Training für heute aufgezeichnet.':'';state.noticeDeviceId=record?d.id:null;render()
}
function saveRowHistory(){
 const d=device(state.deviceId),h=d.history.find(x=>x.date===state.editDate);
 if(!rowEdit.rows.every(usableRow)){state.notice=uiText('Bitte alle Satzwerte prüfen.','Check all set values.');render();return}
 const rows=normalized(rowEdit.rows),follow=h===last(d)&&sameRows(working(d),pastRows(h)),old={...d};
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
const initial=()=>({version:1,muscles:['Brust','Rücken','Schultern','Bizeps','Trizeps','Beine','Bauch'],plans:['Push-Tag','Pull-Tag','Oberkörper','Unterkörper','Plan A','Plan B'],studios:['FitInn','Clever Fit'],cards:[{id:1,name:'Brustpresse',muscles:['Brust'],plans:['Push-Tag','Oberkörper','Plan A'],photo:null},{id:2,name:'Bizeps Curls',muscles:['Bizeps'],plans:['Pull-Tag','Plan B'],photo:null},{id:3,name:'Latzug',muscles:['Rücken'],plans:['Pull-Tag','Oberkörper','Plan B'],photo:null},{id:4,name:'Schulterdrücken',muscles:['Schultern'],plans:['Push-Tag','Oberkörper','Plan A'],photo:null},{id:5,name:'Beinpresse',muscles:['Beine'],plans:['Plan A'],photo:null},{id:6,name:'Trizepsdrücken',muscles:['Trizeps'],plans:['Push-Tag'],photo:null},{id:7,name:'Seitheben',muscles:['Schultern'],plans:['Push-Tag'],photo:null},{id:8,name:'Rudern',muscles:['Rücken'],plans:['Pull-Tag'],photo:null}],devices:[{id:1,card:1,name:'Technogym Brustpresse',studio:'FitInn',photo:null,notes:'Sitz auf Stufe 4 einstellen.',history:[{date:'2026-12-08',weight:55,reps:12,planned:false},{date:'2026-12-12',weight:60,reps:12,planned:false}]},{id:2,card:1,name:'Hammer Strength Brustpresse',studio:'FitInn',photo:null,notes:'',history:[{date:'2026-12-09',weight:40,reps:10,planned:true}]},{id:3,card:1,name:'Brustpresse',studio:'Clever Fit',photo:null,notes:'',history:[{date:'2026-12-08',weight:55,reps:12,planned:false}]},{id:4,card:2,name:'Kurzhanteln',studio:'Studioübergreifend',photo:null,notes:'',history:[{date:'2026-12-10',weight:12,reps:10,planned:false}]},{id:5,card:3,name:'Latzug',studio:'FitInn',photo:null,notes:'',history:[{date:'2026-12-11',weight:50,reps:12,planned:false}]},{id:6,card:4,name:'Schulterpresse',studio:'Clever Fit',photo:null,notes:'',history:[{date:'2026-12-07',weight:30,reps:10,planned:false}]},{id:7,card:5,name:'Beinpresse',studio:'FitInn',photo:null,notes:'',history:[{date:'2026-12-05',weight:120,reps:12,planned:false}]}],orders:{'Push-Tag':[1,4,6,7],'Pull-Tag':[2,3,8],'Oberkörper':[1,3,4],'Unterkörper':[],'Plan A':[1,4,5],'Plan B':[2,3]}});
let db;try{db=JSON.parse(localStorage.getItem(KEY))||initial()}catch{db=initial()}
const categoryTranslations={muscles:{Brust:'Chest',Rücken:'Back',Schultern:'Shoulders',Bizeps:'Biceps',Trizeps:'Triceps',Beine:'Legs',Bauch:'Abs'},plans:{'Push-Tag':'Push Day','Pull-Tag':'Pull Day',Oberkörper:'Upper Body',Unterkörper:'Lower Body','Plan A':'Plan A','Plan B':'Plan B'}};
function initCategoryDefaults(data){if(!data.categoryDefaults){data.categoryDefaults={};for(const k of ['muscles','plans'])data.categoryDefaults[k]=data[k].filter(n=>Object.hasOwn(categoryTranslations[k],n));}}
const validSets=n=>Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=10;
const defaultSets=()=>validSets(db.defaultSets)?Number(db.defaultSets):3;
const setsOf=d=>validSets(d?.sets)?Number(d.sets):3;
function initSetDefaults(data){if(!validSets(data.defaultSets))data.defaultSets=3;for(const d of data.devices)if(!validSets(d.sets))d.sets=Number(data.defaultSets);}
initCategoryDefaults(db);initSetDefaults(db);
const categoryLabel=(n,k)=>n===SMART?'Smart Training':language==='en'&&db.categoryDefaults[k]?.includes(n)?categoryTranslations[k][n]||n:n;
const unitOf=x=>x?.unit==='lb'?'lb':'kg';
const defaultUnit=()=>db.defaultUnit==='lb'?'lb':'kg';
const statsView={overview:false,load:false};
const state={loadSort:0,primaryOnly:false,statsPrimary:false,loadDetail:null,loadEdit:false,categorySortOpen:false,allSortOpen:false,allSortDraft:null,tab:'all',category:null,screen:'home',manage:false,addingCategory:false,filterOpen:false,filters:[],searchOpen:false,searchText:'',sorting:false,cardId:null,deviceId:null,cardDraft:null,deviceDraft:null,editing:false,editingName:null,categoryName:'',studioName:'',openLog:null,logWeight:'',logReps:'',logPlanned:false,editDate:null,notes:'',confirm:null,notice:'',noticeDeviceId:null,photoTarget:null,zoomPhoto:null,menuOpen:false,cardOrigin:null,expandedLogDays:[],statsMode:'week',statsYear:new Date().getFullYear(),statsSelected:null,statsMetric:'trainings',statsFilterOpen:false,statsFilters:[],statsAutoScroll:true};
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),attr=esc;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){state.notice='Speicher voll. Bitte ein Backup erstellen und Fotos verkleinern.';return false}};
let displayDay;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dateFmt=v=>v?(language==='en'?new Intl.DateTimeFormat('en-GB').format(new Date(v+'T12:00:00')):v.split('-').reverse().join('.')):'–';
const card=id=>db.cards.find(c=>c.id===Number(id)),device=id=>db.devices.find(d=>d.id===Number(id));
const key=()=>state.tab==='muscles'?'muscles':'plans';
const tags=(c)=>[...c.muscles.map(t=>`<span class="tag muscle ${db.muscleRoles?(isSecondary(c,t)?'roleSecondary':'roleMain'):''}">${esc(categoryLabel(t,'muscles'))}</span>`),...c.plans.map(t=>`<span class="tag">${esc(categoryLabel(t,'plans'))}</span>`)].join('');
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
const increase=d=>{const h=[...d.history].sort((a,b)=>a.date.localeCompare(b.date));let at=-1,amount=0;for(let i=1;i<h.length;i++){if(unitOf(h[i])!==unitOf(h[i-1])){at=-1;amount=0}else if(h[i].weight>h[i-1].weight){at=i;amount=h[i].weight-h[i-1].weight}}return at<0?null:{amount,unit:unitOf(h[at]),since:h.length-1-at}};
const toggle=(a,x)=>a.includes(x)?a.filter(y=>y!==x):[...a,x];
const nextId=a=>Math.max(0,...a.map(x=>x.id))+1;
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
function roleFilter(stats=false){
 if(!db.muscleRoles)return '';
 const on=!!(stats?state.statsPrimary:state.primaryOnly);
 return '<button type="button" class="roleFilter small muted" role="switch" aria-checked="'+on+'" data-action="'+(stats?'statsPrimary':'primaryOnly')+'">'+uiText('Nur Hauptmuskeln','Primary muscles only')+'<span class="focusTrack '+(on?'on':'')+'"><i></i></span></button>';
}
function roleLegend(){
 return '<div class="roleLegend small muted"><span>'+uiText('1× Hauptmuskel','1× Primary')+'</span><span>'+uiText('2× Nebenmuskel','2× Secondary')+'</span><span>'+uiText('3× Abwählen','3× Remove')+'</span></div>';
}
function draftMuscle(t){
 const d=state.cardDraft,active=d.muscles.includes(t),secondary=isSecondary(d,t);
 const label=esc(categoryLabel(t,'muscles'));
 return '<button class="tag choose '+(active?secondary?'roleSecondary':'on':'')+'" data-action="draftTag" data-key="muscles" data-name="'+attr(t)+'" aria-pressed="'+active+'" aria-label="'+label+(active?' · '+(secondary?uiText('Nebenmuskel','Secondary muscle'):uiText('Hauptmuskel','Primary muscle')):'')+'">'+label+'</button>';
}
function volumeConfig(){
 const x=db.volumeSettings||{};
 const min=Number.isInteger(x.min)&&x.min>=0&&x.min<99?x.min:10;
 return {min,max:Number.isInteger(x.max)&&x.max>min&&x.max<=99?x.max:Math.max(20,min+1),days:[7,14,28].includes(x.days)?x.days:14};
}
function volumeAction(a,n){
 if(a==='loadGear')state.loadEdit=!state.loadEdit;
 else if(a==='loadRow')state.loadDetail=state.loadDetail===db.muscles[n]?null:db.muscles[n];
 else{
  const v=volumeConfig(),old=db.volumeSettings;
  if(a==='loadDays')v.days=n;
  if(a==='loadMin')v.min=Math.max(0,Math.min(v.max-1,v.min+n));
  if(a==='loadMax')v.max=Math.min(99,Math.max(v.min+1,v.max+n));
  db.volumeSettings=v;
  if(!save())db.volumeSettings=old;
 }
 renderStatsFilter();
}
function volumeRows(days){
 const now=Date.parse(today()),sums=new Map();
 for(const d of db.devices){
  let sum=0;
  for(const h of d.history){
   const age=(now-Date.parse(h.date))/86400000;
   if(age>=0&&age<days&&validSets(h.sets))sum+=Number(h.sets);
  }
  if(sum)sums.set(d.card,(sums.get(d.card)||0)+sum);
 }
 const rows=new Map(db.muscles.map(m=>[m,[]]));
 for(const c of db.cards)if(sums.has(c.id)){
  for(const m of new Set(c.muscles))rows.get(m)?.push([c.name,sums.get(c.id)*roleWeight(c,m)]);
 }
 return [...rows.values()];
}
function statsHeading(panel,title,subtitle,controls){
 const open=statsView[panel];
 return `<div class="statsHead"><button type="button" class="statsFold" data-action="statsFold" data-panel="${panel}" aria-expanded="${open}"><span><strong>${title}</strong><span class="small muted">${subtitle}</span></span>${expandChevron(open)}</button>${open?controls:''}</div>`;
}
function loadUI(){
 const t=uiText,{min:loSets,max:hiSets,days:loadDays}=volumeConfig(),loadEdit=state.loadEdit,detailIndex=db.muscles.indexOf(state.loadDetail),totals=volumeRows(loadDays);
 const countLabel=n=>setCountLabel(Math.ceil(n));
const avg=totals.map(rows=>Math.ceil(rows.reduce((s,x)=>s+x[1],0)*7/loadDays)),max=5*Math.ceil(Math.max(hiSets+4,...avg)/5),pct=v=>100*v/max+'%';
const step=(key,label,num)=>'<span>'+label+'</span>'+[-1,1].map(n=>(n===1?'<b>'+num+'</b>':'')+'<button data-action="load'+key+'" data-id="'+n+'" aria-label="'+label+' '+(n>0?'+1':'−1')+'">'+(n>0?'+':'−')+'</button>').join('');
const order=avg.map((_,i)=>i);
 if(state.loadSort)order.sort((a,b)=>state.loadSort===1?avg[b]-avg[a]:avg[a]-avg[b]);
 const sortNames=[t('Individuell','Custom'),t('Höchste zuerst','Highest first'),t('Niedrigste zuerst','Lowest first')];
 const target=avg.filter(n=>n>=loSets&&n<=hiSets).length;
 const summary=target+t(' von ',' of ')+avg.length+t(' im Zielbereich · ',' in range · ')+loadDays+t(' Tage',' days');
 const subtitle=statsView.load?t('Ø Sätze pro Woche','Avg. sets per week')+(state.loadSort?' · '+sortNames[state.loadSort]:''):summary;
 const controls=`<button class="focusRound ${state.loadSort?'selected':''}" data-action="loadSort" aria-label="${t('Sortierung','Order')}: ${sortNames[state.loadSort]}. ${t('Wechseln zu','Switch to')} ${sortNames[(state.loadSort+1)%3]}">${sortGlyph()}</button><button class="focusRound ${loadEdit?'selected':''}" data-action="loadGear" aria-expanded="${loadEdit}" aria-label="${t('Grenzen einstellen','Adjust range')}">${glyph('settings')}</button>`;
 const start='<section class="panel statsPanel load">'+statsHeading('load',t('Muskelgruppenbelastung','Muscle group volume'),subtitle,controls);
 if(!statsView.load)return start+'</section>';
 return start+
(loadEdit?'<div class="limits">'+step('Min','Min.',loSets)+'<i></i>'+step('Max','Max.',hiSets)+'</div>':'')+
'<div class="statsMetrics">'+[7,14,28].map(n=>'<button class="'+(n===loadDays?'active':'')+'" data-action="loadDays" data-id="'+n+'">'+n+t(' Tage',' days')+'</button>').join('')+'</div>'+
'<div class="loadAxis"><span></span><div>'+Array.from({length:max/5+1},(_,i)=>i%Math.ceil(max/30)?'':'<small style="left:'+pct(i*5)+'">'+i*5+'</small>').join('')+'</div></div>'+
(!avg.length?'<div class="small muted">'+t('Noch keine Muskelgruppen','No muscle groups yet')+'</div>':'')+order.map(i=>{const v=avg[i];return '<button class="loadRow" data-action="loadRow" data-id="'+i+'" aria-expanded="'+(detailIndex===i)+'"><span>'+esc(categoryLabel(db.muscles[i],'muscles'))+'</span><span class="loadPlot"><i style="left:'+pct(loSets)+';width:'+pct(hiSets-loSets)+'"></i><b style="width:'+pct(v)+';background:var(--'+(v<loSets?'low':v>hiSets?'high':'lime')+')"></b></span><strong>'+v+'</strong></button>'+
(detailIndex===i?'<div class="loadDetail">'+(totals[i].length?totals[i].map(([name,num])=>'<div><span>'+esc(name)+'</span><b>'+countLabel(num)+'</b></div>').join('')+'<div>'+t('Gesamt in ','Total in ')+loadDays+t(' Tagen',' days')+'<b>'+countLabel(totals[i].reduce((s,r)=>s+r[1],0))+'</b></div>':t('Keine Sätze im Zeitraum','No sets in this period'))+'</div>':'')}).join('')+
'<div class="loadLegend"><span>'+t('Unter ','Below ')+loSets+'</span><span>'+loSets+'–'+hiSets+'</span><span>'+t('Über ','Above ')+hiSets+'</span></div></section>'
}

const filterTag=(k,t)=>k+':'+t;
const matchesTags=(c,selected)=>!(db.muscleRoles&&state.primaryOnly&&selected!==state.statsFilters&&state.tab==="muscles"&&state.category&&isSecondary(c,state.category))&&['muscles','plans'].every(k=>{const group=selected.filter(t=>t.startsWith(k+':'));return !group.length||c[k].some(t=>group.includes(filterTag(k,t))&&!(k==="muscles"&&db.muscleRoles&&(selected===state.statsFilters?state.statsPrimary:state.primaryOnly)&&isSecondary(c,t)))});
const exerciseCountLabel=n=>uiText(n===1?'Übung':'Übungen',n===1?'exercise':'exercises');
const exerciseCountText=(shown,total,active)=>active?shown+uiText(' von ',' of ')+total+' '+exerciseCountLabel(total):total+' '+exerciseCountLabel(total);
const sortStatus=(count,mode,active=false)=>`<div class="small muted allSortStatus"><span class="${active?'filteredCount':''}">${count}</span><span>${uiText('Sortierung: ','Sort order: ')}${mode==='manual'?uiText('individuell','Custom'):allSortOptions().find(([k])=>k===mode)[1]}</span></div>`;
const listScoped=()=>['muscles','plans'].includes(state.tab)&&!!state.category;
const scoped=()=>!focus.active&&listScoped();
const scopeData=()=>{db.categoryExerciseSort??={muscles:{},plans:{}};return db.categoryExerciseSort[key()][state.category]??={mode:key()==='plans'?'manual':'az',order:[]}};
const allSortMode=()=>listScoped()?scopeData().mode:allSortOptions().some(([k])=>k===db.allSortMode)?db.allSortMode:'manual';
function persistExerciseOrder(order){const old=JSON.stringify(db);if(scoped()){scopeData().order=[...order];scopeData().mode='manual';if(key()==='plans')db.orders[state.category]=[...order]}else{db.allOrder=[...order];db.allSortMode='manual'}if(save())return true;db=JSON.parse(old);return false}
const allOrder=()=>{const ids=db.cards.filter(c=>!listScoped()||c[key()].includes(state.category)).map(c=>c.id),saved=listScoped()?(scopeData().order.length?scopeData().order:key()==='plans'?(db.orders[state.category]||[]):[]):Array.isArray(db.allOrder)?db.allOrder:[];return [...new Set([...saved.filter(id=>ids.includes(id)),...ids])]};
const latestDate=d=>last(d)?.date||'';
const sortEntries=(items,variants=false)=>{if(inSmart())return items;const mode=allSortMode(),order=allOrder(),rank=new Map(order.map((id,i)=>[id,i])),dates=new Map();if(!variants)for(const d of db.devices){const date=latestDate(d);if(date>(dates.get(d.card)||''))dates.set(d.card,date)}const name=x=>variants?card(x.card)?.name||'':x.name,date=x=>variants?latestDate(x):dates.get(x.id)||'',manual=(a,b)=>(rank.get(variants?a.card:a.id)??Infinity)-(rank.get(variants?b.card:b.id)??Infinity);return [...items].sort((a,b)=>{let n=0;if(mode==='az'||mode==='za')n=(mode==='az'?1:-1)*(name(a).localeCompare(name(b),'de')||(variants?a.name.localeCompare(b.name,'de'):0));else if(mode==='recent')n=date(b).localeCompare(date(a));else if(mode==='old')n=date(a).localeCompare(date(b));else if(mode==='new')n=b.id-a.id;return n||manual(a,b)})};
const sortGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20V4m-4 4 4-4 4 4M17 4v16m-4-4 4 4 4-4"/></svg>';
const compactSortRows=(action,mode,category=false)=>{const label=k=>allSortOptions().find(x=>x[0]===k)[1],row=(k,text,active=mode===k,direction='')=>`<button class="sortOption" data-action="${action}" data-mode="${k}" aria-label="${label(k)}" aria-pressed="${active}"><span>${text}</span>${direction?`<span class="sortDirection">${direction}</span>`:''}</button>`;return `<div class="sortManualRow">${row('manual',uiText('Individuell','Custom'))}<button class="sortEdit" data-action="${category?'categorySortEdit':'allSortEdit'}">${uiText('Reihenfolge ändern','Edit order')}</button></div>`+row(mode==='az'?'za':'az',uiText('Alphabetisch','Alphabetical'),['az','za'].includes(mode),mode==='za'?'Z–A':'A–Z')+(category?'':row(mode==='recent'?'old':'recent',uiText('Zuletzt trainiert','Last trained'),['recent','old'].includes(mode),mode==='old'?uiText('Alt–Neu','Old–New'):uiText('Neu–Alt','New–Old')))+row('new',label('new'))+`<button class="filterCollapse sortCollapse" data-action="${category?'categorySortToggle':'closeAllSort'}" aria-label="${uiText('Sortierung zuklappen','Collapse sorting')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button>`};
const allSortMenu=()=>state.allSortOpen?`<div class="panel allSortMenu">${compactSortRows('allSortSelect',allSortMode())}</div>`:'';
const sharedGymsOn=()=>db.sharedStudioFilter!==false;
const generalGymScope=()=>sharedGymsOn()&&!inSmart()&&state.tab!=='log'&&!state.screen.startsWith('smart');
const universalGym='Studioübergreifend';
let listGyms=[],focusOnlyGyms=[];
function toggleGym(name){
 const before=focus.studios;
 let next=toggle(before,name);
 if(generalGymScope()&&name!==universalGym){
  if(!before.length)next.push(universalGym);
  else if(next.length===1&&next[0]===universalGym)next=[];
 }
 focus.studios=next
}
const studioMatch=(d,selection)=>!selection.length||selection.includes(d.studio);
const listGymFilter=()=>generalGymScope()?listGyms:[];
const visibleVariant=d=>(!inSmart()||available(d))&&studioMatch(d,listGymFilter());
const listFilterCount=()=>state.filters.length+listGymFilter().length;
function gymTags(){
 if(!generalGymScope())return '';
 return `<div class="space"></div><div class="small muted">${uiText('Studios','Gyms')}</div><div class="tags">${smartStudios().map(n=>`<button class="tag choose ${listGyms.includes(n)?'on':''}" data-action="focusTag" data-key="studios" data-name="${attr(n)}" aria-pressed="${listGyms.includes(n)}">${esc(studioLabel(n))}</button>`).join('')}</div>`
}
const focus={active:false,expanded:new Set(),get search(){return state.searchText},set search(value){state.searchText=value},searchOpen:false,hideDone:localStorage.getItem('gymcards-focus-hide-done')!=='false',open:false,get tags(){return state.filters},set tags(value){state.filters=value},get studios(){return generalGymScope()?listGyms:focusOnlyGyms},set studios(values){if(generalGymScope())listGyms=values;else focusOnlyGyms=values},drafts:new Map(),y:0,returnState:null};
const focusAvailable=()=>focus.active?state.screen==='focus':state.screen==='home'&&(state.tab==='all'||listScoped())&&!state.allSortDraft&&!state.menuOpen&&!state.confirm;
const focusScopeCards=()=>inSmart()?smartCards():db.cards.filter(c=>!listScoped()||c[key()].includes(state.category));
const focusScopeName=()=>listScoped()?categoryLabel(state.category,key()):uiText('Alle Übungen','All exercises');
const focusSwitch=()=>`<button class="focusSwitch" data-action="focusMode" role="switch" aria-checked="${focus.active}" ${focusAvailable()?'':'disabled'}><span>Focus Mode</span><span class="focusTrack ${focus.active?'on':''}"><i></i></span></button>`;
const header=()=>`<header class="focusHeader"><div class="focusBrand"><strong>${focus.active?uiText("Training","Workout"):'GymCards'}</strong>${focus.active?'':uiText("<small>Dein Trainingsprotokoll</small>","<small>Your workout log</small>")}</div>${focusSwitch()}${focus.active?(state.screen==='focus'?focusHeaderActions():''):uiText("<button class=\"menuBtn\" data-action=\"menu\" aria-label=\"Menü\" aria-expanded=\"","<button class=\"menuBtn\" data-action=\"menu\" aria-label=\"Menu\" aria-expanded=\"")+state.menuOpen+'">'+glyph('menu')+'</button>'}</header>`;
const focusHeaderActions=()=>`<div class="focusHeaderActions"><button class="focusRound ${focus.search.trim()?'selected':''}" data-action="focusSearchToggle" aria-label="${uiText('Suchen','Search')}" aria-expanded="${focus.searchOpen}">${glyph('search')}</button><button class="focusRound ${focus.tags.length||focus.studios.length||(state.primaryOnly&&state.tab==='muscles'&&state.category)?'selected':''}" data-action="focusFilter" aria-label="${uiText('Filter','Filter')}" aria-expanded="${focus.open}">${glyph('filter')}${focus.tags.length+focus.studios.length?`<span class="focusFilterCount">${focus.tags.length+focus.studios.length}</span>`:''}</button></div>`;
const focusItems=()=>{const cards=sortEntries(focusScopeCards().filter(c=>c.name.toLocaleLowerCase().includes(focus.search.trim().toLocaleLowerCase())&&matchesTags(c,focus.tags))),rank=new Map(cards.map((c,i)=>[c.id,i]));const variants=sortEntries(db.devices.filter(d=>rank.has(d.card)&&(!inSmart()||available(d))&&studioMatch(d,focus.studios)),true);return variants.sort((a,b)=>rank.get(a.card)-rank.get(b.card))};
const trainingValues=d=>{const v=d.trainingValues||last(d);return {weight:String(v?.weight??''),reps:String(v?.reps??'')}};
const focusValues=d=>focus.drafts.get(d.id)||trainingValues(d);
const focusRecorded=(h,v,d)=>multi(d)?!!h&&unitOf(d)===unitOf(h)&&sameRows(focusBuffers.get(d.id)||working(d),pastRows(h)):!!h&&unitOf(h)===unitOf(d)&&String(v.weight).trim()!==''&&String(v.reps).trim()!==''&&Number(v.weight)===h.weight&&Number(v.reps)===h.reps&&(!validSets(h.sets)||Number(h.sets)===setsOf(d));
const setCountLabel=n=>n+' '+uiText(n===1?'Satz':'Sätze',n===1?'set':'sets');
const setOptions=n=>Array.from({length:10},(_,i)=>i+1).map(x=>`<option value="${x}" ${x===n?'selected':''}>${setCountLabel(x)}</option>`).join('');
const setsControl=d=>`<span class="setsControl"><span aria-hidden="true">${setCountLabel(setsOf(d))} <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m3 6 5 5 5-5"/></svg></span><select data-sets-device="${d.id}" aria-label="${uiText('Satzanzahl','Number of sets')}">${setOptions(setsOf(d))}</select></span>`;
const historySets=h=>validSets(h.sets)?`<span class="historySets"> · ${setCountLabel(Number(h.sets))}</span>`:'';
const focusEntry=d=>{const v=focusValues(d),h=d.history.find(h=>h.date===today()),recorded=focusRecorded(h,v,d);return `<div class="focusEntry"><div class="row">${thumb(d.photo,false,true,true)}<div class="grow focusName"><div class="row"><strong class="grow">${esc(d.name)}</strong><button class="iconBtn" data-action="focusHistory" data-id="${d.id}${uiText("\" aria-label=\"Historie\">","\" aria-label=\"History\">")}${glyph('history')}</button><button class="iconBtn" data-action="focusNotes" data-id="${d.id}${uiText("\" aria-label=\"Notizen\">","\" aria-label=\"Notes\">")}${glyph('notes')}</button></div><div class="small muted focusStudioSets"><span>${esc(studioLabel(d.studio))}</span>${setsControl(d)}</div>${h?`<div class="status tiny focusCompleted">${completedLabel(d,h)}</div>`:''}${multi(d)?`</div></div><div class="focusControls perSetFocus">${rowFields(d,'focus')}`:`${uiText("</div></div><div class=\"focusControls\"><label>Gewicht (","</div></div><div class=\"focusControls\"><label>Weight (")}${unitOf(d)})<input class="field" inputmode="decimal" type="number" min="0" step="any" data-focus-id="${d.id}" data-focus-value="weight" value="${attr(v.weight)}${uiText("\"></label><label>Wdh.<input class=\"field\" inputmode=\"numeric\" type=\"number\" min=\"1\" step=\"1\" data-focus-id=\"","\"></label><label>Reps<input class=\"field\" inputmode=\"numeric\" type=\"number\" min=\"1\" step=\"1\" data-focus-id=\"")}${d.id}" data-focus-value="reps" value="${attr(v.reps)}"></label>`}<div class="focusActions"><button data-action="focusRecord" data-id="${d.id}${uiText("\">Aufzeichnen<span class=\"focusRecord\">","\">Record<span class=\"focusRecord\">")}${recorded?'✓':'<i></i>'}</span></button><button data-action="toggleNextPlanned" data-id="${d.id}" role="switch" aria-checked="${!!d.plannedNext}${uiText("\">Steigerung vormerken<span class=\"focusTrack ","\">Increase next time<span class=\"focusTrack ")}${d.plannedNext?'on':''}"><i></i></span></button></div></div>${state.noticeDeviceId===d.id?`<div class="small muted">${esc(translateNotice(state.notice))}</div>`:''}</div>`};
const expandChevron=open=>`<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${open?'m3 10 5-5 5 5':'m3 6 5 5 5-5'}"/></svg>`;
const focusList=()=>{const items=focusItems(),scopeIds=new Set(focusScopeCards().map(c=>c.id)),doneIds=new Set(db.devices.filter(d=>scopeIds.has(d.card)&&d.history.some(h=>h.date===today())).map(d=>d.card)),groups=new Map();for(const d of items){if(!groups.has(d.card))groups.set(d.card,[]);groups.get(d.card).push(d)}const groupUI=([id,variants])=>{const open=focus.expanded.has(id);return `<div class="panel focusRows"><button class="focusExerciseTitle ${open?'expanded':''}" data-action="focusGroupToggle" data-id="${id}" aria-expanded="${open}"><span class="focusExerciseName">${esc(card(id).name)}</span><span class="small muted focusVariantCount">${variants.length} ${uiText(variants.length===1?'Variante':'Varianten',variants.length===1?'variant':'variants')}</span>${expandChevron(open)}</button>${open?variants.map(focusEntry).join(''):''}</div>`};const visible=[...groups].filter(([id])=>!focus.hideDone||!doneIds.has(id)),active=!!(focus.tags.length||focus.studios.length||focus.search.trim()),total=new Set(db.devices.filter(d=>scopeIds.has(d.card)).map(d=>d.card)).size,showRatio=active||visible.length!==total;return `<div class="focusList"><div class="sectionSticky">${focus.searchOpen?`<div class="exerciseSearchRow focusSearchPanel"><div class="searchField"><span>${glyph('search')}${uiText("</span><input id=\"focusSearch\" class=\"field\" type=\"search\" placeholder=\"Übung suchen …\" value=\"","</span><input id=\"focusSearch\" class=\"field\" type=\"search\" placeholder=\"Search exercises …\" value=\"")}${attr(focus.search)}"></div></div>`:''}${focus.open?`<div class="panel">${[[uiText("Muskelgruppen","Muscle groups"),db.muscles,'tags','muscles'],[uiText("Trainingspläne","Workout plans"),db.plans,'tags','plans'],[uiText("Studios","Gyms"),smartStudios().filter(n=>!inSmart()||!smart().gyms.includes(n)),'studios']].map(([label,values,k,categoryKind])=>`<div class="formlabel${categoryKind==='muscles'?' roleHeading':''}"><span>${label}</span>${categoryKind==='muscles'?roleFilter():''}</div><div class="tags">${values.map(t=>`<button class="tag choose ${focus[k].includes(k==='studios'?t:filterTag(categoryKind,t))?'on':''}" data-action="focusTag" data-key="${k}" data-name="${attr(k==='studios'?t:filterTag(categoryKind,t))}">${esc(k==='studios'?studioLabel(t):categoryLabel(t,categoryKind))}</button>`).join('')}</div>`).join('')}${filterActions('focusReset','focusApplyFilters')}</div>`:''}<div class="focusContextRow"><strong class="focusContextName">${esc(focusScopeName())}</strong><span class="status">${uiText('Heute erledigt','Completed today')}: ${doneIds.size}</span></div><div class="focusDoneRow"><span class="small muted focusResultCount ${active?'filteredCount':''}">${exerciseCountText(visible.length,total,showRatio)}</span><button class="focusHideDone" data-action="focusDoneToggle" role="switch" aria-checked="${focus.hideDone}"><span>${uiText('Erledigte Übungen ausblenden','Hide completed exercises')}</span><span class="focusTrack ${focus.hideDone?'on':''}"><i></i></span></button></div></div>${visible.map(groupUI).join('')}${!visible.length?uiText('<div class="empty">Keine passenden Übungen.</div>','<div class="empty">No matching exercises.</div>'):''}</div>`};
const glyph=(name)=>{if(name==='biceps')return '<span class="muscleGlyph" aria-hidden="true"></span>';const shapes={help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/><circle cx="12" cy="12" r="7"/>',chart:'<rect x="4" y="13" width="3.5" height="7" rx="0.8" stroke-width="1.5"/><rect x="10.25" y="8.5" width="3.5" height="11.5" rx="0.8" stroke-width="1.5"/><rect x="16.5" y="4" width="3.5" height="16" rx="0.8" stroke-width="1.5"/>' ,filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',search:'<circle cx="10.8" cy="10.8" r="6.7"/><path d="m16 16 5 5"/>',grid:'<rect x="4" y="4" width="6" height="6" rx="1.7"/><rect x="14" y="4" width="6" height="6" rx="1.7"/><rect x="4" y="14" width="6" height="6" rx="1.7"/><rect x="14" y="14" width="6" height="6" rx="1.7"/>',biceps:'<image href="muscle-icon.png" x="1" y="1" width="22" height="22"/>',book:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1z"/><path d="M12 6v14"/>',menu:'<path d="M4 7h16M4 12h12M4 17h8"/>',dumbbell:'<path d="M3 9v6M6 6v12M9 8v8M15 8v8M18 6v12M21 9v6M3 12h18"/>',clipboard:'<rect x="5" y="5" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1"/><path d="M9 12h1m3 0h3M9 16h1m3 0h3"/>',upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',download:'<path d="M12 3v13m-5-5 5 5 5-5M4 20h16"/>',house:'<path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-7h6v7"/>',history:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',notes:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h6"/>',edit:'<path d="M4 20l4.5-1 11-11a2 2 0 0 0-3-3l-11 11L4 20zM14.5 7.5l3 3"/>'};return `<svg class="glyph" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]||''}</svg>`};
const nav=()=>`<div class="navTop"><div class="tabs">${[['all','grid',uiText("Alle Übungen","All exercises")],['muscles','biceps',uiText("Muskelgruppen","Muscle groups")],['plans','clipboard',uiText("Trainingspläne","Workout plans")],['log','book',uiText("Logbuch","Logbook")]].map(([id,ico,name])=>`<button class="tab ${state.tab===id?'active':''}" data-action="tab" data-id="${id}"><span>${glyph(ico)}</span>${name}</button>`).join('')}</div></div>`;
const backGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
function pageBackBar(){
 // These views already include navigation in their own sticky toolbar.
 if(state.screen.startsWith('smart')||['home','focus','assign','card','logPlan'].includes(state.screen))return '';
 const title={
  cardForm:state.editing?uiText('Übung bearbeiten','Edit exercise'):uiText('Neue Übung','New exercise'),
  deviceForm:state.editing?uiText('Variante bearbeiten','Edit variant'):uiText('Neue Variante','New variant'),
  history:uiText('Trainingsverlauf','Workout history'),
  notes:uiText('Gerätenotizen','Machine notes'),
  settings:uiText('Einstellungen','Settings'),
  studios:uiText('Studios verwalten','Manage gyms'),
  stats:uiText('Trainingsübersicht','Workout overview'),
  guide:uiText('Anleitung','User guide')
 }[state.screen];
 return '<div class="sectionSticky pageBack">'+backUI()+(title?'<h1>'+esc(title)+'</h1>':'')+(state.screen==='studios'?studioField():'')+'</div>'
}
const backUI=()=>state.screen!=='home'?`<button class="back roundBack" data-action="back" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button>`:'';
const menuUI=()=>state.menuOpen?`<div class="mainMenu"><button data-action="studios">${glyph('house')}${uiText(" Studios verwalten</button><button data-action=\"settings\">"," Manage gyms</button><button data-action=\"settings\">")}${glyph('settings')}${uiText(" Einstellungen</button><button data-action=\"export\">"," Settings</button><button data-action=\"export\">")}${glyph('upload')}${uiText(" Backup exportieren</button><button data-action=\"import\">"," Export backup</button><button data-action=\"import\">")}${glyph('download')}${uiText(" Backup importieren</button><button data-action=\"guide\">"," Import backup</button><button data-action=\"guide\">")}${glyph('help')}${uiText(" Anleitung</button><p class=\"small muted\">Backups enthalten Übungen, Varianten, Fotos und Trainingsverläufe.</p></div>"," User guide</button><p class=\"small muted\">Backups include exercises, variants, photos and workout history.</p></div>")}`:'';
const isoWeekInfo=date=>{const d=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()));d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));const y=d.getUTCFullYear(),first=new Date(Date.UTC(y,0,1));return {year:y,week:Math.ceil((((d-first)/86400000)+1)/7)}};
const weekCount=y=>isoWeekInfo(new Date(Date.UTC(y,11,28))).week;
const statsUI=days=>{
 const t=uiText,open=statsView.overview;
 const subtitle=[t('Wochen','Weeks'),t('Monate','Months'),t('Jahre','Years')][['week','month','year'].indexOf(state.statsMode)]+(state.statsMode==='year'?'':' · '+state.statsYear);
 const filterCount=state.statsFilters.length;
 const control=`<button class="focusRound ${filterCount||state.statsPrimary||state.statsFilterOpen?'selected':''}" data-action="statsFilterOpen" aria-expanded="${state.statsFilterOpen}" aria-label="${t('Filter','Filter')}">${glyph('filter')}${filterCount?'<span class="focusFilterCount">'+filterCount+'</span>':''}</button>`;
 const start='<section class="panel statsPanel">'+statsHeading('overview',t('Trainingsaktivität','Workout activity'),subtitle,control);
 if(!open)return start+'</section>';
 const mode=state.statsMode,year=state.statsYear,exerciseMetric=state.statsMetric==='exercises',setsMetric=state.statsMetric==='sets';
 const counts=new Map(),seen=new Set();
 const matches=c=>matchesTags(c,state.statsFilters);
 if(exerciseMetric||setsMetric){for(const d of db.devices){const c=card(d.card);if(!c||!matches(c))continue;for(const h of d.history){if(!/^\d{4}-\d{2}-\d{2}$/.test(h.date))continue;const unique=h.date+':'+c.id;if(!setsMetric){if(seen.has(unique))continue;seen.add(unique)}else if(!validSets(h.sets))continue;const w=isoWeekInfo(new Date(h.date+'T12:00:00Z'));const k=mode==='week'?w.year+'-'+w.week:mode==='month'?h.date.slice(0,7):h.date.slice(0,4);counts.set(k,(counts.get(k)||0)+(setsMetric?Number(h.sets):1))}}}
 else {
 const visibleDays=filterCount?new Set(db.devices.filter(d=>{const c=card(d.card);return c&&matches(c)}).flatMap(d=>d.history.map(h=>h.date))):days;
 for(const day of visibleDays){if(!/^\d{4}-\d{2}-\d{2}$/.test(day))continue;const w=isoWeekInfo(new Date(day+'T12:00:00Z'));const k=mode==='week'?w.year+'-'+w.week:mode==='month'?day.slice(0,7):day.slice(0,4);counts.set(k,(counts.get(k)||0)+1)}
 }
 const years=[...new Set([...days.map(d=>Number(d.slice(0,4))),new Date().getFullYear()])].filter(Number.isFinite).sort((a,b)=>a-b);const minYear=years[0]||year,maxYear=Math.max(years[years.length-1]||year,year);let items=[];
 if(mode==='week')items=Array.from({length:weekCount(year)},(_,i)=>({key:year+'-'+(i+1),label:uiText('KW ','W ')+(i+1),n:counts.get(year+'-'+(i+1))||0}));
 else if(mode==='month')items=Array.from({length:12},(_,i)=>({key:year+'-'+String(i+1).padStart(2,'0'),label:(language==='en'?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']:['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'])[i],n:counts.get(year+'-'+String(i+1).padStart(2,'0'))||0}));
 else items=Array.from({length:maxYear-minYear+1},(_,i)=>({key:String(minYear+i),label:String(minYear+i),n:counts.get(String(minYear+i))||0}));
 const max=Math.max(1,...items.map(x=>x.n)),selected=items.find(x=>x.key===state.statsSelected),unit=setsMetric?uiText("Sätze","Sets"):exerciseMetric?uiText("Übungen","Exercises"):uiText("Trainingstage","Workout days");
 const bars=items.map(x=>`<button class="statsBar" data-action="statsSelect" data-key="${attr(x.key)}" aria-label="${esc(x.label)}: ${x.n} ${unit}" aria-pressed="${state.statsSelected===x.key}"><span class="statsValue">${x.n}</span><span class="statsTrack"><span class="statsFill" style="height:${x.n?Math.max(3,100*x.n/max):0}%"></span></span><span class="statsLabel">${esc(x.label)}</span></button>`).join('');
 const filters=state.statsFilterOpen?`<div class="statsFilterInner"><div class="small muted roleHeading"><span>${uiText("Muskelgruppen","Muscle groups")}</span>${roleFilter(true)}</div><div class="tags">${db.muscles.map(t=>`<button class="tag choose ${state.statsFilters.includes(filterTag('muscles',t))?'on':''}" data-action="statsFilter" data-name="${attr(filterTag('muscles',t))}">${esc(categoryLabel(t,'muscles'))}</button>`).join('')}${uiText("</div><div class=\"small muted\">Trainingspläne</div><div class=\"tags\">","</div><div class=\"small muted\">Workout plans</div><div class=\"tags\">")}${db.plans.map(t=>`<button class="tag choose ${state.statsFilters.includes(filterTag('plans',t))?'on':''}" data-action="statsFilter" data-name="${attr(filterTag('plans',t))}">${esc(categoryLabel(t,'plans'))}</button>`).join('')}</div>${filterActions('statsClearFilters','statsApplyFilters')}</div>`:'';
 return `${start}${filters}<div class="statsModes">${[['week',uiText("Wochen","Weeks")],['month',uiText("Monate","Months")],['year',uiText("Jahre","Years")]].map(([m,t])=>`<button class="${mode===m?'active':''}" data-action="statsMode" data-mode="${m}" aria-pressed="${mode===m}">${t}</button>`).join('')}</div><div class="statsMetrics">${[['trainings',uiText('# Trainings','# Workouts')],['exercises',uiText('# Übungen','# Exercises')],['sets',uiText('# Sätze','# Sets')]].map(([m,t])=>`<button data-action="statsMetric" data-metric="${m}" class="${state.statsMetric===m?'active':''}">${t}</button>`).join('')}</div><div class="statsScroll" id="statsScroll" role="region" aria-label="${t('Trainingsdiagramm, horizontal scrollbar','Workout chart, horizontally scrollable')}" tabindex="0"><div class="statsBars ${mode==='week'?'byWeek':mode==='month'?'byMonth':'byYear'}">${bars}</div></div><div class="statsPeriod">${mode==='year'?'':`<button class="focusRound" data-action="statsYear" data-delta="-1" aria-label="${t('Vorheriges Jahr','Previous year')}">${backGlyph()}</button>`}<div class="statsFoot">${selected?`<strong>${esc(selected.label)}: ${selected.n} ${unit}</strong>`:mode==='week'?uiText('← Wische, um alle Kalenderwochen zu sehen →','← Swipe to view all weeks →'):uiText("Tippe auf einen Balken für Details","Tap a bar for details")}</div>${mode==='year'?'':`<button class="focusRound forwardYear" data-action="statsYear" data-delta="1" aria-label="${t('Nächstes Jahr','Next year')}">${backGlyph()}</button>`}</div></section>`;
};
const sessionView={opened:new Set(),sort:1,detail:''};
function sessionRows(group){
 return db.muscles.map(m=>{
 const parts=group.filter(x=>x.c.muscles.includes(m)&&validSets(x.h.sets)).map(x=>({name:x.c.name,n:+x.h.sets,weight:roleWeight(x.c,m)}));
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
function sessionClick(a,el){
 const v=sessionView,d=el.dataset.date;
 if(a==='sessionToggle')v.opened.has(d)?v.opened.delete(d):v.opened.add(d);
 if(a==='sessionSort')v.sort=(v.sort+1)%3;
 if(a==='sessionRow')v.detail=v.detail===d+el.dataset.name?'':d+el.dataset.name;
 render()
}
const logbookUI=()=>{const entries=db.devices.flatMap(d=>d.history.map(h=>({h,d,c:card(d.card)}))).filter(x=>x.c).sort((a,b)=>b.h.date.localeCompare(a.h.date)||a.c.name.localeCompare(b.c.name));const days=[...new Set(entries.map(x=>x.h.date))];return uiText("<div class=\"sectionSticky\"><div class=\"compactCategoryActions\"><button class=\"focusRound logStatsRound\" data-action=\"openStats\" aria-label=\"Trainingsübersicht öffnen\" title=\"Trainingsübersicht\">","<div class=\"sectionSticky\"><div class=\"compactCategoryActions\"><button class=\"focusRound logStatsRound\" data-action=\"openStats\" aria-label=\"Open workout overview\" title=\"Workout overview\">")+glyph('chart')+uiText("</button></div></div><p class=\"small muted\">Deine absolvierten Übungen · neueste zuerst</p>","</button></div></div><p class=\"small muted\">Your completed exercises · newest first</p>")+(days.length?days.map(day=>{const group=entries.filter(x=>x.h.date===day),open=state.expandedLogDays.includes(day),chartOpen=sessionView.opened.has(day),label=new Intl.DateTimeFormat(uiText('de-AT','en-GB'),{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(day+'T12:00:00'));return `<section class="logGroup"><div class="logDayHeader"><button class="logDayToggle" data-action="toggleLogDay" data-date="${attr(day)}" aria-expanded="${open}"><span class="logDayText"><strong>${esc(label)}</strong><small>${group.length} ${group.length===1?uiText('Eintrag','entry'):uiText('Einträge','entries')}</small></span><span class="logChevron">${expandChevron(open)}</span></button><button class="focusRound dayChart" data-action="sessionToggle" data-date="${attr(day)}" aria-expanded="${chartOpen}" aria-label="${uiText('Muskelgruppenbelastung','Muscle group volume')} · ${attr(label)}">${glyph('chart')}</button>${open?'<button class="focusRound dayPlan" data-action="logPlan" data-date="'+attr(day)+'" aria-label="'+uiText('Trainingsplan anlegen','Create workout plan')+'">'+glyph('clipboard')+'</button>':''}</div>${chartOpen?sessionChart(group,day):''}${open?`<div class="logDayEntries">${group.map(x=>`<button class="panel logEntry" data-action="openCard" data-id="${x.c.id}">${thumb(x.c.photo,true)}<span class="grow"><strong>${esc(x.c.name)}</strong><span class="small muted">${esc(x.d.name)} · ${esc(studioLabel(x.d.studio))}</span>${historical(x.h)?loggedPairs(x.h,priorFor(x.d,x.h)):`<span class="status">${esc(x.h.weight)} ${unitOf(x.h)} × ${esc(x.h.reps)}${uiText(' Wdh.',' Reps')}${historySets(x.h)}</span>`}</span><span class="muted">›</span></button>`).join('')}</div>`:''}</section>`}).join(''):uiText("<div class=\"panel empty\">Noch keine Trainingseinträge vorhanden.</div>","<div class=\"panel empty\">No workout entries yet.</div>"))};
const statsPageUI=()=>{const days=[...new Set(db.devices.flatMap(d=>d.history.map(h=>h.date)))];return statsUI(days)+loadUI()};
const categoryMode=()=>['manual','az','za','new'].includes(db.categoryModes?.[key()])?db.categoryModes[key()]:'manual';
const categoryItems=()=>{const k=key(),mode=categoryMode(),a=[...db[k]],date=n=>db.devices.filter(d=>card(d.card)?.[k].includes(n)).reduce((v,d)=>latestDate(d)>v?latestDate(d):v,'');return a.sort((x,y)=>mode==='az'||mode==='za'?(mode==='az'?1:-1)*categoryLabel(x,k).localeCompare(categoryLabel(y,k),language):mode==='recent'?date(y).localeCompare(date(x)):mode==='old'?date(x).localeCompare(date(y)):mode==='new'?(db.categoryCreated?.[k]?.[y]||0)-(db.categoryCreated?.[k]?.[x]||0):0)};
const categoryCanCreate=(name=state.categoryName)=>{const k=key(),n=String(name??'').trim().toLowerCase();return !!n&&!db[k].some(x=>x.toLowerCase()===n||categoryLabel(x,k).toLowerCase()===n)};
function manageActions(name,kind,swipe=false){
 const wrap=swipe?'categorySwipeActions':'categoryInline categoryManageInline';
 const action=(prefix,icon,label,extra='')=>`<button class="${swipe?'':'iconBtn'+extra}" data-action="${prefix+kind}" data-name="${attr(name)}" aria-label="${label}">${icon}${swipe?'<span>'+label+'</span>':''}</button>`;
 return `<div class="${wrap}">${action('rename',glyph('edit'),uiText('Bearbeiten','Edit'))}${action('delete',trashGlyph(),uiText('Löschen','Delete'),' categoryDelete')}</div>`
}
const categoryList=()=>{const k=key(),items=categoryItems(),count=items.length+Number(k==='plans'&&smart().on),mode=categoryMode(),label=k==='muscles'?uiText('Muskelgruppe anlegen','Create muscle group'):uiText('Trainingsplan anlegen','Create workout plan');return `<div class="sectionSticky">${state.categorySortEditing?`<button class="back roundBack" data-action="categorySortDone" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button><div class="small muted">${uiText('Individuelle Reihenfolge anpassen','Edit custom order')}</div>`:`${state.editingName?`<div class="panel"><strong>${uiText('Kategorie umbenennen','Rename category')}</strong><div class="categoryCreateRow"><input id="categoryName" class="field" value="${attr(state.categoryName)}" placeholder="Name">${button(uiText('Speichern','Save'),'saveCategory')}${button(uiText('Abbrechen','Cancel'),'cancelCategory','secondary')}</div></div>`:`<div class="exerciseSearchRow compactAllActions categoryDirectCreate"><div class="searchField"><input id="categoryName" class="field" value="${attr(state.categoryName)}" placeholder="${label}" aria-label="${label}"><button class="focusRound categoryAddInside ${categoryCanCreate()?'selected':''}" data-action="saveCategory" aria-label="${label}" ${categoryCanCreate()?'':'disabled'}>${plusGlyph()}</button></div><button class="focusRound ${state.categorySortOpen?'selected':''}" data-action="categorySortToggle" aria-label="${uiText('Verwalten','Manage')}" aria-expanded="${!!state.categorySortOpen}">${glyph('settings')}</button></div>`}${state.categorySortOpen&&!state.editingName?`<div class="panel categorySortPanel"><div class="allSortMenu">${compactSortRows('categorySort',mode,true)}</div></div>`:''}${sortStatus(count+' '+(k==='muscles'?uiText(items.length===1?'Muskelgruppe':'Muskelgruppen',items.length===1?'muscle group':'muscle groups'):uiText(count===1?'Trainingsplan':'Trainingspläne',count===1?'workout plan':'workout plans')),mode)}`}</div>${smartTile()}${items.map(n=>`<div class="categorySwipe" data-category-name="${attr(n)}" ${mode==='manual'?'data-exercise-drag':''} data-exercise-id="${attr(n)}">${manageActions(n,'Category',true)}<div class="panel row categorySwipeFront"><div class="grow cardtap row" data-action="category" data-name="${attr(n)}"><div class="thumb small" style="width:54px;height:54px">${glyph(k==='muscles'?'biceps':'clipboard')}</div><div class="grow"><strong>${esc(categoryLabel(n,k))}</strong><div class="small muted">${db.cards.filter(c=>c[k].includes(n)).length} ${uiText('Übungen','Exercises')}</div></div>${state.categorySortEditing||state.categorySortOpen?'':'<span class="muted">›</span>'}</div>${state.categorySortEditing?`<div class="planArrow categoryInline ${state.categorySortEditing?'categoryReorder':'categoryManageInline'}">${state.categorySortEditing?`<button data-action="categoryMove" data-name="${attr(n)}" data-delta="-1" ${items.indexOf(n)===0?'disabled':''}>↑</button><button data-action="categoryMove" data-name="${attr(n)}" data-delta="1" ${items.indexOf(n)===items.length-1?'disabled':''}>↓</button>`:''}</div>`:state.categorySortOpen?manageActions(n,'Category'):''}</div></div>`).join('')}`};
const clearFilterGlyph=()=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="10" fill="currentColor" fill-opacity=".09" stroke="none"/><path d="M3.5 4.8h12l-4.7 5.5v4.4H8.2v-4.4Z"/><circle cx="16.8" cy="16.8" r="4" fill="currentColor" stroke="none"/><path d="M15.2 15.2l3.2 3.2m0-3.2-3.2 3.2" stroke="var(--card)"/></svg>';
const filterActions=(reset,apply)=>{const selected=reset==='focusReset'?focus.tags.length+focus.studios.length:reset==='statsClearFilters'?state.statsFilters.length:listFilterCount();return `<div class="filterFooter"><button class="filterCollapse" data-action="${apply}" aria-label="${uiText('Filter zuklappen','Collapse filters')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button><button type="button" class="filterReset" data-action="${reset}" aria-label="${uiText('Filter löschen','Clear filters')}" ${selected||(reset==='statsClearFilters'?state.statsPrimary:state.primaryOnly)?'':'disabled'}>${clearFilterGlyph()}</button></div>`};
const filtersUI=()=>`<div class="filterContent ${state.filterOpen?'expanded':''}">${state.filterOpen?`<div class="panel"><div class="small muted roleHeading"><span>${uiText("Muskelgruppen","Muscle groups")}</span>${roleFilter()}</div><div class="tags">${db.muscles.map(t=>`<button class="tag choose ${state.filters.includes(filterTag('muscles',t))?'on':''}" data-action="filter" data-name="${attr(filterTag('muscles',t))}">${esc(categoryLabel(t,'muscles'))}</button>`).join('')}${uiText("</div><div class=\"space\"></div><div class=\"small muted\">Trainingspläne</div><div class=\"tags\">","</div><div class=\"space\"></div><div class=\"small muted\">Workout plans</div><div class=\"tags\">")}${db.plans.map(t=>`<button class="tag choose ${state.filters.includes(filterTag('plans',t))?'on':''}" data-action="filter" data-name="${attr(filterTag('plans',t))}">${esc(categoryLabel(t,'plans'))}</button>`).join('')}</div>${gymTags()}${filterActions('clearFilters','applyFilters')}</div>`:''}</div>`;
const exerciseCard=(c,index,count)=>`<div class="panel exercisePreview" data-exercise-id="${c.id}" ${canDragExercises()?'data-exercise-drag':''}><div class="row"><div class="row grow cardtap" ${state.allSortDraft?'':`data-action="openCard" data-id="${c.id}"`}>${thumb(c.photo)}<div class="grow"><div class="cardname">${esc(c.name)}</div><div class="tags">${tags(c)}</div></div>${!state.sorting&&!state.allSortDraft?'<span class="muted">›</span>':''}</div>${state.sorting||state.allSortDraft?`<div class="planArrow"><button data-action="${state.allSortDraft?'allSortMove':'movePlan'}" data-id="${c.id}" data-delta="-1" ${index===0?'disabled':''}>↑</button><button data-action="${state.allSortDraft?'allSortMove':'movePlan'}" data-id="${c.id}" data-delta="1" ${index===count-1?'disabled':''}>↓</button></div>`:''}</div>${!state.allSortDraft?`<span class="variantCount small muted">${db.devices.filter(d=>d.card===c.id&&visibleVariant(d)).length} ${db.devices.filter(d=>d.card===c.id&&visibleVariant(d)).length===1?uiText("Variante","variant"):uiText("Varianten","variants")}</span>`:''}</div>`;
const exerciseList=()=>{const inCat=scoped();const totalItems=db.cards.filter(c=>!inCat||c[key()].includes(state.category)),active=!!(listFilterCount()||(state.primaryOnly&&state.tab==='muscles'&&state.category)||state.searchText.trim());const matching=listGymFilter().length?new Set(db.devices.filter(visibleVariant).map(d=>d.card)):null;let items=totalItems.filter(c=>(!matching||matching.has(c.id))&&c.name.toLocaleLowerCase().includes(state.searchText.trim().toLocaleLowerCase())&&matchesTags(c,state.filters));items=state.allSortDraft?state.allSortDraft.map(card).filter(Boolean):sortEntries(items);return `<div class="sectionSticky allExerciseHead${inCat?' scopedExerciseHead':''}">${state.allSortDraft?`${inCat?`<button class="back roundBack" data-action="${state.allSortDraft?'allSortCancel':'backCategory'}" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button><div class="scopedExerciseTitle"><h1>${esc(categoryLabel(state.category,key()))}</h1></div>`:`<button class="back roundBack" data-action="allSortCancel" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button>`}<div class="small muted">${uiText('Individuelle Reihenfolge anpassen','Edit custom order')}</div>`:`<div class="exerciseSearchRow compactAllActions">${inCat?`<button class="back roundBack" data-action="${state.allSortDraft?'allSortCancel':'backCategory'}" aria-label="${uiText('Zurück','Back')}">${backGlyph()}</button>`:''}<div class="searchField"><span aria-hidden="true">${glyph('search')}</span><input id="exerciseSearch" class="field" type="search" placeholder="${uiText('Suchen','Search')}" aria-label="${uiText('Übung suchen','Search exercises')}" value="${attr(state.searchText)}">${state.searchText?`<button class="compactClearSearch" data-action="clearExerciseSearch" aria-label="${uiText('Suche löschen','Clear search')}">×</button>`:''}</div><button class="focusRound ${listFilterCount()||(state.primaryOnly&&state.tab==='muscles'&&state.category)?'selected':''}" data-action="filterOpen" aria-label="Filter" aria-expanded="${state.filterOpen}">${glyph('filter')}${listFilterCount()?`<span class="focusFilterCount">${listFilterCount()}</span>`:''}</button><button class="focusRound" data-action="allSortOpen" aria-label="${uiText('Sortieren','Sort')}" aria-expanded="${state.allSortOpen}">${sortGlyph()}</button>${inCat?`<button class="focusRound selected" data-action="assign" aria-label="${uiText('Übungen zuordnen','Assign exercises')}"><svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`:button(uiText('＋ Übung','＋ Exercise'),'newCard')}</div>${allSortMenu()+filtersUI()}${inCat?`<div class="scopedExerciseTitle"><h1>${esc(categoryLabel(state.category,key()))}</h1></div>`:''}${sortStatus(exerciseCountText(items.length,totalItems.length,active),allSortMode(),active)}`}</div>${items.length?items.map((c,i)=>exerciseCard(c,i,items.length)).join(''):uiText('<div class="panel empty">Keine passenden Übungen.</div>','<div class="panel empty">No matching exercises.</div>')}`};
const assignUI=()=>{const count=db.cards.filter(c=>c[key()].includes(state.category)).length;return `<div class="sectionSticky pageBack assignSticky">${backUI()}<h1>${esc(categoryLabel(state.category,key()))} <span class="scopedExerciseCount small muted">(${count} ${count===1?uiText('Übung zugeordnet','exercise assigned'):uiText('Übungen zugeordnet','exercises assigned')})</span></h1></div>${db.cards.map(c=>`<div class="panel cardtap row" data-action="assignCard" data-id="${c.id}">${thumb(c.photo,true)}<div class="grow"><strong>${esc(c.name)}</strong><div class="tags">${tags(c)}</div></div><span class="check assignCheck ${c[key()].includes(state.category)?'assigned':'unassigned'}">${c[key()].includes(state.category)?'✓':'○'}</span></div>`).join('')||uiText("<div class=\"panel empty\">Erstelle zuerst eine Karte unter „Alle Übungen“.</div>","<div class=\"panel empty\">Create an exercise under “All exercises” first.</div>")}`;};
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
const studiosUI=()=>`${uiText("<div class=\"panel\"><strong>🔒 Studioübergreifend</strong><div class=\"small muted\">Fester Eintrag, nicht bearbeitbar.</div></div>","<div class=\"panel\"><strong>🔒 All gyms</strong><div class=\"small muted\">Fixed entry, cannot be edited.</div></div>")}${db.studios.map(s=>`<div class="categorySwipe studioSwipe">${manageActions(s,'Studio',true)}<div class="panel row categorySwipeFront"><div class="grow"><strong>${esc(s)}</strong><div class="small muted">${studioCount(s)}</div></div>${manageActions(s,'Studio')}</div></div>`).join('')}`;
const plusGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const saveGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h14l4 4v14H3zM7 3v7h10V3M7 21v-7h10v7"/></svg>';
const trashGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></svg>';
const cameraGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4v15H3z"/><circle cx="12" cy="13" r="4"/></svg>';
const photoForm=(photo,target)=>`<div class="line compactFormLine"></div><div class="row compactPhotoRow">${thumb(photo,true,false,target==='device')}<div class="grow actions"><button class="btn secondary photoChooseBtn" data-action="photo:${target}">${cameraGlyph()}${uiText('Foto wählen','Choose photo')}</button>${photo?button(uiText('Entfernen','Remove'),'removePhoto:'+target,'danger'):''}</div></div><div class="line compactFormLine"></div>`;
const formActions=(target)=>`<div class="compactFormActions">${state.editing?`<button class="formRound deleteFormIcon" data-action="delete${target}" aria-label="${target==='Card'?uiText('Übung löschen','Delete exercise'):uiText('Variante löschen','Delete variant')}">${trashGlyph()}</button>`:''}<button class="formRound formSaveIcon" data-action="save${target}" aria-label="${uiText('Speichern','Save')}">${saveGlyph()}</button></div>`;
const tagChooser=(label,k,selected)=>k==='muscles'&&db.muscleRoles?'<div class="formlabel">'+label+'</div><div class="tags">'+db.muscles.map(draftMuscle).join('')+'</div>'+roleLegend():`<div class="formlabel">${label}</div><div class="tags">${db[k].map(t=>`<button class="tag choose ${selected.includes(t)?'on':''}" data-action="draftTag" data-key="${k}" data-name="${attr(t)}">${esc(categoryLabel(t,k))}</button>`).join('')}</div>`;
const cardForm=()=>{const d=state.cardDraft;return `<div class="panel compactEditForm"><label class="formlabel" for="cardName">${uiText('Übungsname','Exercise name')}</label><input id="cardName" class="field" value="${attr(d.name)}" placeholder="${uiText('z. B. Brustpresse','e.g. Chest press')}">${tagChooser(uiText('Muskelgruppen','Muscle groups'),'muscles',d.muscles)}${tagChooser(uiText('Trainingspläne','Workout plans'),'plans',d.plans)}${photoForm(d.photo,'card')}${formActions('Card')}</div>`};
const deviceForm=()=>{const d=state.deviceDraft;return `<div class="panel compactEditForm"><label class="formlabel" for="deviceName">${uiText('Variantenname','Variant name')}</label><input id="deviceName" class="field" value="${attr(d.name)}" placeholder="${uiText('Variantenname','Variant name')}"><label class="formlabel" for="deviceStudio">${uiText('Studio / Zuordnung','Gym / Assignment')}</label><select class="field" id="deviceStudio">${['Studioübergreifend',...db.studios].map(s=>`<option value="${attr(s)}" ${d.studio===s?'selected':''}>${esc(studioLabel(s))}</option>`).join('')}</select>${unitSwitch(uiText('Gewichtseinheit','Weight unit'),'kg','lb',unitOf(d)==='lb','deviceUnit')}${photoForm(d.photo,'device')}${formActions('Device')}</div>`};
const recordSymbol=done=>`<span class="focusRecord" aria-hidden="true">${done?'✓':'<i></i>'}</span>`;
const valueEditGlyph=()=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 6h7m4 0h7M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="12" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></svg>';
const deviceUI=d=>{const h=last(d),inc=increase(d),done=d.history.some(x=>x.date===today()),editing=state.openLog===d.id,pending=!!d.plannedNext,v=trainingValues(d),recorded=focusRecorded(d.history.find(x=>x.date===today()),v,d);
const icon=(action,name,de,en)=>`<button class="iconBtn" title="${uiText(de,en)}" aria-label="${uiText(de,en)}" data-action="${action}" data-id="${d.id}">${glyph(name)}</button>`;
return `<div class="panel variantPanel"><div class="deviceTop"><div class="variantPhoto">${thumb(d.photo,true,true,true)}</div><div class="grow variantHeaderInfo"><div class="variantTitleRow"><div class="deviceName" title="${attr(d.name)}">${esc(d.name)}</div><div class="deviceIcons">${icon('history','history','Trainingsverlauf','Workout history')}${icon('notes','notes','Notizen','Notes')}${icon('editDevice','edit','Variante bearbeiten','Edit variant')}</div></div><div class="variantHeaderStatuses">${done?`<div class="status doneStatus">${completedLabel(d,d.history.find(x=>x.date===today()))}</div>`:''}${pending?`<div class="status variantPending">${uiText('↗ Steigerung vorgemerkt','↗ Increase planned')}</div>`:''}</div></div><div class="variantMetaRow"><div class="small muted variantLastWorkout">${h?uiText('Letzte Einheit: ','Last workout: ')+dateFmt(h.date):uiText('Noch keine Einheit','No workout yet')}</div>${setsControl(d)}</div></div>
<div class="line variantLine"></div><div class="variantBottom">${multi(d)?setSummary(d):`<div class="variantValues"><div class="small muted">${uiText('Trainingswerte','Workout values')}</div><div class="variantWeight">${v.weight!==''||v.reps!==''?`${esc(v.weight||'–')} ${unitOf(d)} × ${esc(v.reps||'–')} ${uiText('Wdh.','Reps')}`:uiText('Noch keine Werte','No values yet')}</div><div class="status tiny variantIncrease ${inc?'':'reservedStatus'}">${inc?`+${Number(inc.amount.toPrecision(12))} ${inc.unit} · ${inc.since} ${uiText('Trainings seit Steigerung','Workouts since increase')}`:''}</div></div>`}<div class="variantActions focusActions variantControlPanel"><button data-action="recordLog" data-id="${d.id}" aria-label="${uiText('Aufzeichnen','Record')}" ${recorded?'disabled':''}>${uiText('Aufzeichnen','Record')}${recordSymbol(recorded)}</button><button data-action="toggleNextPlanned" data-id="${d.id}" role="switch" aria-checked="${pending}">${uiText('Steigerung vormerken','Increase next time')}<span class="focusTrack ${pending?'on':''}"><i></i></span></button><button data-action="openLog" data-id="${d.id}" aria-expanded="${editing}">${uiText('Werte ändern','Edit values')}<span class="focusRecord editValueRound">${valueEditGlyph()}</span></button></div></div>
${editing?`<div class="line compactInputLine"></div>${multi(d)?`<div class="variantInputRow multiInput">${rowFields(d,'card')}`:`<div class="grid2 variantInputRow"><div><label class="formlabel" for="logWeight">${uiText('Gewicht','Weight')} (${unitOf(d)})</label><input id="logWeight" class="field" type="number" min="0" step="any" inputmode="decimal" value="${attr(state.logWeight)}"></div><div><label class="formlabel" for="logReps">${uiText('Wdh.','Reps')}</label><input id="logReps" class="field" type="number" min="1" step="1" inputmode="numeric" value="${attr(state.logReps)}"></div>`}<div class="logSaveRow"><button class="formRound formSaveIcon" data-action="saveTrainingValues" aria-label="${uiText('Werte speichern','Save values')}">${saveGlyph()}</button></div></div>`:''}</div>${state.notice&&state.noticeDeviceId===d.id?`<div class="notice variantNotice" role="status">${esc(translateNotice(state.notice))}</div>`:''}`};
const cardUI=()=>{const c=card(state.cardId);if(!c)return uiText('<div class="empty">Übung nicht gefunden.</div>','<div class="empty">Exercise not found.</div>');const studios=['Studioübergreifend',...db.studios];
const variants=db.devices.filter(d=>d.card===c.id);
const shown=variants.filter(visibleVariant).length;
const reduced=listGymFilter().length>0&&shown<variants.length;
const studioReset=reduced?`<button class="cardStudioReset" data-action="clearCardStudios" aria-label="${uiText('Studiofilter entfernen','Clear gym filter')}">${clearFilterGlyph()}</button>`:'';
const count=`<span class="cardVariantCount">${shown} ${uiText('von','of')} ${variants.length}</span>`;
return `<div class="panel cardDetailSummary"><div class="row">${thumb(c.photo)}<div class="grow"><div class="row cardDetailName"><div class="cardname grow">${esc(c.name)}</div><button class="iconBtn" data-action="editCard" aria-label="${uiText('Übung bearbeiten','Edit exercise')}">${glyph('edit')}</button></div><div class="tags">${tags(c)}</div></div></div></div><div class="sectionSticky cardDetailSticky cardDetailNav">${backUI()}<span class="small muted compactCardName">${esc(c.name)}</span><div class="variantsHeading">${studioReset}<h2>${uiText('Varianten','Variants')}${count}</h2><button class="focusRound selected" data-action="newDevice" aria-label="${uiText('Variante hinzufügen','Add variant')}"><svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div></div>${studios.map(s=>{const a=db.devices.filter(d=>d.card===c.id&&d.studio===s&&visibleVariant(d));return a.length?`<div class="sectionLabel">${esc(studioLabel(s))}</div>${a.map(deviceUI).join('')}`:''}).join('')}${db.devices.some(d=>d.card===c.id)&&listGymFilter().length&&!db.devices.some(d=>d.card===c.id&&visibleVariant(d))?uiText('<div class="panel empty">Keine Variante für den aktuellen Studiofilter.</div>','<div class="panel empty">No variants match your gym filter.</div>'):db.devices.every(d=>d.card!==c.id)?uiText('<div class="panel empty">Noch keine Varianten. Füge die erste Variante hinzu.</div>','<div class="panel empty">No variants yet. Add your first variant.</div>'):''}`};
const historyIncrease=(h,previous)=>previous&&unitOf(h)===unitOf(previous)&&Number(h.weight)>Number(previous.weight)?Number((Number(h.weight)-Number(previous.weight)).toPrecision(12)):0;
const historyUI=()=>{const d=device(state.deviceId);if(!d)return '';return `${uiText("<p class=\"muted small\">","<p class=\"muted small\">")}${esc(d.name)} · ${esc(studioLabel(d.studio))}</p>${[...d.history].sort((a,b)=>b.date.localeCompare(a.date)).map((h,i,entries)=>`<div class="panel"><div class="row"><div class="grow"><div class="small muted">${dateFmt(h.date)}</div>${historical(h)?loggedPairs(h,entries[i+1]):`<strong>${h.weight} ${unitOf(h)} × ${h.reps}${uiText(' Wdh.',' Reps')}</strong>${historySets(h)}${historyIncrease(h,entries[i+1])?`<div class="status tiny">↗ +${historyIncrease(h,entries[i+1]).toLocaleString(language==='en'?'en-US':'de-AT',{maximumFractionDigits:12})} ${unitOf(h)} · ${uiText("Gewicht gesteigert","Weight increased")}</div>`:''}`}</div><button class="iconBtn" data-action="editHistory" data-date="${h.date}">✎</button></div>${state.editDate===h.date?`${historical(h)?`<div class="line"></div>${rowFields(d,'history',h)}`:`${uiText("<div class=\"line\"></div><div class=\"small muted\">Datum kann nicht verändert werden.</div><div class=\"grid2\"><div><label class=\"formlabel\">Gewicht (","<div class=\"line\"></div><div class=\"small muted\">The date cannot be changed.</div><div class=\"grid2\"><div><label class=\"formlabel\">Weight (")}${unitOf(h)})</label><input id="logWeight" class="field" type="number" min="0" step="any" value="${attr(state.logWeight)}${uiText("\"></div><div><label class=\"formlabel\">Wdh.</label><input id=\"logReps\" class=\"field\" type=\"number\" min=\"1\" step=\"1\" value=\"","\"></div><div><label class=\"formlabel\">Reps</label><input id=\"logReps\" class=\"field\" type=\"number\" min=\"1\" step=\"1\" value=\"")}${attr(state.logReps)}${uiText("\"></div></div>","\"></div></div>")}`}<div style="height:15px"></div>${button(uiText("Änderungen speichern","Save changes"),'saveHistory','full')}<div class="space"></div>${button(uiText("Eintrag löschen","Delete entry"),'deleteHistory','danger full')}`:''}</div>`).join('')||uiText("<div class=\"panel empty\">Noch keine Einträge.</div>","<div class=\"panel empty\">No entries yet.</div>")}${uiText("<p class=\"small muted\">Neue Einträge sind nur für heute möglich. Das Datum vorhandener Einträge bleibt unverändert.</p>","<p class=\"small muted\">New entries can only be recorded for today. Existing entry dates remain unchanged.</p>")}`};
const notesUI=()=>{const d=device(state.deviceId);return `${uiText("<p class=\"small muted\">","<p class=\"small muted\">")}${esc(d.name)} · ${esc(studioLabel(d.studio))}${uiText("</p><div class=\"panel\"><textarea id=\"notes\" class=\"field\" rows=\"8\" placeholder=\"Notizen zum Gerät ...\">","</p><div class=\"panel\"><textarea id=\"notes\" class=\"field\" rows=\"8\" placeholder=\"Machine notes ...\">")}${esc(state.notes)}</textarea><div class="space"></div>${button(uiText("Notizen speichern","Save notes"),'saveNotes','full')}</div>`};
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
function noteRecording(){
 const r=reminder();
 if(r.enabled!==false&&!r.pending)updateReminder({pending:today()});
}
function finishReminder(){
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
 finishReminder();return true;
}
function checkBackupReminder(){
 if(document.hidden||reminderDialog?.open)return;
 const r=reminder(),day=today();
 if(r.enabled===false||!r.pending||r.pending>=day||r.asked===day)return;
 const heading=uiText('Backup erstellen?','Create a backup?');
 const body=uiText('Du hast neue Trainingseinheiten aufgezeichnet. Möchtest du jetzt ein vollständiges Backup exportieren?','You have recorded new workouts. Would you like to export a full backup now?');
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

const modal=()=>state.confirm?`${uiText("<div class=\"modalBack\"><div class=\"modal\"><h2>⚠ Endgültig löschen?</h2><p>„","<div class=\"modalBack\"><div class=\"modal\"><h2>⚠ Permanently delete?</h2><p>„")}${esc(state.confirm.kind==='category'?categoryLabel(state.confirm.name,state.confirm.key):state.confirm.name)}${uiText("“ wirklich löschen?</p><p class=\"muted small hint\">","“ really delete?</p><p class=\"muted small hint\">")}${state.confirm.kind==='category'?uiText('Nur die Zuordnung wird entfernt. Übungen und Trainingsdaten bleiben erhalten.','Only the assignment is removed. Exercises and workout data are kept.'):state.confirm.kind==='card'?uiText("Auch Geräte, Verlauf und Notizen werden gelöscht.","Machines, history and notes will also be deleted."):state.confirm.kind==='device'?uiText("Auch der Trainingsverlauf und die Notizen werden gelöscht.","Workout history and notes will also be deleted."):uiText("Diese Aktion kann nicht rückgängig gemacht werden.","This action cannot be undone.")}</p><div class="actions">${button(uiText("Abbrechen","Cancel"),'cancelDelete','secondary')}${button(uiText("Löschen","Delete"),'confirmDelete','danger')}</div></div></div>`:'';
function updatePhotoOverlay(){const overlay=$('photoOverlay');if(!overlay)return;if(!state.zoomPhoto){overlay.hidden=true;overlay.innerHTML='';document.body.classList.remove('photoOpen');return}const shown=overlay.querySelector('img');
 if(!overlay.hidden&&shown&&shown.src===state.zoomPhoto)return;
 overlay.hidden=false;overlay.innerHTML=`${uiText("<div class=\"photoLightbox\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Gerätefoto in Großansicht\"><button type=\"button\" class=\"photoClose\" data-action=\"closeZoom\" aria-label=\"Bild schließen\">×</button><img decoding=\"sync\" src=\"","<div class=\"photoLightbox\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Full-size machine photo\"><button type=\"button\" class=\"photoClose\" data-action=\"closeZoom\" aria-label=\"Close image\">×</button><img decoding=\"sync\" src=\"")}${attr(state.zoomPhoto)}" alt="${uiText('Gerätefoto vollständig vergrößert','Full-size machine photo')}"></div>`;document.body.classList.add('photoOpen');overlay.querySelector('.photoClose').focus({preventScroll:true})}
$('photoOverlay').addEventListener('click',e=>{if(e.target.closest('[data-action="closeZoom"]')||e.target.classList.contains('photoLightbox')){state.zoomPhoto=null;updatePhotoOverlay()}});
const unitSwitch=(label,left,right,on,action,disabled=false)=>`<div class="settingRow"><span>${label}${disabled?'<small class="muted">Demnächst verfügbar</small>':''}</span><button type="button" class="settingSwitch" data-action="${action}" role="switch" aria-label="${label}: ${on?right:left}" aria-checked="${on}" ${disabled?'disabled':''}><span class="${!on?'selected':''}">${left}</span><span class="focusTrack ${on?'on':''}"><i></i></span><span class="${on?'selected':''}">${right}</span></button></div>`;
const settingsUI=()=>`${uiText("<div class=\"panel settingsPanel\">","<div class=\"panel settingsPanel\">")}${unitSwitch(uiText("Farbschema","Color scheme"),uiText("Dunkel","Dark"),uiText("Hell","Light"),theme==='pink','themeSwitch')}${unitSwitch(uiText('Sprache','Language'),'DE','EN',language==='en','language')}${unitSwitch(uiText("Gewichtseinheit","Weight unit"),'kg','lb',defaultUnit()==='lb','defaultUnit')}<div class="settingRow"><span>${uiText('Standardsatzanzahl','Default sets')}</span><select class="field defaultSetsSelect" id="defaultSets" aria-label="${uiText('Standardsatzanzahl','Default sets')}">${Array.from({length:10},(_,i)=>i+1).map(n=>`<option value="${n}" ${n===defaultSets()?'selected':''}>${n}</option>`).join('')}</select></div>${unitSwitch("Smart Training",uiText("Aus","Off"),uiText("Ein","On"),smart().on,"smartSwitch")}${unitSwitch(uiText("Nebenmuskeln","Secondary muscles"),uiText("Aus","Off"),uiText("Ein","On"),!!db.muscleRoles,"muscleRoles")}${unitSwitch(uiText("Backup-Erinnerung","Backup reminder"),uiText("Aus","Off"),uiText("Ein","On"),reminder().enabled!==false,"backupSwitch")}</div><div class="panel settingsPanel"><button class="advMenu" data-action="advOpen" aria-expanded="${!!state.advanced}">${uiText('Erweiterte Einstellungen','Advanced settings')}${expandChevron(state.advanced)}</button>${state.advanced?unitSwitch(uiText("Einzelne Sätze erfassen","Record individual sets"),uiText("Aus","Off"),uiText("Ein","On"),!!db.separateSets,"separateSets")+unitSwitch(uiText("Gemeinsamer Studiofilter","Shared gym filter"),uiText("Aus","Off"),uiText("Ein","On"),sharedGymsOn(),"sharedStudioFilter"):''}</div>`;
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
    function row(n){const b=document.createElement('button');b.type='button';b.className='valuePickerOption';b.textContent=fmt(n);if(n===current)b.classList.add('selected');b.addEventListener('click',()=>{input.value=String(n);input.dispatchEvent(new Event('input',{bubbles:true}));closeValuePicker()});return b}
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
function alignDockDivider(){
   const plans=document.querySelector('#app>.dock [data-id="plans"]');
   const log=document.querySelector('#app>.dock [data-id="log"]');
   if(!plans||!log)return;
   function visibleBounds(button){
     if(button.classList.contains('active'))return button.getBoundingClientRect();
     const range=document.createRange();
     range.selectNodeContents(button.lastChild);
     return range.getBoundingClientRect();
   }
   const middle=(visibleBounds(plans).right+visibleBounds(log).left)/2;
   log.style.setProperty('--separator-x',(middle-log.getBoundingClientRect().left)+'px');
 }

window.addEventListener('resize',alignDockDivider);
document.fonts?.ready.then(alignDockDivider);
function render(){displayDay=today();photoSlots.length=0;closeValuePicker();const previousY=window.scrollY;const root=$('app');const portrait=$('portraitNotice');if(portrait)portrait.textContent=uiText('Bitte drehe dein Gerät ins Hochformat.','Please rotate your device to portrait mode.');let content='';if(state.screen.startsWith('smart'))content=smartPane();else if(state.screen==='home'&&inSmart())content=smartList();else if(focus.active&&state.screen==='focus')content=focusList();else if(state.screen==='home')content=state.tab==='log'?logbookUI():state.tab!=='all'&&!state.category?categoryList():exerciseList();else if(state.screen==='settings')content=settingsUI();else if(state.screen==='guide')content=guideUI();else if(state.screen==='assign')content=assignUI();else if(state.screen==='studios')content=studiosUI();else if(state.screen==='card')content=cardUI();else if(state.screen==='cardForm')content=cardForm();else if(state.screen==='deviceForm')content=deviceForm();else if(state.screen==='history')content=historyUI();else if(state.screen==='notes')content=notesUI();else if(state.screen==='logPlan')content=logPlanUI();else if(state.screen==='stats')content=statsPageUI();root.innerHTML=`<div class="stickyHeader">`+header()+(focus.active?'<div class="navDivider"></div>':menuUI()+'<div class="navDivider"></div>')+`</div>`+pageBackBar()+(state.notice&&!state.noticeDeviceId?`<div class="notice">${esc(translateNotice(state.notice))} <button class="iconBtn" data-action="clearNotice">×</button></div>`:'')+content+(focus.active?'':`${uiText("<div class=\"footer\">Offline gespeichert · Regelmäßig Backup exportieren</div>","<div class=\"footer\">Saved offline · Export backups regularly</div>")}`)+(focus.active?'':'<div class="dock">'+nav()+'</div>')+modal();alignDockDivider();mountPhotos(root);if(theme==='pink')root.querySelectorAll('img[alt="GymCards Kettlebell-Logo"]').forEach(img=>img.src='icon-pink.png');installValuePickers(root);fitSetNumbers();updatePhotoOverlay();const headerEl=root.querySelector('.stickyHeader');headerResize?.disconnect();if(headerEl){measureMainHeader(headerEl);headerResize?.observe(headerEl)}window.scrollTo(0,previousY);updateCompactCardName();if(state.screen==='stats'&&state.statsAutoScroll){const sc=$('statsScroll');if(sc){const w=isoWeekInfo(new Date());const key=state.statsMode==='month'?today().slice(0,7):state.statsMode==='year'?today().slice(0,4):w.year+'-'+w.week;const bar=[...sc.querySelectorAll('.statsBar')].find(x=>x.dataset.key===key);if(bar)sc.scrollLeft=Math.max(0,bar.offsetLeft-sc.offsetLeft-sc.clientWidth/2+bar.clientWidth/2)}state.statsAutoScroll=false}}
function updateCompactCardName(){const summary=document.querySelector('.cardDetailSummary'),head=document.querySelector('.stickyHeader'),name=document.querySelector('.compactCardName');if(summary&&head&&name)name.classList.toggle('visible',summary.getBoundingClientRect().bottom<=head.getBoundingClientRect().bottom+3)}
window.addEventListener('scroll',updateCompactCardName,{passive:true});window.addEventListener('resize',updateCompactCardName);
const scrollMemory=new Map();const viewKey=()=>[state.screen,state.tab,state.category||'',state.screen==='home'?'':state.cardId||'', ['history','notes','deviceForm'].includes(state.screen)?state.deviceId||'':''].join('|');
function show(screen){scrollMemory.set(viewKey(),window.scrollY);state.screen=screen;state.notice='';render();window.scrollTo(0,0)}
function restoreScroll(){const y=scrollMemory.get(viewKey());if(y!==undefined){window.scrollTo(0,y);requestAnimationFrame(()=>window.scrollTo(0,y))}else window.scrollTo(0,0)}
function back(){if(state.screen==='logPlan'&&!state.confirm){state.logPlan=null;state.screen='home';state.notice='';render();restoreScroll();return}if(state.screen.startsWith('smart'))return smartBack();if(state.categorySortEditing){state.categorySortEditing=false;render();return}if(state.allSortDraft){state.allSortDraft=null;render();return}if(focus.active&&!state.confirm){if(state.screen!=='focus'){focus.drafts.delete(state.deviceId);state.screen='focus';state.notice='';state.noticeDeviceId=null;render();window.scrollTo(0,focus.y)}return}if(state.screen==='guide'){state.screen=guideReturn;render();restoreScroll();return}if(state.screen==='settings'){state.screen=settingsReturn;render();restoreScroll();return}if(state.confirm){state.confirm=null;render();return}if(state.screen==='stats'){state.screen='home';state.notice='';render();restoreScroll();return}if(state.screen==='cardForm'&&!state.editing){state.screen='home';state.tab='all';state.category=null;state.cardId=null;state.cardOrigin=null;state.notice='';state.noticeDeviceId=null;render();restoreScroll();return}if(state.screen==='home'&&state.category&&['muscles','plans'].includes(state.tab)){action('backCategory',{dataset:{}});return}if(['history','notes','deviceForm','cardForm'].includes(state.screen)){state.screen='card';state.notice='';render();restoreScroll();return}if(state.screen==='assign'){state.screen='home';state.notice='';render();restoreScroll();return}if(state.screen==='card'){state.openLog=null;state.screen='home';state.notice='';render();restoreScroll();return}state.screen='home';state.notice='';render();restoreScroll()}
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
 while(tail&&!(tail.classList?.contains('footer'))){const node=tail;tail=tail.nextSibling;node.remove()}
 oldBar.parentNode.insertBefore(results,tail);
 mountPhotos(root);
 const f=root.querySelector('[data-action="focusSearchToggle"]');
 if(f)f.classList.toggle('selected',!!focus.search.trim());
 if(state.screen==='focus')installValuePickers(root);
}
function inputBounds(field){
 const vv=window.visualViewport;
 let top=vv?.offsetTop||0;
 let bottom=top+(vv?.height||window.innerHeight);
 const dock=document.querySelector?.('#app>.dock .tabs')?.getBoundingClientRect?.();
 if(dock&&dock.top>top)bottom=Math.min(bottom,dock.top);
 for(const bar of document.querySelectorAll('.stickyHeader,.sectionSticky')){
  if(bar.contains(field))continue;
  const r=bar.getBoundingClientRect();
  if(r.top<=top+5&&r.bottom>top&&r.bottom<bottom-50)top=r.bottom;
 }
 return {top:top+8,bottom:bottom-8};
}
function revealInput(field){
 if(!field?.isConnected)return;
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
 if(db.separateSets){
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
 const ids=new Set(db.devices.filter(d=>d.history.some(h=>h.date===day)).map(d=>d.card));
 return db.cards.filter(c=>ids.has(c.id)).sort((a,b)=>a.name.localeCompare(b.name));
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
  const on=draft.ids.includes(c.id),v=db.devices.filter(d=>d.card===c.id).length;
  return '<button class="panel row smartChoice" data-action="pickLogCard" data-id="'+c.id+'" aria-pressed="'+on+'">'+thumb(c.photo,true)+'<span class="grow"><strong>'+esc(c.name)+'</strong><span class="small muted">'+v+' '+(v===1?uiText('Variante','variant'):uiText('Varianten','variants'))+'</span></span><span class="check assignCheck '+(on?'assigned':'unassigned')+'">'+(on?'✓':'○')+'</span></button>';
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
function action(a,el){if(a.startsWith("session"))return sessionClick(a,el);if(a.startsWith("smart"))return smartAction(a,el);if(!['recordLog','saveLog','clearNotice','toggleNextPlanned'].includes(a)){state.noticeDeviceId=null;state.notice=''}const id=Number(el.dataset.id),name=el.dataset.name,delta=Number(el.dataset.delta);switch(a){
case 'focusMode':if(!focusAvailable())break;if(!focus.active){focus.returnState={...state};focus.normalY=window.scrollY;focus.active=true;focus.expanded.clear();focus.searchOpen=false;focus.open=false;state.menuOpen=false;state.screen='focus';state.confirm=null;render();window.scrollTo(0,0)}else{const filters=state.filters,searchText=state.searchText;focus.active=false;focusBuffers.clear();focus.drafts.clear();Object.assign(state,focus.returnState,{filters,searchText,primaryOnly:state.primaryOnly,menuOpen:false});focus.returnState=null;focus.open=false;focus.searchOpen=false;render();window.scrollTo(0,focus.normalY)}break;
case 'focusGroupToggle':if(focus.expanded.has(id))focus.expanded.delete(id);else focus.expanded.add(id);render();break;
case 'focusFilter':focus.open=!focus.open;focus.searchOpen=false;render();break;
case 'focusSearchToggle':focus.searchOpen=!focus.searchOpen;focus.open=false;render();if(focus.searchOpen)$('focusSearch')?.focus({preventScroll:true});break;
case 'focusDoneToggle':focus.hideDone=!focus.hideDone;localStorage.setItem('gymcards-focus-hide-done',String(focus.hideDone));render();break;
case 'focusTag':if(el.dataset.key==='studios')toggleGym(name);else focus[el.dataset.key]=toggle(focus[el.dataset.key],name);render();break;
case 'focusApplyFilters':focus.open=false;render();break;
case 'focusReset':state.primaryOnly=false;focus.tags=[];focus.studios=[];render();break;
case 'focusHistory':case 'focusNotes':focus.y=window.scrollY;state.cardId=device(id).card;action(a==='focusHistory'?'history':'notes',el);break;
case 'advOpen':state.advanced=!state.advanced;render();break;
case 'sharedStudioFilter':{
 const old=sharedGymsOn();db.sharedStudioFilter=!old;
 if(save()){listGyms=[];focusOnlyGyms=[]}else db.sharedStudioFilter=old;
 render();break
}
case 'separateSets':db.separateSets=!db.separateSets;focusBuffers.clear();focus.drafts.clear();rowEdit=null;state.openLog=null;if(!save())db.separateSets=!db.separateSets;render();break;
case 'focusGain':toggleFocusGain(el);return;
case 'displayGain':el.setAttribute('aria-pressed',String(el.getAttribute('aria-pressed')!=='true'));fitSetNumbers();break;
case 'focusRecord':{if(multi(device(id))){storeRows(device(id),true,true);break}const d=device(id),v=focusValues(d);if(focusRecorded(d.history.find(h=>h.date===today()),v,d))break;state.openLog=id;state.logWeight=v.weight;state.logReps=v.reps;if(!validLog()){state.openLog=null;state.notice='Bitte gültige Werte eingeben.';state.noticeDeviceId=id;render();break}focus.drafts.delete(id);action('saveLog',el);break}

case 'guide':if(state.screen!=='guide'){guideReturn=state.screen;guideIndex=0;state.menuOpen=false;show('guide')}else{state.menuOpen=false;render()}break;
case 'guideSection':if(Number.isInteger(id)&&id>=0&&id<guideSections.length){guideIndex=id;render();window.scrollTo(0,0)}break;
case 'language':setLanguage(language==='de'?'en':'de');render();break;
case 'settings':settingsReturn=state.screen;state.menuOpen=false;show('settings');break;
case 'defaultUnit':db.defaultUnit=defaultUnit()==='kg'?'lb':'kg';save();render();break;
case 'deviceUnit':state.deviceDraft.unit=unitOf(state.deviceDraft)==='kg'?'lb':'kg';render();break;
case 'themeSwitch':el={dataset:{id:theme==='pink'?'dark':'pink'}};
case 'theme':theme=el.dataset.id==='pink'?'pink':'dark';try{localStorage.setItem(THEME_KEY,theme)}catch{}applyTheme();render();break;
case 'menu':state.menuOpen=!state.menuOpen;render();break;
case 'backupSwitch':{
 const enabled=reminder().enabled===false;
 if(!updateReminder({enabled,pending:null}))state.notice=uiText('Einstellung konnte nicht gespeichert werden.','Unable to save this setting.');
 render();break}
case 'muscleRoles':{
 const old=db.muscleRoles;db.muscleRoles=!old;
 if(!save())db.muscleRoles=old;
 if(!db.muscleRoles){state.primaryOnly=false;state.statsPrimary=false;if(previousList)previousList.primaryOnly=false}
 render();break}
case 'primaryOnly':state.primaryOnly=!state.primaryOnly;render();break;
case 'statsPrimary':state.statsPrimary=!state.statsPrimary;renderStatsFilter();break;
case 'loadRow':case 'loadDays':case 'loadGear':case 'loadMin':case 'loadMax':volumeAction(a,id);break;
case 'statsFold':{
 const panel=el.dataset.panel;
 if(panel!=='overview'&&panel!=='load')break;
 statsView[panel]=!statsView[panel];
 if(panel==='overview'){state.statsAutoScroll=statsView.overview;render()}else renderStatsFilter();
 break
}
case 'loadSort':state.loadSort=(state.loadSort+1)%3;renderStatsFilter();break;
case 'openStats':
 statsView.overview=false;statsView.load=false;
 state.loadEdit=false;state.loadDetail=null;state.statsAutoScroll=false;show('stats');break;
case 'statsMode':state.statsMode=el.dataset.mode;state.statsSelected=null;state.statsAutoScroll=true;render();break;
case 'statsMetric':state.statsMetric=el.dataset.metric;state.statsSelected=null;state.statsAutoScroll=true;render();break;
case 'statsFilterOpen':state.statsFilterOpen=!state.statsFilterOpen;renderStatsFilter();break;
case 'statsFilter':state.statsFilters=toggle(state.statsFilters,name);renderStatsFilter();break;
case 'statsApplyFilters':state.statsFilterOpen=false;renderStatsFilter();break;
case 'statsClearFilters':state.statsPrimary=false;state.statsFilters=[];renderStatsFilter();break;
case 'statsYear':state.statsYear+=delta;state.statsSelected=null;state.statsAutoScroll=true;render();break;
case 'statsSelect':{const sc=$('statsScroll'),left=sc?sc.scrollLeft:0;state.statsSelected=el.dataset.key;render();if($('statsScroll'))$('statsScroll').scrollLeft=left;break}
case 'logPlan':{
 const day=el.dataset.date,ids=loggedCards(day).map(c=>c.id);if(!ids.length)break;
 state.logPlan={day,ids,name:uiText('Training ','Workout ')+dateFmt(day)};show('logPlan');break}
case 'pickLogCard':state.logPlan.ids=toggle(state.logPlan.ids,id);render();break;
case 'saveLogPlan':saveLogPlan();break;
case 'toggleLogDay':{const date=el.dataset.date;state.expandedLogDays=state.expandedLogDays.includes(date)?state.expandedLogDays.filter(d=>d!==date):[...state.expandedLogDays,date];render();break}
case 'tab':state.logPlan=null;state.categorySortOpen=false;state.editingName=null;state.categoryName='';state.allSortDraft=null;state.allSortOpen=false;if(el.dataset.id==='log'&&state.tab!=='log')state.expandedLogDays=[];state.screen='home';state.cardOrigin=null;state.menuOpen=false;state.tab=el.dataset.id;state.statsAutoScroll=true;state.category=null;state.manage=false;state.categorySortEditing=false;state.addingCategory=false;state.filters=[];state.primaryOnly=false;state.sorting=false;state.notice='';render();window.scrollTo(0,0);break;
case 'back':back();break;
case 'zoomPhoto':{const img=el.querySelector('img');if(img){state.zoomPhoto=img.src;updatePhotoOverlay()}break}
case 'closeZoom':state.zoomPhoto=null;updatePhotoOverlay();break;
case 'studios':state.menuOpen=false;state.editingName=null;state.studioName='';show('studios');break;
case 'addCategory':state.addingCategory=true;state.editingName=null;state.categoryName='';render();$('categoryName')?.focus({preventScroll:true});break;
case 'categorySortToggle':state.categorySortOpen=!state.categorySortOpen;render();break;
case 'categorySortEdit':state.categorySortOpen=false;state.categorySortEditing=true;db.categoryModes??={};db.categoryModes[key()]='manual';save();render();break;
case 'categorySortDone':state.categorySortEditing=false;render();break;
case 'categorySort':state.categorySortEditing=false;db.categoryModes??={};db.categoryModes[key()]=el.dataset.mode;save();render();break;
case 'categoryMove':{const a=db[key()],i=a.indexOf(name),j=i+delta;if(i>=0&&j>=0&&j<a.length){[a[i],a[j]]=[a[j],a[i]];if(!save())[a[i],a[j]]=[a[j],a[i]];render()}break}
case 'manage':state.categorySortEditing=false;state.addingCategory=false;state.manage=!state.manage;state.editingName=null;state.categoryName='';render();break;
case 'category':if(state.categorySortEditing)break;state.categorySortOpen=false;state.editingName=null;state.categoryName='';state.searchText='';state.allSortDraft=null;state.allSortOpen=false;state.filterOpen=false;state.category=name;state.manage=false;state.categorySortEditing=false;state.addingCategory=false;state.sorting=false;state.filters=[];state.primaryOnly=false;state.notice='';render();break;
case 'backCategory':state.searchText='';state.allSortDraft=null;state.allSortOpen=false;state.filterOpen=false;state.category=null;state.sorting=false;state.filters=[];state.primaryOnly=false;render();break;
case 'clearExerciseSearch':{const f=$('exerciseSearch');state.searchText='';if(f){f.value='';f.focus({preventScroll:true});refreshSearch(f)}break}
case 'toggleSearch':state.searchOpen=!state.searchOpen;state.searchText='';render();if(state.searchOpen)$('exerciseSearch')?.focus({preventScroll:true});break;
case 'filterOpen':state.allSortOpen=false;state.filterOpen=!state.filterOpen;render();break;
case 'filter':state.filters=toggle(state.filters,name);render();break;
case 'applyFilters':state.filterOpen=false;render();break;
case 'clearCardStudios':if(state.screen==='card'&&generalGymScope()){listGyms=[];render()}break;
case 'clearFilters':if(generalGymScope())listGyms=[];state.filters=[];state.primaryOnly=false;render();break;
case 'allSortOpen':state.allSortOpen=!state.allSortOpen;state.filterOpen=false;render();break;
case 'allSortSelect':{const mode=el.dataset.mode;if(allSortOptions().some(([k])=>k===mode)){if(scoped()){scopeData().mode=mode;save()}else{const old=db.allSortMode;db.allSortMode=mode;if(!save())db.allSortMode=old}}render();break}
case 'closeAllSort':state.allSortOpen=false;render();break;
case 'allSortEdit':state.allSortDraft=allOrder();if(!persistExerciseOrder(state.allSortDraft)){state.allSortDraft=null;}state.allSortOpen=false;state.filterOpen=false;render();break;
case 'allSortMove':{const o=state.allSortDraft;if(!o)break;const i=o.indexOf(id),j=i+delta;if(i>=0&&j>=0&&j<o.length){[o[i],o[j]]=[o[j],o[i]];if(!persistExerciseOrder(o))[o[i],o[j]]=[o[j],o[i]];render()}break}
case 'allSortCancel':state.allSortDraft=null;render();break;
case 'allSortSave':{if(!state.allSortDraft)break;if(scoped()){scopeData().order=[...state.allSortDraft];scopeData().mode='manual';if(key()==='plans')db.orders[state.category]=[...state.allSortDraft];save();state.allSortDraft=null;render();break}const old=db.allOrder,mode=db.allSortMode;db.allOrder=[...state.allSortDraft];db.allSortMode='manual';if(save())state.allSortDraft=null;else{db.allOrder=old;db.allSortMode=mode}render();break}
case 'sort':state.sorting=!state.sorting;state.filters=[];state.primaryOnly=false;render();break;
case 'movePlan':{const o=[...(db.orders[state.category]||[])],i=o.indexOf(id),j=i+delta;if(i>=0&&j>=0&&j<o.length){[o[i],o[j]]=[o[j],o[i]];db.orders[state.category]=o;save();render()}break}
case 'assign':show('assign');break;
case 'finishAssign':show('home');break;
case 'assignCard':{const c=card(id),k=key(),had=c[k].includes(state.category);c[k]=toggle(c[k],state.category);if(k==='muscles'&&had)c.secondaryMuscles=secondaries(c).filter(m=>m!==state.category);if(k==='plans'){let o=db.orders[state.category]||[];o=o.filter(x=>x!==id);if(!had)o.push(id);db.orders[state.category]=o}save();render();break}
case 'newCard':state.openLog=null;state.editing=false;state.cardDraft={name:'',muscles:[],plans:[],photo:null};show('cardForm');break;
case 'editCard':{state.openLog=null;const c=card(state.cardId);state.editing=true;state.cardDraft={name:c.name,muscles:[...c.muscles],secondaryMuscles:[...secondaries(c)],plans:[...c.plans],photo:c.photo};show('cardForm');break}
case 'openCard':state.cardOrigin=state.tab==='log'?'log':null;state.cardId=id;state.openLog=null;show('card');break;
case 'draftTag':if(el.dataset.key==='muscles'){cycleMuscle(state.cardDraft,name);render();break}state.cardDraft[el.dataset.key]=toggle(state.cardDraft[el.dataset.key],name);render();break;
case 'saveCard':{state.cardDraft.name=($('cardName')?.value||'').trim();if(!state.cardDraft.name){state.notice='Bitte einen Übungsnamen eingeben.';render();break}if(state.editing){const c=card(state.cardId);Object.assign(c,state.cardDraft);for(const p of db.plans){const o=db.orders[p]||[];db.orders[p]=c.plans.includes(p)?o.includes(c.id)?o:[...o,c.id]:o.filter(x=>x!==c.id)}}else{const c={id:nextId(db.cards),...state.cardDraft};db.cards.push(c);state.cardId=c.id;for(const p of c.plans)(db.orders[p]??=[]).push(c.id)}save();state.screen='card';render();restoreScroll();break}
case 'newDevice':state.openLog=null;state.editing=false;state.deviceDraft={name:'',studio:'Studioübergreifend',photo:null,unit:defaultUnit(),sets:defaultSets()};show('deviceForm');break;
case 'editDevice':{state.openLog=null;const d=device(id);state.deviceId=id;state.editing=true;state.deviceDraft={name:d.name,studio:d.studio,photo:d.photo,unit:unitOf(d)};show('deviceForm');break}
case 'saveDevice':{const n=($('deviceName')?.value||'').trim(),s=$('deviceStudio')?.value;if(!n){state.notice='Bitte einen Variantennamen eingeben.';render();break}if(state.editing)Object.assign(device(state.deviceId),{...state.deviceDraft,name:n,studio:s});else db.devices.push({id:nextId(db.devices),card:state.cardId,...state.deviceDraft,name:n,studio:s,notes:'',history:[]});save();state.screen='card';render();restoreScroll();break}
case 'moveDevice':{const a=db.devices,i=a.findIndex(d=>d.id===id);if(i<0)break;const peers=a.map((d,k)=>({d,k})).filter(x=>x.d.card===a[i].card&&x.d.studio===a[i].studio),pos=peers.findIndex(x=>x.d.id===id),j=pos+delta;if(j>=0&&j<peers.length){[a[i],a[peers[j].k]]=[a[peers[j].k],a[i]];save();render()}break}
case 'toggleNextPlanned':{const d=device(id);d.plannedNext=!d.plannedNext;save();render();break}
case 'recordLog':{if(multi(device(id))){storeRows(device(id),true,false);break}const d=device(id),v=trainingValues(d);if(focusRecorded(d.history.find(h=>h.date===today()),v,d))break;if(v.weight===''||v.reps===''||!Number.isInteger(Number(v.reps))||Number(v.reps)<1){if(state.openLog!==id)action('openLog',el);break}state.openLog=id;state.logWeight=v.weight;state.logReps=v.reps;action('saveLog',el);break}
case 'openLog':{if(multi(device(id))){state.openLog=state.openLog===id?null:id;rowEdit=state.openLog===id?{id,rows:working(device(id))}:null;render();break}if(state.openLog===id){state.openLog=null;render();break}const d=device(id),v=trainingValues(d);state.openLog=id;state.logWeight=v.weight;state.logReps=v.reps;render();pendingField('logWeight');break}
case 'saveTrainingValues':{if(multi(device(state.openLog))){storeRows(device(state.openLog),false,false);break}const d=device(state.openLog);if(!d)break;if(!validLog()){state.notice='Bitte gültige Werte für Gewicht und Wiederholungen eingeben.';state.noticeDeviceId=d.id;render();break}const old=d.trainingValues;d.trainingValues={weight:Number(state.logWeight),reps:Number(state.logReps)};if(!save()){if(old)d.trainingValues=old;else delete d.trainingValues;state.noticeDeviceId=d.id;render();break}focus.drafts.delete(d.id);state.openLog=null;state.notice='';state.noticeDeviceId=null;render();break}
case 'closeLog':state.openLog=null;render();break;
case 'togglePlanned':state.logPlanned=!state.logPlanned;render();break;
case 'saveLog':{const d=device(state.openLog);if(!d)break;if(!validLog()){state.notice='Bitte gültige Werte für Gewicht und Wiederholungen eingeben.';state.noticeDeviceId=d.id;render();break}const h=d.history.find(x=>x.date===today());const previous=[...d.history].filter(x=>x.date<today()).sort((a,b)=>b.date.localeCompare(a.date))[0];const increased=!!previous&&unitOf(previous)===unitOf(d)&&Number(state.logWeight)>Number(previous.weight);freezeSmart();const values={unit:unitOf(d),weight:Number(state.logWeight),reps:Number(state.logReps),sets:setsOf(d),planned:h?!!h.planned:!!d.plannedNext};const newIncrease=increased&&(!h||unitOf(h)!==unitOf(d)||Number(h.weight)!==values.weight);d.trainingValues={weight:values.weight,reps:values.reps};if(h){delete h.rows;Object.assign(h,values);}else d.history.push({date:today(),...values});if(newIncrease&&d.plannedNext)d.plannedNext=false;state.openLog=null;state.notice=increased?'Gewichtssteigerung gespeichert.':'Training für heute aufgezeichnet.';state.noticeDeviceId=d.id;if(save())noteRecording();render();break}
case 'history':state.deviceId=id;state.editDate=null;show('history');break;
case 'notes':state.deviceId=id;state.notes=device(id).notes;show('notes');break;
case 'saveNotes':device(state.deviceId).notes=$('notes').value;save();back();break;
case 'editHistory':{const h=device(state.deviceId).history.find(h=>h.date===el.dataset.date);rowEdit=historical(h)?{id:state.deviceId,rows:pastRows(h)}:null;state.editDate=state.editDate===h.date?null:h.date;state.logWeight=String(h.weight);state.logReps=String(h.reps);state.logPlanned=h.planned;render();if(state.editDate)pendingField('logWeight');break}
case 'saveHistory':{if(historical(device(state.deviceId).history.find(h=>h.date===state.editDate))){saveRowHistory();break}if(!validLog()){state.notice='Bitte gültige Werte eingeben.';render();break}const h=device(state.deviceId).history.find(x=>x.date===state.editDate);const d=device(state.deviceId);const prior=[...d.history].filter(x=>x.date<h.date).sort((a,b)=>b.date.localeCompare(a.date))[0];const followsLatest=last(d)===h&&d.trainingValues&&Number(d.trainingValues.weight)===Number(h.weight)&&Number(d.trainingValues.reps)===Number(h.reps);Object.assign(h,{weight:Number(state.logWeight),reps:Number(state.logReps),planned:state.logPlanned});if(followsLatest)d.trainingValues={weight:h.weight,reps:h.reps};if(prior&&unitOf(prior)===unitOf(h)&&Number(h.weight)>Number(prior.weight)&&d.plannedNext)d.plannedNext=false;state.editDate=null;save();render();break}
case 'deleteHistory':state.confirm={kind:'history',id:state.deviceId,date:state.editDate,name:dateFmt(state.editDate)};render();break;
case 'deleteCard':state.confirm={kind:'card',id:state.cardId,name:card(state.cardId).name};render();break;
case 'deleteDevice':state.confirm={kind:'device',id:state.deviceId,name:device(state.deviceId).name};render();break;
case 'deleteCategory':{state.confirm={kind:'category',key:key(),name};render();break}
case 'renameCategory':state.categorySortOpen=false;state.editingName=name;state.categoryName=categoryLabel(name,key());render();pendingField('categoryName');break;
case 'cancelCategory':state.addingCategory=false;state.editingName=null;state.categoryName='';render();break;
case 'saveCategory':{const k=key(),entered=($('categoryName')?.value||'').trim(),old=state.editingName,n=old&&entered===categoryLabel(old,k)?old:entered;if(!n||db[k].some(x=>(x.toLowerCase()===n.toLowerCase()||categoryLabel(x,k).toLowerCase()===entered.toLowerCase())&&x!==old)){state.notice='Name leer oder bereits vorhanden.';render();break}if(old){if(k==='muscles'&&n!==old&&db.smart){const p=smart().priorities;p['m:'+n]=priority(old);delete p['m:'+old]}if(n!==old&&db.categoryCreated?.[k]?.[old]){db.categoryCreated[k][n]=db.categoryCreated[k][old];delete db.categoryCreated[k][old]}if(n!==old&&db.categoryExerciseSort?.[k]?.[old]){db.categoryExerciseSort[k][n]=db.categoryExerciseSort[k][old];delete db.categoryExerciseSort[k][old]}if(n!==old)db.categoryDefaults[k]=db.categoryDefaults[k].filter(x=>x!==old);db[k]=db[k].map(x=>x===old?n:x);db.cards.forEach(c=>{c[k]=c[k].map(x=>x===old?n:x);if(k==='muscles'&&c.secondaryMuscles)c.secondaryMuscles=secondaries(c).map(x=>x===old?n:x)});state.filters=state.filters.map(t=>t===filterTag(k,old)?filterTag(k,n):t);state.statsFilters=state.statsFilters.map(t=>t===filterTag(k,old)?filterTag(k,n):t);if(k==='plans'){db.orders[n]=db.orders[old]||[];if(n!==old)delete db.orders[old]}}else{db.categoryCreated??={muscles:{},plans:{}};db.categoryCreated[k][n]=Date.now();db[k].push(n);if(k==='plans')db.orders[n]=[]}state.addingCategory=false;state.editingName=null;state.categoryName='';save();render();break}
case 'renameStudio':state.editingName=name;state.studioName=name;render();pendingField('studioName');break;
case 'cancelStudio':state.editingName=null;state.studioName='';render();break;
case 'saveStudio':{const n=($('studioName')?.value||'').trim(),old=state.editingName;if(!studioCanSave(n)){state.notice='Name leer oder bereits vorhanden.';render();break}if(old){listGyms=listGyms.map(x=>x===old?n:x);focusOnlyGyms=focusOnlyGyms.map(x=>x===old?n:x);if(db.smart)smart().gyms=smart().gyms.map(x=>x===old?n:x);db.studios=db.studios.map(x=>x===old?n:x);db.devices.forEach(d=>{if(d.studio===old)d.studio=n})}else db.studios.push(n);state.editingName=null;state.studioName='';save();render();break}
case 'deleteStudio':if(db.devices.some(d=>d.studio===name)){state.notice=uiText('Diesem Studio sind noch Varianten zugeordnet. Bitte ordne sie zuerst einem anderen Studio zu.','Variants are still assigned to this gym. Please reassign them before deleting it.');render();break}state.confirm={kind:'studio',name};render();break;
case 'cancelDelete':state.confirm=null;render();break;
case 'confirmDelete':{const c=state.confirm;if(!c)break;if(db.smart){const s=smart();if(c.kind==='category'&&c.key==='muscles')delete s.priorities['m:'+c.name];if(c.kind==='studio')s.gyms=s.gyms.filter(x=>x!==c.name);if(c.kind==='card'){s.omit=s.omit.filter(id=>id!==c.id);if(s.session?.ids)s.session.ids=s.session.ids.filter(id=>id!==c.id)}}if(c.kind==='card'){if(Array.isArray(db.allOrder))db.allOrder=db.allOrder.filter(id=>id!==c.id);db.cards=db.cards.filter(x=>x.id!==c.id);db.devices=db.devices.filter(d=>d.card!==c.id);Object.keys(db.orders).forEach(k=>db.orders[k]=db.orders[k].filter(id=>id!==c.id));state.screen='home'}if(c.kind==='device'){db.devices=db.devices.filter(d=>d.id!==c.id);state.screen='card'}if(c.kind==='history'){device(c.id).history=device(c.id).history.filter(h=>h.date!==c.date);state.editDate=null}if(c.kind==='category'){if(db.categoryCreated?.[c.key])delete db.categoryCreated[c.key][c.name];db.cards.forEach(x=>{x[c.key]=x[c.key].filter(n=>n!==c.name);if(c.key==='muscles'&&x.secondaryMuscles)x.secondaryMuscles=secondaries(x).filter(n=>n!==c.name)});if(db.categoryExerciseSort?.[c.key])delete db.categoryExerciseSort[c.key][c.name];state.filters=state.filters.filter(n=>n!==filterTag(c.key,c.name));state.statsFilters=state.statsFilters.filter(n=>n!==filterTag(c.key,c.name));db.categoryDefaults[c.key]=db.categoryDefaults[c.key].filter(x=>x!==c.name);db[c.key]=db[c.key].filter(x=>x!==c.name);if(c.key==='plans')delete db.orders[c.name]}if(c.kind==='studio'){db.studios=db.studios.filter(x=>x!==c.name);listGyms=listGyms.filter(x=>x!==c.name);focusOnlyGyms=focusOnlyGyms.filter(x=>x!==c.name)}state.confirm=null;save();render();break}
case 'photo:card':case 'photo:device':{state.photoTarget=a.split(':')[1];$('photoFile').value='';$('photoFile').click();break}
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
$('app').addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el)return;syncInputs();action(el.dataset.action,el)});
function applySetSelection(el){const n=Number(el.value);if(!validSets(n))return false;if(el.id==='defaultSets'){const old=db.defaultSets;db.defaultSets=n;if(!save()){db.defaultSets=old;return false}return true}if(el.dataset.setsDevice){const d=device(el.dataset.setsDevice);if(!d)return false;const old=d.sets;d.sets=n;if(!save()){d.sets=old;return false}return true}return false}
$('app').addEventListener('change',e=>{if(e.target.id!=='defaultSets'&&!e.target.dataset.setsDevice)return;updateSetsField(e.target)});
$('app').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.zoomable')){e.preventDefault();e.target.click()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.zoomPhoto){state.zoomPhoto=null;updatePhotoOverlay()}});
$('app').addEventListener('input',e=>{if(e.target.closest('.valuePickerField'))fitTrainingInput(e.target);if(e.target.dataset.rowmode){handleRowInput(e.target);return}if(e.target.dataset.focusValue){const id=Number(e.target.dataset.focusId);const d=device(id);storeFocusInput(d,e.target.dataset.focusValue,e.target.value);const symbol=e.target.closest('.focusEntry')?.querySelector('.focusRecord');if(symbol)symbol.innerHTML=focusRecorded(d.history.find(h=>h.date===today()),focusValues(d),d)?'✓':'<i></i>';return}if(e.target.id==='focusSearch'||e.target.id==='exerciseSearch'){state.searchText=e.target.value;refreshSearch(e.target);return}if(e.target.matches('input,textarea,select'))syncInputs()});
$('photoFile').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith('image/')){state.notice='Bitte eine Bilddatei auswählen.';render();return}try{const img=await createImageBitmap(f),max=900,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.72);img.close();if(state.photoTarget==='card')state.cardDraft.photo=data;else state.deviceDraft.photo=data;render()}catch{state.notice='Das Foto konnte nicht verarbeitet werden.';render()}});
const validData=x=>x&&x.version===1&&Array.isArray(x.cards)&&Array.isArray(x.devices)&&Array.isArray(x.muscles)&&Array.isArray(x.plans)&&Array.isArray(x.studios)&&x.orders&&typeof x.orders==='object';
$('importFile').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{const raw=JSON.parse(await f.text()),incoming=raw.data||raw;if(!validData(incoming))throw Error('Ungültiges Backup');if(!confirm(translateNotice('Das Backup ersetzt alle derzeit gespeicherten GymCards-Daten. Fortfahren?')))return;const old=db;db=incoming;state.primaryOnly=state.statsPrimary=false;state.loadDetail=null;initCategoryDefaults(db);initSetDefaults(db);if(!save()){db=old;render();return}finishReminder();state.allSortDraft=null;state.allSortOpen=false;state.category=null;state.tab='all';previousList=null;focusBuffers.clear();focus.drafts.clear();listGyms=[];focusOnlyGyms=[];show('home')}catch{state.notice='Backup konnte nicht gelesen werden.';render()}});
// iPhone-style edge swipe to go back in subviews only. Never intercept charts or controls.
let edgeSwipe=null;
document.addEventListener('touchstart',e=>{
 edgeSwipe=null;
 if(e.touches.length!==1||(state.screen==='home'&&!(state.category&&['muscles','plans'].includes(state.tab)))||state.confirm||state.zoomPhoto||state.menuOpen)return;
 const t=e.touches[0];
 if(t.clientX>26||e.target.closest('input,textarea,select,button,a,[role=button],.statsScroll,.zoomable,[contenteditable]'))return;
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
 if(document.hidden||displayDay===today())return;
 displayDay=today();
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
document.addEventListener('visibilitychange',checkLocalDay);
window.addEventListener('pageshow',checkLocalDay);
window.addEventListener('focus',checkLocalDay);
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{db=JSON.parse(e.newValue);focusBuffers.clear();focus.drafts.clear();initCategoryDefaults(db);initSetDefaults(db);render()}catch{}}});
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
render();
checkBackupReminder();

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
function planOrder(name){const ids=db.cards.filter(c=>c.plans.includes(name)).map(c=>c.id);return [...new Set([...(db.orders[name]||[]).filter(id=>ids.includes(id)),...ids])]}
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

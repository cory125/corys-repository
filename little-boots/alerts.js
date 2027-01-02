// Live park alerts. An hourly GitHub job (tools/alerts.py) copies Queensland Parks' official feed to the live-data branch.
const LIVE='https://raw.githubusercontent.com/cory125/corys-repository/live-data/alerts.json';
const FRESH=6; // hours before the data counts as old
// [park name to match, words that mean this exact walk]
const PARK={turrbal:[/D.Aguilar/i,/turrbal|bellbird grove/i],pitta:[/D.Aguilar/i,/pitta|boombana/i],maiala:[/D.Aguilar/i,/maiala|rainforest circuit/i],'greenes-falls':[/D.Aguilar/i,/greene|maiala/i],
'natural-bridge':[/Springbrook/i,/natural bridge|cave creek/i],goomoolahra:[/Springbrook/i,/goomoolahra/i],'best-of-all':[/Springbrook/i,/best of all|repeater station/i],'twin-falls':[/Springbrook/i,/twin falls|canyon lookout/i],
'curtis-falls':[/Tamborine/i,/curtis|joalah/i],'cedar-lookout':[/Tamborine/i,/cedar creek(?!.*rock pools?)/i],'cedar-pools':[/Tamborine/i,/cedar creek/i],macdonald:[/Tamborine/i,/macdonald/i],
'burleigh-ocean':[/Burleigh Head/i,/ocean ?view/i],'burleigh-rainforest':[/Burleigh Head/i,/rainforest/i],tallebudgera:[/Tallebudgera|Fleay/i,/tallebudgera|boardwalk/i],
'binna-burra':[/Lamington/i,/rainforest circuit/i],'python-rock':[/Lamington/i,/python/i],'morans-falls':[/Lamington/i,/moran/i],
'picnic-creek':[/Kondalilla/i,/picnic creek/i],'kondalilla-pools':[/Kondalilla/i,/rock ?pool|kondalilla falls|picnic creek/i],'kondalilla-falls':[/Kondalilla/i,/falls/i],wompoo:[/Mapleton Falls/i,/wompoo|falls lookout/i],'noosa-palm':[/Noosa National/i,/palm grove/i],ngungun:[/Glass House Mountains/i,/ngungun/i],
'crows-falls':[/Crows Nest/i,/falls|lookout|picnic|day.?use/i],'crows-pools':[/Crows Nest/i,/kauyoo|bottlebrush|cascades|pools?|falls|creek/i],koonin:[/Crows Nest/i,/koonin|falls|lookout/i],
'cedar-block':[/Ravensbourne/i,/cedar block/i],'palm-creek':[/Ravensbourne/i,/palm creek|rainforest circuit|blackbean/i],
'bunya-loop':[/Bunya Mountains/i,/bunya bunya|dandabah/i],'bunya-scenic':[/Bunya Mountains/i,/scenic circuit|dandabah|festoon|tim shea/i],kiangarow:[/Bunya Mountains/i,/kiangarow|burtons/i],'barker-creek':[/Bunya Mountains/i,/barker|paradise|dandabah/i],
centenary:[/Lamington/i,/centenary|green mountains/i],tullawallal:[/Lamington/i,/tullawallal|border track/i],'box-forest':[/Lamington/i,/box forest|elabana|toolona|border track/i],
'beerwah-view':[/Glass House Mountains/i,/beerwah/i],tibrogargan:[/Glass House Mountains/i,/tibrogargan/i],beerburrum:[/Glass House Mountains/i,/beerburrum/i]};
const SHUT=/\bclos(?:ed|ure|ures|ing)\b|\bno access\b|\bdo not enter\b/i,MINOR=/toilet|amenit|bbq|barbecue|camp(?:ing|ground|site| site| area)|parking|traffic|noise|booking/i,OPEN=/re-?open|now open|remains? open/i;
// Alerts read by a person on 2 January 2027 that close no walk in this guide. Tied to that version: any update makes the warning come back
const CLEARED=['25064?v=13','27185?v=3'];
let FEED=null,feedErr=false;
const hoursOld=()=>FEED?(Date.now()-Date.parse(FEED.checked))/36e5:1e9;
const today=()=>new Date(Date.now()+36e6).toISOString().slice(0,10);
// 3 this walk is closed, 2 a closure somewhere in the park, 1 other notice
function level(t,a,day){if(a.end&&day>a.end)return 0;if(CLEARED.some(c=>a.id.endsWith('/'+c)))return 1;
 const closing=SHUT.test(a.title)||(SHUT.test(a.text)&&!MINOR.test(a.title)),minor=MINOR.test(a.title),later=a.start&&day<a.start;
 if(!closing||minor)return 1;
 const whole=/park is closed|entire park|whole park/i.test(a.status)&&!/facility|feature|section|part/i.test(a.status);
 const named=PARK[t.id][1].test(a.title)||PARK[t.id][1].test(a.text);
 if((named||whole)&&!later)return OPEN.test(a.title)||/partial/i.test(a.title)?2:3;
 return named||whole||!later?2:1}
function alertsFor(t,day=today()){if(!FEED||!PARK[t.id])return[];
 return FEED.alerts.filter(a=>a.parks.some(p=>PARK[t.id][0].test(p))).map(a=>({a,l:level(t,a,day)})).filter(x=>x.l).sort((x,y)=>y.l-x.l)}
// Closed on a day? Fresh live data decides; otherwise the saved note in trails.js still counts
function shut(t,day=today()){if(alertsFor(t,day).some(x=>x.l==3))return true;
 if(FEED&&hoursOld()<FRESH&&PARK[t.id])return false;return!!t.closedUntil&&day<=t.closedUntil}
const maybe=t=>alertsFor(t).some(x=>x.l==2);
const when=iso=>new Date(Date.parse(iso)+36e6).toLocaleString('en-AU',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const freshness=()=>!FEED?(feedErr?'Live closures didn’t load. Check the official page before you go.':'Checking for closures…'):hoursOld()<FRESH?`Parks last checked ${when(FEED.checked)}.`:`These closures are old, from ${when(FEED.checked)}. Check the official page.`;
const card=(a,l)=>`<li class="al l${l}"><strong>${esc2(a.title)}</strong><p>${esc2(a.text)}</p><p class="dates">${a.applies?esc2(a.applies)+'. ':''}<a target="_blank" rel="noopener" href="${esc2(a.link)}">Read the full alert</a></p></li>`;
const esc2=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function trailAlerts(t){if(!PARK[t.id])return`<div class="box note"><strong>No live closures for this walk</strong>It isn’t in a national park, so it’s not in the parks feed. Look for signs when you arrive, or check the local council.</div>`;
 const x=alertsFor(t),bad=x.filter(y=>y.l==3),may=x.filter(y=>y.l==2),etc=x.filter(y=>y.l==1),old=FEED&&hoursOld()>=FRESH;
 return`${bad.length?`<div class="box shut"><strong>Closed right now</strong><ul class="als">${bad.map(y=>card(y.a,3)).join('')}</ul></div>`:shut(t)?`<div class="box shut"><strong>Closed when last checked</strong>${t.closed}</div>`:''}${may.length?`<div class="box note"><strong>Closure in this park. Check it doesn’t affect this walk</strong><ul class="als">${may.map(y=>card(y.a,2)).join('')}</ul></div>`:''}${!FEED||old?`<div class="box note"><strong>Closures need checking</strong>${freshness()}</div>`:!bad.length&&!may.length?`<div class="box ok"><strong>No closures listed for this walk</strong>Still read the signs when you arrive.</div>`:''}${etc.length?`<details><summary>Other notices for this park (${etc.length})</summary><ul class="als">${etc.map(y=>card(y.a,1)).join('')}</ul></details>`:''}<p class="src" style="margin:8px 0 16px">${old||!FEED?'':freshness()+' '}<a target="_blank" rel="noopener" href="${ALERTS}">Official alerts page</a></p>`}
function closures(){const shutT=TRAILS.filter(t=>shut(t)),may=TRAILS.filter(t=>!shut(t)&&maybe(t)),council=TRAILS.filter(t=>!PARK[t.id]);
 const used=new Set,groups={};(FEED?FEED.alerts:[]).forEach(a=>{const ts=TRAILS.filter(t=>PARK[t.id]&&a.parks.some(p=>PARK[t.id][0].test(p)));if(!ts.length||used.has(a.id))return;used.add(a.id);const l=Math.max(...ts.map(t=>level(t,a,today())));if(l){const p=a.parks.find(p=>ts.some(t=>PARK[t.id][0].test(p)));(groups[p]=groups[p]||[]).push({a,l})}});
 const links=ts=>`<ul class="plain">${ts.map(t=>`<li><a href="#${t.id}">${t.name}</a>, ${t.place}</li>`).join('')}</ul>`;
 app.innerHTML=`${nav('closures')}<main class="wrap page"><h1>Closures and alerts</h1><p role="status" id="fresh">${freshness()}</p><div class="btns"><button class="btn" type="button" id="again">Check again</button><a class="btn go" target="_blank" rel="noopener" href="${ALERTS}">Official alerts page</a></div>
 ${shutT.length?`<div class="box shut"><strong>Closed right now</strong>${links(shutT)}</div>`:FEED&&hoursOld()<FRESH?'<div class="box ok"><strong>No walks in this guide are listed as closed</strong></div>':''}
 ${may.length?`<h2>Check before you go</h2><p>These parks have a closure somewhere. Read the alert to see if it affects your walk.</p>${links(may)}`:''}
 ${Object.keys(groups).sort().map(p=>`<h2>${esc2(p)}</h2><ul class="als cards">${groups[p].sort((x,y)=>y.l-x.l).map(x=>card(x.a,x.l)).join('')}</ul>`).join('')}
 <h2>Not in the parks feed</h2><p>These walks aren’t in national parks. Look for signs, or check the local council.</p>${links(council)}
 <p class="src">Alerts come from the Queensland Parks and Wildlife Service feed, copied about every hour. © State of Queensland. Matching alerts to walks is automatic and can miss things.</p></main>`;
 document.getElementById('again').onclick=async e=>{e.target.disabled=true;document.getElementById('fresh').textContent='Checking…';await loadFeed(true)}}
async function loadFeed(force){try{const r=await fetch(LIVE,{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();if(!Date.parse(j.checked)||!Array.isArray(j.alerts))throw 0;j.alerts=j.alerts.filter(a=>/^https:\/\/parks\.qld\.gov\.au\//.test(a.link));const was=FEED&&FEED.checked;FEED=j;feedErr=false;if(was==j.checked&&!force)return}catch(e){feedErr=true}
 const h=location.hash.slice(1);if(!h){rows();banner()}else if(h=='closures')closures();else{const b=document.getElementById('ta'),t=TRAILS.find(x=>x.id==h);if(b&&t)b.innerHTML=trailAlerts(t)}}
function banner(){const b=document.getElementById('ban');if(!b)return;const n=TRAILS.filter(t=>shut(t)).length;b.className='box '+(n?'shut':FEED&&hoursOld()<FRESH?'ok':'note');b.innerHTML=`<strong>${n?n+(n==1?' walk is':' walks are')+' closed right now':FEED&&hoursOld()<FRESH?'No walks listed as closed':'Closures need checking'}</strong>${freshness()} <a href="#closures">See closures and alerts</a>`}
addEventListener('visibilitychange',()=>{if(!document.hidden)loadFeed()});setInterval(()=>{if(!document.hidden)loadFeed()},6e5);

{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const pl=(n,a,b,c)=>{const x=n%10,y=n%100;return n+' '+(x==1&&y!=11?a:x>1&&x<5&&(y<12||y>14)?b:c)};
const days=n=>pl(n,'день','дня','дней'),steps=n=>pl(n,'шаг','шага','шагов');
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
const I=(d,k='i')=>`<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ic={
 path:I('<path d="M6 21c0-5 12-4 12-9S8 8 8 4"/><circle cx="8" cy="3.500" r="1.500"/>'),
 list:I('<path d="M10 6h10M10 12h10M10 18h10"/><circle cx="5" cy="6" r="1.500"/><circle cx="5" cy="12" r="1.500"/><circle cx="5" cy="18" r="1.500"/>'),
 moon:I('<path d="M19.500 14.500A8 8 0 1 1 10 4.300a6.500 6.500 0 0 0 9.500 10.200Z"/>'),
 cal:I('<rect x="4" y="5.500" width="16" height="14.500" rx="3.500"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>'),
 bun:I('<circle cx="12" cy="12" r="8.800"/><path d="M12 12.200c.9-1.300 2.900-.4 2.700 1.400-.2 2.100-2.800 2.900-4.500 1.700-2.300-1.600-2-5 .3-6.500 2.700-1.700 6.400-.5 7.500 2.500"/>'),
 cin:'<img class="cin" src="assets/bun.webp" alt="" width="360" height="360">',
 link:I('<path d="M10 14a4.200 4.200 0 0 0 6 0l3-3a4.240 4.240 0 0 0-6-6l-1 1"/><path d="M14 10a4.200 4.200 0 0 0-6 0l-3 3a4.240 4.240 0 0 0 6 6l1-1"/>'),
 ok:I('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),x:I('<path d="M6 6l12 12M18 6 6 18"/>'),back:I('<path d="M14.500 5 8 12l6.500 7"/>'),
 down:I('<path d="m6 9 6 6 6-6"/>'),plus:I('<path d="M12 5v14M5 12h14"/>'),set:I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')
};
const EN=['','лёгкий','обычный','волнительный'];
const lv=e=>`<span class="lv" aria-hidden="true">${[1,2,3].map(i=>`<i${i<=e?' class="o"':''}></i>`).join('')}</span>`;

/* Ссылка плюшки: принимаем и чистый адрес, и текст «Поделиться» из магазина; открываем только http(s). */
function urlOf(v){v=(v||'').trim();const m=v.match(/https?:\/\/\S+/i),x=m?m[0].replace(/[»"')\],;!]+$/,''):/^[^\s/@]+\.[^\s/.\d][^\s/.]+(\/\S*)?$/.test(v)?'https://'+v:'';try{const u=new URL(x);return /^https?:$/.test(u.protocol)&&u.hostname.includes('.')?u.href:''}catch(e){return''}}
const host=u=>{try{const h=new URL(u).hostname.replace(/^www\./,'');return h.includes('xn--')?'сайт':h}catch(e){return'сайт'}};
function mkWish(v,to){const u=/https?:\/\//i.test(v)?urlOf(v):'',t=u?v.replace(/https?:\/\/\S+/i,'').replace(/\s+/g,' ').trim()||'Плюшка с '+host(u):v;return{id:uid(),t,u,p:'',to:to||null,got:null,late:0}}

/* ---------- хранение: телефон + облако Телеграма, без своего сервера ---------- */
const KEY='chered-v1';let TG=null;
const fresh=()=>({v:1,t:0,goals:[],cur:null,cyc:{on:true,starts:[],len:28,per:5,peak:'ov'},wish:[]});
let S=fresh();try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&r.v==1)S=r}catch(e){}
let ct,pend=0;
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}clearTimeout(ct);pend=1;ct=setTimeout(()=>{pend=0;cloudSave()},900)}
// Облако хранит до 4096 знаков в ячейке: режем на части, пишем в свободный слот, затем переключаем указатель.
const cloud=()=>TG&&TG.isVersionAtLeast&&TG.isVersionAtLeast('6.9')&&TG.CloudStorage;
let slot='a',busy=0,again=0;
function cloudSave(){
 const C=cloud();if(!C)return;if(busy){again=1;return}busy=1;
 const s=JSON.stringify(S),P=[],to=slot=='a'?'b':'a';for(let i=0;i<s.length;i+=3900)P.push(s.slice(i,i+3900));
 const end=()=>{busy=0;if(again){again=0;cloudSave()}};
 let k=0;const next=e=>{if(e)return end();if(k<P.length){const i=k++;C.setItem(to+i,P[i],next)}else C.setItem('meta',JSON.stringify({s:to,n:P.length,t:S.t}),er=>{if(!er)slot=to;end()})};next();
}
function cloudLoad(){
 const C=cloud();if(!C)return;
 C.getItem('meta',(e,m)=>{if(e||!m)return;try{m=JSON.parse(m)}catch(x){return}slot=m.s;if(m.t<=S.t)return;
  const ks=Array.from({length:m.n},(_,i)=>m.s+i);C.getItems(ks,(er,r)=>{if(er)return;try{const n=JSON.parse(ks.map(k=>r[k]).join(''));if(n&&n.v==1&&n.t>S.t){S=n;localStorage.setItem(KEY,JSON.stringify(S));render()}}catch(x){}})});
}
window.tgReady=()=>{const w=window.Telegram&&Telegram.WebApp;if(!w||!w.platform||w.platform=='unknown')return;TG=w;w.ready();w.expand();
 try{tint();w.disableVerticalSwipes&&w.disableVerticalSwipes()}catch(e){}
 w.BackButton.onClick(back);cloudLoad();syncBack();
 // в Telegram на компьютере окно узкое: даём кнопку на весь экран
 if(['tdesktop','macos','weba','webk','web'].includes(w.platform)&&w.isVersionAtLeast('8.0')&&w.requestFullscreen){document.body.classList.add('canfull');w.onEvent('fullscreenChanged',()=>document.body.classList.toggle('isfull',!!w.isFullscreen))}};
// вернулись в окно: забираем свежие правки, сделанные на другом устройстве
addEventListener('focus',()=>{if(!pend)cloudLoad()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!pend)cloudLoad()});
const buzz=k=>{try{k=='ok'?TG.HapticFeedback.notificationOccurred('success'):TG.HapticFeedback.impactOccurred('soft')}catch(e){}};
const syncBack=()=>{if(TG)TG.BackButton[sheet.open||(G()&&!G().ready)?'show':'hide']()};
function back(){if(sheet.open)return sheet.close();const g=G();if(g&&!g.ready)wizBack()}

/* ---------- данные ---------- */
const G=()=>S.goals.find(g=>g.id==S.cur);
const newTask=(t='',e=2)=>({id:uid(),t,e,d:null,fix:0,done:null});
const newStage=()=>({id:uid(),t:'',tasks:[newTask()]});
const newGoal=()=>({id:uid(),title:'',now:'',have:'',skills:'',need:'',start:today(),end:today()+365,buf:3,stages:[newStage()],step:0,ready:false});
const find=(g,id)=>{for(const s of g.stages){if(s.id==id)return{s};const t=s.tasks.find(t=>t.id==id);if(t)return{s,t}}return{}};
const wishOf=id=>S.wish.find(w=>w.to==id);
const cy=()=>useCycle(S.cyc);
const wordy=(g)=>{const T=tasksOf(g),d=T.filter(t=>t.done!=null).length;return{n:T.length,d,p:T.length?d/T.length:0}};
function setWish(id,wid){const o=wishOf(id);if(o&&!o.got)o.to=null;const w=S.wish.find(w=>w.id==wid);if(w){w.to=id;w.late=0}}
// Плюшка достаётся, если шаг или весь этап закрыт не позже срока с запасом
function settle(id,ok){const w=wishOf(id);if(!w||w.got)return null;if(ok){w.got=today();w.late=0;return w}w.late=1;return null}
function toggle(t,s,g){
 const T=today();
 if(t.done!=null){t.done=null;[t.id,s.id].forEach(i=>{const w=wishOf(i);if(w){w.got=null;w.late=0}});save();render();return}
 const was=stageDone(s);t.done=T;buzz();
 const won=[settle(t.id,T<=t.d+g.buf)];let lateW=wishOf(t.id)?.late;
 if(!was&&stageDone(s)){won.push(settle(s.id,T<=stageDue(s)+g.buf));lateW=lateW||wishOf(s.id)?.late}
 save();render();const w=won.filter(Boolean);
 if(w.length){buzz('ok');open(`<div class="win"><div class="sun">${ic.bun}</div><h2 id="sh">${w.length>1?'Две плюшки твои':'Плюшка твоя'}</h2><p>${w.map(x=>`<b>${esc(x.t)}</b>`).join('<br>')}</p><p class="mute">Сделано вовремя. Порадуй себя, это часть плана.</p></div><button class="btn" data-a="close">Забираю</button>${w.filter(x=>x.u).map(x=>`<button class="btn txt" data-a="golink" data-id="${x.id}">${w.length>1?'Открыть: '+esc(x.t):'Открыть ссылку на плюшку'}</button>`).join('')}`)}
 else if(lateW)toast('Шаг сделан. Плюшка ждёт нового шага, назначь её во вкладке «Плюшки»');
 else if(wordy(g).p==1)open(`<div class="win"><div class="sun">${ic.path}</div><h2 id="sh">Ты в точке Б</h2><p>${esc(g.title)}</p><p class="mute">Все шаги пройдены. Всё пришло своим чередом.</p></div><button class="btn" data-a="close">Полюбоваться</button>`);
}
function replan(g,msg){plan(g,S.cyc,Math.max(today(),g.start));save();render();if(msg)toast(msg)}

function demo(){
 const T=today(),g={...newGoal(),title:'Провести свою выставку керамики',now:'Леплю для себя три года, показываю работы только друзьям',have:'Место в общей мастерской\n14 готовых ваз\nНемного накоплений',skills:'Гончарный круг\nГлазури\nСъёмка на телефон',need:'Серия из 20 работ\nПлощадка\nСмелость показать себя',start:T-48,end:T+118,step:4,ready:true,demo:1};
 const mk=(t,l)=>({id:uid(),t,tasks:l.map(([a,e])=>newTask(a,e))});
 g.stages=[mk('Найти свою тему',[['Собрать папку с тем, что нравится',1],['Выбрать три цвета глазури',1],['Слепить пять пробных форм',2],['Показать пробы наставнице',3]]),
 mk('Сделать серию',[['Нарисовать эскизы 20 работ',2],['Закупить глину',1],['Вылепить первые 10 работ',2],['Вылепить ещё 10 работ',2],['Обжечь и покрыть глазурью',2],['Отобрать лучшее',1]]),
 mk('Договориться с площадкой',[['Составить список из 8 мест',1],['Снять работы для портфолио',2],['Написать кураторам',3],['Съездить посмотреть зал',2],['Подписать договор',3]]),
 mk('Открыть выставку',[['Написать тексты к работам',1],['Позвать гостей',2],['Развесить свет и расставить вазы',2],['Сказать речь на открытии',3]])];
 S.cyc={on:true,starts:[T-8],len:28,per:5,peak:'ov'};
 plan(g,S.cyc,g.start);const L=tasksOf(g);
 const k=L.filter(t=>t.d<=T-2).length;L.slice(0,k).forEach((t,i)=>t.done=Math.min(T-1,t.d+[0,2,-1,1,3,0,1][i%7]));
 S.goals.push(g);S.cur=g.id;
 const W=(t,p,to,got)=>({id:uid(),t,p,to,got:got||null,late:0});
 S.wish=[W('Массаж в четыре руки','',g.stages[0].tasks[3].id,g.stages[0].tasks[3].done),W('Льняной фартук','4 500 ₽',g.stages[1].id),W('Ужин с видом на реку','',g.stages[2].tasks[2].id),W('Билеты в Суздаль','12 000 ₽',g.stages[3].id),W('Новые духи','',null)];
 if(!g.stages[0].tasks[3].done)S.wish[0].got=null;
 save();
}

/* ---------- общие куски ---------- */
const mq=matchMedia('(min-width:900px)');let wide=mq.matches;mq.addEventListener('change',()=>{wide=mq.matches;render()});
let tab='path',openSt={},onAdd=null;
const toastEl=$('#toast'),sheet=$('#sheet');let tt;
function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),3400)}
function open(h){sheet.innerHTML=`<button class="ic x" data-a="close" aria-label="Закрыть">${ic.x}</button>`+h;if(!sheet.open)sheet.showModal();sheet.scrollTop=0;sheet.focus();syncBack()}
sheet.addEventListener('close',()=>{sheet.innerHTML='';syncBack()});
const due=(t,g)=>t.done!=null?`сделано ${fmt(t.done)}`:t.d==null?'без даты':g.buf?`${fmt(t.d)}, запас до ${fmt(t.d+g.buf)}`:fmt(t.d);
function stepRow(t,g,stage){
 const w=wishOf(t.id),p=cy()&&t.d!=null&&t.done==null&&PH[phase(S.cyc,t.d)];
 return `<div class="st${t.done!=null?' done':''}"><button class="ck" data-a="tick" data-id="${t.id}" role="checkbox" aria-checked="${t.done!=null}" aria-label="${esc(t.t)}"><i>${ic.ok}</i></button><button class="bd" data-a="task" data-id="${t.id}"><span>${esc(t.t)}</span><span class="mt">${stage?`<span>${esc(stage)}</span>`:''}<span>${p?`<i class="dot" style="--c:${p.c}" title="${p.n}"></i>`:''}${due(t,g)}</span>${w?`<span class="gift">${ic.bun}${esc(w.t)}</span>`:''}</span></button></div>`}

/* ---------- графики ---------- */
/* Карта пути: движение, цикл и плюшки на одной оси времени. Слой включается кнопкой. */
let layer='all',zoom=0;
const LY=[['all','Всё'],['m','Движение'],['c','Цикл'],['w','Плюшки']];
const treats=g=>{const T=tasksOf(g);return S.wish.filter(w=>w.to&&!w.late).map(w=>{const{s,t}=find(g,w.to);if(!s)return null;const d=t?t.d:stageDue(s);return d?{w,s,t,d,name:t?t.t:s.t}:null}).filter(Boolean).sort((a,b)=>a.d-b.d)};
function mapSay(g){
 const T=tasksOf(g).filter(t=>t.d!=null),n=T.length,f=T.filter(t=>t.done!=null).length,late=T.filter(t=>t.done==null&&t.d+g.buf<today()).length,p0=T.filter(t=>t.d<=today()).length;
 if(layer=='c'){if(!cy())return'Цикл пока не подключён.';const H=T.filter(t=>t.done==null&&t.e==3),k=H.filter(t=>energy(S.cyc,t.d)>=.75).length;
  return !H.length?'Открытых волнительных шагов нет.':k==H.length?(k==1?'Волнительный шаг стоит у пика сил.':'Все волнительные шаги стоят у пика сил.'):`У пика сил ${k} из ${H.length} волнительных шагов. Остальные можно передвинуть вручную.`}
 if(layer=='w'){const W=treats(g),nx=W.find(x=>!x.w.got);return nx?`Ближайшая плюшка: ${esc(nx.w.t)}. Нужно успеть до ${fmt(nx.d+g.buf)}.`:W.length?'Все назначенные плюшки уже твои.':'На пути пока нет плюшек. Назначь их на важные шаги.'}
 return f==n?'Все записанные шаги пройдены.':late?`${late==1?'Один шаг вышел':steps(late)+' вышли'} за срок с запасом. План можно мягко сдвинуть.`:f>=p0?'Ты идёшь ровно по плану или чуть быстрее.':'Ты внутри запаса, всё идёт своим чередом.';
}
function mapKey(g){
 if(layer=='c')return cy()?PHK.map(k=>`<span><i style="background:${PH[k].c};height:12px;width:12px;border-radius:50%"></i>${PH[k].n}</span>`).join('')+`<span><i style="width:15px;height:15px;border-radius:50%;background:radial-gradient(#fff 0 2.5px,#e59bbc 3px 4px,transparent 4.5px);border:1.5px solid #b04072"></i>волнительный шаг</span>`:`<button class="link" data-a="tab" data-t="cycle">Подключить цикл</button>`;
 if(layer=='w')return treats(g).map(x=>`<button class="chip${x.w.got?' got':''}" data-a="wish" data-id="${x.w.id}">${ic.bun}${esc(x.w.t)}, ${x.w.got?'твоя':fmt(x.d)}</button>`).join('')||`<button class="link" data-a="tab" data-t="wish">Открыть плюшки</button>`;
 const d=(f,b)=>`<i style="width:11px;height:11px;border-radius:50%;background:${f};border:2px solid ${b}"></i>`;
 return `<span>${d('#ed8db9','#ed8db9')}сделанный шаг</span><span>${d('#fff','#e59bbc')}шаг впереди</span><span>${ic.bun.replace('<svg','<svg width="18"')}плюшка</span>`;
}
const mapBox=g=>{const n=tasksOf(g).length;return `<section class="mapsec"><div class="maph"><div><h2>Карта пути</h2><p class="say" id="msay">${mapSay(g)}</p></div><div class="seg" role="group" aria-label="Слой карты">${LY.map(([k,t])=>`<button data-a="layer" data-k="${k}" aria-pressed="${layer==k}">${t}</button>`).join('')}</div></div>
 <div class="mapw" id="mapw" tabindex="0" aria-label="График пути по времени"></div>
 <div class="mapf"><div class="key" id="key">${mapKey(g)}</div><button class="link sm" id="zoom" data-a="zoom">${zoom?'Весь путь':'Приблизить'}</button></div>
 </section>`};
function drawMap(g){
 const box=$('#mapw');if(!box)return;
 const T=tasksOf(g).filter(t=>t.d!=null).sort((p,q)=>p.d-q.d),n=T.length,now=today(),c=S.cyc,on=cy();
 const a=Math.min(g.start,now,...T.map(t=>t.done??t.d)),b=Math.max(g.end,...T.map(t=>t.d+g.buf),a+14),N=b-a;
 const V=box.clientWidth,W=zoom?Math.max(V,N*(wide?16:13)):V,H=box.clientHeight-(zoom?10:0),PL=12,PR=16,x=d=>PL+(d-a)/N*(W-PL-PR);
 const top=46,lane=on?58:0,y0=H-24-lane,y=k=>y0-12-k/(n||1)*(y0-top-62);
 let o='';
 // цикл: полосы фаз на всю высоту и волна энергии внизу
 if(on){let i=a,st='',lo='',P='';const e=d=>(1+Math.cos(2*Math.PI*((d-lastStart(c)+1)-peakDay(c))/c.len))/2,ly=v=>H-26-v*(lane-14);
  while(i<=b){const p=phase(c,i);let j=i;while(j<=b&&phase(c,j)==p)j++;const X0=x(Math.max(a,i-.5)),X1=x(Math.min(b,j-.5));const f=(X1-X0)*.38;for(const X of[X0+(i>a?f:0),X1-(j<=b?f:0)]){const u=((X-PL)/(W-PL-PR)).toFixed(4);st+=`<stop offset="${u}" stop-color="${PH[p].c}"/>`;lo+=`<stop offset="${u}" stop-color="${PH[p].c}" stop-opacity="${p=='lut'?.3:p=='ov'?1:.85}"/>`}
   for(let d=Math.max(a,i-.5);d<=Math.min(b,j-.5)+.01;d+=.5)P+=`L${x(d).toFixed(1)} ${ly(e(d)).toFixed(1)}`;i=j}
  const lg=(id,s)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${PL}" x2="${W-PR}">${s}</linearGradient>`;
  o+=`<g class="ly c"><defs>${lg('gw',st)}${lg('gb',lo)}<linearGradient id="gf" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff"/></linearGradient><mask id="mf"><rect x="${PL}" y="${top-8}" width="${W-PL-PR}" height="${H-16-top}" fill="url(#gf)"/></mask></defs><g class="bands"><rect x="${PL}" y="${top-8}" width="${W-PL-PR}" height="${H-16-top}" fill="url(#gb)" mask="url(#mf)"/></g><path d="M${PL} ${H-24}${P}L${W-PR} ${H-24}Z" fill="url(#gw)" opacity=".62"/><path d="M${P.slice(1)}" fill="none" stroke="url(#gw)" stroke-width="2.400" stroke-linejoin="round"/></g>`}
 // этапы сверху
 let pe=a;const sg=g.stages.filter(s=>s.tasks.some(t=>t.d!=null)).map(s=>{const e=stageDue(s),A=pe,X=x(A)+(A>a?2:0),w=x(Math.max(e,A))-X;pe=Math.max(pe,e);const k=s.tasks.filter(t=>t.done!=null).length/s.tasks.length,m=Math.floor((w-18)/7.4),t=s.t.length>m?s.t.slice(0,Math.max(0,m-1)).trim()+'…':s.t;
  return w<6?'':`<g class="tap" data-a="stage" data-id="${s.id}"><title>${esc(s.t)}: ${Math.round(k*100)}%</title><rect x="${X}" y="4" width="${w}" height="28" rx="${Math.min(14,w/2)}" fill="#ffdaeb" fill-opacity=".72"/>${k?`<rect x="${X}" y="4" width="${Math.max(k*w,Math.min(14,w))}" height="28" rx="${Math.min(14,w/2)}" fill="#ffd0e5"/>`:''}${m>=5?`<text x="${X+10}" y="22.500" class="k sn" data-x="${X+10}" data-w="${w-20}">${esc(t)}</text>`:''}</g>`}).join('');
 // движение: одна линия, точка на ней это шаг. Сделанные стоят в день, когда сделаны, остальные в свой срок.
 // Просроченный шаг ждёт в сегодняшнем дне, чтобы линия не шла назад.
 const dn=T.filter(t=>t.done!=null).sort((p,q)=>p.done-q.done),td=T.filter(t=>t.done==null),fv=dn.length,at=new Map,sd=t=>t.done??Math.max(t.d,now);
 [...dn,...td].forEach((t,i)=>at.set(t.id,{d:sd(t),X:x(sd(t)),Y:y(i+1)}));
 const Q=[[x(a),y(0)],...dn.map(t=>at.get(t.id)).map(p=>[p.X,p.Y]),[x(now),y(fv)],...td.map(t=>at.get(t.id)).map(p=>[p.X,p.Y])];
 const cl=(v,p,q)=>Math.max(Math.min(p,q),Math.min(Math.max(p,q),v)),seg=(i,j)=>{let s=`M${Q[i].map(v=>v.toFixed(1)).join(' ')}`;for(;i<j;i++){const A=Q[i-1]||Q[i],B=Q[i],C=Q[i+1],D=Q[i+2]||C;s+='C'+[B[0]+(C[0]-A[0])/6,B[1]+(C[1]-A[1])/6,C[0]-(D[0]-B[0])/6,C[1]-(D[1]-B[1])/6].map((v,k)=>cl(v,B[k%2],C[k%2]).toFixed(1)).join(' ')+` ${C[0].toFixed(1)} ${C[1].toFixed(1)}`}return s};
 o+=`<path d="M${PL} ${y0}H${W-PR}" stroke="rgba(44,13,2,.16)"/><g class="ly m"><path d="${seg(fv+1,Q.length-1)}" fill="none" stroke="#ecb1cc" stroke-width="2" stroke-linejoin="round"/><path d="${seg(0,fv+1)}" fill="none" stroke="#ed8db9" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></g>`;
 o+=`<g class="ly m c">${[...dn,...td].map(t=>{const{X,Y}=at.get(t.id),k=t.done!=null;return `<g class="tap" data-a="task" data-id="${t.id}"><title>${esc(t.t)}, ${due(t,g)}</title><circle cx="${X}" cy="${Y}" r="11" fill="transparent"/>${!k&&t.e==3?`<circle class="hot" cx="${X}" cy="${Y}" r="9" fill="none" stroke="#b04072" stroke-width="1.500"/>`:''}<circle cx="${X}" cy="${Y}" r="4.500" fill="${k?'#ed8db9':'#fff'}" stroke="${k?'#fff':'#e59bbc'}" stroke-width="${k?1.5:2}"/></g>`}).join('')}</g>`;
 // сегодня и огонёк
 const X=x(now),end=X>W-90;
 o+=`<path d="M${X} ${top-6}V${H-24}" stroke="#2c0d02" stroke-dasharray="2 4" opacity=".55"/><g class="ly m"><circle cx="${X}" cy="${y(fv)}" r="8" fill="#ed8db9" stroke="#fff" stroke-width="3"/></g><text class="k b" x="${X+(end?-13:13)}" y="${y(fv)+20}" text-anchor="${end?'end':'start'}">${fv} из ${n}</text>`;
 // плюшки стоят над своим шагом
 const placed=[],lab=[];o+=`<g class="ly w">${treats(g).map(q=>{const pt=q.t?at.get(q.t.id):q.s.tasks.map(t=>at.get(t.id)).filter(Boolean).reduce((p,r)=>r.Y<p.Y?r:p),bx=Math.max(20,Math.min(W-20,pt.X)),py=pt.Y-6;let by=Math.max(top+14,py-34);while(placed.some(([u,v])=>Math.abs(u-bx)<34&&Math.abs(v-by)<34)&&by<y0-20)by+=36;placed.push([bx,by]);return{q,pt,bx,by,py}}).map(({q,pt,bx,by,py})=>{
  const nm=q.w.t.length>22?q.w.t.slice(0,21)+'…':q.w.t,lw=nm.length*7.200,L=bx+24+lw<W;const lx=L?bx+22:bx-22,r=[L?lx:lx-lw,by-9,L?lx+lw:lx,by+9],free=(L||lx-lw>0)&&!lab.some(z=>z[0]<r[2]+6&&z[2]>r[0]-6&&z[1]<r[3]&&z[3]>r[1])&&!placed.some(([u,v])=>(u!=bx||v!=by)&&u>r[0]-17&&u<r[2]+17&&Math.abs(v-by)<24);if(free)lab.push(r);
  return `<g class="tap bun${q.w.got?' got':''}" data-a="wish" data-id="${q.w.id}" tabindex="0" role="button" aria-label="Плюшка: ${esc(q.w.t)}"><title>${esc(q.w.t)}, за «${esc(q.name)}»</title><path d="M${bx} ${by}L${pt.X} ${py}" stroke="#ed8db9" stroke-width="1.200"/><circle cx="${bx}" cy="${by}" r="17" fill="${q.w.got?'#ffdded':'#fff'}" stroke="${q.w.got?'#ed8db9':'#fdc3dd'}" stroke-width="1.300"/><g transform="translate(${bx-10} ${by-10})">${ic.bun.replace('<svg','<svg width="20" height="20" color="#962e5d"')}</g>${free?`<text class="k lb" x="${lx}" y="${by+4.500}" text-anchor="${L?'start':'end'}">${esc(nm)}</text>`:''}</g>`}).join('')}</g>`;
 // ось времени
 let ax='',lx=x(a)+58;ax+=`<text x="${PL}" y="${H-6}">${fmt(a)}</text>`;for(let d=a;d<=b;d++){const q=dt(d);if(q.getUTCDate()!=1)continue;const X=x(d);ax+=`<path d="M${X} ${H-24}v5" stroke="rgba(44,13,2,.3)"/>`;if(X>lx&&X<W-PR-88){ax+=`<text x="${X}" y="${H-6}" text-anchor="middle">${MON[q.getUTCMonth()]}</text>`;lx=X+38}}
 ax+=`<text class="k" x="${W-PR+10}" y="${H-6}" text-anchor="end">Б, ${fmt(b)}</text>`;
 box.innerHTML=`<svg class="map" width="${W}" height="${H}" role="img" aria-label="Сделано ${fv} из ${n}">${o}${sg}${ax}<path id="cur" visibility="hidden" d="M0 ${top-6}V${H-24}" stroke="#2c0d02" stroke-opacity=".4"/></svg>`;
 box.dataset.l=layer;if(zoom&&box.dataset.z!='1')box.scrollLeft=X-V*.3;box.dataset.z=zoom;
 const svg=$('.map',box),cur=$('#cur'),key=$('#key');
 const mv=e=>{const px=e.clientX-svg.getBoundingClientRect().left,d=Math.max(a,Math.min(b,Math.round(a+(px-PL)/(W-PL-PR)*N))),p=on&&PH[phase(c,d)],tk=T.filter(t=>at.get(t.id).d==d);cur.setAttribute('visibility','visible');cur.setAttribute('transform',`translate(${x(d)} 0)`);
  key.innerHTML=`<span><b>${fmt(d)}</b></span>${p?`<span><i style="background:${p.c};height:12px;width:12px;border-radius:50%"></i>${p.n}, ${cday(c,d)}-й день</span>`:''}${d<=now?`<span><i style="background:#ed8db9"></i>сделано ${T.filter(t=>t.done!=null&&t.done<=d).length}</span>`:''}${tk.length?`<span>${esc(tk.map(t=>t.t).join(', '))}</span>`:''}`};
 // при увеличении название этапа остаётся на виду, пока листаешь его отрезок
 box.onscroll=()=>$$('.sn',box).forEach(t=>{const X=+t.dataset.x;t.setAttribute('x',Math.max(X,Math.min(box.scrollLeft+12,X+ +t.dataset.w-t.getBBox().width)))});box.onscroll();
 // при касании палец сначала может листать, поэтому подсказку показываем мышью
 svg.addEventListener('pointermove',e=>e.pointerType=='mouse'&&mv(e));svg.addEventListener('pointerleave',()=>{cur.setAttribute('visibility','hidden');key.innerHTML=mapKey(g)});
}
let rw=0;new ResizeObserver(()=>{const b=$('#mapw'),w=b?.clientWidth;if(b&&w!=rw){rw=w;drawMap(G())}}).observe($('#app'));
function ring(g){
 const c=S.cyc,T=today(),d0=cday(c,T),R=118,C=160,pol=(d,r)=>{const a=(d/c.len)*2*Math.PI-Math.PI/2;return[C+r*Math.cos(a),C+r*Math.sin(a)]};
 let seg=[];for(let d=1;d<=c.len;d++){const p=phaseOfDay(c,d);seg.length&&seg[seg.length-1].p==p?seg[seg.length-1].b=d:seg.push({p,a:d,b:d})}
 const arc=(a,b,r)=>{const[x,y]=pol(a,r),[u,v]=pol(b,r);return`M${x.toFixed(1)} ${y.toFixed(1)}A${r} ${r} 0 ${(b-a)/c.len>.5?1:0} 1 ${u.toFixed(1)} ${v.toFixed(1)}`};
 const st=T-d0+1,mine=tasksOf(g).filter(t=>t.d!=null&&t.d>=st&&t.d<st+c.len),by={};
 const dots=mine.map(t=>{const d=t.d-st,k=by[d]=(by[d]||0)+1,[x,y]=pol(d+.5,R+14+k*13);return`<g class="tap" data-a="task" data-id="${t.id}"><circle cx="${x}" cy="${y}" r="13" fill="transparent"/><circle cx="${x}" cy="${y}" r="${3+t.e*1.1}" fill="${t.done!=null?'#ed8db9':'#2c0d02'}"><title>${esc(t.t)}, ${fmt(t.d)}</title></circle></g>`}).join('');
 const[mx,my]=pol(d0-.5,R),p=PH[phaseOfDay(c,d0)];
 return `<svg class="ring" viewBox="0 0 320 320" role="img" aria-label="День цикла ${d0} из ${c.len}, ${p.n}"><defs><radialGradient id="rg"><stop offset=".3" stop-color="#fff"/><stop offset=".75" stop-color="${p.s}"/><stop offset="1" stop-color="${p.s}" stop-opacity="0"/></radialGradient></defs>
 <circle cx="${C}" cy="${C}" r="104" fill="url(#rg)"/>${seg.map(s=>`<path d="${arc(s.a-1+.12,s.b-.12,R)}" fill="none" stroke="${PH[s.p].c}" stroke-width="13" opacity="${s.p==phaseOfDay(c,d0)?1:.7}"/>`).join('')}${dots}
 <circle cx="${mx}" cy="${my}" r="17" fill="${p.c}" opacity=".6" style="filter:blur(5px)"/><circle cx="${mx}" cy="${my}" r="10" fill="#fff" stroke="${p.c}" stroke-width="3"/>
 <text class="big" x="${C}" y="${C+4}" text-anchor="middle">${d0}</text><text x="${C}" y="${C-52}" text-anchor="middle">день цикла</text><text class="md" x="${C}" y="${C+34}" text-anchor="middle">${p.n}</text></svg>`}

/* ---------- экраны ---------- */
const V={};
V.welcome=()=>`<div class="welcome"><div class="tx"><h1>Своим чередом</h1><p>Планер, который ведёт из точки А в точку Б в ритме твоего цикла.</p></div>${scene()}<div class="go"><button class="btn" data-a="new">Начать свой путь</button><button class="btn alt" data-a="demo">Посмотреть на примере</button></div></div>`;
const heroTx=g=>{const left=g.end-today();return `<header class="top"><div class="goal"><button data-a="goals" aria-label="Мои цели"><h1>${esc(g.title)}</h1>${ic.down}</button><p class="sub">${g.demo?'Пример. ':''}${left>0?`До точки Б ${days(left)}`:'Срок точки Б уже наступил'}</p>${g.demo?`<button class="own" data-a="own">${S.goals.length>1?'Вернуться к своим целям':'Поставить свою цель'}</button>`:''}</div><button class="pill full" data-a="full">На весь экран</button><button class="ic set" data-a="settings" title="Настройки цели" aria-label="Настройки цели">${ic.set}</button></header>`};
const sceneBox=g=>{const w=wordy(g);return `<section class="scn"><div><h2>Где ты сейчас</h2><p class="say">${w.p==1?'Огонёк дошёл до последнего записанного шага':`Пройдено ${Math.round(w.p*100)}% пути, ${w.d} из ${steps(w.n)}`}</p></div>${scene()}</section>`};
V.path=g=>{
 const w=wordy(g),T=today(),c=S.cyc,und=tasksOf(g).filter(t=>t.done==null&&t.d!=null).sort((a,b)=>a.d-b.d),lateN=und.filter(t=>t.d+g.buf<T).length;
 const p=cy()&&PH[phase(c,T)],free=S.wish.filter(x=>!x.to||x.late).length;
 const all=tasksOf(g).length,nx=treats(g).find(x=>!x.w.got),bun=free?[`${pl(free,'плюшка ждёт','плюшки ждут','плюшек ждут')} своего шага`,'Выбери, за что ты себя порадуешь.']:nx?[esc(nx.w.t),`Ближайшая плюшка, если успеть до ${fmt(nx.d+g.buf)}.`]:['Плюшки за шаги','Впиши желания и назначь их на важные шаги.'];
 const now=p?`<button class="now" style="--pc:${p.s}" data-a="tab" data-t="cycle"><span class="moon">${cday(c,T)}</span><span><b>${p.n}</b><p>${p.t}</p></span></button>`:`<button class="now" style="--pc:var(--gold)" data-a="tab" data-t="cycle"><span class="moon">${ic.moon.replace('<svg','<svg width="26"')}</span><span><b>Цикл не подключён</b><p>Сроки идут ровно. Добавь цикл, и планер учтёт его.</p></span></button>`,near=`<section class="near"><h2>Ближайшие шаги</h2>${lateN?`<div class="hint">${lateN==1?'Один шаг вышел':steps(lateN)+' вышли'} за срок с запасом. Это нормально, план можно сдвинуть.<br><button class="link" data-a="replan">Пересобрать даты от сегодня</button></div>`:''}<div>${und.slice(0,3).map(t=>stepRow(t,g,g.stages.find(s=>s.tasks.includes(t)).t)).join('')||`<p class="mute">${all?'Все записанные шаги сделаны. Впиши следующие, и они появятся на карте.':'Впиши первые шаги, и они появятся на карте.'}</p><button class="btn" data-a="tab" data-t="steps">Добавить шаги</button>`}</div>${!und.length?'':all<6?`<p class="mute more">Чем подробнее распишешь путь, тем лучше видно движение.</p><button class="link" data-a="tab" data-t="steps">Добавить шаги</button>`:`<button class="link" data-a="tab" data-t="steps">Все шаги</button>`}</section>`,fr=`<button class="w" data-a="tab" data-t="wish" style="--o:#ffd6e9"><span class="orb">${ic.cin}</span><span><b>${bun[0]}</b><span class="d">${bun[1]}</span></span></button>`,pts=`<div class="ab"><div style="--b:var(--lilac)"><h3>Точка А</h3>${g.now?`<p>${esc(g.now)}</p>`:''}${li('Уже есть',g.have)}${li('Умею',g.skills)}${g.now||(g.have||'').length||(g.skills||'').length?'':'<p>Опиши, с чего ты начинаешь. Так будет видно, какой путь уже пройден.</p>'}</div><div style="--b:var(--gold)"><h3>Точка Б</h3><p>${esc(g.title)}, к ${fmt(g.end,1)}</p>${li('Для этого нужно',g.need)}</div></div>`,edit='<button class="link" data-a="edit" data-s="0">Изменить</button>';
 return wide?`${mapBox(g)}<div class="duo">${near}<div class="side">${now}${fr}</div></div><section class="pts"><div class="row"><h2>Точки А и Б</h2>${edit}</div>${pts}</section>${sceneBox(g)}`
  :`${heroTx(g)}${mapBox(g)}<div class="pad side">${now}${fr}</div>${near}<section><details class="abd"><summary><h2>Точки А и Б</h2>${ic.down}</summary>${pts}${edit}</details></section>${sceneBox(g)}`};
const li=(h,s)=>lines(s).length?`<p class="k">${h}</p><ul>${lines(s).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
const head=(h,p)=>`<div class="pad" style="padding-top:calc(24px + var(--st))"><h2 class="hd">${h}</h2>${p?`<p class="mute" style="margin-top:8px">${p}</p>`:''}</div>`;
// Параметры нового шага видны сразу под строкой. Если их не трогать, шаг добавится с датой, которую подобрал планер.
let openAdd=null,draft={};
const noDraft=()=>draft={e:2,d:null,w:'',nw:''};noDraft();
const guess=(g,s)=>{const t=newTask('',draft.e);s.tasks.push(t);placeOne(g,S.cyc,t);s.tasks.pop();return t.d};
const segE=(a,id,v)=>`<div class="seg">${[1,2,3].map(e=>`<button type="button" data-a="${a}" data-id="${id}" data-v="${e}" aria-pressed="${v==e}">${EN[e]}</button>`).join('')}</div>`;
const phNote=(g,d)=>{const p=cy()&&PH[phase(S.cyc,d)];return(p?`<i class="dot" style="--c:${p.c};display:inline-block;margin-right:6px"></i>${p.n}, ${cday(S.cyc,d)}-й день цикла. `:'')+(g.buf?`Запас до ${fmt(d+g.buf)}. `:'')};
function addPrm(g,s){const d=draft.d??guess(g,s);
 return `<div class="f"><span>Сколько сил нужно</span>${segE('de',s.id,draft.e)}</div><div class="f"><span>Срок</span>${dm('new',s.id,d,today(),Math.max(g.end,today()+30),'Срок нового шага')}<small>${phNote(g,d)}${draft.d==null?'Дату подобрал планер, её можно поменять.':'Дата выбрана вручную.'}</small>${draft.d==null?'':`<button type="button" class="link sm" data-a="dauto" data-id="${s.id}">Вернуть автоматический подбор</button>`}</div>
 <div class="f"><label for="dw">Плюшка</label><select id="dw" data-dw="${s.id}"><option value="">Без плюшки</option>${S.wish.filter(x=>!x.got&&(!x.to||x.late)).map(x=>`<option value="${x.id}"${draft.w==x.id?' selected':''}>${esc(x.t)}</option>`).join('')}<option value="+"${draft.w=='+'?' selected':''}>Новая плюшка…</option></select>${draft.w=='+'?`<input id="dn" data-dn value="${esc(draft.nw)}" placeholder="Например: массаж" aria-label="Новая плюшка" autocomplete="off">`:''}</div>`}
function showPrm(id){openAdd=id;$$('.add .prm').forEach(x=>{const f=x.closest('form');x.innerHTML=f.dataset.id==id?addPrm(G(),find(G(),id).s):''})}
// Несколько шагов сразу: раскладываем их между соседними датами, остальной план не трогаем
function placeMany(g,N){const all=tasksOf(g),i=all.indexOf(N[0]),j=i+N.length,before=all.slice(0,i).map(t=>t.d).filter(d=>d!=null),after=all.slice(j).find(t=>t.d!=null);plan({stages:[{tasks:N}],end:after?after.d:g.end-g.buf,buf:0},S.cyc,Math.max(today(),...before))}
V.steps=g=>{
 const w=wordy(g);let first=g.stages.find(s=>!stageDone(s));
 return head('Шаги',`Сделано ${w.d} из ${w.n}. ${g.buf?`К каждому сроку добавлено ${days(g.buf)} в запас.`:'Запас к срокам не добавлен.'}`)+`<div class="stages">${g.stages.map(s=>{const d=s.tasks.filter(t=>t.done!=null).length,n=s.tasks.length,o=openSt[s.id]??(wide?!stageDone(s):s==first),ws=wishOf(s.id);
 return`<details class="stage${stageDone(s)?' all':''}" data-st="${s.id}"${o?' open':''}><summary><span class="row sp"><h3>${esc(s.t)}</h3><span class="mute sm" style="flex:none">${d} из ${n}</span></span><span class="mt">${n?`<span>${stageDone(s)?'этап пройден':'до '+fmt(stageDue(s))+(g.buf?`, запас до ${fmt(stageDue(s)+g.buf)}`:'')}</span>`:''}${ws?`<span class="gift">${ic.bun}${esc(ws.t)}</span>`:''}</span><span class="bar" style="display:block"><i style="width:${n?d/n*100:0}%"></i></span></summary><div class="in">${s.tasks.map(t=>stepRow(t,g)).join('')}<form class="add" data-f="add" data-id="${s.id}"><input id="add-${s.id}" name="t" aria-label="Новый шаг" placeholder="Ещё маленький шаг" autocomplete="off" enterkeyhint="done"><button class="ic" style="background:var(--lilac);width:50px;height:50px" aria-label="Добавить шаг">${ic.plus}</button><div class="prm">${openAdd==s.id?addPrm(g,s):''}</div></form><button class="link sm" style="margin-left:12px" data-a="stage" data-id="${s.id}">Настроить этап</button></div></details>`}).join('')}</div><div class="pad" style="padding-top:18px"><button class="btn alt" data-a="addstage">Добавить этап</button><button class="btn txt" data-a="askreplan">Пересобрать даты</button></div>`};
V.cycle=g=>{
 const c=S.cyc,T=today();
 if(!cy())return head('Цикл','Сейчас сроки распределены ровно, без учёта цикла.')+`<div class="pad" style="padding-top:20px">${cycForm()}<button class="btn" style="margin-top:20px" data-a="cycon">Наложить план на цикл</button></div>`;
 const nx=lastStart(c)+Math.ceil((T-lastStart(c)+1)/c.len)*c.len;
 const rg=`<div class="pad" style="padding-top:6px">${ring(g)}<p class="mute sm" style="text-align:center;margin-top:4px">Точки вокруг кольца: шаги этого цикла, чем крупнее, тем волнительнее</p><button class="btn alt" style="margin-top:14px" data-a="showcyc">Показать цикл на карте пути</button></div>`,ph=`<section><h2>Фазы</h2><ul class="phs">${PHK.map(k=>{const N=tasksOf(g).filter(t=>t.done==null&&t.d!=null&&phase(c,t.d)==k).length;return`<li><i class="dot" style="--c:${PH[k].c};width:12px;height:12px"></i><span><span style="font-weight:500">${PH[k].n}</span><br><span class="mute sm">${PH[k].t}</span></span><span class="sm" style="white-space:nowrap">${steps(N)}</span></li>`}).join('')}</ul></section>`,my=`<section><h2>Мой цикл</h2><p class="mute">Следующая менструация примерно ${fmt(nx)}.</p><button class="btn alt" data-a="period">Менструация началась сегодня</button><button class="btn txt" data-a="cycset">Настроить цикл</button><p class="mute sm" style="margin-top:10px">Фазы посчитаны по календарю, это ориентир для планов. Для контрацепции и медицинских решений он не подходит.</p></section>`;
 return head('Цикл')+(wide?`<div class="cols"><div>${rg}</div><div>${ph}</div></div>${my}`:rg+ph+my)};
// Дата двумя списками: число и месяц. Год пишется рядом с месяцем, только если список длиннее года.
const ym=n=>iso(n).slice(0,7);
function dm(k,id,v,from,to,name){
 const M=[];let[y,m]=ym(Math.min(from,v??from)).split('-').map(Number);const end=ym(Math.max(to,v??to));
 for(let q;(q=y+'-'+String(m).padStart(2,'0'))<=end;m==12?(m=1,y++):m++)M.push([q,m-1,y]);
 const yr=M.length>12,cur=v==null?'':ym(v),o=(a,t,x)=>`<option value="${a}"${x?' selected':''}>${t}</option>`;
 return `<div class="dm" data-k="${k}" data-id="${id}" role="group" aria-label="${name}"><select id="${k}-d" aria-label="${name}, число">${v==null?o('','число',1):''}${Array.from({length:31},(_,i)=>o(i+1,i+1,v!=null&&dt(v).getUTCDate()==i+1)).join('')}</select><select id="${k}-m" aria-label="${name}, месяц">${v==null?o('','месяц',1):''}${M.map(([q,i,y])=>o(q,MONF[i]+(yr?' '+y:''),q==cur)).join('')}</select></div>`}
function dmRead(b){const[a,c]=$$('select',b),d=+a.value,q=c.value;if(!d||!q)return null;const[y,m]=q.split('-').map(Number),last=new Date(Date.UTC(y,m,0)).getUTCDate();if(d>last)a.value=last;return Date.UTC(y,m-1,Math.min(d,last))/DAY}
let badStart=0;const startOk=()=>!badStart||(toast('Этот день ещё не наступил, выбери другой'),false);
const cycForm=()=>{const c=S.cyc,T=today();badStart=0;return`<div class="f" style="margin-top:0"><span>Первый день последней менструации</span>${dm('start','',c.starts.length?lastStart(c):null,T-100,T,'Первый день последней менструации')}</div><div style="margin-top:14px">${num('Длина цикла','c-len',days(c.len))}${num('Менструация длится','c-per',days(c.per))}</div><div class="f"><span>Когда у тебя больше всего сил?</span><small>Сюда планер поставит самые волнительные шаги.</small><div class="seg g2">${[['ov','На овуляции'],['fol','До овуляции'],['lut','После овуляции'],['men','На менструации']].map(([k,n])=>`<button data-a="peak" data-k="${k}" aria-pressed="${c.peak==k}">${n}</button>`).join('')}</div></div>`};
const num=(n,k,v)=>`<div class="num"><span>${n}</span><div><button data-a="num" data-k="${k}" data-v="-1" aria-label="Меньше">−</button><output id="${k}">${v}</output><button data-a="num" data-k="${k}" data-v="1" aria-label="Больше">+</button></div></div>`;
V.wish=g=>{
 const O=['#fed6e8','#eed6e6','#dde9f4','#e6e3f3'],card=(w,i)=>{const own=w.to&&S.goals.map(q=>({q,...find(q,w.to)})).find(r=>r.s),nm=own&&(own.t?own.t.t:`этап «${own.s.t}»`),D=own&&(own.t?own.t.d:stageDue(own.s));
 return`<div class="wl"><button class="w${w.got?' got':''}${w.u?' has':''}" style="--o:${O[i%4]}" data-a="wish" data-id="${w.id}"><span class="orb">${ic.bun}</span><span><b>${esc(w.t)}</b><span class="d" style="display:block">${w.p?esc(w.p)+'. ':''}${w.got?`Получена ${fmt(w.got)}${nm?` за «${esc(nm.replace(/^этап «|»$/g,''))}»`:''}`:w.late?'Срок прошёл. Назначь её на другой шаг':own?`За ${own.t?'шаг «'+esc(nm)+'»':esc(nm)}${D?`, успеть до ${fmt(D+own.q.buf)}`:''}`:'Пока без шага'}</span></span></button>${w.u?`<button class="ic wu" data-a="golink" data-id="${w.id}" aria-label="Открыть ссылку: ${esc(w.t)}" title="${esc(host(w.u))}">${ic.link}</button>`:''}</div>`};
 const got=S.wish.filter(w=>w.got),wait=S.wish.filter(w=>!w.got);
 return head('Плюшки','Радости из виш-листа. Плюшка твоя, если шаг сделан до конца запаса.')+`<div class="pad" style="padding-top:18px"><form class="add" style="padding:0 0 14px" data-f="wish"><input id="wadd" name="t" aria-label="Новая плюшка" placeholder="Чего тебе хочется?" autocomplete="off" enterkeyhint="done"><button class="ic" style="background:var(--lilac);width:50px;height:50px" aria-label="Добавить плюшку">${ic.plus}</button></form><div class="ws">${wait.map(card).join('')||'<p class="mute">Запиши сюда то, чему ты обрадуешься: от чашки какао до поездки.</p>'}</div></div>${got.length?`<section><h2>Уже твои</h2><div class="ws">${got.map(card).join('')}</div></section>`:''}`};

/* ---------- мастер новой цели ---------- */
const ta=(k,n,h,ph)=>`<label class="f"><span>${n}</span>${h?`<small>${h}</small>`:''}<textarea id="g-${k}" data-g="${k}" placeholder="${ph}">${esc(G()[k])}</textarea></label>`;
const WZ=[
 g=>[`Точка А`,`Где ты сейчас. Пиши честно и с теплом, это опора, а не экзамен.`,ta('now','Где я сейчас','','Например: рисую по вечерам, но никому не показываю')+ta('have','Что у меня уже есть','Каждое с новой строки','Ноутбук\nДва свободных вечера в неделю')+ta('skills','Что я умею','Навыки, которые пригодятся в пути','Композиция\nОбщение с людьми')],
 g=>[`Точка Б`,`Место, куда хочется прийти.`,`<label class="f"><span>Чего я хочу достичь</span><input id="g-title" data-g="title" value="${esc(g.title)}" placeholder="Например: провести свою выставку" maxlength="90" autocomplete="off"></label>`+ta('need','Что мне для этого нужно','Знания, деньги, люди, решения. Каждое с новой строки','Портфолио\nПлощадка')+`<div class="f"><span>К какой дате</span>${dm('end','',g.end,today()+1,today()+1095,'Дата точки Б')}</div>`],
 g=>[`Этапы и шаги`,`Сначала большие этапы, внутри маленькие шаги. Чем мельче шаг, тем виднее движение.`,(lines(g.need).length?`<div class="hint">Для точки Б понадобится:<ul>${lines(g.need).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'')+`<p class="mute sm" style="margin-top:14px">Под каждым шагом можно сразу отметить, сколько сил он потребует, выбрать дату и плюшку. Если дату не трогать, планер подберёт её сам. Список можно вставить целиком, каждая строка станет шагом.</p>`+g.stages.map((s,i)=>`<div class="ed"><div class="row"><input class="ttl" id="s-${s.id}" data-e="${s.id}" value="${esc(s.t)}" placeholder="Этап ${i+1}" aria-label="Название этапа ${i+1}" autocomplete="off">${g.stages.length>1?`<button class="ic" data-a="delst" data-id="${s.id}" aria-label="Удалить этап">${ic.x}</button>`:''}</div>${s.tasks.map(t=>`<div class="t"><input id="t-${t.id}" data-e="${t.id}" value="${esc(t.t)}" placeholder="Маленький шаг" aria-label="Шаг" autocomplete="off" enterkeyhint="next"><div class="pr"><button class="en" data-a="en" data-id="${t.id}" aria-label="Сил нужно: ${EN[t.e]} шаг">${lv(t.e)}${EN[t.e]}</button><button class="en" data-a="task" data-id="${t.id}" aria-label="Срок шага">${ic.cal}${t.fix&&t.d!=null?fmt(t.d):'дата'}</button><button class="en" data-a="task" data-id="${t.id}" aria-label="Плюшка за шаг">${ic.bun}<span>${wishOf(t.id)?esc(wishOf(t.id).t):'плюшка'}</span></button></div><button class="ic" data-a="delt" data-id="${t.id}" aria-label="Удалить шаг">${ic.x}</button></div>`).join('')}<button class="link sm" data-a="addt" data-id="${s.id}">Добавить шаг</button></div>`).join('')+`<button class="btn alt" style="margin-top:14px" data-a="adds">Добавить этап</button>`],
 g=>[`Твой цикл`,`Планер поставит волнительные шаги туда, где больше сил, а лёгкие туда, где хочется тишины.`,`<div class="seg" style="margin:20px 0">${[[1,'Учитывать'],[0,'Без цикла']].map(([v,n])=>`<button data-a="cycmode" data-v="${v}" aria-pressed="${!!S.cyc.on==!!v}">${n}</button>`).join('')}</div>${S.cyc.on?cycForm():'<p class="mute">Сроки распределятся ровно до точки Б. Подключить цикл можно в любой момент.</p>'}<p class="mute sm" style="margin-top:18px">Эти данные хранятся только на твоём телефоне и в твоём облаке Телеграма. У планера нет своего сервера.</p>`],
 g=>[`Запас и плюшки`,`Немного воздуха для спокойствия и немного радости для сил.`,`<div style="margin-top:14px">${num('Запас к каждому сроку','g-buf',days(g.buf))}</div><p class="mute sm">Шаг с датой 10 марта можно спокойно закрыть до ${10+g.buf} марта.</p><label class="f"><span>Мой виш-лист</span><small>Каждое желание с новой строки. Потом назначишь их на важные шаги.</small><textarea id="wl" data-w style="min-height:130px" placeholder="Массаж\nНовые духи\nВыходные у моря">${esc(S.wish.filter(w=>!w.to&&!w.got).map(w=>w.t).join('\n'))}</textarea></label>`]
];
V.wiz=g=>{const[h,p,b]=WZ[g.step](g);return`<div class="wiz"><div class="wz"><button class="ic" data-a="wback" aria-label="Назад">${ic.back}</button><ol aria-label="Шаг ${g.step+1} из 5">${WZ.map((_,i)=>`<li${i<=g.step?' class="on"':''}></li>`).join('')}</ol></div><h1>${h}</h1><p class="mute">${p}</p>${b}<div class="foot"><button class="btn" data-a="wnext">${g.edit?'Готово':g.step==4?'Собрать мой план':'Дальше'}</button></div></div>`};
function wizBack(){const g=G();if(g.edit){g.edit=0;g.ready=true;save();return render(1)}if(g.step>0)g.step--;else{const o=S.goals.find(q=>q.ready);if(!g.title&&!g.now&&!g.have)S.goals=S.goals.filter(q=>q!=g);S.cur=o?o.id:null}save();render(1)}
function wizNext(){
 const g=G();
 if(g.step==1&&!g.title.trim()){toast('Напиши, чего хочешь достичь, хотя бы парой слов');return $('#g-title').focus()}
 if(g.step==1&&!(g.end>today()))return toast('Выбери дату точки Б в будущем');
 if(g.step==2){const k=g.stages.map(s=>({...s,tasks:s.tasks.filter(t=>t.t.trim())})).filter(s=>s.t.trim()||s.tasks.length);if(!k.some(s=>s.tasks.length))return toast('Добавь хотя бы один маленький шаг');k.forEach((s,i)=>s.t=s.t.trim()||'Этап '+(i+1));g.stages=k}
 if(g.step==3&&S.cyc.on&&!startOk())return;
 if(g.step==3&&S.cyc.on&&!S.cyc.starts.length)return toast('Укажи первый день последней менструации или выбери «Без цикла»');
 if(g.edit){g.edit=0;g.ready=true;return replan(g,'Готово, даты пересобраны'),scrollTo(0,0)}
 if(g.step<4){g.step++;save();return render(1)}
 g.ready=true;g.start=today();tab='path';replan(g);scrollTo(0,0);buzz('ok');toast('План собран. Всё придёт своим чередом');
}

/* ---------- отрисовка ---------- */
const app=$('#app'),nav=$('#nav');
// фон планера берёт оттенок сегодняшней фазы, без цикла остаётся розовым
let hue='';
function tint(){const g=G(),[a,b]=PH[g&&g.ready&&cy()?phase(S.cyc,today()):'men'].bg,r=document.documentElement.style;r.setProperty('--top',a);r.setProperty('--bg',b);
 if(TG&&hue!=a)try{TG.setHeaderColor(a);TG.setBackgroundColor(b);hue=a}catch(e){}}
function render(top){tint();if(top)toastEl.classList.remove('on');
 const y=scrollY,wv=$('#mapw')?.scrollLeft,g=G();if(!g&&S.goals.length){S.cur=S.goals[0].id;return render(top)}
 const v=!g?'welcome':!g.ready?'wiz':tab;document.body.classList.toggle('wide',wide);app.innerHTML=wide?`<main class="v-${v}">${v=='welcome'||v=='wiz'?'':heroTx(g)}${V[v](g)}</main>`:V[v](g);
 nav.hidden=!g||!g.ready;nav.innerHTML=[['path','Путь',ic.path],['steps','Шаги',ic.list],['cycle','Цикл',ic.moon],['wish','Плюшки',ic.bun]].map(([k,n,i])=>`<button data-a="tab" data-t="${k}"${tab==k?' aria-current="page"':''}>${i}${n}</button>`).join('');
 const sv=$('.scene');if(sv){if(g){const w=wordy(g);let k=0;drawTrail(sv,w.p,g.stages.map(s=>(k+=s.tasks.length)/(w.n||1)))}else drawTrail(sv,.9,[.3,.55,.8,1])}
 if(v=='path'){drawMap(g);if(zoom&&wv!=null)$('#mapw').scrollLeft=wv}
 scrollTo(0,top?0:y);syncBack();
}

/* ---------- карточки снизу ---------- */
const wishSel=id=>{const w=wishOf(id);return w&&w.got?`<div class="f"><span>Плюшка</span><p class="gift row" style="gap:8px">${ic.bun}${esc(w.t)}, уже твоя</p></div>`:`<label class="f"><span>Плюшка</span><select id="ws" data-ws="${id}"><option value="">Без плюшки</option>${S.wish.filter(x=>!x.got&&(!x.to||x.to==id||x.late)).map(x=>`<option value="${x.id}"${w==x?' selected':''}>${esc(x.t)}</option>`).join('')}<option value="+">Новая плюшка…</option></select></label>`};
function taskSheet(id){
 const g=G(),{s,t}=find(g,id);if(!t)return;const R=g.ready;
 open(`<h2 id="sh">Шаг</h2><label class="f"><span>Что сделать</span><input id="ed-t" data-e="${id}" value="${esc(t.t)}"></label><div class="f"><span>Сколько сил нужно</span>${segE('sete',id,t.e)}</div>
 <div class="f"><span>Срок</span>${dm('task',id,R||t.fix?t.d:null,today(),Math.max(g.end,today()+30),'Срок')}<small style="margin:8px 0 0">${t.d!=null&&(R||t.fix)?phNote(g,t.d):''}${t.fix?'Дата закреплена вручную.':R?'':'Если дату не выбирать, планер подберёт её, когда соберёт план.'}</small></div>${t.fix?`<button class="link sm" data-a="unfix" data-id="${id}">Вернуть автоматический подбор</button>`:''}${wishSel(id)}
 ${R?'':'<button class="btn" data-a="close">Готово</button>'}<div${R?'':' hidden'}><button class="btn" data-a="sheettick" data-id="${id}">${t.done!=null?'Вернуть в работу':'Сделано'}</button></div><div class="row sp" style="margin-top:8px"><span class="row" style="gap:18px"><button class="link sm" data-a="mv" data-id="${id}" data-v="-1">Выше</button><button class="link sm" data-a="mv" data-id="${id}" data-v="1">Ниже</button></span><button class="link sm" data-a="rmt" data-id="${id}">Удалить шаг</button></div>`)}
function stageSheet(id){const g=G(),{s}=find(g,id);open(`<h2 id="sh">Этап</h2><label class="f"><span>Название</span><input id="ed-s" data-e="${id}" value="${esc(s.t)}"></label>${wishSel(id)}<p class="mute sm" style="margin-top:8px">Плюшка за этап достаётся, когда закрыты все его шаги.</p><button class="btn" data-a="gostage" data-id="${id}">Открыть шаги этапа</button>${g.stages.length>1?`<button class="btn txt" data-a="rms" data-id="${id}">Удалить этап</button>`:''}`)}
function wishSheet(id){const w=S.wish.find(x=>x.id==id);
 open(`<h2 id="sh">Плюшка</h2><label class="f"><span>Желание</span><input id="ew-t" data-wt="t" data-id="${id}" value="${esc(w.t)}"></label><label class="f"><span>Цена, если важна</span><input id="ew-p" data-wt="p" data-id="${id}" value="${esc(w.p||'')}"></label><div class="f"><label for="ew-u" style="display:block;font-weight:500;margin-bottom:4px">Ссылка</label><input id="ew-u" data-wu="${id}" type="url" inputmode="url" autocomplete="off" placeholder="Вставь адрес из магазина" value="${esc(w.u||'')}"><p class="err" id="ew-e" role="status"></p><button class="link go" id="ew-go" data-a="golink" data-id="${id}"${w.u?'':' hidden'}>${ic.link}<span>Открыть ${esc(host(w.u))}</span></button></div>${w.got?'':`<label class="f"><span>За что её получу</span><select id="ew-to" data-wto="${id}"><option value="">Пока не выбрано</option>${G().stages.map(s=>`<optgroup label="${esc(s.t)}">${[[s.id,'Весь этап',stageDone(s)],...s.tasks.map(t=>[t.id,t.t+(t.e==3?' (волнительный)':''),t.done!=null])].filter(([i,,d])=>!d&&(!wishOf(i)||w.to==i)).map(([i,n])=>`<option value="${i}"${w.to==i&&!w.late?' selected':''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select></label>`}<button class="btn" data-a="close">Готово</button><button class="btn txt" data-a="rmw" data-id="${id}">Удалить плюшку</button>`)}
const ask=(h,p,b,a,x='')=>open(`<h2 id="sh">${h}</h2><p style="margin-top:12px">${p}</p><button class="btn" data-a="${a}" ${x}>${b}</button><button class="btn txt" data-a="close">Отмена</button>`);
const shift=(k,v)=>{const g=G(),c=S.cyc;if(k=='g-buf')g.buf=Math.max(0,Math.min(14,g.buf+v));if(k=='c-len')c.len=Math.max(21,Math.min(45,c.len+v));if(k=='c-per')c.per=Math.max(2,Math.min(10,c.per+v))};

const A={
 close(){sheet.close()},
 layer(d){layer=d.k;$('#mapw').dataset.l=layer;$$('[data-a=layer]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==layer));$('#msay').innerHTML=mapSay(G());$('#key').innerHTML=mapKey(G());buzz()},
 zoom(){zoom=zoom?0:1;$('#zoom').textContent=zoom?'Весь путь':'Приблизить';drawMap(G())},
 showcyc(){layer='c';A.tab({t:'path'});$('.mapsec').scrollIntoView({block:'center'})},full(){try{TG.requestFullscreen()}catch(e){toast('Телеграм не дал развернуть окно')}},tab(d){tab=d.t;if(sheet.open)sheet.close();render(1)},
 new(){const g=newGoal();S.goals.push(g);S.cur=g.id;save();if(sheet.open)sheet.close();render(1)},
 demo(){demo();tab='path';render(1)},
 wnext:wizNext,wback:wizBack,
 en(d,el){const{t}=find(G(),d.id);t.e=t.e%3+1;save();el.innerHTML=lv(t.e)+EN[t.e];el.setAttribute('aria-label',`Сил нужно: ${EN[t.e]} шаг`)},
 addt(d){const s=find(G(),d.id).s,t=newTask();s.tasks.push(t);save();render();$('#t-'+t.id).focus()},
 delt(d){const{s,t}=find(G(),d.id),w=wishOf(t.id);if(w&&!w.got)w.to=null;s.tasks=s.tasks.filter(x=>x!=t);save();render()},
 adds(){const s=newStage();G().stages.push(s);save();render();$('#s-'+s.id).focus()},
 delst(d){const g=G(),s=find(g,d.id).s;const rm=()=>{g.stages=g.stages.filter(x=>x!=s);save();render()};s.t||s.tasks.some(t=>t.t)?ask('Удалить этап?',`Вместе с ним уйдут его шаги: ${s.tasks.filter(t=>t.t).length}.`,'Удалить этап','rms',`data-id="${s.id}"`):rm()},
 cycmode(d){S.cyc.on=!!+d.v;save();render()},
 peak(d,el){S.cyc.peak=d.k;save();$$('[data-a=peak]').forEach(b=>b.setAttribute('aria-pressed',b==el))},
 num(d){shift(d.k,+d.v);save();const o=$('dialog[open] #'+d.k)||$('#'+d.k),v=d.k=='g-buf'?G().buf:d.k=='c-len'?S.cyc.len:S.cyc.per;o.textContent=days(v);if(d.k=='g-buf'&&!sheet.open)render()},
 tick(d){const g=G(),{s,t}=find(g,d.id);toggle(t,s,g)},
 sheettick(d){sheet.close();A.tick(d)},
 task(d){taskSheet(d.id)},stage(d){stageSheet(d.id)},wish(d){wishSheet(d.id)},
 gostage(d){openSt[d.id]=true;A.tab({t:'steps'});$(`[data-st="${d.id}"]`).scrollIntoView({block:'start'})},
 de(d){draft.e=+d.v;showPrm(d.id)},dauto(d){draft.d=null;showPrm(d.id)},
 sete(d){const g=G(),{t}=find(g,d.id);t.e=+d.v;if(g.ready&&!t.fix&&t.done==null)placeOne(g,S.cyc,t);save();render();taskSheet(d.id)},
 unfix(d){const g=G(),{t}=find(g,d.id);t.fix=0;if(g.ready)placeOne(g,S.cyc,t);else t.d=null;save();render();taskSheet(d.id)},
 mv(d){const{s,t}=find(G(),d.id),i=s.tasks.indexOf(t),j=i+ +d.v;if(j<0||j>=s.tasks.length)return toast('Дальше некуда, это край этапа');[s.tasks[i],s.tasks[j]]=[s.tasks[j],s.tasks[i]];save();render();toast('Шаг передвинут')},
 rmt(d){const{s,t}=find(G(),d.id);const w=wishOf(t.id);if(w&&!w.got)w.to=null;s.tasks=s.tasks.filter(x=>x!=t);save();sheet.close();render();toast('Шаг удалён')},
 rms(d){const g=G(),s=find(g,d.id).s;[s,...s.tasks].forEach(x=>{const w=wishOf(x.id);if(w&&!w.got)w.to=null});g.stages=g.stages.filter(x=>x!=s);save();sheet.close();render();toast('Этап удалён')},
 rmw(d){S.wish=S.wish.filter(w=>w.id!=d.id);save();sheet.close();render()},
 addstage(){const g=G(),s={id:uid(),t:'Новый этап',tasks:[]};g.stages.push(s);openSt[s.id]=true;save();render();stageSheet(s.id)},
 askreplan(){ask('Пересобрать даты?','Открытые шаги заново разложатся от сегодня до точки Б. Сделанные шаги и даты, закреплённые вручную, останутся как есть.','Пересобрать','replan')},
 replan(){if($('dialog .dm[data-k=start]')&&!startOk())return;if(sheet.open)sheet.close();replan(G(),'Даты пересобраны')},
 cycon(){if(!startOk())return;if(!S.cyc.starts.length)return toast('Укажи первый день последней менструации');S.cyc.on=true;replan(G(),'План лёг на твой цикл');scrollTo(0,0)},
 cycset(){open(`<h2 id="sh">Мой цикл</h2><div style="height:20px"></div>${cycForm()}<button class="btn" data-a="replan">Сохранить и пересобрать даты</button><button class="btn txt" data-a="cycoff">Не учитывать цикл</button>`)},
 cycoff(){S.cyc.on=false;sheet.close();replan(G(),'Сроки распределены ровно')},
 period(){const c=S.cyc,T=today(),d=T-lastStart(c);if(d==0)return toast('Уже отмечено сегодня');if(d<15)return ask('Цикл начался раньше?',`С прошлой отметки прошло ${days(d)}. Заменить дату начала на сегодня?`,'Заменить','perfix');
  c.starts.push(T);c.starts=c.starts.slice(-7);const iv=c.starts.slice(1).map((x,i)=>x-c.starts[i]).filter(x=>x>=21&&x<=45);if(iv.length)c.len=Math.round(iv.reduce((a,b)=>a+b)/iv.length);save();render();ask('Цикл обновлён',`Средняя длина теперь ${days(c.len)}. Подстроить открытые шаги под новый цикл?`,'Подстроить даты','replan')},
 perfix(){S.cyc.starts[S.cyc.starts.length-1]=today();save();A.replan()},
 golink(d){const u=urlOf((S.wish.find(w=>w.id==d.id)||{}).u);if(!u)return;if(TG&&/^https:\/\/t\.me\//.test(u)&&TG.openTelegramLink)TG.openTelegramLink(u);else if(TG&&TG.openLink)TG.openLink(u);else Object.assign(document.createElement('a'),{href:u,target:'_blank',rel:'noopener'}).click()},
 goals(){open(`<h2 id="sh">Мои цели</h2><div class="ws" style="margin-top:18px">${S.goals.map(g=>{const w=wordy(g);return`<button class="w" style="--o:#fee5f0" data-a="pick" data-id="${g.id}"><span class="orb">${ic.path}</span><span><b>${esc(g.title||'Новая цель')}</b><span class="d" style="display:block">${g.ready?`${g.demo?'Пример. ':''}Пройдено ${Math.round(w.p*100)}%`:'Черновик'}</span></span></button>`}).join('')}</div><button class="btn" data-a="new">Поставить новую цель</button>`)},
 pick(d){S.cur=d.id;tab='path';save();sheet.close();render(1)},
 settings(){const g=G();open(`<h2 id="sh">Настройки цели</h2><div class="f"><span>Точка Б к дате</span>${dm('end','',g.end,today()+1,today()+1095,'Дата точки Б')}</div><div style="margin-top:14px">${num('Запас к каждому сроку','g-buf',days(g.buf))}</div><button class="btn" data-a="replan">Сохранить и пересобрать даты</button><button class="btn alt" data-a="edit" data-s="0">Изменить точки А и Б</button><button class="btn txt" data-a="askdel">${g.demo?'Убрать пример':'Удалить цель'}</button>`)},
 edit(){const g=G();open(`<h2 id="sh">Точки А и Б</h2>${WZ[0](g)[2]}<label class="f"><span>Чего я хочу достичь</span><input id="g-title" data-g="title" value="${esc(g.title)}" maxlength="90"></label>${ta('need','Что мне для этого нужно','Каждое с новой строки','')}<button class="btn" data-a="savepts">Сохранить</button>`)},
 savepts(){sheet.close();save();render();toast('Сохранено')},
 own(){const m=S.goals.length>1;ask(m?'Вернуться к своим целям?':'Поставить свою цель?','Пример уйдёт вместе со своими шагами и плюшками.'+(m?'':' Начнём с твоей точки А.'),m?'Вернуться':'Начать свой путь',m?'del':'ownew')},
 ownew(){A.del();A.new()},
 askdel(){const g=G();ask(g.demo?'Убрать пример?':'Удалить цель?',g.demo?'Исчезнут цель, шаги и плюшки из примера. Дальше можно ставить свою.':'Цель, этапы и шаги исчезнут насовсем. Неполученные плюшки останутся в виш-листе.',g.demo?'Убрать пример':'Удалить цель','del')},
 del(){const g=G();if(g.demo){const ids=[...g.stages.flatMap(s=>[s.id,...s.tasks.map(t=>t.id)])];S.wish=S.wish.filter(w=>!ids.includes(w.to)&&w.t!='Новые духи');if(S.goals.length==1){S.cyc=fresh().cyc}}else g.stages.flatMap(s=>[s.id,...s.tasks.map(t=>t.id)]).forEach(i=>{const w=wishOf(i);if(w&&!w.got)w.to=null});S.goals=S.goals.filter(x=>x!=g);S.cur=S.goals[0]?.id||null;tab='path';save();sheet.close();render(1)}
};
document.addEventListener('click',e=>{if(e.target==sheet)return sheet.close();const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset,b)});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,i=f.elements.t,v=i.value.trim(),g=G();if(!v)return i.focus();
 if(f.dataset.f=='wish')S.wish.unshift(mkWish(v));
 else{const s=find(g,f.dataset.id).s,t=newTask(v,draft.e);s.tasks.push(t);if(draft.d!=null){t.d=draft.d;t.fix=1}else placeOne(g,S.cyc,t);
  if(draft.w=='+'&&draft.nw.trim())S.wish.unshift(mkWish(draft.nw.trim(),t.id));else if(draft.w&&draft.w!='+')setWish(t.id,draft.w);
  openSt[s.id]=true;noDraft();toast(`Шаг добавлен на ${fmt(t.d)}`)}
 i.value='';const id=i.id;save();render();$('#'+id).focus({preventScroll:true})});
document.addEventListener('focusin',e=>{const f=e.target.name=='t'&&e.target.closest('form[data-f=add]');if(f&&openAdd!=f.dataset.id){noDraft();showPrm(f.dataset.id)}});
document.addEventListener('input',e=>{const el=e.target,d=el.dataset,g=G();
 if(d.dn!=null){draft.nw=el.value;return}
 if(d.nw){let w=S.wish.find(w=>w.id==d.wid);if(!w&&el.value.trim()){w={id:uid(),t:'',p:'',to:null,got:null,late:0};S.wish.unshift(w);d.wid=w.id;setWish(d.nw,w.id)}if(w){w.t=el.value;if(!w.t.trim()){S.wish=S.wish.filter(x=>x!=w);delete d.wid}}return save()}
 if(d.g&&d.g!='end')g[d.g]=el.value;
 else if(d.e){const{s,t}=find(g,d.e);(t||s).t=el.value}
 else if(d.wu){const v=el.value.trim(),u=urlOf(v),w=S.wish.find(w=>w.id==d.wu);w.u=u;$('#ew-go').hidden=!u;if(u)$('#ew-go span').textContent='Открыть '+host(u);if(u||!v)$('#ew-e').textContent=''}
 else if(d.wt)S.wish.find(w=>w.id==d.id)[d.wt]=el.value;
 else if('w' in d){const L=lines(el.value),free=S.wish.filter(w=>!w.to&&!w.got);S.wish=S.wish.filter(w=>w.to||w.got).concat(L.map(t=>free.find(w=>w.t==t)||mkWish(t)))}
 else return;save()});
document.addEventListener('change',e=>{const el=e.target,d=el.dataset,g=G(),b=el.closest('.dm');
 if(b){const n=dmRead(b),k=b.dataset.k;if(n==null)return;
  if(k=='start'){badStart=n>today()?1:0;if(!startOk())return;S.cyc.starts=[n];return save()}
  if(k=='end'){if(n>today()){g.end=n;return save()}toast('Дата точки Б должна быть в будущем');b.outerHTML=dm('end','',g.end,today()+1,today()+1095,'Дата точки Б');return}
  if(k=='new'){if(n<today())toast('Этот день уже прошёл, выбери другой');else draft.d=n;return showPrm(b.dataset.id)}
  const{t}=find(g,b.dataset.id);if(n<today()&&t.done==null){toast('Этот день уже прошёл, выбери другой');return taskSheet(t.id)}t.d=n;t.fix=1;save();render();return taskSheet(t.id)}
 if(d.dw){draft.w=el.value;showPrm(d.dw);if(el.value=='+')$('#dn').focus();return}
 if(d.dn!=null)return;
 if(d.nw){render();return}
 if(d.ws!=null){$('[data-nw]')?.remove();if(el.value=='+'){el.insertAdjacentHTML('afterend',`<input data-nw="${d.ws}" style="margin-top:8px" placeholder="Например: массаж" aria-label="Новая плюшка" autocomplete="off">`);el.nextElementSibling.focus();return}setWish(d.ws,el.value);save();render();return}
 else if(d.wu){if(el.value.trim()&&!urlOf(el.value))$('#ew-e').textContent='Не похоже на ссылку. Скопируй адрес целиком, он начинается с https://';else if(el.value.trim())el.value=urlOf(el.value);render();return}
 else if(d.wto){const w=S.wish.find(w=>w.id==d.wto);w.to=el.value||null;w.late=0;save();render();return}
 else if(sheet.open&&(d.e||d.wt)){render();return}else return;save()});
document.addEventListener('keydown',e=>{const kb=e.target.closest?.('g[data-a]');if(kb&&(e.key=='Enter'||e.key==' ')){e.preventDefault();return A[kb.dataset.a](kb.dataset)}if(e.key!='Enter'||e.isComposing)return;const id=e.target.dataset?.e;if(!id||sheet.open)return;e.preventDefault();const{s,t}=find(G(),id);if(!t){if(s.tasks[0])$('#t-'+s.tasks[0].id).focus();else A.addt({id});return}if(!t.t.trim())return;const nt=newTask();s.tasks.splice(s.tasks.indexOf(t)+1,0,nt);save();render();$('#t-'+nt.id).focus()});
// вставленный список превращается в шаги
document.addEventListener('paste',e=>{const id=e.target.dataset?.e,f=e.target.name=='t'&&e.target.closest('form[data-f=add]');if(!f&&(!id||sheet.open))return;const L=lines(e.clipboardData.getData('text')).map(x=>x.replace(/^([-•*–]|\d+[.)])\s+/,''));if(L.length<2)return;
 if(f){e.preventDefault();const g=G(),s=find(g,f.dataset.id).s,N=L.map(x=>newTask(x,draft.e));s.tasks.push(...N);placeMany(g,N);openSt[s.id]=true;noDraft();save();render();$('#add-'+s.id).focus({preventScroll:true});return toast(`Добавлено: ${steps(L.length)}, даты уже стоят`)}
 const{s,t}=find(G(),id);if(!t)return;e.preventDefault();const i=s.tasks.indexOf(t),N=L.map(x=>newTask(x));s.tasks.splice(t.t.trim()?i+1:i,t.t.trim()?0:1,...N);save();render();toast(`Добавлено: ${steps(L.length)}`)});
document.addEventListener('toggle',e=>{const i=e.target.dataset?.st;if(i)openSt[i]=e.target.open},true);
render();
if(window.Telegram)tgReady();
}

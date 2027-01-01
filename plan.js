// Логика планера без интерфейса: даты, цикл, распределение шагов.
// Все даты хранятся целым числом дней от 1970-01-01, чтобы не зависеть от часовых поясов.
const DAY=864e5;
const today=()=>{const d=new Date;return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY};
const MON=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const MONF=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const dt=n=>new Date(n*DAY);
const iso=n=>dt(n).toISOString().slice(0,10);
const fmt=(n,y)=>{const d=dt(n);return d.getUTCDate()+' '+MON[d.getUTCMonth()]+(y||Math.abs(n-today())>300?' '+d.getUTCFullYear():'')};

// c — цвет фазы на графиках, s — мягкий цвет карточки, bg — фон планера в эту фазу: верх страницы и основа
const PH={
 men:{n:'Менструация',c:'#eeb3c0',s:'#fae3e8',bg:['#f8dfe5','#fffbf7'],t:'Время беречь себя. Сюда ложатся самые лёгкие шаги.'},
 fol:{n:'Фолликулярная фаза',c:'#bfd5e8',s:'#e6eff7',bg:['#e0ebf5','#fffbf7'],t:'Сил становится больше. Хорошо начинать новое.'},
 ov:{n:'Овуляция',c:'#d9a3c7',s:'#f3e0ec',bg:['#f2dcea','#fffbf7'],t:'Самые волнительные шаги планер старается ставить сюда.'},
 lut:{n:'Лютеиновая фаза',c:'#cbc6e6',s:'#ebe9f6',bg:['#e6e3f3','#fffbf7'],t:'Темп мягче. Удобно доделывать и приводить в порядок.'}
};
const PHK=['men','fol','ov','lut'];
const lastStart=c=>c.starts[c.starts.length-1];
const cday=(c,n)=>((n-lastStart(c))%c.len+c.len)%c.len+1;           // день цикла, с 1
const phaseOfDay=(c,d)=>{const o=c.len-14;return d<=c.per?'men':d<o-2?'fol':d<=o+1?'ov':'lut'};
const phase=(c,n)=>phaseOfDay(c,cday(c,n));
// середина каждой фазы: по ней строится волна энергии
function peakDay(c){const o=c.len-14;return c.peak=='men'?(1+c.per)/2:c.peak=='fol'?Math.max(c.per+1,(c.per+o-2)/2):c.peak=='lut'?(o+2+c.len)/2:o}
const energyOfDay=(c,d)=>(1+Math.cos(2*Math.PI*(d-peakDay(c))/c.len))/2;
const energy=(c,n)=>energyOfDay(c,cday(c,n));
const useCycle=c=>c&&c.on&&c.starts.length>0;

// насколько день не подходит шагу: волнительным нужен пик сил, лёгким спад
function mismatch(c,n,e){if(!useCycle(c))return 0;const x=energy(c,n),m=c.peak!='men'&&phase(c,n)=='men';return e==3?2.4*(1-x)+(m?3:0):e==2?.6*Math.abs(x-.6)+(m?1.5:0):.7*x}

const tasksOf=g=>g.stages.flatMap(s=>s.tasks);

// Раскладывает незакрытые шаги по дням: порядок шагов сохраняется, а сумма
// «отклонение от ровного темпа + неподходящая фаза» минимальна (динамическое программирование).
// Даты, закреплённые вручную, работают как опоры: шаги перед такой датой встают до неё, шаги после неё позже.
// Опора пропускается, если она уже прошла, нарушает порядок или до неё не хватает дней на все шаги.
function plan(g,c,from){
 let s=from,run=[];const end=Math.max(s+1,g.end-g.buf);
 for(const t of tasksOf(g)){if(t.done!=null)continue;
  if(!t.fix){run.push(t);continue}
  if(t.d==null||t.d>end||t.d-s<Math.max(1,run.length))continue;
  spread(run,c,s,Math.max(s,t.d-1));run=[];s=t.d}
 spread(run,c,s,Math.max(s+1,end));
}
function spread(L,c,s,e){
 const n=L.length;if(!n)return;const D=e-s+1;
 let gap=Math.max(1,Math.floor(D/n*.35));while(gap>0&&gap*(n-1)>D-1)gap--;
 const INF=1e9;let prev=null;const from_=[];
 for(let i=0;i<n;i++){
  const ideal=(i+1)/n*(D-1),cur=new Float64Array(D).fill(INF),bk=new Int32Array(D);
  let best=INF,bi=-1;
  for(let d=0;d<D;d++){
   if(i){const q=d-gap;if(q>=0&&prev[q]<best){best=prev[q];bi=q}if(best>=INF)continue}
   const z=(d-ideal)/14;
   cur[d]=(i?best:0)+.5*z*z+mismatch(c,s+d,L[i].e);bk[d]=bi;
  }
  from_.push(bk);prev=cur;
 }
 let d=0;for(let k=0;k<D;k++)if(prev[k]<prev[d])d=k;
 for(let i=n-1;i>=0;i--){L[i].d=s+d;d=from_[i][d]}
}
// Ставит дату одному новому шагу, не трогая остальные
function placeOne(g,c,t){
 const all=tasksOf(g),i=all.indexOf(t),T=today();
 let a=T,b=Math.max(T+1,g.end-g.buf);
 for(let k=i-1;k>=0;k--)if(all[k].d!=null){a=Math.max(a,all[k].d);break}
 for(let k=i+1;k<all.length;k++)if(all[k].d!=null){b=Math.max(a,all[k].d);break}
 let bd=a,bc=1e9;const mid=(a+b)/2;
 for(let d=a;d<=b;d++){const z=(d-mid)/14,q=.5*z*z+mismatch(c,d,t.e);if(q<bc){bc=q;bd=d}}
 t.d=bd;
}
const stageDue=s=>s.tasks.length?Math.max(...s.tasks.map(t=>t.d||0)):0;
const stageDone=s=>s.tasks.length>0&&s.tasks.every(t=>t.done!=null);
if(typeof module!='undefined')module.exports={plan,placeOne,today,iso,fmt,cday,phase,energy,tasksOf,stageDue,stageDone,PHK};

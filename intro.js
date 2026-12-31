// Заставка: звезда проходит по тропе и ярко загорается в конце. Нажатие пропускает её.
// Первый раз за день она идёт целиком, потом короче. Если в системе выключена анимация, заставки нет.
// Картинки описаны так же, как ART в scene.js. star — где звезда загорится, patch — заплатка с чистым небом
// поверх звезды, которая уже есть на картинке: [файл, x, y, ширина, высота]. tall — вертикальная картинка для телефона.
const INTRO={
 wide:{...ART,patch:['assets/sky.webp',1283,0,500,182]},
 tall:null
};
(()=>{
const box=document.getElementById('intro');if(!box)return;
const off=()=>{box.remove();document.documentElement.classList.remove('intro')};
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return off();
let again=false;try{const d=new Date().toDateString();again=localStorage['chered-intro']==d;localStorage['chered-intro']=d}catch(e){}
// Телеграм открывает окно невысоким и сразу растягивает, поэтому на телефоне сцена считается с запасом на весь экран
let V=innerWidth,H=innerHeight;const A=V/H<.8&&INTRO.tall||INTRO.wide,k=Math.max(V/A.w,Math.max(H,V<600?screen.height:0)/A.h),q=Math.min(devicePixelRatio||1,1.5,2200/(A.w*k));
const stage=document.createElement('div'),img=new Image,mk=()=>{const c=document.createElement('canvas');c.width=A.w*k*q;c.height=A.h*k*q;return c},trail=mk(),head=mk(),flash=document.createElement('i');
stage.style.cssText=`width:${A.w*k}px;height:${A.h*k}px;transform-origin:${A.star[0]*k}px ${A.star[1]*k}px`;img.alt='';img.src=A.src;stage.append(img);
let sky;if(A.patch){const[f,x,y,w,h]=A.patch;sky=new Image;sky.alt='';sky.src=f;sky.style.cssText=`left:${x*k}px;top:${y*k}px;width:${w*k}px;height:${h*k}px`;stage.append(sky)}
stage.append(trail,head);box.append(stage,flash);
// мягкое пятно света и звезда с лучами рисуются один раз, потом только копируются
const dot=(s,f)=>{const c=document.createElement('canvas');c.width=c.height=s;f(c.getContext('2d'),s/2);return c};
const glow=dot(128,(g,r)=>{const a=g.createRadialGradient(r,r,0,r,r,r);a.addColorStop(0,'rgba(255,246,222,1)');a.addColorStop(.35,'rgba(255,232,200,.5)');a.addColorStop(1,'rgba(255,214,190,0)');g.fillStyle=a;g.fillRect(0,0,r*2,r*2)});
const star=dot(512,(g,r)=>{g.globalCompositeOperation='lighter';const a=g.createRadialGradient(r,r,0,r,r,r*.62);a.addColorStop(0,'rgba(255,252,240,1)');a.addColorStop(.1,'rgba(255,246,225,.85)');a.addColorStop(.35,'rgba(255,226,196,.3)');a.addColorStop(1,'rgba(255,210,200,0)');g.fillStyle=a;g.fillRect(0,0,r*2,r*2);
 for(let i=0;i<8;i++){const l=r*(i%2?.5:.98),w=r*(i%2?.012:.022);g.save();g.translate(r,r);g.rotate(i*Math.PI/4);const b=g.createLinearGradient(0,0,l,0);b.addColorStop(0,'rgba(255,253,244,.95)');b.addColorStop(1,'rgba(255,236,214,0)');g.fillStyle=b;g.beginPath();g.moveTo(0,-w);g.lineTo(l,0);g.lineTo(0,w);g.fill();g.restore()}});
const S=A.parts.map(([d,a,b])=>{const P=document.createElementNS('http://www.w3.org/2000/svg','path');P.setAttribute('d',d);return{P,L:P.getTotalLength(),a,b}});
const at=t=>{const s=S.find(s=>t<=s.b)||S[S.length-1],u=Math.max(0,Math.min(1,(t-s.a)/(s.b-s.a))),p=s.P.getPointAtLength(s.L*u),n=S.indexOf(s);
 // у склона звезда прячется и появляется с другой стороны
 let v=1;if(n<S.length-1&&u>.94)v=(1-u)/.06;if(n&&u<.12)v=u/.12;return{x:p.x,y:p.y,v,l:s.L/(s.b-s.a)}};
const far=y=>Math.max(.07,(y-A.hz)/(A.h-A.hz)),T=trail.getContext('2d'),C=head.getContext('2d'),z=k*q;T.globalCompositeOperation='lighter';
const put=(c,im,x,y,w,o,h=w)=>{if(o<=0)return;c.globalAlpha=Math.min(1,o);c.drawImage(im,(x-w/2)*z,(y-h/2)*z,w*z,h*z)};
let cx=null,cy,done=0,end=false,t0,sp=[];
const look=(x,y,e)=>{const X=Math.max(0,Math.min(A.w*k-V,x*k-V/2)),Y=Math.max(0,Math.min(A.h*k-H,y*k-H*.55));cx=cx==null?X:cx+(X-cx)*e;cy=cy==null?Y:cy+(Y-cy)*e};
const RUN=again?1300:2400,UP=again?260:420,FLARE=again?420:700,ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const close=()=>{if(end)return;end=true;box.classList.add('out');document.documentElement.classList.remove('intro');setTimeout(off,650)};
const step=(now)=>{if(end)return;const ms=now-t0,p=ease(Math.min(1,ms/RUN));
 while(done<p){const a=at(done),w=A.wide*far(a.y)*1.2+9,o=a.v*a.l*.004/w;put(T,glow,a.x,a.y,w*1.7,1.1*o,w*1.15);put(T,glow,a.x,a.y,w*.75,1.1*o,w*.5);done+=.004}
 let a=at(p),x=a.x,y=a.y,s=70+230*Math.sqrt(far(a.y)),v=a.v;C.clearRect(0,0,head.width,head.height);
 if(ms<RUN&&v>.5&&Math.random()<.5)sp.push({x:x+(Math.random()-.5)*s*.35,y,r:(3+5*Math.random())*(.5+far(y)),b:now});
 sp=sp.filter(o=>now-o.b<900);for(const o of sp){const u=(now-o.b)/900;put(C,glow,o.x,o.y-u*26,o.r*3,(1-u)*.9)}
 const up=Math.max(0,Math.min(1,(ms-RUN)/UP)),fl=Math.max(0,Math.min(1,(ms-RUN-UP)/FLARE));
 if(up>0){const e=ease(up);x+=(A.star[0]-x)*e;y+=(A.star[1]-y)*e;s+=30*e;v=1}
 if(fl>0){const e=1-Math.pow(1-fl,3);s+=(Math.max(V,H)/k*.75)*e;if(sky)sky.style.opacity=1-e;stage.style.scale=1+.05*e;flash.style.cssText=`left:${x*k-cx}px;top:${y*k-cy}px;opacity:${fl*fl};transform:scale(${.4+e})`}
 put(C,star,x,y,s*(1+.06*Math.sin(now/90)),v);
 look(x,y,.12);stage.style.translate=`${-cx}px ${-cy}px`;
 fl>=1?close():requestAnimationFrame(step)};
box.addEventListener('click',close);addEventListener('keydown',close,{once:true});addEventListener('resize',()=>{V=innerWidth;H=innerHeight;if(A.w*k<V-1||A.h*k<H-1)close()});
const ready=Promise.all([img,sky].filter(Boolean).map(i=>i.decode())),late=setTimeout(close,3000);
ready.then(()=>{if(end)return;clearTimeout(late);setTimeout(close,6500);const a=at(0);look(a.x,a.y,1);stage.style.translate=`${-cx}px ${-cy}px`;box.classList.add('on');requestAnimationFrame(n=>{t0=n+(again?100:350);const wait=m=>m<t0?requestAnimationFrame(wait):step(m);wait(n)})}).catch(close);
})();

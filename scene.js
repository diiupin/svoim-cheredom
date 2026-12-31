// Фотография с тропой внизу страницы. p — доля пройденного пути 0..1, marks — доли, где кончаются этапы.
// parts — видимые куски тропы в координатах картинки: [линия, доля пути в начале, доля в конце].
// Между кусками тропа скрыта за склоном, поэтому свет гаснет у склона и продолжается на дальнем холме.
// hz — высота горизонта, wide — ширина тропы у нижнего края, star — центр звезды.
// Чтобы поставить другую картинку, замени файл и эти числа.
const ART={src:'assets/path.webp',w:2000,h:1125,hz:150,wide:150,star:[1533,118],parts:[
 ['M215 1130C330 1070 480 1040 640 985S900 915 1020 880S1195 815 1180 755S1070 662 1000 635S856 590 862 556S935 512 985 496',0,.8],
 ['M1588 298C1612 276 1600 262 1560 243S1488 212 1503 194S1522 180 1531 174',.8,1]]};
function scene(){
 const{w:W,h:H}=ART,blur=(id,s)=>`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
 return`<svg class="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Тропа со светом ведёт через цветущие холмы к звезде"><defs>${blur('b3',W/260)}${blur('b8',W/75)}<linearGradient id="air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbc9d6" stop-opacity=".6"/><stop offset=".45" stop-color="#fbc9d6" stop-opacity=".32"/><stop offset="1" stop-color="#fbc9d6" stop-opacity="0"/></linearGradient></defs><image href="${ART.src}" width="${W}" height="${H}"/><rect width="${W}" height="${H*.3}" fill="url(#air)" style="mix-blend-mode:screen"/><g id="trail"></g></svg>`}
// Свет ложится режимами наложения, чтобы под ним оставались видны тропа и цветы.
function drawTrail(svg,p,marks){
 const S=ART.parts.map(([d,a,b])=>{const P=document.createElementNS('http://www.w3.org/2000/svg','path');P.setAttribute('d',d);return{P,L:P.getTotalLength(),a,b}});
 const on=(s,t)=>s.P.getPointAtLength(s.L*Math.max(0,Math.min(1,(t-s.a)/(s.b-s.a)))),pt=t=>on(S.find(s=>t<=s.b)||S[S.length-1],t);
 const far=y=>Math.max(.07,(y-ART.hz)/(ART.h-ART.hz)),N=90;
 const rib=k=>S.filter(s=>p>s.a).map(s=>{const l=[],r=[],e=Math.min(p,s.b),o=(s.b-s.a)*.01;for(let i=0;i<=N;i++){const t=s.a+(e-s.a)*i/N,q=on(s,t),u=on(s,t-o),v=on(s,t+o),dx=v.x-u.x,dy=v.y-u.y,m=Math.hypot(dx,dy)||1,h=ART.wide*far(q.y)*k/2,x=dy/m*h,y=dx/m*h*.6;l.push((q.x-x).toFixed(1)+' '+(q.y+y).toFixed(1));r.unshift((q.x+x).toFixed(1)+' '+(q.y-y).toFixed(1))}return'M'+l.concat(r).join('L')+'Z'}).join('');
 const lay=(k,f,o,b,m)=>`<path d="${rib(k)}" fill="${f}" opacity="${o}" filter="url(#${b})" style="mix-blend-mode:${m}"/>`,z=y=>2*(.5+.7*far(y)),c=(q,r,f,o,b)=>`<circle cx="${q.x}" cy="${q.y}" r="${r}" fill="${f}" opacity="${o}"${b?` filter="url(#${b})"`:''}/>`;
 const m=pt(p),s=z(m.y),st={x:ART.star[0],y:ART.star[1]};
 svg.querySelector('#trail').innerHTML=(p>0?lay(2,'#ffd9a0',.6,'b8','soft-light')+lay(1.1,'#ffe6c2',.5,'b8','screen')+lay(.55,'#fff6dc',.75,'b3','screen'):'')
 +marks.map(t=>{const q=pt(t),k=z(q.y),d=p>=t-1e-6;return c(q,(d?13:9)*k,d?'#ffe7b0':'#fff',d?.8:.5,'b3')+c(q,4*k,d?'#fffdf0':'#fdeef1',1)}).join('')
 +(p>=1?c(st,90,'#fff2e0',.75,'b8')+c(st,30,'#fffef6',.9,'b3'):'')
 +c(m,34*s,'#ffe4cb',.85,'b8')+c(m,14*s,'#fff3cf',1,'b3')+c(m,6.5*s,'#fffef6',1);
}

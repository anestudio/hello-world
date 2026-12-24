// Colours, logo, pattern and illustrations. Everything here returns SVG text.
const C = { night:'#1B2559', dawn:'#F47B50', sky:'#C9DCFA', blush:'#FBD0BE', white:'#FFFFFF', deep:'#111838', mid:'#34438A' };
const W = require('./wordmark.json');
const ARCH = 'M0,112 V50 C0,24 25,11 50,0 C75,11 100,24 100,50 V112 Z';
const ROAD = 'M10,112 C14,92 66,93 64,79 C62,69 45,69 48.6,57 L51.4,57 C52,66 84,65 86,80 C88,97 56,97 56,112 Z';
const mark = (a,r,s) => `<path d="${ARCH}" fill="${a}"/><circle cx="50" cy="39" r="12.5" fill="${s}"/><path d="${ROAD}" fill="${r}"/>`;
const word = (k,x,y,h,fill,right) => { const w=W[k], s=h/w.h; return { w:w.w*s, svg:`<path fill="${fill}" transform="translate(${(right?x-w.w*s:x)-w.x*s},${y-w.y*s}) scale(${s})" d="${w.d}"/>` }; };
const wide = (k,x,y,width,fill) => { const w=W[k], s=width/w.w; return { h:w.h*s, svg:`<path fill="${fill}" transform="translate(${x-w.x*s},${y-w.y*s}) scale(${s})" d="${w.d}"/>` }; };
const V = { color:[C.night,C.white,C.dawn,C.night], reverse:[C.white,C.night,C.dawn,C.white], black:['#000','#fff','#fff','#000'], white:['#fff','HOLE','HOLE','#fff'] };
function markV(v){ const [a,r,s]=V[v];
  if(v==='white'||v==='black') return `<path fill-rule="evenodd" fill="${a}" d="${ARCH} M37.5,39 a12.5,12.5 0 1,0 25,0 a12.5,12.5 0 1,0 -25,0 Z ${ROAD}"/>`;
  return mark(a,r,s); }
const svg=(w,h,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${+w.toFixed(1)} ${+h.toFixed(1)}">${b}</svg>`;
const logoMark = v => svg(100,112,markV(v));
const DESC=30; // tallest the Arabic second line may get, so a short one does not outgrow the name
const fit=(k,width,max)=>Math.min(width,W[k].w*max/W[k].h);
function logoH(v){ // mark on the right, names on its left
  const ink=V[v][3], AH=53, dw=Math.max(W.ar.w*AH/W.ar.h,126), sw=fit('desc',dw,DESC);
  const d=wide('desc',0,0,sw,ink), f=wide('fr',0,0,dw,ink), gap=(112-AH-d.h-f.h)/2;
  return svg(dw+122,112,word('ar',dw,0,AH,ink,true).svg+wide('desc',dw-sw,AH+gap,sw,ink).svg+wide('fr',0,112-f.h,dw,ink).svg+`<g transform="translate(${dw+22},0)">${markV(v)}</g>`); }
function logoV(v){ const ink=V[v][3], w=150, AH=54, aw=W.ar.w*AH/W.ar.h, sw=fit('desc',w,DESC);
  const d=wide('desc',(w-sw)/2,130+AH+11,sw,ink), y=130+AH+11+d.h+12, f=wide('fr',0,y,w,ink);
  return svg(w,y+f.h,`<g transform="translate(25,0)">${markV(v)}</g>`+word('ar',(w-aw)/2,130,AH,ink).svg+d.svg+f.svg); }
let n=0;
const pattern=(col,op=1,s=1)=>{const id='p'+(++n);return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="position:absolute;inset:0"><defs><pattern id="${id}" width="100" height="112" patternUnits="userSpaceOnUse" patternTransform="scale(${s})"><g fill="none" stroke="${col}" stroke-width="2.5" opacity="${op}"><path d="M0,112 V50 C0,24 25,11 50,0 C75,11 100,24 100,50 V112"/><path d="M18,112 V58 C18,40 34,30 50,22 C66,30 82,40 82,58 V112"/><path d="M36,112 V68 C36,58 43,51 50,46 C57,51 64,58 64,68 V112"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;};

const BIG='M0,900 V400 C0,190 200,90 400,0 C600,90 800,190 800,400 V900 Z';
function scene(k){ const id='s'+(++n); const g=(a,b)=>`<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const S=SC[k](); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 900" preserveAspectRatio="xMidYMax slice"><defs><clipPath id="${id}"><path d="${BIG}"/></clipPath>${g(...S[0])}</defs><g clip-path="url(#${id})"><rect width="800" height="900" fill="url(#${id}g)"/>${S[1]}</g></svg>`; }
const minaret=(x,b,h,c,sh)=>`<g transform="translate(${x},${b})"><path fill="${c}" d="M-20,0 V${-h*.55} H20 V0Z M-28,${-h*.55} h56 v-14 h-56Z M-14,${-h*.55-14} V${-h*.82} H14 V${-h*.55-14}Z M-21,${-h*.82} h42 v-11 h-42Z M-9,${-h*.82-11} V${-h*.93} C-9,${-h*.96} -3,${-h*.98} 0,${-h} C3,${-h*.98} 9,${-h*.96} 9,${-h*.93} V${-h*.82-11}Z"/><path fill="${sh}" d="M4,0 V${-h*.55} H20 V0Z M4,${-h*.55-14} V${-h*.82} H14 V${-h*.55-14}Z"/></g>`;
const arcade=(y,h,w,c,hole)=>{let o=`<rect x="0" y="${y}" width="800" height="${h}" fill="${c}"/>`;for(let x=w*.14;x<800;x+=w)o+=`<path fill="${hole}" transform="translate(${x},${y+h*.2}) scale(${w*.72/100},${h*.8/112})" d="${ARCH}"/>`;return o;};
const SC={
 umrah:()=>[['#7F9BDD','#FBD0BE'],
  `<circle cx="400" cy="400" r="215" fill="#FDE4D8"/><circle cx="400" cy="400" r="150" fill="${C.dawn}"/>`+
  minaret(95,640,450,'#5A6BB0','#4A5A9F')+minaret(705,640,450,'#5A6BB0','#4A5A9F')+
  arcade(560,120,80,'#E9EFFC','#A9BDE8')+`<rect y="548" width="800" height="14" fill="#fff"/>`+
  `<path d="M0,680 H800 V900 H0Z" fill="#F4F7FE"/><ellipse cx="400" cy="800" rx="360" ry="62" fill="none" stroke="#C9DCFA" stroke-width="10"/><ellipse cx="400" cy="800" rx="480" ry="100" fill="none" stroke="#DCE7FB" stroke-width="10"/>`+
  `<path d="M275,775 L545,775 L690,828 L400,828Z" fill="#B9C9EC"/>`+
  `<path d="M265,440 L455,462 V812 L265,770Z" fill="#1A1C26"/><path d="M455,462 L560,440 V770 L455,812Z" fill="#0D0E15"/><path d="M265,440 L370,424 L560,440 L455,462Z" fill="#343849"/>`+
  `<path d="M265,520 L455,546 V582 L265,553Z" fill="#E2AE4A"/><path d="M455,546 L560,520 V553 L455,582Z" fill="#B98630"/>`+
  `<path d="M376,640 L426,649 V790 L376,779Z" fill="#E2AE4A"/><path d="M384,650 L418,656 V778 L384,770Z" fill="#C6923A"/>`+
  `<path d="M265,757 L455,798 V812 L265,770Z M455,798 L560,757 V770 L455,812Z" fill="#E9EFFC"/>`],
 hajj:()=>[['#F47B50','#FCD9C9'],
  `<circle cx="560" cy="330" r="95" fill="#FFF1EA"/>`+
  `<path d="M0,560 C120,500 180,470 260,480 C330,390 380,330 450,322 C520,330 560,420 620,470 C690,480 740,520 800,540 V900 H0Z" fill="#A9506B"/><path d="M450,322 C520,330 560,420 620,470 C690,480 740,520 800,540 V900 H520 C560,700 420,520 450,322Z" fill="#8C3F63"/>`+
  `<path d="M438,322 V262 H462 V322Z" fill="#fff"/><path d="M452,322 V262 H462 V322Z" fill="#E7D3DB"/>`+
  `<path d="M0,650 C200,600 520,610 800,640 V900 H0Z" fill="#6A3560"/>`+
  [[688,.6],[752,.85],[838,1.15]].map(([y,s],r)=>{let o='';for(let x=-60+(r%2)*86*s;x<880;x+=172*s)o+=`<g transform="translate(${x},${y}) scale(${s})"><path d="M0,60 V8 C40,-6 62,-30 70,-60 C78,-30 100,-6 140,8 V60Z" fill="#fff"/><path d="M70,-60 C78,-30 100,-6 140,8 V60 H104 C104,10 84,-20 70,-60Z" fill="#DDE6F8"/><path d="M50,60 C52,36 62,24 70,14 C78,24 88,36 90,60Z" fill="${C.night}"/></g>`;return o;}).join('')+`<path d="M0,872 H800 V900 H0Z" fill="${C.night}"/>`],
 trip:()=>[['#FBD0BE','#FFF3EC'],
  `<circle cx="250" cy="380" r="110" fill="${C.dawn}"/>`+
  `<path d="M420,560 L450,380 L490,330 L520,250 L560,235 L585,330 L625,360 L660,470 L720,500 L800,540 V640 H420Z" fill="#8C97CC"/><path d="M560,235 L585,330 L625,360 L660,470 L720,500 L800,540 V640 H600 C610,500 570,380 560,235Z" fill="#6E7BBA"/>`+
  `<path d="M0,560 L40,470 L80,440 L105,360 L140,372 L170,470 L230,530 L300,570 V640 H0Z" fill="#A6B0DB"/>`+
  `<path d="M0,620 C180,540 330,560 470,620 C600,670 700,640 800,590 V900 H0Z" fill="#F9A27F"/><path d="M470,620 C600,670 700,640 800,590 V900 H380 C560,790 540,690 470,620Z" fill="#EE8E68"/>`+
  `<path d="M0,730 C200,650 380,700 520,760 C640,806 730,790 800,760 V900 H0Z" fill="${C.dawn}"/><path d="M0,730 C130,678 250,682 350,706 C250,740 330,830 180,900 H0Z" fill="#DB6238"/>`+
  [[250,0],[355,14],[460,30]].map(([x,y])=>`<g transform="translate(${x},${620+y}) scale(1.05)" fill="${C.night}"><path d="M0,78 L4,38 C-2,30 2,18 14,18 C18,6 28,2 34,14 C40,20 46,20 52,22 C58,14 56,-2 62,-8 L76,-6 L75,0 L67,2 C66,18 66,34 54,40 L56,78 H51 L46,46 L16,46 L8,78Z"/><path d="M22,14 C20,-6 24,-20 32,-22 C40,-18 40,0 40,16Z" fill="#fff"/><circle cx="32" cy="-25" r="7"/></g>`).join('')],
 visa:()=>[['#C9DCFA','#EDF3FE'],
  `<circle cx="600" cy="330" r="80" fill="${C.dawn}"/><g fill="#fff"><path d="M60,440 a40,40 0 0 1 70,-26 a52,52 0 0 1 96,12 a34,34 0 0 1 14,64 H80 a30,30 0 0 1 -20,-50Z"/><path d="M560,560 a34,34 0 0 1 60,-22 a46,46 0 0 1 84,10 a30,30 0 0 1 10,56 H580 a28,28 0 0 1 -20,-44Z"/></g>`+
  `<path d="M120,900 C200,700 420,640 600,350" fill="none" stroke="${C.night}" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round"/>`+
  `<g transform="rotate(8 400 700)"><rect x="330" y="500" width="250" height="420" rx="10" fill="#fff"/><path d="M330,560 H580 V566 H330Z" fill="${C.dawn}"/><g fill="#C9DCFA"><rect x="356" y="524" width="90" height="16" rx="8"/><rect x="500" y="524" width="54" height="16" rx="8"/></g></g>`+
  `<g transform="rotate(-7 400 740)"><path d="M218,566 h330 a22,22 0 0 1 22,22 V960 H218Z" fill="#111838" opacity=".22"/><path d="M200,550 h330 a22,22 0 0 1 22,22 V960 H200Z" fill="${C.night}"/><path d="M200,550 h26 V960 h-26Z" fill="#111838"/><g fill="none" stroke="${C.blush}" stroke-width="7"><circle cx="388" cy="720" r="78"/><ellipse cx="388" cy="720" rx="34" ry="78"/><path d="M310,720 H466 M322,680 H454 M322,760 H454"/></g><rect x="318" y="596" width="140" height="13" rx="6" fill="${C.blush}"/></g>`],
 eid:()=>[['#34438A','#F6A488'],
  `<path d="M400,190 a150,150 0 1 0 120,240 a125,125 0 1 1 -120,-240Z" fill="#FFF1EA"/>`+
  [[180,360,5],[620,300,7],[660,470,5],[250,250,4],[560,520,4],[140,500,6]].map(([x,y,r])=>`<path fill="#fff" transform="translate(${x},${y}) scale(${r/4})" d="M0,-9 L2.4,-2.4 L9,0 L2.4,2.4 L0,9 L-2.4,2.4 L-9,0 L-2.4,-2.4Z"/>`).join('')+
  `<path d="M0,700 H120 V640 C120,590 170,570 200,540 C230,570 280,590 280,640 V700 H330 V610 C330,530 390,500 420,450 C450,500 510,530 510,610 V700 H560 V655 C560,610 600,595 630,565 C660,595 700,610 700,655 V700 H800 V900 H0Z" fill="${C.mid}"/>`+
  minaret(60,760,430,C.mid,'#2A3878')+minaret(752,760,400,C.mid,'#2A3878')+
  `<path d="M0,770 C160,730 300,740 420,770 C560,804 690,790 800,760 V900 H0Z" fill="${C.night}"/>`+[90,180,300,420,520,650,730].map((x,i)=>`<path fill="${i%2?C.dawn:'#FCD9C9'}" transform="translate(${x},${800+(i%3)*18}) scale(.26)" d="${ARCH}"/>`).join('')]
};
module.exports={C,W,ARCH,ROAD,logoMark,logoH,logoV,pattern,scene};

// reveal on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
// typing roles
let roles=['Programmer','Ad Designer','Marketer','Video Editor','Gamer'];
// the English prefix takes the article the current role needs ("I'm an Ad Designer"); Arabic keeps "أنا"
const imEl=document.getElementById('im');
const ROLE_ART=['a','an','a','a','a'];
function syncIm(){if(document.documentElement.lang==='ar')return;const v="I'm "+(ROLE_ART[ri]||'a');if(imEl&&imEl.textContent!==v)imEl.textContent=v}
let ri=0,ci=0,del=false;const out=document.getElementById('role');
(function tick(){const w=roles[ri];ci+=del?-1:1;out.textContent=w.slice(0,ci);syncIm();
 let t=del?45:95;if(!del&&ci===w.length){del=true;t=1400}else if(del&&ci===0){del=false;ri=(ri+1)%roles.length;t=300}
 setTimeout(tick,t)})();
// cursor glow
const g=document.getElementById('glow');
addEventListener('pointermove',e=>{g.style.transform=`translate(${e.clientX-280}px,${e.clientY-280}px)`});
// card tilt + spotlight
document.querySelectorAll('.tilt').forEach(c=>{
 c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');
  c.style.transform=`perspective(800px) rotateX(${(.5-y/r.height)*6}deg) rotateY(${(x/r.width-.5)*6}deg)`});
 c.addEventListener('pointerleave',()=>{c.style.transform=''});
});
// particles
let PC='#C6FF34',PR='198,255,52';
function readTheme(){const s=getComputedStyle(document.documentElement);PC=s.getPropertyValue('--lime').trim()||PC;PR=s.getPropertyValue('--rgb').trim()||PR}
const cv=document.getElementById('bg'),cx=cv.getContext('2d');let W,H,P=[];
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight;P=Array.from({length:Math.min(70,W/18|0)},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3}))}
rs();addEventListener('resize',rs);
(function draw(){cx.clearRect(0,0,W,H);
 for(const p of P){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;cx.fillStyle=PC;cx.fillRect(p.x,p.y,2,2)}
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);
  if(d<130){cx.strokeStyle=`rgba(${PR},${.16*(1-d/130)})`;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}
 requestAnimationFrame(draw)})();
document.getElementById('y').textContent=new Date().getFullYear();
if(location.search.includes('static')){document.documentElement.classList.add('static');document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'))}

// ---- theme + language ----
const I18N={"en": {"nav_about": "About", "nav_skills": "Skills", "nav_contact": "Contact", "theme": "Theme", "avail": "AVAILABLE FOR PROJECTS", "h1a": "YOSEIF", "h1b": "TEKA", "im": "I'm a", "lead": "I build things, design ads and grow brands. Learning by doing, shipping real projects.", "hi": "Say hi", "k1": "About", "h2a": "Hands-on, curious, always building.", "a1": "I'm Yoseif, known online as TEKA. I'm a business information systems student in Egypt, aiming at programming and AI.", "a2": "I design ads, work in marketing and edit video. I learn by doing, so every skill here comes from real practice.", "k2": "What I do", "s1t": "Programming", "s1p": "Apps, websites and desktop applications. Web basics and AI tools. Growing project by project.", "s2t": "Ad Design", "s2p": "Bold, clean visuals for social media and campaigns.", "s3t": "Marketing", "s3p": "Social media management and content that gets attention.", "s4t": "Video Editing", "s4p": "Promo videos, reels and cinematic edits.", "s5t": "Data &amp; Computers", "s5p": "Data entry, data analysis and solid everyday computer skills.", "s6t": "Gaming", "s6p": "A real love for games, hardware and tech.", "nav_work": "Projects", "k3": "Projects", "p1t": "Noor", "p1p": "Prayer times, a tasbih counter, adhkar and a Ramadan countdown, as a web app and an Android app.", "p1c1": "Web app", "p1c2": "Android", "p1a": "Open Noor", "p2t": "Sweda", "p2p": "A clothing label I run with a friend. The site shows the products with shots you can spin 360 degrees.", "p2c1": "Website", "p2c2": "360 product shots", "p2a": "Open Sweda", "p3t": "TEKA DEV", "p3p": "My programming page: Python tips and an Arabic Python course, recorded episode by episode.", "p3c1": "TikTok", "p3c2": "Instagram", "p3a": "Watch on TikTok", "p4t": "This site", "p4p": "The page you are on: hand-built HTML, CSS and JavaScript, with English and Arabic and a colour switch.", "p4c1": "HTML, CSS, JS", "p4a": "You are here", "p5t": "Teka Glass", "p5p": "An interactive version of this portfolio: a glass card that flips when you tap it, with the work inside.", "p5c1": "Interactive", "p5a": "Open Teka Glass", "k4": "Contact", "big": "LET'S BUILD<br>SOMETHING.", "tg": "Message me on WhatsApp", "foot": "YOSEIF TEKA"}, "ar": {"nav_about": "نبذة", "nav_skills": "مهاراتي", "nav_contact": "تواصل", "theme": "الألوان", "avail": "متاح لمشاريع جديدة", "h1a": "يوسف", "h1b": "تيكا", "im": "أنا", "lead": "بعمل حاجات من الصفر، وبصمم إعلانات، وبكبّر البراندات. بتعلم بالتجربة وبنفذ مشاريع حقيقية.", "hi": "قول أهلاً", "k1": "نبذة عني", "h2a": "بجرّب بإيدي، فضولي، ودايمًا ببني حاجة.", "a1": "أنا يوسف، معروف أونلاين باسم TEKA. طالب نظم معلومات الأعمال في مصر، وهدفي البرمجة والذكاء الاصطناعي.", "a2": "بصمم إعلانات، وبشتغل في التسويق، وبعمل مونتاج فيديو. بتعلم بالتجربة، فكل مهارة هنا جاية من تطبيق حقيقي.", "k2": "بعمل إيه", "nav_work": "مشاريعي", "k3": "مشاريعي", "p1t": "نور", "p1p": "مواقيت الصلاة وسبحة وأذكار وعدّاد لرمضان، كويب آب وتطبيق أندرويد.", "p1c1": "ويب آب", "p1c2": "أندرويد", "p1a": "افتح نور", "p2t": "سويدا", "p2p": "براند ملابس بشتغل عليه مع صاحبي، والموقع بيعرض المنتجات بصور بتلف 360 درجة.", "p2c1": "موقع", "p2c2": "صور 360 درجة", "p2a": "افتح سويدا", "p3t": "TEKA DEV", "p3p": "صفحتي للبرمجة: نصائح بايثون وكورس بايثون بالعربي، حلقة ورا حلقة.", "p3c1": "تيك توك", "p3c2": "إنستجرام", "p3a": "اتفرج على تيك توك", "p4t": "الموقع ده", "p4p": "الصفحة اللي إنت عليها: HTML وCSS وJavaScript بإيدي، فيها عربي وإنجليزي وزرار للألوان.", "p4c1": "HTML, CSS, JS", "p4a": "إنت هنا", "p5t": "تيكا جلاس", "p5p": "نسخة تفاعلية من البورتفوليو: كارت زجاجي بيتقلب لما تدوس عليه، والشغل جواه.", "p5c1": "تفاعلي", "p5a": "افتح تيكا جلاس", "k4": "تواصل", "big": "يلا نبني<br>حاجة.", "tg": "كلمني على واتساب", "foot": "يوسف تيكا", "s1t": "برمجة", "s1p": "تطبيقات ومواقع وبرامج ديسكتوب. أساسيات الويب وأدوات الذكاء الاصطناعي. بكبر مشروع بعد مشروع.", "s2t": "تصميم إعلانات", "s2p": "تصميمات جريئة ونظيفة للسوشيال ميديا والحملات.", "s3t": "تسويق", "s3p": "إدارة سوشيال ميديا ومحتوى بيشد الانتباه.", "s4t": "مونتاج فيديو", "s4p": "فيديوهات ترويجية وريلز ومونتاج سينمائي.", "s5t": "بيانات وكمبيوتر", "s5p": "إدخال بيانات وتحليلها ومهارات كمبيوتر قوية في الاستخدام اليومي.", "s6t": "جيمنج", "s6p": "حب حقيقي للألعاب والهاردوير والتقنية."}};
const ROLES={en:['Programmer','Ad Designer','Marketer','Video Editor','Gamer'],ar:['مبرمج','مصمم إعلانات','مسوّق','محرر فيديو','جيمر']};
const BADGE={en:"OPEN TO WORK \u2022 LET'S BUILD \u2022 OPEN TO WORK \u2022 ",ar:"\u0645\u062a\u0627\u062d \u0644\u0644\u0639\u0645\u0644 \u2022 \u064a\u0644\u0627 \u0646\u0628\u0646\u064a \u2022 \u0645\u062a\u0627\u062d \u0644\u0644\u0639\u0645\u0644 \u2022 "};
const MARQ={en:['PROGRAMMING','AD DESIGN','MARKETING','VIDEO EDITING','GAMING','AI TOOLS'],ar:['برمجة','تصميم إعلانات','تسويق','مونتاج فيديو','جيمنج','أدوات الذكاء الاصطناعي']};
const root=document.documentElement;
const store={get(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
function setTheme(t){root.setAttribute('data-theme',t);store.set('teka-theme',t);
 document.querySelector('meta[name=theme-color]').setAttribute('content','#000000');readTheme()}
function setLang(l){root.lang=l;root.dir=l==='ar'?'rtl':'ltr';store.set('teka-lang',l);
 document.querySelectorAll('[data-i]').forEach(el=>{const v=I18N[l][el.dataset.i];if(v!=null)el.innerHTML=v});
 roles=ROLES[l];ri=0;ci=0;del=false;syncIm();
 document.querySelectorAll('.track').forEach(t=>{const sp=t.querySelectorAll('span');sp.forEach((s,i)=>{s.textContent=MARQ[l][i%MARQ[l].length]})});
 document.title=l==='ar'?'يوسف تيكا | بورتفوليو':'YOSEIF TEKA | Portfolio';
 document.getElementById('langBtn').textContent=l==='ar'?'AR | English':'EN | عربي';
 document.getElementById('themeBtn').setAttribute('aria-label',l==='ar'?'غيّر الألوان':'Switch theme');
 document.getElementById('langBtn').setAttribute('aria-label',l==='ar'?'Switch to English':'التبديل للعربي')}
document.getElementById('themeBtn').addEventListener('click',()=>setTheme(root.dataset.theme==='violet'?'lime':'violet'));
document.getElementById('langBtn').addEventListener('click',()=>setLang(root.lang==='ar'?'en':'ar'));
const qs=new URLSearchParams(location.search);
setTheme((qs.get('theme')||store.get('teka-theme','lime'))==='violet'?'violet':'lime');
setLang((qs.get('lang')||store.get('teka-lang','en'))==='ar'?'ar':'en');

// ---- polish: scroll progress bar + nav shadow + count-up stats ----
(function(){
 const bar=document.createElement('div');bar.id='prog';document.body.appendChild(bar);
 const nav=document.querySelector('.nav');
 function onScroll(){const h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';nav.style.boxShadow=scrollY>30?'0 10px 30px -18px rgba(0,0,0,.6)':'none'}
 addEventListener('scroll',onScroll,{passive:true});onScroll();
 document.querySelectorAll('.stat b').forEach(b=>{
  const m=b.textContent.trim().match(/^(\d+)(\D*)$/);if(!m)return;
  const end=+m[1],suf=m[2];let done=false;
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!done){done=true;o.disconnect();const t0=performance.now();
   (function step(t){const p=Math.min(1,(t-t0)/1000);b.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(step)})(t0)}},{threshold:.6}).observe(b);
 });
})();


// ---- Ramadan bulb string along the top edge: wavy wire, filament bulbs ----
(function(){
 const box=document.getElementById('lights'); if(!box) return;
 const C=[['#7F3AED','127,58,237'],['#C6FF34','198,255,52'],['#FF3B5C','255,59,92']];
 // hand-set, slightly crooked hanging heights (px below the top edge)
 const Y=[5,11,17,12,6,10,16,21,15,8,4,11,18,13,7,12,17,9];
 function build(){
  const W=Math.max(320,box.clientWidth||innerWidth);
  const n=W<520?13:18, pad=Math.max(14,W*0.025), step=(W-pad*2)/(n-1);
  const pts=[];
  for(let i=0;i<n;i++){
   const x=pad+i*step, jitter=(i%4===1)?1.5:(i%4===3?-1.5:0);
   pts.push([x, Y[i%Y.length]+jitter]);
  }
  let d='M'+pts[0][0].toFixed(1)+','+pts[0][1].toFixed(1);
  for(let i=0;i<pts.length-1;i++){
   const a=pts[i], b=pts[i+1];
   const cx=(a[0]+b[0])/2, cy=Math.max(a[1],b[1])+Math.min(13,step*0.55);
   d+=' Q'+cx.toFixed(1)+','+cy.toFixed(1)+' '+b[0].toFixed(1)+','+b[1].toFixed(1);
  }
  let svg='<svg viewBox="0 0 '+W.toFixed(0)+' 56" preserveAspectRatio="none" aria-hidden="true"><defs>';
  C.forEach((c,i)=>{svg+='<radialGradient id="lh'+i+'">'
   +'<stop offset="0" stop-color="#fff8ea" stop-opacity=".5"/>'
   +'<stop offset=".22" stop-color="'+c[0]+'" stop-opacity=".42"/>'
   +'<stop offset=".55" stop-color="'+c[0]+'" stop-opacity=".13"/>'
   +'<stop offset="1" stop-color="'+c[0]+'" stop-opacity="0"/></radialGradient>'});
  svg+='</defs><path d="'+d+'" fill="none" stroke="#1f1f1f" stroke-width="2" stroke-linecap="round"/>';
  pts.forEach((p,i)=>{
   const c=C[i%3], x=p[0].toFixed(1), cyb=(p[1]+18).toFixed(1);
   const warm=.86+((i*37)%11)/70;              // per-bulb brightness, 0.86 .. 1.0
   const dur=(1.9+((i*53)%9)/9).toFixed(2);    // 1.9s .. 2.8s, never faster than ~1 flash/s
   const cls=(i%4===1)?'lit st':((i%4===3)?'lit fs':'lit');
   const rb=(5.2+((i*29)%5)/12).toFixed(2);    // glass size, 5.2 .. 5.55
   const rc=(2.1+((i*17)%4)/7).toFixed(2);     // filament core
   const hx=(p[0]-rb*0.36).toFixed(1), hy=(p[1]+18-rb*0.42).toFixed(1);
   svg+='<g class="'+cls+'" style="--d:'+(i*0.23).toFixed(2)+'s;--t:'+dur+'s;--b:'+warm.toFixed(2)+'">'
      + '<circle cx="'+x+'" cy="'+cyb+'" r="'+(+rb+7.6).toFixed(1)+'" fill="url(#lh'+(i%3)+')"/>'
      + '<rect x="'+(p[0]-2.5).toFixed(1)+'" y="'+(p[1]+4).toFixed(1)+'" width="5" height="8" rx="1.5" fill="#0c0c0c"/>'
      + '<circle cx="'+x+'" cy="'+cyb+'" r="'+rb+'" fill="'+c[0]+'" fill-opacity=".9" stroke="#ffffff" stroke-opacity=".24" stroke-width=".7"/>'
      + '<circle class="core" cx="'+x+'" cy="'+(p[1]+17.6).toFixed(1)+'" r="'+rc+'" fill="#fffdf5" opacity=".9"/>'
      + '<circle cx="'+hx+'" cy="'+hy+'" r="'+(rc*0.5).toFixed(2)+'" fill="#ffffff" opacity=".5"/>'
      + '</g>';
  });
  svg+='</svg>';
  box.innerHTML=svg;
 }
 build(); addEventListener('resize',build);
})();

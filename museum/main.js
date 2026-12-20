import * as THREE from 'three';

// v5 — six panels (REZOLA + TEKA GLASS added), auto tour, WebAudio ambience,
// share + QR, Arabic/English toggle. Brighter photographic gallery, real photos,
// no arches/halo rings; coffered ceiling + wall moulding instead.
// electric blue + lime only as restrained accent light.
const BLUE = 0x136cfc, LIME = 0xc4f84b, WHITE = 0xeaf4fd;
const BG = 0x121a28, WARM = 0xffe3c2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(pointer: coarse)').matches || innerWidth < 760;

const PROJECTS = [
  { id:'noor', accent:0x8fbba6, title:'NOOR', sub:'Islamic companion app', subAr:'رفيقك الإسلامي', img:'https://tekadev.dev/1-noor.jpg', side:-1, z:-16,
    descAr:'رفيق إسلامي هادي على الويب: سبحة رقمية وأذكار يومية ومواقيت صلاة وعدّاد لرمضان — معمول عشان يتفتح كل يوم.', desc:'A calm Islamic companion on the web: digital tasbih, daily adhkar, prayer times and a Ramadan countdown — built to be opened every day.',
    links:[['Open NOOR','https://tekadev.dev/noor']] },
  { id:'sweda', accent:0xc4f84b, title:'SWEDA', sub:'Clothing brand', subAr:'براند ملابس', img:'https://tekadev.dev/2-sweda.jpg', side:1, z:-30,
    descAr:'سويدا كولكشن — موقع براند ملابس القطع فيه بتلف 360 درجة عشان تشوفها من كل زاوية.', desc:'Sweda Collection — a clothing brand site where pieces can be viewed spinning a full 360 degrees, so you see the garment from every angle.',
    links:[['Open SWEDA','https://tekadev.dev/sweda-site/']] },
  { id:'teka-dev', accent:0x136cfc, title:'TEKA DEV', sub:'Programming content', subAr:'محتوى برمجة', img:'https://tekadev.dev/3-tiktok.jpg', side:-1, z:-44,
    descAr:'برمجة متشرحة بالمصري من الصفر: نصايح بايثون وكورس بايثون بالعربي خطوة بخطوة، فيديو قصير ورا فيديو.', desc:'Programming explained in Egyptian Arabic, from zero: Python tips and a step-by-step Arabic Python course, one short video at a time.',
    links:[['Watch on TikTok','https://www.tiktok.com/@inla']] },
  { id:'rezola', accent:0xc4f84b, title:'REZOLA', sub:'Dart app', subAr:'تطبيق دارت', img:'', side:1, z:-58,
    descAr:'ريزولا — تطبيق مبني بلغة دارت، من مشاريع تيكا على جيتهاب. افتح الريبو وشوف الكود بنفسك.',
    desc:'Rezola — an app built with Dart, one of Teka\'s projects on GitHub. Open the repo and see the code yourself.',
    links:[['Open on GitHub','https://github.com/tekaceo/rezola-app']] },
  { id:'teka-glass', accent:0x00ebd4, title:'TEKA GLASS', sub:'Glass portfolio', subAr:'بورتفوليو زجاجي', img:'https://tekadev.dev/5-glass.jpg', side:-1, z:-72,
    descAr:'تيكا جلاس — نسخة بورتفوليو تفاعلية بستايل زجاجي، بيعرّف فيها بنفسه وبمشاريعه بصدق وهو بيتعلم.',
    desc:'Teka Glass — an interactive glass-style portfolio where Teka introduces himself and his projects honestly, as he learns.',
    links:[['Open TEKA GLASS','https://tekadev.dev/teka-glass/']] },
  { id:'contact', accent:0x136cfc, title:'CONTACT', sub:'Say hello', subAr:'قول أهلاً', img:'https://tekadev.dev/4-photo.jpg', side:1, z:-86, portrait:true,
    descAr:'هتلاقي تيكا على تيك توك وإنستجرام وجيتهاب — أو كلّمه من موقعه، هناك هتلاقي التواصل واتساب.', desc:'Find Teka on TikTok, Instagram and GitHub — or reach him through his site, where the WhatsApp contact lives.',
    links:[['TikTok','https://www.tiktok.com/@inla'],
           ['Instagram','https://instagram.com/tekaadev'],
           ['GitHub','https://github.com/tekaceo'],
           ['WhatsApp via tekadev.dev','https://tekadev.dev/']] },
];

const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference:'high-performance' });
} catch (e) {
  document.getElementById('fallback').hidden = false;
  throw e;
}
const webgl2 = !!renderer.capabilities.isWebGL2;
const lowEnd = isMobile || !webgl2 || (navigator.hardwareConcurrency || 8) <= 4;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.58;
renderer.outputColorSpace = THREE.SRGBColorSpace;
if (!lowEnd) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(BG);
scene.fog = new THREE.FogExp2(BG, 0.0095);

const camera = new THREE.PerspectiveCamera(55, innerWidth/innerHeight, 0.1, 220);
const START_Z = 10, END_Z = -92;
camera.position.set(0, 2.1, START_Z);

// ---------- environment reflections (image-based light, no external HDR) ----------
if (!lowEnd) {
  try {
    const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  } catch (e) { /* reflections are an enhancement, not a requirement */ }
}

// ---------- procedural textures (canvas-generated, no external assets) ----------
function canvasTex(size, draw, rx=1, ry=1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const rnd = (a,b)=>a+Math.random()*(b-a);

// dark plaster / concrete wall with panel seams
const wallTex = canvasTex(512, (g,s)=>{
  g.fillStyle = '#424f63'; g.fillRect(0,0,s,s);
  for (let i=0;i<9000;i++){
    const v = rnd(-14,14)|0;
    g.fillStyle = `rgba(${66+v},${79+v},${99+v},0.5)`;
    g.fillRect(Math.random()*s, Math.random()*s, rnd(1,3), rnd(1,3));
  }
  for (let i=0;i<26;i++){ // soft tonal blotches
    const gr = g.createRadialGradient(rnd(0,s),rnd(0,s),0,rnd(0,s),rnd(0,s),rnd(60,180));
    gr.addColorStop(0,'rgba(255,255,255,0.035)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0,0,s,s);
  }
  g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0,1); g.lineTo(s,1); g.moveTo(1,0); g.lineTo(1,s); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(0,4); g.lineTo(s,4); g.moveTo(4,0); g.lineTo(4,s); g.stroke();
}, 14, 2);

// polished dark marble floor with veins
function marbleDraw(base, veinAlpha){ return (g,s)=>{
  g.fillStyle = base; g.fillRect(0,0,s,s);
  for (let i=0;i<7000;i++){
    const v = rnd(-9,9)|0;
    g.fillStyle = `rgba(${32+v},${42+v},${55+v},0.55)`;
    g.fillRect(Math.random()*s, Math.random()*s, rnd(1,3), rnd(1,3));
  }
  for (let i=0;i<34;i++){ // veins: wandering light strokes
    let x = Math.random()*s, y = Math.random()*s;
    g.strokeStyle = `rgba(190,205,220,${rnd(0.04,veinAlpha)})`;
    g.lineWidth = rnd(0.4,1.1); g.beginPath(); g.moveTo(x,y);
    for (let j=0;j<14;j++){ x += rnd(-46,46); y += rnd(-14,30); g.lineTo(x,y); }
    g.stroke();
  }
  for (let i=0;i<8;i++){ // faint blue mineral hints
    let x = Math.random()*s, y = Math.random()*s;
    g.strokeStyle = `rgba(90,140,200,${rnd(0.03,0.09)})`; g.lineWidth = rnd(1,3);
    g.beginPath(); g.moveTo(x,y);
    for (let j=0;j<10;j++){ x += rnd(-40,40); y += rnd(-10,26); g.lineTo(x,y); }
    g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,0,0.7)'; g.lineWidth = 4; // tile grout
  g.strokeRect(0,0,s,s);
};}
const floorTex = canvasTex(512, marbleDraw('#202a37', 0.09), 3, 26);
const floorRough = canvasTex(512, (g,s)=>{
  g.fillStyle = '#3a3a3a'; g.fillRect(0,0,s,s);
  for (let i=0;i<5000;i++){
    const v = 40 + rnd(0,70)|0;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(Math.random()*s, Math.random()*s, rnd(2,9), rnd(2,9));
  }
}, 3, 26);
floorRough.colorSpace = THREE.NoColorSpace;

// brushed metal (frames, fixtures, sculptures)
const metalTex = canvasTex(256, (g,s)=>{
  g.fillStyle = '#8a929c'; g.fillRect(0,0,s,s);
  for (let i=0;i<2600;i++){
    const v = 110 + rnd(0,70)|0;
    g.strokeStyle = `rgba(${v},${v+4},${v+10},0.35)`;
    const y = Math.random()*s;
    g.beginPath(); g.moveTo(0,y); g.lineTo(s,y+rnd(-1.5,1.5)); g.stroke();
  }
}, 1, 1);

// stone (pedestals, backing)
const stoneTex = canvasTex(256, (g,s)=>{
  g.fillStyle = '#2a333f'; g.fillRect(0,0,s,s);
  for (let i=0;i<6000;i++){
    const v = rnd(-11,11)|0;
    g.fillStyle = `rgba(${42+v},${51+v},${63+v},0.6)`;
    g.fillRect(Math.random()*s, Math.random()*s, rnd(1,2.5), rnd(1,2.5));
  }
}, 1, 1);

// ---------- materials ----------
const wallMat  = new THREE.MeshStandardMaterial({ map:wallTex, roughness:0.94, metalness:0.02, envMapIntensity:0.55 });
const ceilMat  = new THREE.MeshStandardMaterial({ color:0x2c3644, roughness:0.96, metalness:0.02, envMapIntensity:0.15 });
const stoneMat = new THREE.MeshStandardMaterial({ map:stoneTex, roughness:0.82, metalness:0.05, envMapIntensity:0.35 });
const metalMat = new THREE.MeshStandardMaterial({ map:metalTex, color:0xb8c0ca, roughness:0.34, metalness:0.92, envMapIntensity:1.0 });
const darkMetal= new THREE.MeshStandardMaterial({ color:0x2a313b, roughness:0.42, metalness:0.88, envMapIntensity:0.8 });
const brassMat = new THREE.MeshStandardMaterial({ color:0x9a7b4f, roughness:0.32, metalness:0.95, envMapIntensity:1.0 });

// ---------- lighting: physical, one shadow-casting key ----------
scene.add(new THREE.HemisphereLight(0x7e94b8, 0x272c34, 1.05));
scene.add(new THREE.AmbientLight(0xffe8d0, 0.22));
// warm ceiling washes so walls/floor texture reads the whole way down
for (let i=0;i<9;i++){
  const wash = new THREE.PointLight(WARM, lowEnd ? 22 : 34, 26, 1.8);
  wash.position.set(0, 5.5, 4 - i*13);
  scene.add(wash);
}
const key = new THREE.SpotLight(WARM, 560, 80, Math.PI/4.4, 0.75, 1.6);
key.position.set(0, 7.6, 8);
if (!lowEnd) {
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.radius = 6;
}
scene.add(key, key.target);
// restrained accent washes (blue deep in corridor, lime near entrance)
const accentBlue = new THREE.PointLight(BLUE, 12, 34, 2); accentBlue.position.set(-3.4, 4.6, -64); scene.add(accentBlue);
const accentLime = new THREE.PointLight(LIME, 4, 24, 2); accentLime.position.set(3.4, 4.2, -8);   scene.add(accentLime);
const portalLight = new THREE.PointLight(BLUE, 26, 28, 2); portalLight.position.set(0, 3, -96);   scene.add(portalLight);

// ---------- corridor architecture ----------
const LEN = 116, W = 10, H = 6.4, CZ = -43;
const anim = { rings:[], icons:[], dust:null, portal:null, portal2:null, endGlow:null };

function box(w,h,d,mat,x,y,z,parent=scene){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  m.position.set(x,y,z);
  m.receiveShadow = !lowEnd;
  parent.add(m); return m;
}

// polished marble floor
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(W, LEN),
  new THREE.MeshStandardMaterial({
    map: floorTex,
    roughnessMap: lowEnd ? null : floorRough,
    roughness: lowEnd ? 0.5 : 0.2,
    metalness: lowEnd ? 0.08 : 0.55,
    envMapIntensity: lowEnd ? 0.4 : 1.45,
  })
);
floor.rotation.x = -Math.PI/2; floor.position.set(0, 0, CZ);
floor.receiveShadow = !lowEnd;
scene.add(floor);

box(W, 0.2, LEN, ceilMat, 0, H, CZ);                    // ceiling
box(0.25, H, LEN, wallMat, -W/2, H/2, CZ);              // left wall
box(0.25, H, LEN, wallMat,  W/2, H/2, CZ);              // right wall
box(W, H, 0.25, wallMat, 0, H/2, CZ - LEN/2);           // end wall
// wall pilasters (vertical stone fins) for architectural rhythm + shadow play
for (let i=0;i<11;i++){
  const z = 0 - i*10.5;
  for (const s of [-1,1]) box(0.34, H, 0.7, stoneMat, s*(W/2-0.28), H/2, z);
}
// entrance surround
box(3.4, H, 0.45, wallMat, -3.3, H/2, 4);
box(3.4, H, 0.45, wallMat,  3.3, H/2, 4);
box(W, 1.7, 0.45, wallMat, 0, H - 0.85, 4);
// brushed-metal skirting + ceiling cove trim
for (const s of [-1,1]) {
  box(0.09, 0.38, LEN, stoneMat, s*(W/2-0.15), 0.19, CZ);          // baseboard
  box(0.05, 0.07, LEN, brassMat, s*(W/2-0.14), 0.41, CZ);          // brass cap on baseboard
  box(0.05, 0.09, LEN, darkMetal, s*(W/2-0.14), 1.02, CZ);         // chair rail
  box(0.05, 0.09, LEN, darkMetal, s*(W/2-0.14), H-0.55, CZ);       // picture rail
  box(0.06, 0.10, LEN, darkMetal, s*(W/2-0.16), H-0.32, CZ);
  // recessed wall-panel moulding rectangles between the pilasters
  for (let i=0;i<11;i++){
    const zc = -5.25 - i*10.5, pw = 7.6, ph = 3.9, py = 3.05, mx = s*(W/2-0.13);
    box(0.045, 0.07, pw, darkMetal, mx, py+ph/2, zc);
    box(0.045, 0.07, pw, darkMetal, mx, py-ph/2, zc);
    box(0.045, ph, 0.07, darkMetal, mx, py, zc-pw/2);
    box(0.045, ph, 0.07, darkMetal, mx, py, zc+pw/2);
    box(0.03, 0.04, pw-0.5, brassMat, mx, py+ph/2-0.22, zc);
    box(0.03, 0.04, pw-0.5, brassMat, mx, py-ph/2+0.22, zc);
  }
  // recessed accent light lines — dim, elegant, mostly for floor reflection
  const lineMat = new THREE.MeshBasicMaterial({ color: s<0 ? 0x14365e : 0x3d5218 });
  box(0.025, 0.025, LEN, lineMat, s*(W/2-0.20), 0.34, CZ);
  if (!lowEnd) { // soft fake reflection sheen on the marble
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(0.85, LEN),
      new THREE.MeshBasicMaterial({ color: s<0 ? BLUE : LIME, transparent:true, opacity:0.05, depthWrite:false }));
    refl.rotation.x = -Math.PI/2;
    refl.position.set(s*(W/2-0.75), 0.008, CZ);
    scene.add(refl);
  }
}
// doorway: dark metal frame + hairline accent
box(0.12, 4.7, 0.12, darkMetal, -1.62, 2.35, 3.8);
box(0.12, 4.7, 0.12, darkMetal,  1.62, 2.35, 3.8);
box(3.36, 0.12, 0.12, darkMetal, 0, 4.72, 3.8);
box(0.02, 4.6, 0.02, new THREE.MeshBasicMaterial({ color:0x14365e }), -1.54, 2.32, 3.74);
box(0.02, 4.6, 0.02, new THREE.MeshBasicMaterial({ color:0x14365e }),  1.54, 2.32, 3.74);

// coffered ceiling: longitudinal beams + shallow recessed panels with warm
// cove strips running ALONG the corridor (no arches crossing the space)
const beamMat = new THREE.MeshStandardMaterial({ color:0x232c38, roughness:0.7, metalness:0.25, envMapIntensity:0.5 });
const cofferMat = new THREE.MeshStandardMaterial({ color:0x39465a, roughness:0.92, metalness:0.02, envMapIntensity:0.4 });
for (const bx of [-3.4, -1.15, 1.15, 3.4]) box(0.34, 0.3, LEN, beamMat, bx, H-0.2, CZ);
for (let i=0;i<15;i++){
  const zc = 4 - i*7.4;
  box(W, 0.26, 0.34, beamMat, 0, H-0.2, zc);                       // shallow cross beam (flat on ceiling)
  for (const cx of [-2.28, 0, 2.28]) {
    box(1.95, 0.06, 6.5, cofferMat, cx, H-0.1, zc-3.7);           // recessed coffer panel
    const cove = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 6.3),
      new THREE.MeshBasicMaterial({ color:0xd9b98c }));
    cove.rotation.x = Math.PI/2;
    cove.position.set(cx, H-0.14, zc-3.7);
    scene.add(cove);
  }
}
// ceiling track rails for the picture spotlights
for (const s of [-1,1]) box(0.09, 0.07, LEN-8, darkMetal, s*2.1, H-0.42, CZ+2);

// end wall: recessed rectangular doorway, soft blue light inside + floor spill
const endGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 4.5),
  new THREE.MeshBasicMaterial({ color:0x163a63, transparent:true, opacity:0.9 }));
endGlow.position.set(0, 2.25, CZ - LEN/2 + 0.2); scene.add(endGlow); anim.endGlow = endGlow;
const endInner = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.9),
  new THREE.MeshBasicMaterial({ color:0x21598f, transparent:true, opacity:0.5 }));
endInner.position.set(0, 1.95, CZ - LEN/2 + 0.24); scene.add(endInner);
for (const s of [-1,1]) box(0.22, 4.7, 0.3, darkMetal, s*1.58, 2.35, CZ - LEN/2 + 0.3);
box(3.4, 0.22, 0.3, darkMetal, 0, 4.72, CZ - LEN/2 + 0.3);
box(3.4, 0.1, 0.34, brassMat, 0, 4.52, CZ - LEN/2 + 0.3);
const portalSpill = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 7),
  new THREE.MeshBasicMaterial({ color:BLUE, transparent:true, opacity:0.10, depthWrite:false, blending:THREE.AdditiveBlending }));
portalSpill.rotation.x = -Math.PI/2;
portalSpill.position.set(0, 0.012, CZ - LEN/2 + 3.8);
scene.add(portalSpill);

// sparse, small dust motes drifting in the light
if (!lowEnd) {
  const N = 260, pos = new Float32Array(N*3);
  for (let i=0;i<N;i++){
    pos[i*3]   = (Math.random()-0.5)*8.4;
    pos[i*3+1] = 0.3 + Math.random()*5.4;
    pos[i*3+2] = 8 - Math.random()*104;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  anim.dust = new THREE.Points(g, new THREE.PointsMaterial({
    color:0xdfe9f2, size:0.02, transparent:true, opacity:0.32,
    depthWrite:false, blending:THREE.AdditiveBlending, sizeAttenuation:true,
  }));
  scene.add(anim.dust);
}

// ---------- framed panels + sculptures ----------
const poolTex = (()=>{ // soft radial light-pool sprite for the floor
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128,128,0,128,128,128);
  gr.addColorStop(0,'rgba(255,227,194,0.9)'); gr.addColorStop(0.55,'rgba(255,215,170,0.32)');
  gr.addColorStop(1,'rgba(255,215,170,0)');
  g.fillStyle = gr; g.fillRect(0,0,256,256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const loader = new THREE.TextureLoader();
const frameMeshes = [];
const labelsRoot = document.getElementById('labels');
const glassMat = new THREE.MeshPhysicalMaterial({
  color:0xdfeaf2, transparent:true, opacity:0.07, roughness:0.06, metalness:0,
  clearcoat:1, clearcoatRoughness:0.08, envMapIntensity:1.6, depthWrite:false,
});

for (const p of PROJECTS) {
  const g = new THREE.Group();
  const x = p.side * (W/2 - 0.22);
  g.position.set(x, 3.0, p.z);
  g.rotation.y = p.side < 0 ? Math.PI/2 : -Math.PI/2;

  const artW = p.portrait ? 2.43 : 4.86, artH = 3.24;
  // stone backing slab, proud of the wall
  const backing = box(artW+0.64, artH+0.66, 0.16, stoneMat, 0, 0, 0, g);
  backing.castShadow = !lowEnd;
  // pale mat board
  box(artW+0.28, artH+0.3, 0.04, new THREE.MeshStandardMaterial({ color:0xd8dee4, roughness:0.9, envMapIntensity:0.35 }), 0, 0, 0.09, g);

  // real project photo, cover-cropped to the frame; typographic fallback on error
  const artMat = new THREE.MeshStandardMaterial({ color:0x1a222e, roughness:0.5, metalness:0,
      emissive:0xffffff, emissiveIntensity:0.52, envMapIntensity:0.25 });
  const applyTex = tex => {
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const ia = tex.image.width / tex.image.height, pa = artW / artH;
    if (ia > pa) { tex.repeat.set(pa/ia, 1); tex.offset.set((1-pa/ia)/2, 0); }
    else { tex.repeat.set(1, ia/pa); tex.offset.set(0, (1-ia/pa)*0.72); }
    artMat.map = tex; artMat.emissiveMap = tex; artMat.color.set(0xffffff);
    artMat.needsUpdate = true;
  };
  loader.load(p.img, applyTex, undefined, () => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 683;
    const g2 = c.getContext('2d');
    const grad = g2.createLinearGradient(0,0,1024,683);
    grad.addColorStop(0,'#162542'); grad.addColorStop(1,'#0b1018');
    g2.fillStyle = grad; g2.fillRect(0,0,1024,683);
    g2.fillStyle = '#eaf4fd'; g2.textAlign = 'center';
    g2.font = '800 92px Arial'; g2.fillText(p.title, 512, 340);
    g2.font = '400 34px Arial'; g2.fillStyle = '#9fb4c8'; g2.fillText(p.sub, 512, 410);
    const ft = new THREE.CanvasTexture(c); ft.image = c; applyTex(ft);
  });
  const art = new THREE.Mesh(new THREE.PlaneGeometry(artW, artH), artMat);
  art.position.z = 0.115; art.userData.project = p;
  g.add(art); frameMeshes.push(art);

  // bevelled brushed-metal frame: outer bars + inner chamfer strips
  const bw = artW+0.44, bh = artH+0.46;
  const bar = (w,h,px,py,mat=metalMat,d=0.14,z=0.12)=>{
    const m = box(w,h,d,mat,px,py,z,g); m.castShadow = !lowEnd; return m;
  };
  bar(bw, 0.16, 0,  bh/2); bar(bw, 0.16, 0, -bh/2);
  bar(0.16, bh, -bw/2, 0); bar(0.16, bh,  bw/2, 0);
  const cham = (w,h,px,py)=>bar(w,h,px,py,darkMetal,0.05,0.17);
  cham(bw-0.2, 0.05, 0,  bh/2-0.13); cham(bw-0.2, 0.05, 0, -bh/2+0.13);
  cham(0.05, bh-0.2, -bw/2+0.13, 0); cham(0.05, bh-0.2,  bw/2-0.13, 0);
  // hairline accent inside the frame, muted
  const accMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(p.accent).multiplyScalar(0.30) });
  const aw = artW+0.16, ah = artH+0.18;
  const acc = (w,h,px,py)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.02),accMat); m.position.set(px,py,0.16); g.add(m); };
  acc(aw,0.018,0,ah/2); acc(aw,0.018,0,-ah/2); acc(0.018,ah,-aw/2,0); acc(0.018,ah,aw/2,0);

  // glazing: real glass sheet with env reflection
  if (!lowEnd) {
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(artW+0.14, artH+0.16), glassMat);
    glass.position.z = 0.20; g.add(glass);
  }

  // stone pedestal + metal/glass sculpture
  const ped = new THREE.Group(); ped.position.set(0, -3.0, 1.7); g.add(ped);
  const plinth = box(0.95, 1.05, 0.95, stoneMat, 0, 0.53, 0, ped);
  plinth.castShadow = !lowEnd;
  box(1.1, 0.07, 1.1, darkMetal, 0, 1.09, 0, ped);            // metal cap
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.05, 40), brassMat);
  disc.position.y = 1.15; disc.castShadow = !lowEnd; ped.add(disc);

  const icon = new THREE.Group(); icon.position.y = 1.62; ped.add(icon);
  const steel = metalMat;
  const smoked = new THREE.MeshPhysicalMaterial({ color:0x9fb4c4, transparent:true, opacity:0.5,
    roughness:0.12, metalness:0.1, clearcoat:1, envMapIntensity:1.5 });
  const accentSolid = new THREE.MeshStandardMaterial({ color:p.accent, roughness:0.35, metalness:0.55,
    emissive:p.accent, emissiveIntensity:0.14, envMapIntensity:0.9 });
  const add = m => { m.castShadow = !lowEnd; icon.add(m); return m; };
  if (p.id === 'noor') {           // brass crescent + steel star
    const moon = add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.11, 16, 48, Math.PI*1.45), brassMat));
    moon.rotation.z = Math.PI*0.78;
    const star = add(new THREE.Mesh(new THREE.OctahedronGeometry(0.13), steel));
    star.position.set(0.32, 0.28, 0);
  } else if (p.id === 'sweda') {   // steel hanger + smoked-glass garment form
    const hook = add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 10, 36, Math.PI*1.4), steel));
    hook.position.y = 0.44; hook.rotation.z = Math.PI*0.8;
    const barM = add(new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,0.95,12), steel));
    barM.rotation.z = Math.PI/2; barM.position.y = 0.26;
    const body = add(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.6, 0.1), smoked));
    body.position.y = -0.1;
    for (const sd of [-1,1]) {
      const sleeve = add(new THREE.Mesh(new THREE.BoxGeometry(0.28,0.24,0.1), smoked));
      sleeve.position.set(sd*0.43, 0.1, 0); sleeve.rotation.z = sd*-0.5;
    }
  } else if (p.id === 'teka-dev') { // smoked-glass cube, steel edges, bracket arcs
    const cube = add(new THREE.Mesh(new THREE.BoxGeometry(0.52,0.52,0.52), smoked));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry),
      new THREE.LineBasicMaterial({ color:0xaeb9c4 }));
    edges.scale.setScalar(1.01); icon.add(edges);
    const core = add(new THREE.Mesh(new THREE.OctahedronGeometry(0.15), accentSolid));
    core.rotation.y = Math.PI/4;
    for (const sd of [-1,1]) {
      const br = add(new THREE.Mesh(new THREE.TorusGeometry(0.26,0.035,10,36,Math.PI*1.15), steel));
      br.position.x = sd*0.55; br.rotation.z = sd<0 ? Math.PI*0.93 : -Math.PI*0.08;
    }
  } else if (p.id === 'rezola') {   // steel phone form + glowing screen
    const phone = add(new THREE.Mesh(new THREE.BoxGeometry(0.42,0.82,0.07), steel));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.7), accentSolid);
    screen.position.z = 0.045; icon.add(screen);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035,14,10), accentSolid);
    dot.position.set(0,-0.34,0.05); icon.add(dot);
  } else if (p.id === 'teka-glass') { // layered smoked-glass panes, steel edges
    for (let i=0;i<3;i++) {
      const pane = add(new THREE.Mesh(new THREE.BoxGeometry(0.62,0.78,0.035), smoked));
      pane.position.set((i-1)*0.16, 0, (i-1)*0.14); pane.rotation.y = (i-1)*0.35;
      const pe = new THREE.LineSegments(new THREE.EdgesGeometry(pane.geometry),
        new THREE.LineBasicMaterial({ color:0xaeb9c4 }));
      pe.position.copy(pane.position); pe.rotation.copy(pane.rotation); icon.add(pe);
    }
  } else {                          // contact: steel speech form + accent dots
    const bubble = add(new THREE.Mesh(new THREE.SphereGeometry(0.4, 36, 26), steel));
    bubble.scale.set(1.15, 0.9, 0.72);
    const tail = add(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 18), steel));
    tail.position.set(-0.27, -0.42, 0); tail.rotation.z = 0.7;
    for (let i=-1;i<=1;i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), accentSolid);
      d.position.set(i*0.2, 0.02, 0.3); icon.add(d);
    }
  }
  icon.userData = { ph: Math.random()*6.28, y: icon.position.y };
  anim.icons.push(icon);

  scene.add(g);
  p.group = g;

  // track spotlight fixture on the ceiling rail, aimed at the panel
  const fix = new THREE.Group();
  fix.position.set(-p.side*2.1, H-0.5, p.z);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,0.3,10), darkMetal);
  stem.position.y = 0.12; fix.add(stem);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.3, 20), darkMetal);
  head.rotation.z = p.side * 0.9; fix.add(head);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.085, 20),
    new THREE.MeshBasicMaterial({ color:0xffe9c9 }));
  lens.position.set(p.side*0.13, -0.07, 0); lens.rotation.y = p.side*Math.PI/2.4;
  fix.add(lens);
  scene.add(fix);

  const spot = new THREE.SpotLight(WARM, lowEnd ? 160 : 290, 28, 0.66, 0.9, 1.7);
  spot.position.copy(fix.position);
  spot.target.position.set(x, 2.9, p.z);
  scene.add(spot, spot.target);
  if (!lowEnd) { // barely-there volumetric cone
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 6.4, 28, 1, true),
      new THREE.MeshBasicMaterial({ color:WARM, transparent:true, opacity:0.022,
        side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending }));
    cone.position.set((fix.position.x + x)/2, 4.4, p.z);
    cone.rotation.z = p.side * 0.72;
    scene.add(cone);
  }
  // warm pool of light on the marble in front of the frame + soft decal sheen
  const pool = new THREE.SpotLight(WARM, lowEnd ? 60 : 150, 24, 0.52, 1.0, 1.7);
  pool.position.copy(fix.position);
  pool.target.position.set(x - p.side*2.0, 0, p.z);
  scene.add(pool, pool.target);
  const poolDecal = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4),
    new THREE.MeshBasicMaterial({ map:poolTex, transparent:true, opacity:0.5,
      depthWrite:false, blending:THREE.AdditiveBlending }));
  poolDecal.rotation.x = -Math.PI/2; poolDecal.rotation.z = Math.PI/2;
  poolDecal.position.set(x - p.side*1.9, 0.01, p.z);
  scene.add(poolDecal);
  // faint accent spill so each bay has its own colour temperature
  const spill = new THREE.PointLight(p.accent, 4, 10, 2);
  spill.position.set(x - p.side*1.6, 3.2, p.z);
  scene.add(spill);

  // HTML title plate (real text, projected each frame)
  const el = document.createElement('div');
  el.className = 'plate';
  el.innerHTML = `<b>${p.title}</b><span>${p.sub}</span>`;
  labelsRoot.appendChild(el);
  p.label = el;
  p.labelPos = new THREE.Vector3(x - p.side*0.25, 0.95, p.z);
}

// ---------- optional bloom: high threshold, subtle (capable devices only) ----------
let composer = null;
if (!lowEnd) {
  try {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
    ]);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.32, 0.55, 0.86));
  } catch (e) { composer = null; }
}

// ---------- movement state ----------
const startParam = parseFloat(new URLSearchParams(location.search).get('z'));
const startZ = isNaN(startParam) ? START_Z : THREE.MathUtils.clamp(startParam, END_Z, START_Z);
const state = { z:startZ, targetZ:startZ, focus:null, mx:0, my:0 };
const clampZ = v => THREE.MathUtils.clamp(v, END_Z, START_Z);
const dur = reduced ? 0.25 : 1.3;

addEventListener('wheel', e => {
  if (state.focus) return;
  state.targetZ = clampZ(state.targetZ - Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 90) * 0.028);
}, { passive:true });

let dragY = null, dragMoved = 0;
canvas.addEventListener('pointerdown', e => { dragY = e.clientY; dragMoved = 0; });
addEventListener('pointermove', e => {
  state.mx = (e.clientX / innerWidth - 0.5) * 2;
  state.my = (e.clientY / innerHeight - 0.5) * 2;
  if (dragY !== null && !state.focus) {
    const dy = e.clientY - dragY; dragY = e.clientY; dragMoved += Math.abs(dy);
    state.targetZ = clampZ(state.targetZ + dy * 0.03);
  }
});
addEventListener('pointerup', () => { dragY = null; });

addEventListener('keydown', e => {
  if (e.key === 'Escape') return closePanel();
  if (state.focus) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') state.targetZ = clampZ(state.targetZ - 7);
  if (e.key === 'ArrowUp'   || e.key === 'ArrowLeft')  state.targetZ = clampZ(state.targetZ + 7);
});

// ---------- click a frame -> face it + side panel ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const panel = document.getElementById('panel');
canvas.addEventListener('click', e => {
  if (dragMoved > 6 || state.focus) return;
  ptr.set((e.clientX/innerWidth)*2-1, -(e.clientY/innerHeight)*2+1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(frameMeshes)[0];
  if (hit) openProject(hit.object.userData.project);
});

function openProject(p) {
  state.focus = p;
  document.getElementById('panelKicker').textContent = (typeof lang!=='undefined' && lang==='ar') ? p.subAr : p.sub;
  document.getElementById('panelTitle').textContent = p.title;
  document.getElementById('panelDesc').textContent = (typeof lang!=='undefined' && lang==='ar') ? p.descAr : p.desc;
  document.getElementById('panelLinks').innerHTML = p.links
    .map(([t,u],i)=>`<a class="${i?'secondary':''}" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('');
  panel.classList.add('open'); panel.setAttribute('aria-hidden','false');
  gsap.to(camera.position, { x:p.side*0.4, y:2.6, z:p.z+0.4, duration:dur, ease:'power3.inOut' });
  gsap.to(state, { targetZ:p.z+0.4, z:p.z+0.4, duration:dur, ease:'power3.inOut' });
  gsap.to(lookTarget, { x:p.side*(W/2), y:2.9, z:p.z, duration:dur, ease:'power3.inOut' });
}
function closePanel() {
  if (!state.focus) return;
  state.focus = null;
  panel.classList.remove('open'); panel.setAttribute('aria-hidden','true');
  gsap.to(camera.position, { x:0, y:2.1, duration:dur, ease:'power3.inOut' });
  gsap.to(lookTarget, { x:0, y:2.1, z:state.targetZ-12, duration:dur, ease:'power3.inOut' });
}
document.getElementById('backBtn').addEventListener('click', closePanel);

// ---------- render loop ----------
const lookTarget = new THREE.Vector3(0, 2.1, START_Z - 12);
const wordmark = document.getElementById('wordmark');
const progressBar = document.getElementById('progressBar');
const v = new THREE.Vector3();
const clock = new THREE.Clock();
let hovered = null;

function tick() {
  requestAnimationFrame(tick);
  const t = clock.getElapsedTime();
  const motion = reduced ? 0.12 : 1;
  if (!state.focus) {
    state.z += (state.targetZ - state.z) * (reduced ? 0.2 : 0.055);
    camera.position.z = state.z;
    const px = reduced ? 0 : state.mx * 0.45;
    const py = reduced ? 0 : -state.my * 0.24;
    camera.position.x += (px - camera.position.x) * 0.045;
    camera.position.y += ((2.1 + py + (reduced?0:Math.sin(t*0.9)*0.018)) - camera.position.y) * 0.045;
    lookTarget.set(camera.position.x * 1.6, 2.1 + py * 1.4, state.z - 12);
  }
  camera.lookAt(lookTarget);
  key.position.z = camera.position.z + 5;
  key.target.position.set(0, 1.6, camera.position.z - 13);

  const prog = (START_Z - state.z) / (START_Z - END_Z);
  progressBar.style.width = (prog * 100).toFixed(1) + '%';
  wordmark.style.opacity = String(THREE.MathUtils.clamp(1 - prog * 7, 0, 1));

  for (const p of PROJECTS) {
    v.copy(p.labelPos).project(camera);
    const behind = v.z > 1 || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.15;
    p.label.style.display = behind ? 'none' : 'block';
    if (!behind) {
      p.label.style.left = ((v.x*0.5+0.5)*innerWidth) + 'px';
      p.label.style.top  = ((-v.y*0.5+0.5)*innerHeight) + 'px';
      const d = Math.abs(camera.position.z - p.z);
      p.label.style.opacity = String(THREE.MathUtils.clamp(1.6 - d/16, 0, 1));
    }
  }

  for (const ic of anim.icons) {
    ic.rotation.y += 0.005 * motion;
    ic.position.y = ic.userData.y + Math.sin(t*0.8*motion + ic.userData.ph) * 0.025;
  }
  if (anim.dust) {
    anim.dust.position.y = Math.sin(t*0.12) * 0.08 * motion;
    anim.dust.position.x = Math.sin(t*0.05) * 0.15 * motion;
  }
  if (anim.endGlow) anim.endGlow.material.opacity = 0.86 + Math.sin(t*0.7) * 0.07 * motion;

  if (!state.focus) {
    ptr.set(state.mx, -state.my);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(frameMeshes)[0];
    const hp = hit ? hit.object.userData.project : null;
    if (hp !== hovered) { hovered = hp; canvas.style.cursor = hp ? 'pointer' : 'grab'; }
  } else hovered = state.focus;
  for (const p of PROJECTS) {
    const target = (p === hovered) ? 1.012 : 1;
    p.group.scale.setScalar(p.group.scale.x + (target - p.group.scale.x) * 0.1);
  }

  if (composer) composer.render(); else renderer.render(scene, camera);
}
tick();

addEventListener('resize', () => {
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if (composer) composer.setSize(innerWidth, innerHeight);
});

// ---------- v5: i18n, auto tour, ambience, share + QR ----------
let lang = localStorage.getItem('museum-lang') || 'en';
const STR = {
  en:{hint:'Scroll · Drag · Arrow keys — click a frame', wmSmall:'Portfolio Museum', wmScroll:'Scroll to enter',
      tour:'▶ Auto tour', stop:'■ Stop tour', soundOff:'🔇 Ambience', soundOn:'🔊 Ambience', share:'↗ Share',
      langBtn:'العربية', back:'← Back', copied:'Link copied ✓', qr:'Scan to visit'},
  ar:{hint:'اسكرول · اسحب · الأسهم — دوس على لوحة', wmSmall:'متحف البورتفوليو', wmScroll:'اسكرول وادخل',
      tour:'▶ جولة تلقائية', stop:'■ وقّف الجولة', soundOff:'🔇 الصوت', soundOn:'🔊 الصوت', share:'↗ مشاركة',
      langBtn:'English', back:'رجوع →', copied:'اللينك اتنسخ ✓', qr:'امسح وادخل'},
};
const $ = id => document.getElementById(id);
function applyLang() {
  const s = STR[lang];
  document.documentElement.lang = lang;
  document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('hint').textContent = s.hint; $('wmSmall').textContent = s.wmSmall; $('wmScroll').textContent = s.wmScroll;
  $('tourBtn').textContent = state.tour ? s.stop : s.tour;
  $('soundBtn').textContent = amb.on ? s.soundOn : s.soundOff;
  $('shareBtn').textContent = s.share; $('langBtn').textContent = s.langBtn;
  $('backBtn').textContent = s.back;
  $('qrText').innerHTML = `${s.qr}<br><b>tekadev.dev/museum</b>`;
  for (const p of PROJECTS) p.label.innerHTML = `<b>${p.title}</b><span>${lang==='ar' ? p.subAr : p.sub}</span>`;
  if (state.focus) { $('panelKicker').textContent = lang==='ar' ? state.focus.subAr : state.focus.sub;
                     $('panelDesc').textContent = lang==='ar' ? state.focus.descAr : state.focus.desc; }
  localStorage.setItem('museum-lang', lang);
}
$('langBtn').addEventListener('click', () => { lang = lang==='ar' ? 'en' : 'ar'; applyLang(); });

// QR (library if loaded, text fallback otherwise); shown near the end / contact
try { if (window.qrcode) { const qr = qrcode(0,'M'); qr.addData('https://tekadev.dev/museum/'); qr.make();
  const c=$('qrCanvas'), g=c.getContext('2d'), n=qr.getModuleCount(), cell=c.width/n;
  g.fillStyle='#eaf4fd'; g.fillRect(0,0,c.width,c.height); g.fillStyle='#0b1018';
  for(let r=0;r<n;r++) for(let col=0;col<n;col++) if(qr.isDark(r,col)) g.fillRect(col*cell,r*cell,Math.ceil(cell),Math.ceil(cell));
} } catch(e) {}
setInterval(() => { $('qrCard').hidden = !((START_Z-state.z)/(START_Z-END_Z) > 0.82 || state.focus?.id==='contact'); }, 400);

// share: native sheet, clipboard fallback
$('shareBtn').addEventListener('click', async () => {
  const data = { title:'YOSEF TEKA — Portfolio Museum', text:'tekadev.dev/museum', url:'https://tekadev.dev/museum/' };
  try { if (navigator.share) await navigator.share(data);
        else { await navigator.clipboard.writeText(data.url); toast(STR[lang].copied); } }
  catch(e) { try { await navigator.clipboard.writeText(data.url); toast(STR[lang].copied); } catch(_){} }
});
function toast(msg){ const t=$('toast'); t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2200); }

// ambient sound: generated gallery room tone + soft pad, off by default
const amb = { on:false, ctx:null, gain:null, timer:null };
function toggleAmbience() {
  if (!amb.ctx) {
    const ctx = amb.ctx = new (window.AudioContext || window.webkitAudioContext)();
    amb.gain = ctx.createGain(); amb.gain.gain.value = 0; amb.gain.connect(ctx.destination);
    const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i=0;i<len;i++){ const w = Math.random()*2-1; last = (last + 0.02*w)/1.02; d[i] = last*3.2; }
    const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value = 420;
    const ng = ctx.createGain(); ng.gain.value = 0.5;
    noise.connect(lp).connect(ng).connect(amb.gain); noise.start();
    for (const f of [110, 164.8, 220]) { const o=ctx.createOscillator(), g=ctx.createGain();
      o.type='sine'; o.frequency.value=f; g.gain.value=0.012; o.connect(g).connect(amb.gain); o.start(); }
    const step = () => { if (!amb.on) return;               // soft distant footstep
      const src=ctx.createBufferSource(); src.buffer=buf;
      const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=180+Math.random()*80;
      const g=ctx.createGain(); g.gain.setValueAtTime(0.16, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+0.16);
      src.connect(bp).connect(g).connect(amb.gain); src.start(); src.stop(ctx.currentTime+0.2);
      amb.timer = setTimeout(step, 1400 + Math.random()*2600); };
    amb.step = step;
  }
  amb.on = !amb.on;
  amb.ctx.resume();
  amb.gain.gain.linearRampToValueAtTime(amb.on ? 0.14 : 0, amb.ctx.currentTime + 0.8);
  if (amb.on) amb.step(); else clearTimeout(amb.timer);
  $('soundBtn').setAttribute('aria-pressed', String(amb.on));
  applyLang();
}
$('soundBtn').addEventListener('click', toggleAmbience);

// auto tour: walk panel to panel, pause with info open; any input stops it
state.tour = false;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function stopTour(){ if (!state.tour) return; state.tour = false; gsap.killTweensOf(state);
  gsap.killTweensOf(camera.position); gsap.killTweensOf(lookTarget); applyLang(); }
async function runTour() {
  if (state.tour) return stopTour();
  state.tour = true; applyLang();
  if (state.focus) closePanel();
  const walk = reduced ? 0.9 : 2.6, pause = reduced ? 1400 : 3400;
  for (const p of PROJECTS) {
    if (!state.tour) return;
    await new Promise(res => gsap.to(state, { targetZ:p.z+7, duration:walk, ease:'power2.inOut', onComplete:res,
      onUpdate:()=>{ if(!state.tour) res(); } }));
    if (!state.tour) return;
    openProject(p);
    await sleep(pause);
    if (!state.tour) return;
    closePanel();
    await sleep(reduced ? 350 : 900);
  }
  if (!state.tour) return;
  await new Promise(res => gsap.to(state, { targetZ:END_Z+4, duration:walk, ease:'power2.inOut', onComplete:res }));
  state.tour = false; applyLang();
}
$('tourBtn').addEventListener('click', runTour);
addEventListener('wheel', () => { if (state.tour) stopTour(); }, { passive:true });
canvas.addEventListener('pointerdown', () => { if (state.tour) stopTour(); });
addEventListener('keydown', e => { if (state.tour && e.key !== 'Escape') stopTour(); });

applyLang();

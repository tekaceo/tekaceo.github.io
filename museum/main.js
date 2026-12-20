import * as THREE from 'three';

const BLUE = 0x136cfc, LIME = 0xc4f84b, BG = 0x162542, WHITE = 0xeaf4fd, CYAN = 0x00ebd4, RED = 0xfe0e33, EUCA = 0x8fbba6, EUCA_DEEP = 0x4c7a66;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(pointer: coarse)').matches || innerWidth < 760;

const PROJECTS = [
  { id:'noor', accent:EUCA, title:'NOOR', sub:'Islamic companion app', img:'assets/noor.svg', side:-1, z:-16,
    desc:'A calm Islamic companion on the web: digital tasbih, daily adhkar, prayer times and a Ramadan countdown — built to be opened every day.',
    links:[['Open NOOR','https://tekadev.dev/noor']] },
  { id:'sweda', accent:LIME, title:'SWEDA', sub:'Clothing brand', img:'assets/sweda.svg', side:1, z:-30,
    desc:'Sweda Collection — a clothing brand site where pieces can be viewed spinning a full 360 degrees, so you see the garment from every angle.',
    links:[['Open SWEDA','https://tekadev.dev/sweda-site/']] },
  { id:'teka-dev', accent:BLUE, title:'TEKA DEV', sub:'Programming content', img:'assets/teka-dev.svg', side:-1, z:-44,
    desc:'Programming explained in Egyptian Arabic, from zero: Python tips and a step-by-step Arabic Python course, one short video at a time.',
    links:[['Watch on TikTok','https://www.tiktok.com/@inla']] },
  { id:'contact', accent:BLUE, title:'CONTACT', sub:'Say hello', img:'assets/contact.svg', side:1, z:-58,
    desc:'Find Teka on TikTok, Instagram and GitHub — or reach him through his site, where the WhatsApp contact lives.',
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
renderer.toneMappingExposure = 1.45;

const scene = new THREE.Scene();
scene.background = new THREE.Color(BG);
scene.fog = new THREE.FogExp2(BG, 0.028);

const camera = new THREE.PerspectiveCamera(58, innerWidth/innerHeight, 0.1, 140);
const START_Z = 10, END_Z = -64;
camera.position.set(0, 2.1, START_Z);

// ---------- lighting: one soft key + neon rims, no flat ambient ----------
const key = new THREE.SpotLight(WHITE, 260, 60, Math.PI/4.5, 0.65, 1.6);
key.position.set(0, 7.5, 6);
scene.add(key, key.target);
const rimCyan = new THREE.PointLight(BLUE, 90, 46, 1.8); rimCyan.position.set(-4, 4.4, -26); scene.add(rimCyan);
const rimLime  = new THREE.PointLight(LIME,  55, 42, 1.8); rimLime.position.set(4, 3.6, -48);  scene.add(rimLime);
const fill = new THREE.HemisphereLight(0x2a4d8f, 0x0a1626, 1.1); scene.add(fill);
const entranceGlow = new THREE.PointLight(BLUE, 120, 30, 1.7); entranceGlow.position.set(0,4.2,1); scene.add(entranceGlow);

// ---------- corridor from primitives ----------
const LEN = 86, W = 10, H = 6.4, CZ = -28; // corridor centre z
const wallMat = new THREE.MeshStandardMaterial({ color:0x1d3358, roughness:0.92, metalness:0.08 });
const darkMat = new THREE.MeshStandardMaterial({ color:0x101f3a, roughness:0.95 });

function box(w,h,d,mat,x,y,z){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  m.position.set(x,y,z); scene.add(m); return m;
}
// floor — polished: low roughness + metalness gives soft neon sheen
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(W, LEN),
  new THREE.MeshStandardMaterial({ color:0x12233f, roughness: lowEnd ? 0.6 : 0.16, metalness: lowEnd ? 0.1 : 0.85 })
);
floor.rotation.x = -Math.PI/2; floor.position.set(0, 0, CZ); scene.add(floor);

box(W, 0.2, LEN, darkMat, 0, H, CZ);                 // ceiling
box(0.25, H, LEN, wallMat, -W/2, H/2, CZ);           // left wall
box(0.25, H, LEN, wallMat,  W/2, H/2, CZ);           // right wall
box(W, H, 0.25, wallMat, 0, H/2, CZ - LEN/2);        // end wall
// entrance surround (doorway the camera passes through)
box(3.4, H, 0.4, wallMat, -3.3, H/2, 4);
box(3.4, H, 0.4, wallMat,  3.3, H/2, 4);
box(W, 1.7, 0.4, wallMat, 0, H - 0.85, 4);

// neon strips: ceiling edges + skirting, both sides
const stripMat = new THREE.MeshBasicMaterial({ color: BLUE });
const stripMatLime = new THREE.MeshBasicMaterial({ color: LIME });
for (const s of [-1, 1]) {
  box(0.07, 0.07, LEN, stripMat, s*(W/2-0.18), H-0.35, CZ);      // ceiling strip
  box(0.07, 0.07, LEN, stripMat, s*(W/2-0.18), 0.22, CZ);        // skirting strip
  if (!lowEnd) { // fake floor reflection: mirrored, faded strips under floor level
    const refl = new THREE.Mesh(new THREE.BoxGeometry(0.09,0.02,LEN),
      new THREE.MeshBasicMaterial({ color:BLUE, transparent:true, opacity:0.20 }));
    refl.position.set(s*(W/2-0.55), 0.012, CZ); scene.add(refl);
  }
}
// doorway glow outline
box(0.08, 4.7, 0.08, stripMat, -1.62, 2.35, 3.78);
box(0.08, 4.7, 0.08, stripMat,  1.62, 2.35, 3.78);
box(3.32, 0.08, 0.08, stripMatLime, 0, 4.72, 3.78);
// ceiling cross beams with red accent every other bay
for (let i = 0; i < 7; i++) {
  const z = -2 - i*11;
  box(W, 0.16, 0.3, darkMat, 0, H-0.25, z);
  box(W-0.6, 0.045, 0.045, i % 2 ? stripMatLime : stripMat, 0, H-0.36, z);
}
// end-of-corridor glow disc
const endGlow = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48),
  new THREE.MeshBasicMaterial({ color:BLUE, transparent:true, opacity:0.85 }));
endGlow.position.set(0, 3, CZ - LEN/2 + 0.2); scene.add(endGlow);
const endRing = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.82, 64),
  new THREE.MeshBasicMaterial({ color:LIME, side:THREE.DoubleSide }));
endRing.position.copy(endGlow.position); scene.add(endRing);


// ---------- v2: richer 3D dressing ----------
const anim = { rings:[], icons:[], shards:[], beams:[], strips:[], portal:null, portal2:null, particles:null };
const glowMat = c => new THREE.MeshBasicMaterial({ color:c, transparent:true, opacity:0.9 });
const haloGeo = new THREE.TorusGeometry(1.15, 0.035, 10, 72);
const haloGeo2 = new THREE.TorusGeometry(0.82, 0.022, 10, 64);
const shardGeo = new THREE.OctahedronGeometry(0.16);
const shardMats = [BLUE, LIME, WHITE, CYAN].map(c=>new THREE.MeshStandardMaterial({color:c, emissive:c, emissiveIntensity:0.85, roughness:0.25, metalness:0.4, transparent:true, opacity:0.92}));

// ceiling arches / ribs + entrance arch
const archGeo = new THREE.TorusGeometry(W/2-0.15, 0.07, 10, 48, Math.PI);
const archMats = [BLUE, LIME, BLUE].map(c=>new THREE.MeshStandardMaterial({color:0x162542, emissive:c, emissiveIntensity:0.55, roughness:0.4, metalness:0.6}));
for (let i=0;i<9;i++){
  const a=new THREE.Mesh(archGeo, archMats[i%3]);
  a.position.set(0, 1.45, 2-i*8.5); scene.add(a);
  const trim=new THREE.Mesh(new THREE.TorusGeometry(W/2-0.15,0.018,8,48,Math.PI), glowMat([BLUE,LIME,BLUE][i%3]));
  trim.position.copy(a.position); trim.position.z+=0.09; scene.add(trim);
}
// entrance arch (bigger, in front of doorway)
const entranceArch=new THREE.Mesh(new THREE.TorusGeometry(2.5,0.09,12,64,Math.PI),
  new THREE.MeshStandardMaterial({color:0x162542, emissive:BLUE, emissiveIntensity:0.9, roughness:0.3, metalness:0.7}));
entranceArch.position.set(0,2.35,3.6); scene.add(entranceArch);
const entranceArch2=new THREE.Mesh(new THREE.TorusGeometry(2.78,0.03,10,64,Math.PI), glowMat(LIME));
entranceArch2.position.set(0,2.35,3.55); scene.add(entranceArch2);

// animated floor grid / reflection strips (moving toward visitor)
const stripGeo=new THREE.BoxGeometry(W-1.2,0.015,0.06);
for(let i=0;i<(lowEnd?10:22);i++){
  const m=new THREE.Mesh(stripGeo, new THREE.MeshBasicMaterial({color:i%3?BLUE:LIME, transparent:true, opacity:0.28}));
  m.position.set(0,0.015,6-i*3.4); scene.add(m); anim.strips.push(m);
}
// centre floor light ribbon
box(0.14,0.02,LEN, new THREE.MeshBasicMaterial({color:LIME,transparent:true,opacity:0.22}), 0,0.02,CZ);

// light beams from ceiling (fake volumetrics)
if(!lowEnd){
  const beamGeo=new THREE.ConeGeometry(1.5,5.6,24,1,true);
  for(let i=0;i<6;i++){
    const c=[BLUE,LIME,BLUE][i%3];
    const b=new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.055,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
    b.position.set(i%2?2.4:-2.4,3.6,-6-i*11); b.rotation.z=i%2?0.16:-0.16;
    scene.add(b); anim.beams.push(b);
  }
}
// floating particles / dust
if(!lowEnd){
  const N=650, pos=new Float32Array(N*3), col=new Float32Array(N*3);
  const cols=[new THREE.Color(BLUE),new THREE.Color(LIME),new THREE.Color(WHITE),new THREE.Color(CYAN)];
  for(let i=0;i<N;i++){
    pos[i*3]=(Math.random()-0.5)*8.6; pos[i*3+1]=0.3+Math.random()*5.6; pos[i*3+2]=8-Math.random()*78;
    const c=cols[i%4]; col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  anim.particles=new THREE.Points(g,new THREE.PointsMaterial({size:0.055,vertexColors:true,transparent:true,opacity:0.85,depthWrite:false,blending:THREE.AdditiveBlending}));
  scene.add(anim.particles);
}
// floating geometric shards
for(let i=0;i<(lowEnd?10:30);i++){
  const m=new THREE.Mesh(shardGeo, shardMats[i%4]);
  m.position.set((Math.random()-0.5)*7.6, 0.8+Math.random()*4.8, 4-Math.random()*70);
  m.scale.setScalar(0.45+Math.random()*0.9);
  m.userData={ph:Math.random()*6.28, sp:0.4+Math.random()*0.9, y:m.position.y};
  scene.add(m); anim.shards.push(m);
}
// animated end portal rings
anim.portal=new THREE.Mesh(new THREE.TorusGeometry(2.05,0.06,12,80), glowMat(BLUE));
anim.portal.position.set(0,3,CZ-LEN/2+0.45); scene.add(anim.portal);
anim.portal2=new THREE.Mesh(new THREE.TorusGeometry(2.45,0.035,10,80), glowMat(LIME));
anim.portal2.position.copy(anim.portal.position); scene.add(anim.portal2);
const portalLight=new THREE.PointLight(LIME,70,26,1.8); portalLight.position.set(0,3,-66); scene.add(portalLight);

// ---------- framed panels ----------
const loader = new THREE.TextureLoader();
const frameMeshes = [];
const labelsRoot = document.getElementById('labels');

for (const p of PROJECTS) {
  const g = new THREE.Group();
  const x = p.side * (W/2 - 0.16);
  g.position.set(x, 3.0, p.z);
  g.rotation.y = p.side < 0 ? Math.PI/2 : -Math.PI/2;

  const backing = new THREE.Mesh(new THREE.BoxGeometry(5.3, 3.7, 0.12),
    new THREE.MeshStandardMaterial({ color:0x101f3a, roughness:0.7, metalness:0.3 }));
  g.add(backing);

  const tex = loader.load(p.img);
  tex.colorSpace = THREE.SRGBColorSpace;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 3.27),
    new THREE.MeshStandardMaterial({ map:tex, roughness:0.55, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:0.34 }));
  art.position.z = 0.08; art.userData.project = p;
  g.add(art); frameMeshes.push(art);

  // thin glowing border
  const bMat = new THREE.MeshBasicMaterial({ color: p.accent });
  const bw = 5.06, bh = 3.43, t = 0.045;
  const mk = (w,h,px,py)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.05),bMat); m.position.set(px,py,0.1); g.add(m); };
  mk(bw, t, 0,  bh/2); mk(bw, t, 0, -bh/2); mk(t, bh, -bw/2, 0); mk(t, bh, bw/2, 0);

  // soft light spill in front of each frame
  const spill = new THREE.PointLight(p.accent, 22, 11, 2);
  spill.position.set(0, 0.4, 1.6); g.add(spill);


  // rotating neon halo above panel
  const halo=new THREE.Mesh(haloGeo, glowMat(p.accent));
  halo.position.set(0,2.55,0.55); halo.rotation.x=Math.PI/2.4; g.add(halo); anim.rings.push(halo);
  const halo2=new THREE.Mesh(haloGeo2, glowMat(WHITE));
  halo2.position.copy(halo.position); halo2.rotation.x=Math.PI/1.7; g.add(halo2); anim.rings.push(halo2);

  // hologram pedestal + primitive 3D icon in front of panel
  const ped=new THREE.Group(); ped.position.set(0,-2.15,1.55); g.add(ped);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(0.62,0.78,0.22,36),
    new THREE.MeshStandardMaterial({color:0x162542, emissive:p.accent, emissiveIntensity:0.35, roughness:0.3, metalness:0.8}));
  ped.add(base);
  const disc=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.025,10,48), glowMat(p.accent));
  disc.rotation.x=Math.PI/2; disc.position.y=0.14; ped.add(disc); anim.rings.push(disc);
  const beam=new THREE.Mesh(new THREE.ConeGeometry(0.55,1.5,24,1,true),
    new THREE.MeshBasicMaterial({color:p.accent,transparent:true,opacity:0.10,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  beam.position.y=0.85; ped.add(beam); anim.beams.push(beam);
  const icon=new THREE.Group(); icon.position.y=1.15; ped.add(icon);
  const im=new THREE.MeshStandardMaterial({color:p.accent, emissive:p.accent, emissiveIntensity:0.75, roughness:0.25, metalness:0.5});
  const wm=new THREE.MeshStandardMaterial({color:WHITE, emissive:WHITE, emissiveIntensity:0.35, roughness:0.3, metalness:0.3});
  if(p.id==='noor'){ // crescent moon: sphere minus look via torus arc + star
    const moon=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.16,14,40,Math.PI*1.45), im);
    moon.rotation.z=Math.PI*0.78; icon.add(moon);
    const star=new THREE.Mesh(new THREE.OctahedronGeometry(0.17), wm); star.position.set(0.38,0.34,0); icon.add(star);
  } else if(p.id==='sweda'){ // hanger + shirt-ish abstract
    const hook=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.035,10,32,Math.PI*1.4), wm);
    hook.position.y=0.52; hook.rotation.z=Math.PI*0.8; icon.add(hook);
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,1.15,10), im);
    bar.rotation.z=Math.PI/2; bar.position.y=0.3; icon.add(bar);
    const body=new THREE.Mesh(new THREE.BoxGeometry(0.78,0.72,0.14), im); body.position.y=-0.12; icon.add(body);
    for(const sd of [-1,1]){ const sleeve=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.3,0.14), im);
      sleeve.position.set(sd*0.52,0.12,0); sleeve.rotation.z=sd*-0.5; icon.add(sleeve); }
  } else if(p.id==='teka-dev'){ // rotating code cube + brackets
    const cube=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.62,0.62),
      new THREE.MeshStandardMaterial({color:0x0d2a52, emissive:BLUE, emissiveIntensity:0.25, roughness:0.2, metalness:0.6, transparent:true, opacity:0.92}));
    icon.add(cube);
    const edges=new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry), new THREE.LineBasicMaterial({color:BLUE}));
    edges.scale.setScalar(1.02); icon.add(edges);
    for(const sd of [-1,1]){ const br=new THREE.Mesh(new THREE.TorusGeometry(0.3,0.045,10,32,Math.PI*1.15), wm);
      br.position.x=sd*0.62; br.rotation.z=sd<0?Math.PI*0.93:-Math.PI*0.08; icon.add(br); }
  } else { // contact: chat bubble sphere + tail + dots
    const bubble=new THREE.Mesh(new THREE.SphereGeometry(0.48,32,24), im);
    bubble.scale.set(1.15,0.9,0.75); icon.add(bubble);
    const tail=new THREE.Mesh(new THREE.ConeGeometry(0.18,0.42,16), im);
    tail.position.set(-0.32,-0.5,0); tail.rotation.z=0.7; icon.add(tail);
    for(let i=-1;i<=1;i++){ const d=new THREE.Mesh(new THREE.SphereGeometry(0.07,14,12), wm);
      d.position.set(i*0.24,0.02,0.38); icon.add(d); }
  }
  icon.userData={ph:Math.random()*6.28, y:icon.position.y};
  anim.icons.push(icon);
  p.halo=halo;

  scene.add(g);
  p.group = g;

  // HTML title plate (real text, projected each frame)
  const el = document.createElement('div');
  el.className = 'plate';
  el.innerHTML = `<b>${p.title}</b><span>${p.sub}</span>`;
  labelsRoot.appendChild(el);
  p.label = el;
  p.labelPos = new THREE.Vector3(x - p.side*0.2, 0.92, p.z);
}

// ---------- optional bloom (capable devices only) ----------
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
    const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.75, 0.85, 0.62);
    composer.addPass(bloom);
  } catch (e) { composer = null; }
}

// ---------- movement state ----------
const startParam = parseFloat(new URLSearchParams(location.search).get('z'));
const state = { z: isNaN(startParam)?START_Z:THREE.MathUtils.clamp(startParam,END_Z,START_Z), targetZ: isNaN(startParam)?START_Z:THREE.MathUtils.clamp(startParam,END_Z,START_Z), focus: null, mx: 0, my: 0 };
const clampZ = v => THREE.MathUtils.clamp(v, END_Z, START_Z);
const dur = reduced ? 0.25 : 1.15;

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
  document.getElementById('panelKicker').textContent = p.sub;
  document.getElementById('panelTitle').textContent = p.title;
  document.getElementById('panelDesc').textContent = p.desc;
  document.getElementById('panelLinks').innerHTML = p.links
    .map(([t,u],i)=>`<a class="${i?'secondary':''}" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('');
  panel.classList.add('open'); panel.setAttribute('aria-hidden','false');

  const camPos = { x: p.side * 0.4, y: 2.6, z: p.z + 0.4 };
  gsap.to(camera.position, { ...camPos, duration: dur, ease:'power3.inOut' });
  gsap.to(state, { targetZ: p.z + 0.4, z: p.z + 0.4, duration: dur, ease:'power3.inOut' });
  const look = { x: p.side * (W/2), y: 2.9, z: p.z };
  gsap.to(lookTarget, { ...look, duration: dur, ease:'power3.inOut' });
}
function closePanel() {
  if (!state.focus) return;
  state.focus = null;
  panel.classList.remove('open'); panel.setAttribute('aria-hidden','true');
  gsap.to(camera.position, { x:0, y:2.1, duration: dur, ease:'power3.inOut' });
  gsap.to(lookTarget, { x:0, y:2.1, z: state.targetZ - 12, duration: dur, ease:'power3.inOut' });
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
  if (!state.focus) {
    state.z += (state.targetZ - state.z) * (reduced ? 0.2 : 0.065);
    camera.position.z = state.z;
    const px = reduced ? 0 : state.mx * 0.55;
    const py = reduced ? 0 : -state.my * 0.3;
    camera.position.x += (px - camera.position.x) * 0.05;
    camera.position.y += ((2.1 + py + (reduced?0:Math.sin(clock.elapsedTime*1.25)*0.045)) - camera.position.y) * 0.05;
    lookTarget.set(camera.position.x * 1.6, 2.1 + py * 1.4, state.z - 12);
  }
  camera.lookAt(lookTarget);
  key.position.z = camera.position.z + 4;
  key.target.position.set(0, 2, camera.position.z - 14);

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

  const t = clock.getElapsedTime();
  const motion = reduced ? 0.15 : 1;
  for (const r of anim.rings) { r.rotation.z += 0.006*motion; r.rotation.y += 0.004*motion; }
  for (const ic of anim.icons) {
    ic.rotation.y += 0.012*motion;
    ic.position.y = ic.userData.y + Math.sin(t*1.6*motion + ic.userData.ph) * 0.09;
  }
  for (const sh of anim.shards) {
    sh.rotation.x += 0.01*sh.userData.sp*motion; sh.rotation.y += 0.014*sh.userData.sp*motion;
    sh.position.y = sh.userData.y + Math.sin(t*sh.userData.sp*motion + sh.userData.ph) * 0.22;
  }
  for (const b of anim.beams) b.material.opacity = (b.geometry.type==='ConeGeometry' && b.parent===scene ? 0.045 : 0.09) + Math.sin(t*1.8)*0.018*motion;
  for (const st of anim.strips) {
    st.position.z += 0.045*motion;
    if (st.position.z > 8) st.position.z -= 74;
    st.material.opacity = 0.16 + 0.16*Math.abs(Math.sin(t*1.4 + st.position.z*0.2));
  }
  if (anim.particles) { anim.particles.rotation.y = Math.sin(t*0.05)*0.02*motion; anim.particles.position.y = Math.sin(t*0.35)*0.12*motion; }
  if (anim.portal) {
    anim.portal.rotation.z += 0.008*motion;
    anim.portal2.rotation.z -= 0.005*motion;
    const ps = 1 + Math.sin(t*1.7)*0.045*motion;
    anim.portal.scale.setScalar(ps); anim.portal2.scale.setScalar(2-ps);
    endGlow.material.opacity = 0.65 + Math.sin(t*2.1)*0.2*motion;
  }
  // panel hover glow / scale (raycast from last pointer)
  if (!state.focus) {
    ptr.set(state.mx, -state.my);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(frameMeshes)[0];
    const hp = hit ? hit.object.userData.project : null;
    if (hp !== hovered) { hovered = hp; canvas.style.cursor = hp ? 'pointer' : 'grab'; }
  } else hovered = state.focus;
  for (const p of PROJECTS) {
    const target = (p === hovered) ? 1.035 : 1;
    const cur = p.group.scale.x + (target - p.group.scale.x) * 0.12;
    p.group.scale.setScalar(cur);
    if (p.halo) p.halo.material.opacity = p === hovered ? 1 : 0.75;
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

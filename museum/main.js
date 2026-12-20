import * as THREE from 'three';

const CYAN = 0x00ebd4, RED = 0xfe0e33, BG = 0x000e23, WHITE = 0xfdfffc;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(pointer: coarse)').matches || innerWidth < 760;

const PROJECTS = [
  { id:'noor', title:'NOOR', sub:'Islamic companion app', img:'assets/noor.svg', side:-1, z:-16,
    desc:'A calm Islamic companion on the web: digital tasbih, daily adhkar, prayer times and a Ramadan countdown — built to be opened every day.',
    links:[['Open NOOR','https://tekadev.dev/noor']] },
  { id:'sweda', title:'SWEDA', sub:'Clothing brand', img:'assets/sweda.svg', side:1, z:-30,
    desc:'Sweda Collection — a clothing brand site where pieces can be viewed spinning a full 360 degrees, so you see the garment from every angle.',
    links:[['Open SWEDA','https://tekadev.dev/sweda-site/']] },
  { id:'teka-dev', title:'TEKA DEV', sub:'Programming content', img:'assets/teka-dev.svg', side:-1, z:-44,
    desc:'Programming explained in Egyptian Arabic, from zero: Python tips and a step-by-step Arabic Python course, one short video at a time.',
    links:[['Watch on TikTok','https://www.tiktok.com/@inla']] },
  { id:'contact', title:'CONTACT', sub:'Say hello', img:'assets/contact.svg', side:1, z:-58,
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
const rimCyan = new THREE.PointLight(CYAN, 90, 46, 1.8); rimCyan.position.set(-4, 4.4, -26); scene.add(rimCyan);
const rimRed  = new THREE.PointLight(RED,  55, 42, 1.8); rimRed.position.set(4, 3.6, -48);  scene.add(rimRed);
const fill = new THREE.HemisphereLight(0x14406e, 0x00060f, 1.1); scene.add(fill);
const entranceGlow = new THREE.PointLight(CYAN, 120, 30, 1.7); entranceGlow.position.set(0,4.2,1); scene.add(entranceGlow);

// ---------- corridor from primitives ----------
const LEN = 86, W = 10, H = 6.4, CZ = -28; // corridor centre z
const wallMat = new THREE.MeshStandardMaterial({ color:0x0b2748, roughness:0.92, metalness:0.08 });
const darkMat = new THREE.MeshStandardMaterial({ color:0x030d1d, roughness:0.95 });

function box(w,h,d,mat,x,y,z){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
  m.position.set(x,y,z); scene.add(m); return m;
}
// floor — polished: low roughness + metalness gives soft neon sheen
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(W, LEN),
  new THREE.MeshStandardMaterial({ color:0x04101f, roughness: lowEnd ? 0.6 : 0.16, metalness: lowEnd ? 0.1 : 0.85 })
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
const stripMat = new THREE.MeshBasicMaterial({ color: CYAN });
const stripMatRed = new THREE.MeshBasicMaterial({ color: RED });
for (const s of [-1, 1]) {
  box(0.07, 0.07, LEN, stripMat, s*(W/2-0.18), H-0.35, CZ);      // ceiling strip
  box(0.07, 0.07, LEN, stripMat, s*(W/2-0.18), 0.22, CZ);        // skirting strip
  if (!lowEnd) { // fake floor reflection: mirrored, faded strips under floor level
    const refl = new THREE.Mesh(new THREE.BoxGeometry(0.09,0.02,LEN),
      new THREE.MeshBasicMaterial({ color:CYAN, transparent:true, opacity:0.20 }));
    refl.position.set(s*(W/2-0.55), 0.012, CZ); scene.add(refl);
  }
}
// doorway glow outline
box(0.08, 4.7, 0.08, stripMat, -1.62, 2.35, 3.78);
box(0.08, 4.7, 0.08, stripMat,  1.62, 2.35, 3.78);
box(3.32, 0.08, 0.08, stripMatRed, 0, 4.72, 3.78);
// ceiling cross beams with red accent every other bay
for (let i = 0; i < 7; i++) {
  const z = -2 - i*11;
  box(W, 0.16, 0.3, darkMat, 0, H-0.25, z);
  box(W-0.6, 0.045, 0.045, i % 2 ? stripMatRed : stripMat, 0, H-0.36, z);
}
// end-of-corridor glow disc
const endGlow = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48),
  new THREE.MeshBasicMaterial({ color:CYAN, transparent:true, opacity:0.85 }));
endGlow.position.set(0, 3, CZ - LEN/2 + 0.2); scene.add(endGlow);
const endRing = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.82, 64),
  new THREE.MeshBasicMaterial({ color:RED, side:THREE.DoubleSide }));
endRing.position.copy(endGlow.position); scene.add(endRing);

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
    new THREE.MeshStandardMaterial({ color:0x020a18, roughness:0.7, metalness:0.3 }));
  g.add(backing);

  const tex = loader.load(p.img);
  tex.colorSpace = THREE.SRGBColorSpace;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 3.27),
    new THREE.MeshStandardMaterial({ map:tex, roughness:0.55, emissive:0xffffff, emissiveMap:tex, emissiveIntensity:0.34 }));
  art.position.z = 0.08; art.userData.project = p;
  g.add(art); frameMeshes.push(art);

  // thin glowing border
  const bMat = new THREE.MeshBasicMaterial({ color: p.id === 'sweda' ? RED : CYAN });
  const bw = 5.06, bh = 3.43, t = 0.045;
  const mk = (w,h,px,py)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.05),bMat); m.position.set(px,py,0.1); g.add(m); };
  mk(bw, t, 0,  bh/2); mk(bw, t, 0, -bh/2); mk(t, bh, -bw/2, 0); mk(t, bh, bw/2, 0);

  // soft light spill in front of each frame
  const spill = new THREE.PointLight(p.id === 'sweda' ? RED : CYAN, 14, 9, 2);
  spill.position.set(0, 0.4, 1.6); g.add(spill);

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
    const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.7, 0.72);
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

function tick() {
  requestAnimationFrame(tick);
  if (!state.focus) {
    state.z += (state.targetZ - state.z) * (reduced ? 0.2 : 0.065);
    camera.position.z = state.z;
    const px = reduced ? 0 : state.mx * 0.55;
    const py = reduced ? 0 : -state.my * 0.3;
    camera.position.x += (px - camera.position.x) * 0.05;
    camera.position.y += ((2.1 + py) - camera.position.y) * 0.05;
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
  if (composer) composer.render(); else renderer.render(scene, camera);
}
tick();

addEventListener('resize', () => {
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if (composer) composer.setSize(innerWidth, innerHeight);
});

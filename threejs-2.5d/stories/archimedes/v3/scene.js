// Mizo 2.5D: STORY 3 "The Golden Crown" (Archimedes, Syracuse, ~250 BC). Built on kit.js (dragon_full8 engine + Greek costumes).
// Original take: a naked man runs through Syracuse; the king's crown; the goldsmith's trick; the bath; two bowls of water.
import { THREE, W, H, INK, cv, tex, lin, rr, inkStroke, makePuppet, renderer, scene, cam, sun, POST, GRAD, toon, vol, own, card, ground,
  makeHL, pulse, ease, lerp, camRig, makeFrame, makeCollide, finalizeShadows } from './kit.js';

const N = 1420; window.N = N; window.CUTS_ONLY = true;   /* 47.3 s at 30 fps, timed to the Mizo Narrator v3 voice */
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const sec = s => Math.round(s * 30);
const LN = [0, 5.66, 9.955, 14.995, 20.29, 22.34, 27.475, 29.185, 37.675, 41.715, 43.66, 46.8].map(sec);
const PX = 150, WX = 300, HX = 450;   /* sets: street x=0, palace, workshop, Archimedes' house */

POST.uniforms.expo.value = 0.98; POST.uniforms.lift.value = 0.02; POST.uniforms.satB.value = 1.58; POST.uniforms.con.value = 0.0;
GRAD.image.data[0] = 85; GRAD.image.data[1] = 170; GRAD.needsUpdate = true;
let hemi = null; scene.traverse(o => { if (o.isHemisphereLight) hemi = o; }); scene.add(sun.target);
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); sun.shadow.camera.updateProjectionMatrix();

// ---------------------------------------------------------------- painted surfaces
function paintPaving() { const [c, g] = cv(1024, 1024); g.fillStyle = '#cdbb9a'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { const v = 0.88 + rnd() * 0.18, ox = (y % 2) * 85; g.fillStyle = `rgb(${205 * v | 0},${187 * v | 0},${154 * v | 0})`; rr(x * 170 + ox + 5, y * 128 + 5, 160, 118, 14, g); g.fill(); }
  for (let i = 0; i < 1800; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,245,225,0.14)' : 'rgba(80,60,40,0.14)'; g.fillRect(rnd() * 1024, rnd() * 1024, 3 + rnd() * 5, 3 + rnd() * 5); }
  return tex(c, [2, 8]); }
function paintPlaster(base) { const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(120,90,60,0.10)'; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 9, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(110,80,60,0.28)'; g.lineWidth = 2; for (let y = 0; y < 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); for (let x = (y / 64 % 2) * 64; x < 512; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } }
  g.strokeStyle = 'rgba(80,60,50,0.45)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 40; y += 10 + rnd() * 20; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(150,110,70,0.18)'; g.fillRect(0, 440, 512, 72); return tex(c); }
function paintMarble() { const [c, g] = cv(1024, 1024); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e8dcc4' : '#b8a2c0'; g.fillRect(x * 128, y * 128, 128, 128); }
  g.strokeStyle = 'rgba(90,70,90,0.25)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { let x = rnd() * 1024, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 90; y += (rnd() - 0.3) * 60; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(60,40,50,0.45)'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 1024); g.moveTo(0, i * 128); g.lineTo(1024, i * 128); g.stroke(); }
  return tex(c, [2, 3]); }
function paintPalaceWall() { const [c, g] = cv(1024, 512); g.fillStyle = lin(g.createLinearGradient(0, 0, 0, 512), [[0, '#e8d6b0'], [1, '#d8c094']]); g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 3; i++) { const x0 = 60 + i * 330; g.fillStyle = '#6a2a7a'; g.beginPath(); g.moveTo(x0, 30); g.quadraticCurveTo(x0 + 110, 70, x0 + 220, 30); g.lineTo(x0 + 205, 470); g.lineTo(x0 + 15, 470); g.closePath(); g.fill(); inkStroke(g, 6);   /* purple banner */
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 8; for (const fx of [50, 110, 170]) { g.beginPath(); g.moveTo(x0 + fx, 60); g.lineTo(x0 + fx - 4, 460); g.stroke(); }
    g.fillStyle = '#e8c048'; g.beginPath(); g.arc(x0 + 110, 210, 46, 0, 7); g.fill(); inkStroke(g, 5); g.fillStyle = '#6a2a7a'; g.beginPath(); g.arc(x0 + 110, 210, 30, 0, 7); g.fill(); }
  g.fillStyle = '#b8863a'; g.fillRect(0, 0, 1024, 22); g.fillRect(0, 486, 1024, 26); g.strokeStyle = 'rgba(60,30,20,0.6)'; g.lineWidth = 4; g.beginPath();
  for (let x = 0; x < 1024; x += 32) { g.moveTo(x, 508); g.lineTo(x, 490); g.lineTo(x + 20, 490); g.lineTo(x + 20, 500); g.lineTo(x + 10, 500); } g.stroke(); return tex(c, [2, 1]); }
function paintMosaic() { const [c, g] = cv(1024, 1024); g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 32, y - 32); const ring = Math.floor(d / 5) % 3; g.fillStyle = ['#d8c8a8', '#3f7ab0', '#e8dcc0'][ring]; if (d > 30) g.fillStyle = (x + y) % 2 ? '#c8b088' : '#d8c8a8'; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); }
  return tex(c, [1, 1]); }
function paintStoneWall() { const [c, g] = cv(1024, 512); g.fillStyle = '#7a6250'; g.fillRect(0, 0, 1024, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const v = 0.85 + rnd() * 0.25, ox = (y % 2) * 60; g.fillStyle = `rgb(${132 * v | 0},${108 * v | 0},${88 * v | 0})`; rr(x * 120 + ox - 50, y * 64 + 3, 112, 58, 8, g); g.fill(); }
  return tex(c, [2, 1]); }
function paintStreaks() { const [c, g] = cv(256, 256); g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 9; i++) { const x = 10 + i * 28 + rnd() * 8, w = 8 + rnd() * 9; g.fillStyle = 'rgba(120,200,236,0.92)'; g.fillRect(x, 0, w, 256); g.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 3; k++) g.fillRect(x + 2, rnd() * 256, 3, 20 + rnd() * 40); }
  const t = tex(c, [4, 1]); return t; }

function paintWood() { const [c, g] = cv(512, 128); g.fillStyle = '#8a5a3a'; g.fillRect(0, 0, 512, 128); g.strokeStyle = 'rgba(50,28,16,0.35)'; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const y0 = rnd() * 128; g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y0 + Math.sin(x * 0.02 + i) * 4); g.stroke(); }
  g.strokeStyle = 'rgba(40,20,10,0.6)'; g.lineWidth = 3; for (const y of [0, 64, 127]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); } return tex(c); }
const WOOD = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: GRAD, map: paintWood() });
// ---------------------------------------------------------------- SET 1: Syracuse street (x = 0)
{ const [c, g] = cv(64, 512); g.fillStyle = lin(g.createLinearGradient(0, 0, 0, 512), [[0, '#4f8fd8'], [0.55, '#9cc8ee'], [1, '#f2e2c0']]); g.fillRect(0, 0, 64, 512);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(110, 24, 16), new THREE.MeshBasicMaterial({ map: tex(c), side: THREE.BackSide, fog: false })); sky.position.set(0, 0, -10); scene.add(sky); }
ground(paintPaving(), 6, 64, 0, -10, 0.004);
ground(paintPlaster('#d9c49a'), 60, 80, 0, -10, 0);
const PLASTER = paintPlaster('#f2e8d2'), PLASTER2 = paintPlaster('#ead2b4');
function gHouse(x, z, w, h, d, side, wallT) { own('house'); const Hs = new THREE.Group(); Hs.position.set(x, 0, z); Hs.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(Hs);   /* local +z faces the street */
  const wm = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: GRAD, map: wallT }); vol(new THREE.BoxGeometry(w, h, d), wm, 0, h / 2, 0, 1.02, Hs, 'house');
  const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.3, 0); sh.lineTo(0, 0.9); sh.lineTo(w / 2 + 0.3, 0); sh.lineTo(-w / 2 - 0.3, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.5, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.5) / 2); vol(rg, '#c8643a', 0, h, 0, 1.02, Hs, 'house');
  for (let k = 0; k < Math.floor(w / 0.5); k++) vol(new THREE.CylinderGeometry(0.06, 0.06, d + 0.5, 6), '#a84e2c', -w / 2 + 0.25 + k * 0.5, h + 0.05, 0, 0, Hs, 'house').rotation.x = Math.PI / 2;
  vol(new THREE.BoxGeometry(0.8, 1.6, 0.06), '#3f6a9a', 0, 0.8, d / 2 + 0.03, 1.06, Hs, 'house');                       /* blue door */
  vol(new THREE.BoxGeometry(1.0, 0.12, 0.3), '#e8dcc4', 0, 1.7, d / 2 + 0.12, 1.06, Hs, 'house');                       /* lintel */
  for (const sx of [-1, 1]) { vol(new THREE.BoxGeometry(0.55, 0.55, 0.06), '#2a3040', sx * w * 0.3, h * 0.66, d / 2 + 0.03, 1.06, Hs, 'house');
    vol(new THREE.BoxGeometry(0.22, 0.6, 0.05), '#4a8a6a', sx * w * 0.3 - 0.4, h * 0.66, d / 2 + 0.05, 1.06, Hs, 'house');
    vol(new THREE.BoxGeometry(0.22, 0.6, 0.05), '#4a8a6a', sx * w * 0.3 + 0.4, h * 0.66, d / 2 + 0.05, 1.06, Hs, 'house'); }
  const ow = 'house#' + (OWNH++); Hs.traverse(o => { if (o.userData && o.userData.solid) o.userData.owner = ow; }); }
let OWNH = 0;
for (const [z, w, h] of [[-27, 5, 3.4], [-21, 4.4, 3.0], [-15.5, 5.2, 3.8], [-9.8, 4.6, 3.2], [-4.2, 5.0, 3.6], [1.2, 4.4, 3.0], [6.6, 5.2, 3.4], [12.4, 4.6, 3.2]])
  for (const side of [-1, 1]) gHouse(side * 4.6, z + (side > 0 ? 1.4 : 0), w * (side > 0 ? 0.92 : 1), h * (side > 0 ? 1.08 : 1), 3.0, side, side > 0 ? PLASTER2 : PLASTER);
/* temple on the hill at the end of the street */
{ own('temple'); const TX = 0, TZ = -46; vol(new THREE.BoxGeometry(14, 1.2, 8), '#e8dcc4', TX, 0.6, TZ, 1.02, null, 'temple');
  for (let i = 0; i < 7; i++) { vol(new THREE.CylinderGeometry(0.42, 0.48, 6, 16), '#f2ead6', TX - 6 + i * 2, 4.2, TZ + 3.4, 1.04, null, 'temple'); }
  vol(new THREE.BoxGeometry(14, 1.0, 8), '#e8dcc4', TX, 7.7, TZ, 1.02, null, 'temple');
  const sh = new THREE.Shape(); sh.moveTo(-7.4, 0); sh.lineTo(0, 2.4); sh.lineTo(7.4, 0); sh.lineTo(-7.4, 0);
  vol(new THREE.ExtrudeGeometry(sh, { depth: 8.4, bevelEnabled: false }), '#c8643a', TX, 8.2, TZ - 4.2, 1.02, null, 'temple'); }
for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(16 + rnd() * 10, 14 + rnd() * 8, 7), toon(i % 2 ? '#a8b070' : '#98a868')); m.position.set(-48 + i * 16, 5, -78 - rnd() * 10); scene.add(m); }
/* street props: amphorae by the doors, two olive trees */
function amphora(x, z, s = 1, col = '#c0703a') { own('amphora'); const P = [[0, 0], [0.12, 0.02], [0.2, 0.18], [0.24, 0.42], [0.18, 0.66], [0.08, 0.74], [0.09, 0.86], [0.0, 0.86]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
  vol(new THREE.LatheGeometry(P, 20), col, x, 0, z, 1.05, null, 'amphora'); }
amphora(-2.75, -7.0); amphora(-2.75, -6.4, 0.85, '#a85a32'); amphora(2.8, 0.6); amphora(2.8, 9.4, 0.9, '#a85a32'); amphora(-2.75, 5.0);
function olive(x, z) { own('olive'); vol(new THREE.CylinderGeometry(0.4, 0.45, 0.5, 14), '#b8a07a', x, 0.25, z, 1.05, null, 'olive');
  vol(new THREE.CylinderGeometry(0.09, 0.13, 1.6, 8), '#6a5a44', x, 1.2, z, 1.08, null, 'olive');
  for (let k = 0; k < 4; k++) vol(new THREE.IcosahedronGeometry(0.4 + k * 0.03, 1), ['#7a9a5a', '#8aaa62', '#6a8a52'][k % 3], x + Math.sin(k * 1.9) * 0.22, 2.1 + (k % 2) * 0.3, z + Math.cos(k * 1.9) * 0.3, 1.05, null, 'olive'); }
olive(-2.3, -11.5);

/* market stall with striped awning, fruit baskets, crates (street detail) */
{ own('stall'); const SX = -2.45, SZ = -14.2; vol(new THREE.BoxGeometry(0.7, 0.8, 1.6), '#8a5a3a', SX, 0.4, SZ, 1.04, null, 'stall');
  for (const dz of [-0.75, 0.75]) for (const dx of [-0.3, 0.3]) vol(new THREE.CylinderGeometry(0.03, 0.03, 2.1, 6), '#6a4428', SX + dx, 1.05, SZ + dz, 1.1, null, 'stall');
  const [c, g] = cv(256, 64); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f2ead6' : '#c84a3a'; g.fillRect(i * 32, 0, 32, 64); }
  const aw = vol(new THREE.BoxGeometry(0.9, 0.04, 1.8), new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: GRAD, map: tex(c) }), SX + 0.05, 2.12, SZ, 1.05, null, 'stall'); aw.rotation.z = -0.18;
  for (let i = 0; i < 3; i++) { vol(new THREE.CylinderGeometry(0.2, 0.15, 0.14, 14), '#b8945a', SX, 0.87, SZ - 0.5 + i * 0.5, 1.06, null, 'stall');
    for (let k = 0; k < 5; k++) vol(new THREE.SphereGeometry(0.055, 10, 8), ['#e8483a', '#f2a63a', '#7aaa3a'][i], SX + Math.sin(k * 1.3) * 0.08, 0.97, SZ - 0.5 + i * 0.5 + Math.cos(k * 1.3) * 0.08, 1.12, null, 'stall'); } }
{ own('crates'); vol(new THREE.BoxGeometry(0.5, 0.5, 0.5), '#a8784a', 2.55, 0.25, -12.6, 1.05, null, 'crates'); vol(new THREE.BoxGeometry(0.4, 0.4, 0.4), '#987040', 2.6, 0.7, -12.55, 1.05, null, 'crates'); }
/* bunting across the street */
for (const bz of [-18, -6.5, 3.5]) { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(-3.0 + 6 * u, 3.1 - Math.sin(u * Math.PI) * 0.5, bz)); }
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 4), new THREE.MeshBasicMaterial({ color: '#3a2a1e' })); scene.add(line);
  for (let i = 1; i < 12; i++) { const p = pts[i]; const fl = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 3), toon(['#c84a3a', '#3f6a9a', '#e8c048'][i % 3])); fl.rotation.x = Math.PI; fl.position.set(p.x, p.y - 0.14, p.z); scene.add(fl); } }

// ---------------------------------------------------------------- SET 2: King Hiero's hall (x = PX)
ground(paintMarble(), 16, 28, PX, -3, 0.002);
{ const wallT = paintPalaceWall(); const back = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ map: wallT })); back.position.set(PX, 3.5, -13); scene.add(back);
  for (const sx of [-1, 1]) { const t = wallT.clone(); t.needsUpdate = true; t.repeat.set(3, 1); const s = new THREE.Mesh(new THREE.PlaneGeometry(28, 7), new THREE.MeshBasicMaterial({ map: t })); s.rotation.y = -sx * Math.PI / 2; s.position.set(PX + sx * 7.5, 3.5, 1); scene.add(s); } }
function paintFlutes() { const [c, g] = cv(256, 64); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, 256, 64); g.fillStyle = 'rgba(120,100,90,0.35)'; for (let i = 0; i < 16; i++) g.fillRect(i * 16 + 6, 0, 5, 64); return tex(c); }
const FLUTE = paintFlutes();
for (const sx of [-1, 1]) for (const z of [-10, -6.5, -3, 0.5, 4]) { own('column'); const x = PX + sx * 4.2;
  vol(new THREE.CylinderGeometry(0.36, 0.4, 6, 24), new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: GRAD, map: FLUTE }), x, 3.2, z, 1.04, null, 'column');
  vol(new THREE.BoxGeometry(1.0, 0.2, 1.0), '#e8dcc4', x, 0.1, z, 1.04, null, 'column'); vol(new THREE.CylinderGeometry(0.55, 0.38, 0.3, 24), '#e8dcc4', x, 6.35, z, 1.04, null, 'column'); vol(new THREE.BoxGeometry(1.2, 0.16, 1.2), '#e8c048', x, 6.58, z, 1.04, null, 'column'); }
own('dais'); vol(new THREE.BoxGeometry(4.0, 0.18, 2.6), '#d8c8b0', PX, 0.09, -11, 1.02, null, 'dais'); vol(new THREE.BoxGeometry(3.2, 0.18, 2.0), '#c8b498', PX, 0.27, -11.2, 1.02, null, 'dais');
for (const sx of [-1, 1]) for (let z = -11; z <= 8; z += 3.2) { own('pilaster'); vol(new THREE.BoxGeometry(0.16, 6.2, 0.5), new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: GRAD, map: FLUTE }), PX + sx * 7.38, 3.1, z, 1.03, null, 'pilaster'); }
for (let x = -6; x <= 6; x += 3) { own('pilaster'); vol(new THREE.BoxGeometry(0.5, 6.2, 0.16), new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: GRAD, map: FLUTE }), PX + x, 3.1, -12.9, 1.03, null, 'pilaster'); }
const DAIS_TOP = 0.36, TH_SEAT = DAIS_TOP + 0.5;
own('throne'); vol(new THREE.BoxGeometry(1.4, 0.5, 0.85), '#f2ead8', PX, DAIS_TOP + 0.25, -11.4, 1.04, null, 'throne');
vol(new THREE.BoxGeometry(1.2, 0.06, 0.75), '#6a2a7a', PX, TH_SEAT + 0.03, -11.42, 1.04, null, 'throne');
vol(new THREE.BoxGeometry(1.7, 2.2, 0.18), '#f2ead8', PX, TH_SEAT + 1.1, -11.9, 1.04, null, 'throne'); vol(new THREE.BoxGeometry(1.3, 1.6, 0.04), '#6a2a7a', PX, TH_SEAT + 1.05, -11.8, 1.02, null, 'throne');
vol(new THREE.BoxGeometry(1.9, 0.2, 0.26), '#e8c048', PX, TH_SEAT + 2.28, -11.9, 1.05, null, 'throne');
for (const sx of [-1, 1]) { vol(new THREE.BoxGeometry(0.16, 0.45, 0.85), '#e8c048', PX + sx * 0.78, TH_SEAT + 0.22, -11.4, 1.06, null, 'throne'); vol(new THREE.SphereGeometry(0.15, 14, 10), '#e8c048', PX + sx * 0.9, TH_SEAT + 2.45, -11.9, 1.06, null, 'throne'); }
const kingKey = new THREE.SpotLight('#ffe8b8', 5, 9, 0.5, 0.6, 1.2); kingKey.position.set(PX, 6.2, -8.4); kingKey.target.position.set(PX, 1.4, -11.2); scene.add(kingKey); scene.add(kingKey.target);
/* pedestal + purple cushion for the crown */
const PED_Z = -6.5; own('pedestal'); vol(new THREE.CylinderGeometry(0.3, 0.36, 1.0, 20), '#f2ead8', PX, 0.5, PED_Z, 1.04, null, 'pedestal'); vol(new THREE.BoxGeometry(0.6, 0.06, 0.6), '#e8c048', PX, 1.03, PED_Z, 1.05, null, 'pedestal');
const cushion = vol(new THREE.BoxGeometry(0.42, 0.08, 0.42), '#6a2a7a', PX, 1.1, PED_Z, 1.05, null, 'pedestal');
/* the crown: gold laurel wreath, real 3D leaves */
function makeCrown(parent, x, y, z, ownIt = true) { if (ownIt) own('crown'); const C = new THREE.Group(); C.position.set(x, y, z); (parent || scene).add(C);
  vol(new THREE.TorusGeometry(0.11, 0.016, 8, 32), '#f2c640', 0, 0.016, 0, 0, C, 'crown').rotation.x = Math.PI / 2;
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; for (const row of [0, 1]) { const L = vol(new THREE.SphereGeometry(0.028, 10, 8), '#ffd64a', Math.sin(a) * (0.115 + row * 0.006), 0.04 + row * 0.03, Math.cos(a) * (0.115 + row * 0.006), 1.12, C, 'crown');
    L.scale.set(0.45, 1.25, 0.25); L.parent.children.filter(c => c.userData.ink && c.geometry === L.geometry).forEach(c => c.parent.remove(c)); L.rotation.set(0, a, 0.5 + row * 0.25); } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; vol(new THREE.SphereGeometry(0.014, 8, 6), '#e04a3a', Math.sin(a) * 0.118, 0.03, Math.cos(a) * 0.118, 1.15, C, 'crown'); }
  return C; }
const crownPed = makeCrown(null, PX, 1.145, PED_Z);
const rays = new THREE.Mesh(new THREE.ConeGeometry(0.75, 4.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
rays.position.set(PX, 3.45, PED_Z); scene.add(rays);
/* tools nobody may use on it: hammer, chisel, small melting pot on a stand */
const TOOLS = new THREE.Group(); scene.add(TOOLS); own('tools');
vol(new THREE.CylinderGeometry(0.2, 0.24, 0.7, 16), '#c8b498', PX + 0.85, 0.35, PED_Z, 1.05, TOOLS, 'tools'); vol(new THREE.BoxGeometry(0.46, 0.04, 0.36), '#8a5a3a', PX + 0.85, 0.72, PED_Z, 1.06, TOOLS, 'tools');
vol(new THREE.BoxGeometry(0.06, 0.04, 0.3), '#6a4428', PX + 0.75, 0.76, PED_Z, 1.1, TOOLS, 'tools'); vol(new THREE.BoxGeometry(0.14, 0.07, 0.07), '#6a6e78', PX + 0.75, 0.775, PED_Z - 0.16, 1.1, TOOLS, 'tools');
vol(new THREE.CylinderGeometry(0.012, 0.016, 0.2, 8), '#8a8e98', PX + 0.95, 0.755, PED_Z + 0.04, 1.15, TOOLS, 'tools').rotation.x = Math.PI / 2;
vol(new THREE.CylinderGeometry(0.07, 0.05, 0.08, 14), '#5a4a3a', PX + 0.97, 0.78, PED_Z - 0.1, 1.1, TOOLS, 'tools');
/* experiment table (from line 4): balance on the left, two bowls on trays on the right */
const TT = 0.85, TZ = -3.45; const TABLE = new THREE.Group(); scene.add(TABLE); own('table');
vol(new THREE.BoxGeometry(3.2, 0.07, 0.7), WOOD, PX, TT - 0.035, TZ, 1.04, TABLE, 'table');
for (const [dx, dz] of [[-1.5, -0.28], [1.5, -0.28], [-1.5, 0.28], [1.5, 0.28]]) vol(new THREE.BoxGeometry(0.08, TT - 0.07, 0.08), '#5a3a24', PX + dx, (TT - 0.07) / 2, TZ + dz, 1.06, TABLE, 'table');
own('scale'); const BAL_X = PX - 0.9, PIV = TT + 0.8;
vol(new THREE.BoxGeometry(0.34, 0.04, 0.22), '#b8863a', BAL_X, TT + 0.02, TZ, 1.08, TABLE, 'scale'); vol(new THREE.CylinderGeometry(0.02, 0.025, 0.78, 10), '#b8863a', BAL_X, TT + 0.43, TZ, 1.15, TABLE, 'scale');
const BEAM = new THREE.Group(); BEAM.position.set(BAL_X, PIV, TZ); TABLE.add(BEAM); vol(new THREE.BoxGeometry(0.95, 0.03, 0.03), '#e8c048', 0, 0, 0, 1.15, BEAM, 'scale');
vol(new THREE.SphereGeometry(0.035, 12, 10), '#e8c048', 0, 0, 0, 1.12, BEAM, 'scale');
const pans = [-1, 1].map(sd => { const P = new THREE.Group(); TABLE.add(P); vol(new THREE.CylinderGeometry(0.15, 0.11, 0.025, 20), '#e8c048', 0, 0, 0, 0, P, 'scale');
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), new THREE.MeshBasicMaterial({ color: '#3a2a1e' })); TABLE.add(str); return { P, sd, str }; });
const crownPan = makeCrown(pans[0].P, 0, 0.0125, 0, false);
const lumpPan = vol(new THREE.DodecahedronGeometry(0.06, 0), '#ffd64a', 0, 0.0125 + 0.05, 0, 1.12, pans[1].P, 'scale');
const cubeG = vol(new THREE.BoxGeometry(0.12, 0.12, 0.12), '#ffd64a', 0, 0.0125 + 0.06, 0, 1.12, pans[0].P, 'scale');
const cubeS = vol(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshToonMaterial({ color: '#e8eef8', gradientMap: GRAD, emissive: '#5a6478' }), 0, 0.0125 + 0.06, 0, 1.12, pans[1].P, 'scale');
const BOWL_IN = 0.2, BOWL_H = 0.18; const STREAK = paintStreaks();
function bowlSet(x, name) { own(name); const P = [[0, 0], [0.17, 0], [0.205, 0.03], [0.22, BOWL_H]].map(([r, y]) => new THREE.Vector2(r, y));
  vol(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 28), '#b8863a', x, TT + 0.01, TZ, 1.06, TABLE, name);
  vol(new THREE.LatheGeometry(P, 28), new THREE.MeshToonMaterial({ color: '#c0703a', gradientMap: GRAD, side: THREE.DoubleSide }), x, TT + 0.02, TZ, 1.05, TABLE, name);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.212, 28), new THREE.MeshToonMaterial({ color: '#5ab0d8', gradientMap: GRAD })); water.rotation.x = -Math.PI / 2; water.position.set(x, TT + 0.02 + BOWL_H - 0.006, TZ); TABLE.add(water);
  const pud = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: '#7ac4e6', transparent: true, opacity: 0.85, depthWrite: false })); pud.rotation.x = -Math.PI / 2; pud.position.set(x, TT + 0.021, TZ); pud.scale.setScalar(0.001); TABLE.add(pud);
  const spill = new THREE.Mesh(new THREE.CylinderGeometry(0.226, 0.24, BOWL_H, 20, 1, true, -1.2, 2.4), new THREE.MeshBasicMaterial({ map: STREAK.clone(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  spill.material.map.needsUpdate = true; spill.position.set(x, TT + 0.02 + BOWL_H / 2, TZ); TABLE.add(spill);
  return { x, water, pud, spill }; }
const bowlA = bowlSet(PX + 0.45, 'bowlA'), bowlB = bowlSet(PX + 1.15, 'bowlB');
const lumpDrop = vol(new THREE.DodecahedronGeometry(0.06, 0), '#ffd64a', 0, 0, 0, 1.12, null, 'lumpD'); lumpDrop.userData.owner = 'lumpD';
const crownDrop = makeCrown(null, 0, 0, 0); crownDrop.traverse(o => { if (o.userData && o.userData.solid) o.userData.owner = 'crownD'; });

/* palace dressing: red runner with key border up the aisle, two bronze braziers with live flames, potted laurels */
{ const [c, g] = cv(256, 1024); g.fillStyle = '#9a2a2a'; g.fillRect(0, 0, 256, 1024); g.strokeStyle = '#e8c048'; g.lineWidth = 10; g.strokeRect(14, -10, 228, 1044);
  g.lineWidth = 5; g.beginPath(); for (let y = 0; y < 1024; y += 40) { g.moveTo(40, y); g.lineTo(40, y + 26); g.lineTo(62, y + 26); g.lineTo(62, y + 12); g.lineTo(51, y + 12); g.moveTo(216, y); g.lineTo(216, y + 26); g.lineTo(194, y + 26); g.lineTo(194, y + 12); g.lineTo(205, y + 12); } g.stroke();
  ground(tex(c, [1, 3]), 1.6, 12, PX, 1.5, 0.006); }
const flames = [];
for (const sx of [-1, 1]) { own('brazier'); const bx = PX + sx * 2.8, bz = -10.6; vol(new THREE.CylinderGeometry(0.05, 0.08, 1.0, 10), '#8a6a2a', bx, 0.5, bz, 1.1, null, 'brazier');
  vol(new THREE.CylinderGeometry(0.34, 0.2, 0.22, 18), '#b8863a', bx, 1.1, bz, 1.06, null, 'brazier');
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 12), new THREE.MeshBasicMaterial({ color: '#ffb03a' })); fl.position.set(bx, 1.48, bz); scene.add(fl);
  const fl2 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 10), new THREE.MeshBasicMaterial({ color: '#fff0a0' })); fl2.position.set(bx, 1.4, bz); scene.add(fl2);
  const pl = new THREE.PointLight('#ffa040', 2.2, 6, 1.5); pl.position.set(bx, 1.9, bz + 0.3); scene.add(pl); flames.push({ fl, fl2, pl }); }
for (const sx of [-1, 1]) for (const z of [-8.3, 2.2]) { own('laurel'); const x = PX + sx * 5.6; vol(new THREE.CylinderGeometry(0.34, 0.26, 0.6, 16), '#c0703a', x, 0.3, z, 1.05, null, 'laurel');
  for (let k = 0; k < 4; k++) vol(new THREE.IcosahedronGeometry(0.36, 1), ['#4a7a3a', '#5a8a42', '#3f6a32'][k % 3], x + Math.sin(k * 1.7) * 0.22, 1.0 + (k % 2) * 0.35, z + Math.cos(k * 1.7) * 0.2, 1.05, null, 'laurel'); }

// ---------------------------------------------------------------- SET 3: goldsmith's workshop (x = WX)
ground(paintPaving(), 14, 12, WX, -1, 0.002);
{ const bw = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ map: paintStoneWall() })); bw.position.set(WX, 3, -4.6); scene.add(bw);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshBasicMaterial({ map: paintStoneWall() })); s.rotation.y = -sx * Math.PI / 2; s.position.set(WX + sx * 6, 3, 0); scene.add(s); } }
own('furnace'); const FUR_X = WX - 0.4, FUR_Z = -3.2;
vol(new THREE.BoxGeometry(1.3, 1.1, 1.1), '#8a6a52', FUR_X, 0.55, FUR_Z, 1.03, null, 'furnace');
vol(new THREE.BoxGeometry(1.45, 0.1, 1.25), '#6a5040', FUR_X, 1.1, FUR_Z, 1.04, null, 'furnace');
const mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42), new THREE.MeshBasicMaterial({ color: '#ff8a2a' })); mouth.position.set(FUR_X, 0.42, FUR_Z + 0.556); scene.add(mouth);
const CRU_IN = 0.2; vol(new THREE.LatheGeometry([[0, 0], [0.16, 0], [0.24, 0.12], [0.26, 0.3]].map(([r, y]) => new THREE.Vector2(r, y)), 22), new THREE.MeshToonMaterial({ color: '#5a4a44', gradientMap: GRAD, side: THREE.DoubleSide }), FUR_X, 1.15, FUR_Z, 1.05, null, 'furnace');
const molten = new THREE.Mesh(new THREE.CircleGeometry(0.235, 22), new THREE.MeshBasicMaterial({ color: '#ffc24a' })); molten.rotation.x = -Math.PI / 2; molten.position.set(FUR_X, 1.15 + 0.22, FUR_Z); scene.add(molten);
const furLight = new THREE.PointLight('#ff9a4a', 4, 6, 1.4); furLight.position.set(FUR_X, 1.0, FUR_Z + 0.9); scene.add(furLight);
own('anvil'); vol(new THREE.BoxGeometry(0.3, 0.5, 0.3), '#5a4a3a', WX + 2.3, 0.25, -1.6, 1.05, null, 'anvil'); vol(new THREE.BoxGeometry(0.6, 0.16, 0.26), '#5a5e68', WX + 2.3, 0.58, -1.6, 1.06, null, 'anvil');
own('bench'); vol(new THREE.BoxGeometry(1.8, 0.07, 0.7), WOOD, WX + 2.2, 0.85, -3.8, 1.04, null, 'bench');
for (const [dx, dz] of [[-0.8, -0.28], [0.8, -0.28], [-0.8, 0.28], [0.8, 0.28]]) vol(new THREE.BoxGeometry(0.07, 0.82, 0.07), '#5a3a24', WX + 2.2 + dx, 0.41, -3.8 + dz, 1.06, null, 'bench');
for (let i = 0; i < 5; i++) vol(new THREE.BoxGeometry(0.16, 0.05, 0.08), '#ffd64a', WX + 1.6 + (i % 3) * 0.18, 0.915 + Math.floor(i / 3) * 0.05, -3.75, 1.12, null, 'bench');   /* stacked gold bars */
vol(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8), '#6a4428', WX + 2.7, 0.9, -3.7, 1.1, null, 'bench').rotation.z = Math.PI / 2;
own('sack'); const SACK_X = WX + 1.55, SACK_Z = -1.85;
vol(new THREE.LatheGeometry([[0, 0], [0.22, 0.02], [0.26, 0.2], [0.2, 0.42], [0.22, 0.48]].map(([r, y]) => new THREE.Vector2(r, y)), 18), new THREE.MeshToonMaterial({ color: '#b89a6a', gradientMap: GRAD, side: THREE.DoubleSide }), SACK_X, 0, SACK_Z, 1.05, null, 'sack');
const goldBar = vol(new THREE.BoxGeometry(0.16, 0.05, 0.08), '#ffd64a', 0, 0, 0, 1.12, null, 'goldbar'); goldBar.userData.owner = 'goldbar';
const pellets = [0, 1, 2, 3, 4, 5].map(i => { const p = vol(new THREE.IcosahedronGeometry(0.04, 0), new THREE.MeshToonMaterial({ color: '#e8f0ff', gradientMap: GRAD, emissive: '#7a8aa8' }), 0, 0, 0, 1.12, null, 'pellet'); p.userData.owner = 'pellet#' + i; return p; });

/* workshop wall: hanging tools + a shelf of moulds and cups */
{ own('shelf'); vol(new THREE.BoxGeometry(2.2, 0.06, 0.35), '#6a4428', WX + 2.2, 2.0, -4.38, 1.05, null, 'shelf');
  for (let i = 0; i < 6; i++) vol(new THREE.CylinderGeometry(0.07, 0.06, 0.14 + (i % 2) * 0.06, 12), ['#ffd64a', '#c0703a', '#8a8e98'][i % 3], WX + 1.3 + i * 0.36, 2.1 + (i % 2) * 0.03, -4.36, 1.1, null, 'shelf');
  for (let i = 0; i < 4; i++) { vol(new THREE.BoxGeometry(0.04, 0.4, 0.03), '#6a4428', WX + 1.4 + i * 0.45, 2.75, -4.55, 1.1, null, 'shelf'); vol(new THREE.BoxGeometry(0.14, 0.08, 0.04), '#5a5e68', WX + 1.4 + i * 0.45, 2.98, -4.55, 1.1, null, 'shelf'); } }
const sparks = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); scene.add(m); return m; });

// ---------------------------------------------------------------- SET 4: Archimedes' house: study corner + bath (x = HX)
ground(paintMosaic(), 4, 4, HX + 1.6, -2.6, 0.003);
ground(paintPaving(), 14, 10, HX, -1, 0.002);
{ const bw = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ map: paintPlaster('#d8c09a') })); bw.position.set(HX, 3, -5); scene.add(bw);
  for (const sx of [-1, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshBasicMaterial({ map: paintPlaster('#d0b890') })); s.rotation.y = -sx * Math.PI / 2; s.position.set(HX + sx * 6, 3, 0); scene.add(s); } }
const winM = new THREE.MeshBasicMaterial({ color: '#9cc8ee' }); { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), winM); win.position.set(HX - 3.2, 2.4, -4.98); scene.add(win);
  own('window'); for (const [w, h, x, y] of [[1.4, 0.1, 0, 0.6], [1.4, 0.1, 0, -0.6], [0.1, 1.3, -0.65, 0], [0.1, 1.3, 0.65, 0], [0.06, 1.1, 0, 0]]) vol(new THREE.BoxGeometry(w, h, 0.06), '#6a4428', HX - 3.2 + x, 2.4 + y, -4.95, 1.06, null, 'window'); }
const moon = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: '#fff6d8' })); moon.position.set(HX - 3.0, 2.6, -4.97); scene.add(moon);
own('desk'); const DESK_Z = -2.8; vol(new THREE.BoxGeometry(1.5, 0.06, 0.66), WOOD, HX - 3.2, 0.78, DESK_Z, 1.04, null, 'desk');
vol(new THREE.BoxGeometry(1.4, 0.72, 0.06), '#7a4a2e', HX - 3.2, 0.39, DESK_Z + 0.3, 1.05, null, 'desk');
for (const sx of [-1, 1]) vol(new THREE.BoxGeometry(0.06, 0.75, 0.6), '#6a3a24', HX - 3.2 + sx * 0.7, 0.375, DESK_Z, 1.06, null, 'desk');
for (const [dx, a] of [[-0.45, 0.3], [-0.2, -0.2], [0.35, 0.1]]) { const s = vol(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 12), '#efe0b8', HX - 3.2 + dx, 0.855, DESK_Z - 0.05, 1.1, null, 'desk'); s.rotation.set(0, a, Math.PI / 2); }
vol(new THREE.CylinderGeometry(0.06, 0.08, 0.06, 12), '#c0703a', HX - 2.65, 0.84, DESK_Z + 0.12, 1.1, null, 'desk');
const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); flame.scale.y = 1.8; flame.position.set(HX - 2.65, 0.92, DESK_Z + 0.12); scene.add(flame);
{ own('bookshelf'); vol(new THREE.BoxGeometry(1.3, 1.9, 0.36), '#6a3a24', HX - 4.9, 0.95, -4.7, 1.04, null, 'bookshelf');
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const sc = vol(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), ['#efe0b8', '#e2cfa0', '#f2e6c8'][i % 3], HX - 5.4 + i * 0.2, 0.45 + r * 0.55, -4.5, 1.1, null, 'bookshelf'); sc.rotation.x = Math.PI / 2; } }
{ own('compass'); const cg = vol(new THREE.TorusGeometry(0.12, 0.008, 6, 24, Math.PI * 1.2), '#c9a040', HX - 2.95, 0.82, DESK_Z + 0.15, 0, null, 'compass'); cg.rotation.x = -Math.PI / 2; }
const lampL = new THREE.PointLight('#ffb05a', 2.5, 5, 1.4); lampL.position.set(HX - 2.65, 1.2, DESK_Z + 0.4); scene.add(lampL);
for (let i = 0; i < 5; i++) { own('paper'); vol(new THREE.IcosahedronGeometry(0.06, 0), '#f2e6c8', HX - 2.2 + i * 0.22, 0.06, -2.0 + (i % 2) * 0.25, 1.12, null, 'paper'); }   /* crumpled ideas */
own('stool'); const STOOL_TOP = 0.48, STOOL_Z = -3.55; vol(new THREE.CylinderGeometry(0.22, 0.2, 0.06, 16), '#7a4a2e', HX - 3.2, STOOL_TOP - 0.03, STOOL_Z, 1.06, null, 'stool');
for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; vol(new THREE.CylinderGeometry(0.025, 0.025, STOOL_TOP - 0.06, 6), '#5a3a24', HX - 3.2 + Math.sin(a) * 0.14, (STOOL_TOP - 0.06) / 2, STOOL_Z + Math.cos(a) * 0.14, 1.1, null, 'stool'); }
/* the bath */
const TUB_X = HX + 1.6, TUB_Z = -2.6, TUB_R = 0.9, TUB_IN = 0.8, RIM = 0.62, TUB_FLOOR = 0.12;
own('tub'); const tubShell = vol(new THREE.CylinderGeometry(TUB_R, TUB_R - 0.04, RIM, 40, 1, true), new THREE.MeshToonMaterial({ color: '#efe6d6', gradientMap: GRAD, side: THREE.DoubleSide }), TUB_X, RIM / 2, TUB_Z, 1.03, null, 'tub');
const tubRim = vol(new THREE.TorusGeometry(TUB_R - 0.05, 0.055, 10, 48), '#e2d6c2', TUB_X, RIM, TUB_Z, 0, null, 'tub'); tubRim.rotation.x = Math.PI / 2;
vol(new THREE.CylinderGeometry(TUB_R - 0.02, TUB_R - 0.02, 0.04, 40), '#3f7ab0', TUB_X, 0.25, TUB_Z, 1.03, null, 'tub');   /* painted band */
const tubFloor = new THREE.Mesh(new THREE.CircleGeometry(TUB_IN, 32), toon('#c8bca8')); tubFloor.rotation.x = -Math.PI / 2; tubFloor.position.set(TUB_X, TUB_FLOOR, TUB_Z); scene.add(tubFloor);
const tubWater = new THREE.Mesh(new THREE.CircleGeometry(TUB_IN + 0.04, 40), new THREE.MeshToonMaterial({ color: '#5ab0d8', gradientMap: GRAD })); tubWater.rotation.x = -Math.PI / 2; tubWater.position.set(TUB_X, 0.4, TUB_Z); scene.add(tubWater);
const tubSpill = new THREE.Mesh(new THREE.CylinderGeometry(TUB_R + 0.025, TUB_R + 0.06, RIM + 0.04, 40, 1, true, -1.3, 2.6), new THREE.MeshBasicMaterial({ map: STREAK, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
tubSpill.position.set(TUB_X, (RIM + 0.04) / 2, TUB_Z); scene.add(tubSpill);
const tubPud = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#7ac4e6', transparent: true, opacity: 0.8, depthWrite: false })); tubPud.rotation.x = -Math.PI / 2; tubPud.position.set(TUB_X, 0.012, TUB_Z); tubPud.scale.setScalar(TUB_R); scene.add(tubPud);
const drops = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: '#bfe6f6' })); d.visible = false; scene.add(d); return d; });
amphora(HX + 3.0, -3.7, 1.1, '#3f6a9a'); amphora(HX + 0.2, -4.2, 0.9);
own('towelhook'); vol(new THREE.BoxGeometry(0.5, 0.06, 0.1), '#6a4428', HX + 2.8, 1.9, -4.9, 1.08, null, 'towelhook');
{ const tw = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.9), toon('#ffffff')); tw.position.set(HX + 2.8, 1.45, -4.93); scene.add(tw); }

// ---------------------------------------------------------------- cast (Greek theme: chitons, himation drapes, laurel, bronze hoplites)
const archLook = { costume: 'chiton', long: true, coat: '#e8e2d2', coat2: '#f6f2e6', coat3: '#b8ae98', trim: '#3f6a9a', drape: '#3f6a9a', tie: '#8a6a3a', hair: '#bdb8b0', hairStyle: 'curly', beard: 'long' };
const archP = makePuppet(archLook), archR = makePuppet({ ...archLook, costume: 'towel' }), archB = makePuppet({ ...archLook, costume: 'bare' });
const king = makePuppet({ costume: 'chiton', long: true, coat: '#6a2a7a', coat2: '#8a4a9a', coat3: '#3a1a4a', trim: '#e8c048', drape: '#e8c048', tie: '#e8c048', hair: '#2a2024', hairStyle: 'curly', beard: 'long', headwear: 'wreath' });
const smith = makePuppet({ costume: 'apron', coat: '#a85a3a', coat2: '#c87a52', coat3: '#6a3a22', tie: '#5a3a24', hair: '#2a2024', mustache: true });
const guardLook = { costume: 'armor', coat: '#b8863a', coat2: '#e0b060', coat3: '#5a3a2a', tie: '#c0261f', hair: '#2a2024', hairStyle: 'curly', headwear: 'helmet', prop: 'spear' };
const CW = 1.56, CH = 2.6;
const runC = card(archR.tex, CW, CH, 0, 0, -12), archPC = card(archP.tex, CW, CH, PX + 0.2, 0, 2.5), archSC = card(archP.tex, CW, CH, HX - 3.2, 0, STOOL_Z + 0.04), archBC = card(archB.tex, CW, CH, TUB_X, TUB_FLOOR, TUB_Z);
const kingC = card(king.tex, 1.62, 2.7, PX, DAIS_TOP, -10.93); kingC.userData.yaw0 = 0; kingC.userData.yawLim = 0.6;
const smithW = card(smith.tex, CW, CH, WX + 0.75, 0, -2.4), smithP = card(smith.tex, CW, CH, PX + 0.3, 0, -0.6);
const guards = [[PX - 1.9, -9.2], [PX + 1.9, -9.2], [PX - 0.45, -0.6], [PX + 1.05, -0.6]].map(([x, z]) => { const p = makePuppet(guardLook); return { p, c: card(p.tex, 1.5, 2.5, x, 0, z) }; });
const COURT = [['#3f6a52', '#5a8a6a', '#f2ead4', PX - 2.7, -5.0], ['#8a4a3a', '#aa6a52', '#3f6a9a', PX - 3.45, -5.0], ['#4a5a8a', '#6a7aaa', '#e8c048', PX + 2.7, -5.0], ['#7a6a3a', '#9a8a52', '#f2ead4', PX + 3.4, -4.1]];
const courtiers = COURT.map(([c1, c2, dr, x, z], i) => { const p = makePuppet({ costume: 'chiton', long: true, coat: c1, coat2: c2, coat3: '#2a2028', trim: '#f2ead4', drape: dr, tie: '#c9a040', hair: ['#2a2024', '#5a3a2a', '#bdb8b0', '#2a2024'][i], hairStyle: i % 2 ? 'curly' : undefined, beard: i === 2 ? 'long' : undefined, mustache: i === 0, headwear: i === 3 ? 'wreath' : undefined, wreath: '#6a9a4a' });
  return { p, c: card(p.tex, 1.5, 2.5, x, 0, z), i }; });
const TOWN = [['#c8643a', -2.2, -8, 1], ['#4a8a6a', -2.2, -4, 1], ['#e8c048', -2.2, -1, 1], ['#7a5a9a', -2.2, 2, 1], ['#3f6a9a', 2.2, -10, -1], ['#a84e4e', 2.2, 4, -1], ['#6a8a3a', 2.2, 7, -1]];
const town = TOWN.map(([col, x, z, dir], i) => { const p = makePuppet({ costume: 'chiton', long: i % 3 === 1, coat: col, coat2: col, coat3: '#3a3030', trim: i % 2 ? '#f2ead4' : undefined, drape: i % 3 === 1 ? '#f2ead4' : undefined, tie: '#6a4a2a', hair: ['#2a2024', '#6a4a2a', '#1f1a1c', '#8a6a4a'][i % 4], hairStyle: i % 2 ? 'curly' : undefined, mustache: i === 0 || i === 4 });
  return { p, c: card(p.tex, 1.45, 2.42, x, 0, z), x, z, dir, i }; });
const BLOB = (() => { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(30,18,26,0.55)'); gr.addColorStop(0.6, 'rgba(30,18,26,0.25)'); gr.addColorStop(1, 'rgba(30,18,26,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); })();
function addBlob(cd, r = 0.42, floorY = 0) { const b = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.2, r * 1.3), new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; scene.add(b); cd.userData.blob = b; cd.userData.floorY = floorY; cd.castShadow = false; }
[runC, archPC, smithW, smithP, ...guards.map(g => g.c), ...courtiers.map(c => c.c), ...town.map(t => t.c)].forEach(c => addBlob(c)); addBlob(kingC, 0.5, DAIS_TOP); addBlob(archSC);
const HIP_FROM_TOP = 690;
const sitDropFor = (cardH, seatTop) => Math.round((cardH * (1000 - HIP_FROM_TOP) / 1000 - seatTop) / (cardH / 1000));
const hipWorld = (cd, drop) => { const h = cd.geometry.parameters.height; return cd.position.y - h / 2 + h * (1000 - HIP_FROM_TOP - drop) / 1000; };
/* hand position in world space: the same arm maths the puppet canvas uses, mapped through the card */
function handWorld(cd, side, ang, bend, pdy = 0, out = new THREE.Vector3()) { const ex = 300 + side * 88 + Math.sin(ang) * 120 * side, ey = 540 + Math.cos(ang) * 120;
  const hx = ex + Math.sin(ang + bend) * 110 * side, hy = ey + Math.cos(ang + bend) * 110 + pdy; const w = cd.geometry.parameters.width, h = cd.geometry.parameters.height;
  cd.updateWorldMatrix(true, false); return out.set((hx / 600 - 0.5) * w, (0.5 - hy / 1000) * h, 0.02).applyMatrix4(cd.matrixWorld); }
function drawPuppet(P, cd, f, o) { o.talk = 0; if (o.expr === 'talk') o.expr = 'smile';   /* narrator tells the story: no lip flap */
  P.draw(Object.assign({ walk: 0, phase: 0, armL: 0.2, bendL: 0.5, armR: 0.3, bendR: 0.8, headTilt: 0, expr: 'smile', talk: 0, look: 0, turn: 0, blink: (f % 70) > 66, hop: 0, hairSway: Math.sin(f * 0.08) * 0.1, hairBounce: 0, stretch: 0 }, o));
  let yaw = Math.atan2(cam.position.x - cd.position.x, cam.position.z - cd.position.z);
  if (cd.userData.yaw0 !== undefined) { let d = yaw - cd.userData.yaw0; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw = cd.userData.yaw0 + Math.max(-cd.userData.yawLim, Math.min(cd.userData.yawLim, d)); }
  if (cd.userData.blob) cd.userData.blob.position.set(cd.position.x, (cd.userData.floorY || 0) + 0.014, cd.position.z);
  cd.rotation.set(0, yaw, 0); }

// ---------------------------------------------------------------- highlights (semantic: green good, red bad, yellow attention; few and short)
const crownHL = makeHL(crownPed, 1.12), crownPanHL = makeHL(crownPan, 1.12), beamHL = makeHL(BEAM, 1.12), toolsHL = makeHL(TOOLS, 1.08), cubeSHL = makeHL(cubeS, 1.1);
const pelletHL = pellets.map(p => makeHL(p, 1.12)), barHL = makeHL(goldBar, 1.12), tubWaterHL = makeHL(tubWater, 1.0), tubHL = makeHL(tubRim, 1.06);
const pudBHL = makeHL(bowlB.pud, 1.0);

// ================================================================ timeline (21 setups, each a new angle; hard cuts between sets)
const zr = f => -12 + f * 0.085;   /* runner path down the street */
// [f0, f1, posA, lookA, posB, lookB, fovA, fovB, roll, snapFrame, dofK, snapLen]
const SET = [
  [0, 62, [0.7, 1.15, -6.3], [0, 1.45, zr(0)], [0.7, 1.15, -1.0], [0, 1.45, zr(62)], 44, 42, 3, 0, 4, 62],                         // A1 he runs at us, screaming
  [62, 115, [2.0, 1.6, -0.5], [-0.8, 1.4, -6.5], [1.9, 1.5, 0.3], [-0.6, 1.4, -3.0], 48, 48, -3, 62, 0, 53],  // A2 side track, the street stares
  [115, 170, [0.35, 1.75, 1.9], [0, 1.95, zr(115)], [0.35, 1.75, 6.4], [0, 1.95, zr(170)], 40, 40, 2, 115, 6, 55],  // A3 MCU: he solved a crime
  [170, 225, [PX - 1.3, 1.1, -6.0], [PX, 2.3, -10.95], [PX - 1.15, 1.1, -6.9], [PX, 2.35, -10.95], 44, 42, 3, 172, 4],  // B1 King Hiero, low angle
  [225, 299, [PX + 0.7, 1.55, -5.3], [PX, 1.2, PED_Z], [PX + 0.2, 1.5, -5.25], [PX, 1.2, PED_Z], 40, 38, -2, 226, 7, 73],  // B2 the crown of pure gold
  [299, 332, [PX - 2.5, 1.8, -1.6], [PX - 3.05, 1.9, -5.0], [PX - 2.6, 1.8, -2.0], [PX - 3.05, 1.9, -5.0], 42, 42, 3, 300, 5],  // C1 a rumour
  [332, 394, [WX + 1.2, 1.6, 1.4], [WX + 0.7, 1.25, -2.4], [WX + 1.1, 1.6, 0.9], [WX + 0.7, 1.25, -2.4], 46, 46, -2, 336, 3],  // C2a the goldsmith pockets gold
  [394, 450, [WX + 0.2, 2.0, 0.6], [WX + 0.15, 1.4, -2.8], [WX + 0.15, 1.95, 0.3], [WX + 0.15, 1.4, -2.8], 46, 46, 2, 400, 3],  // C2b ...and pours in silver
  [450, 515, [BAL_X + 0.1, 1.5, TZ + 2.95], [BAL_X, 1.35, TZ], [BAL_X + 0.05, 1.5, TZ + 2.7], [BAL_X, 1.35, TZ], 44, 44, -2, 455, 4],  // D1 weighed exactly right
  [515, 560, [PX - 0.8, 1.4, -5.0], [PX, 1.25, PED_Z], [PX - 0.6, 1.42, -5.2], [PX, 1.25, PED_Z], 42, 42, 3, 518, 5],  // D2a sacred
  [560, 609, [PX + 1.7, 1.35, -4.4], [PX + 0.6, 1.2, -8.5], [PX + 1.55, 1.35, -4.7], [PX + 0.6, 1.2, -8.5], 46, 46, -3, 565, 3],  // D2b no melting, no cutting
  [609, 640, [PX - 0.9, 1.6, -7.5], [PX, 2.0, -10.95], [PX - 0.8, 1.62, -7.8], [PX, 2.0, -10.95], 42, 42, -3, 612, 5],  // E1a the king calls
  [640, 670, [PX + 1.3, 1.8, -7.4], [PX + 0.2, 1.5, -0.5], [PX + 1.2, 1.8, -7.1], [PX + 0.2, 1.5, -1.0], 44, 44, 2, 645, 0],        // E1b Archimedes arrives
  [670, 716, [HX - 2.8, 1.5, 0.2], [HX - 3.2, 1.35, -3.6], [HX - 2.9, 1.5, -0.2], [HX - 3.2, 1.35, -3.6], 44, 44, 2, 672, 4],  // F1 stuck for days
  [716, 770, [HX + 3.2, 1.8, 0.8], [TUB_X, 0.9, TUB_Z], [HX + 2.9, 1.7, 0.4], [TUB_X, 0.9, TUB_Z], 44, 44, -2, 720, 3],  // F2a into the bath
  [770, 824, [TUB_X + 0.9, 1.0, 0.3], [TUB_X, 0.75, TUB_Z + 0.4], [TUB_X + 0.8, 0.95, 0.05], [TUB_X, 0.75, TUB_Z + 0.4], 42, 42, 3, 772, 4],  // F2b the water rises over the edge
  [824, 876, [TUB_X + 0.7, 1.7, 0.6], [TUB_X, 1.55, TUB_Z], [TUB_X + 0.6, 1.72, 0.3], [TUB_X, 1.55, TUB_Z], 46, 46, -4, 826, 3],  // G1 Eureka!
  [876, 945, [BAL_X - 0.15, 1.5, TZ + 2.95], [BAL_X, 1.32, TZ], [BAL_X - 0.1, 1.5, TZ + 2.7], [BAL_X, 1.32, TZ], 44, 44, 3, 892, 4],  // H1 silver is lighter
  [945, 1010, [BAL_X + 0.45, 1.3, TZ + 2.75], [BAL_X, 1.3, TZ], [BAL_X + 0.38, 1.3, TZ + 2.55], [BAL_X, 1.3, TZ], 44, 44, -3, 950, 4],  // H2a same weight
  [1010, 1080, [BAL_X - 0.45, 1.42, TZ + 0.95], [BAL_X - 0.45, 1.2, TZ], [BAL_X - 0.45, 1.38, TZ + 0.8], [BAL_X - 0.45, 1.2, TZ], 38, 38, 2, 1050, 8],  // H2b ...so the fake is bigger
  [1080, 1130, [PX + 1.9, 1.9, -0.9], [PX + 0.3, 1.2, -4.0], [PX + 1.6, 1.85, -1.3], [PX + 0.3, 1.2, -4.0], 46, 46, -2, 1082, 0],   // H3 more water: the test is set
  [1130, 1205, [PX + 0.1, 2.05, -0.55], [PX + 0.1, 1.4, TZ - 0.4], [PX + 0.12, 1.95, -1.0], [PX + 0.15, 1.35, TZ - 0.4], 44, 44, 2, 1146, 4],  // I1 a lump of pure gold
  [1205, 1251, [PX + 0.8, 2.05, -0.55], [PX + 0.8, 1.4, TZ - 0.4], [PX + 0.85, 1.95, -1.0], [PX + 0.9, 1.35, TZ - 0.4], 44, 44, -2, 1222, 4],  // I2 then the crown
  [1251, 1310, [PX + 0.8, 2.3, -1.4], [PX + 0.8, 0.88, TZ], [PX + 0.8, 2.2, -1.6], [PX + 0.8, 0.88, TZ], 48, 48, 0, 1265, 4],  // J1 the crown spilled more
  [1310, 1360, [PX + 0.1, 1.7, 3.4], [PX + 0.3, 1.4, -0.6], [PX + 0.1, 1.65, 2.9], [PX + 0.3, 1.4, -0.6], 46, 46, 3, 1312, 3],  // K1 caught
  [1360, 1420, [TUB_X + 0.8, 1.5, -0.4], [TUB_X, 0.9, TUB_Z], [TUB_X + 1.8, 2.4, 1.6], [TUB_X, 0.9, TUB_Z], 42, 46, -2, 1362, 0, 58]];  // K2 all it took was a bathtub
SET.forEach((q, i) => { if ([0, 1, 2, 25].includes(i)) return; const k = i === 19 ? 1.7 : 2.4; q[4] = q[2].map((v, j) => v + (q[4][j] - v) * k); });
const at = (f, table) => { let v = table[0][1]; for (const [f0, val] of table) if (f >= f0) v = val; return v; };
const LOOKS = { street: ['#8ec3ec', '#d6e8f2', 30, 120, 1.3, 0.92, '#cfe7ff', '#4a6a5a'], palace: ['#c8b48a', '#d8c4a0', 18, 60, 1.4, 0.9, '#fff0d6', '#4a6050'],
  shop: ['#4a3428', '#5a4030', 8, 26, 0.9, 0.9, '#ffd8a8', '#3a4038'], bath: ['#b8a080', '#c8b490', 12, 40, 1.25, 0.9, '#fff0d6', '#4a6058'], study: ['#2a3048', '#3a3a50', 8, 30, 0.75, 0.84, '#9aa8d8', '#2a3438'] };
const G = 9.8;
const fallT = (f, f0) => Math.max(0, (f - f0) / 30);
function arc(out, a, b, u, hgt) { return out.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(u * Math.PI) * hgt, lerp(a.z, b.z, u)); }
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function rideHull(m) { const p = m.parent; const h = p.children.find(c => c !== m && c.geometry === m.geometry && c.userData && c.userData.ink); if (h) { const sc = h.scale.x; m.add(h); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.scale.setScalar(sc); } }
[lumpDrop, goldBar, ...pellets, lumpPan, cubeG, cubeS].forEach(rideHull);
/* hand -> straight over the target -> fall under gravity (never through a rim) */
function toss(out, h0, rest, f, f0, n1, topY) { const above = new THREE.Vector3(rest.x, Math.max(h0.y, topY), rest.z);
  if (f < f0) return out.copy(h0); if (f < f0 + n1) { const u = ease((f - f0) / n1); return out.set(lerp(h0.x, above.x, u), lerp(h0.y, above.y, u) + Math.sin(u * Math.PI) * 0.06, lerp(h0.z, above.z, u)); }
  const t = (f - f0 - n1) / 30; return out.set(rest.x, Math.max(rest.y, above.y - 0.5 * G * t * t), rest.z); }
let lastSet = '';
function pose(f) {
  const k = camRig(SET, f, [826, 1312]);
  const cx = cam.position.x; const setName = cx < 75 ? 'street' : cx < 225 ? 'palace' : cx < 375 ? 'shop' : (k === 13 ? 'study' : 'bath');
  const L = LOOKS[setName]; scene.background.set(L[0]); scene.fog.color.set(L[1]); scene.fog.near = L[2]; scene.fog.far = L[3];
  if (hemi) { hemi.intensity = L[4]; hemi.color.set(L[6]); hemi.groundColor.set(L[7]); } POST.uniforms.expo.value = L[5];
  const ox = setName === 'street' ? 0 : setName === 'palace' ? PX : setName === 'shop' ? WX : HX;
  sun.target.position.set(ox, 0, setName === 'street' ? -3 : -4); sun.position.set(ox - 9, 12, 8); sun.intensity = setName === 'shop' ? 0.8 : setName === 'study' ? 0.25 : 2.2;
  kingKey.intensity = setName === 'palace' ? 5 : 0; furLight.intensity = setName === 'shop' ? 3.6 + Math.sin(f * 0.7) * 0.6 + Math.sin(f * 1.9) * 0.3 : 0;
  lampL.intensity = setName === 'study' ? 2.6 + Math.sin(f * 0.9) * 0.3 : 0;
  // ---- window: days pass in a few seconds (day / night / day / night) while he does not move
  { const u = Math.min(1, Math.max(0, (f - 670) / 46)); const ph = (Math.cos(u * Math.PI * 4) + 1) / 2;   /* 1 = day, 0 = night */
    winM.color.set('#16203c').lerp(new THREE.Color('#9cc8ee'), f >= 670 && f < 716 ? ph : 0); moon.visible = f >= 670 && f < 716 && ph < 0.4; }
  // ---- street: the runner + townspeople
  const runOn = f < 170; runC.visible = runOn; town.forEach(t => t.c.visible = runOn);
  if (runOn) { runC.position.set(Math.sin(f * 0.35) * 0.06, CH / 2 + Math.abs(Math.sin(f * 0.7)) * 0.06, zr(f));
    drawPuppet(archR, runC, f, { walk: 1, phase: f * 0.7, expr: f < 115 ? 'shock' : 'laugh', armL: 2.6 + Math.sin(f * 0.7) * 0.35, armR: 2.5 - Math.sin(f * 0.7) * 0.35, bendL: 0.3, bendR: 0.3, headTilt: Math.sin(f * 0.35) * 0.3, hairSway: Math.sin(f * 0.7) * 0.5, hairBounce: Math.abs(Math.sin(f * 0.7)) });
    town.forEach(({ p, c, x, z, dir, i }) => { const d = z - zr(f); const near = Math.abs(d) < 3.2; const passed = d < -0.5;
      const e = near ? (i === 2 || i === 5 ? 'laugh' : 'shock') : passed ? 'curious' : 'smile';
      c.position.set(x, 1.21, z); drawPuppet(p, c, f, { expr: e, armL: near ? 2.2 : 0.3, armR: near ? (i % 2 ? 2.6 : 0.4) : 0.3, bendL: 0.4, bendR: near ? 1.9 : 0.8, look: d > 0 ? -dir * 0.0 : 0, turn: (zr(f) > z ? 0.4 : -0.4) * -dir, headTilt: near ? Math.sin(f * 0.4 + i) * 0.3 : 0, blink: ((f + i * 17) % 80) > 76, hop: near && i === 0 ? Math.abs(Math.sin(f * 0.3)) * 0.1 : 0 }); }); }
  // ---- palace cast
  const palace = f >= 170 && f < 1360 && !(f >= 332 && f < 450) && !(f >= 670 && f < 876);
  kingC.visible = palace || (f >= 1310 && f < 1360); courtiers.forEach(c => c.c.visible = kingC.visible); guards.slice(0, 2).forEach(g => g.c.visible = kingC.visible);
  TABLE.visible = f >= 450; TABLE.traverse(o => { if (o !== TABLE && f < 450) o.visible = false; else if (o !== TABLE && f >= 450 && o.userData && !o.userData.hl && !o.userData.hidden) o.visible = true; });
  const kE = at(f, [[0, 'smile'], [560, 'angry'], [609, 'curious'], [670, 'smile'], [1080, 'curious'], [1251, 'shock'], [1310, 'angry']]);
  drawPuppet(king, kingC, f, { pose: 'sit', sitDrop: sitDropFor(2.7, TH_SEAT + 0.06 - DAIS_TOP), expr: kE, armL: 0.3, bendL: 0.6, armR: kE === 'angry' || (f >= 609 && f < 640) ? 2.0 : (kE === 'smile' ? 0.9 : 0.4), bendR: kE === 'angry' ? 0.2 : 0.4, headTilt: kE === 'shock' ? -0.3 : Math.sin(f * 0.05) * 0.2, look: 0, turn: 0, blink: (f % 83) > 79 });
  kingC.position.y = DAIS_TOP + 1.35;
  courtiers.forEach(({ p, c, i }) => { const g0 = f - i * 3; const whisper = f >= 299 && f < 332 && i < 2;
    const cE = whisper ? (i === 0 ? 'smirk' : 'shock') : at(g0, [[0, 'smile'], [515, 'curious'], [876, 'curious'], [1251, 'shock'], [1310, 'angry']]);
    drawPuppet(p, c, f, { expr: cE, armL: whisper && i === 0 ? 2.4 : 0.3, bendL: whisper ? 1.6 : 0.5, armR: 0.4, look: whisper ? (i === 0 ? 1 : -1) : 0, turn: whisper ? (i === 0 ? 0.5 : -0.4) : 0, headTilt: whisper ? (i === 0 ? 0.7 : -0.3) : 0, blink: ((f + i * 31) % 90) > 86 }); c.position.y = 1.25; });
  guards.forEach(({ p, c }, i) => { if (i >= 2) c.visible = f >= 1310 && f < 1360; const grab = i >= 2;
    drawPuppet(p, c, f, { expr: grab ? 'angry' : (f >= 1251 && f < 1310 ? 'shock' : 'smile'), armL: grab && i === 3 ? 1.75 : 0.2, bendL: grab ? 0.15 : 0.3, armR: grab && i === 2 ? 1.75 : 0.5, bendR: grab ? 0.15 : 1.6, blink: ((f + i * 23) % 80) > 76 }); c.position.y = 1.25; });
  // ---- Archimedes in the palace: arrives (E1b), then runs the experiments (H, I)
  archPC.visible = (f >= 640 && f < 670) || (f >= 876 && f < 1251);
  let aE = 'curious', aArmR = 0.4, aBendR = 0.6, aArmL = 0.3, aWalk = 0;
  if (f >= 640 && f < 670) { const u = (f - 640) / 30; archPC.position.set(PX + 0.2, CH / 2, lerp(2.5, -1.2, u)); aWalk = 1; }
  else if (f >= 876) { const hx = f >= 1205 ? PX + 0.45 : f >= 1130 ? PX - 0.25 : PX + 0.2; archPC.position.set(hx, CH / 2, -4.25); aE = f < 1130 ? 'smile' : 'curious'; aArmL = f < 1130 ? 1.2 + Math.sin(f * 0.15) * 0.2 : 0.3; }
  const holdLump = f >= 1130 && f < 1146, holdCrown = f >= 1205 && f < 1222;
  if (holdLump || holdCrown) { aArmR = 1.9; aBendR = 0.3; }
  if (archPC.visible) drawPuppet(archP, archPC, f, { walk: aWalk, phase: f * 0.45, expr: aE, armL: aArmL, armR: aArmR, bendR: aBendR, bendL: 0.6, headTilt: aE === 'curious' ? 0.4 : 0, look: f >= 1130 ? 1 : 0 });
  // balance: what is on each pan, and how the beam tilts (equal weight = level)
  const onCrown = (f >= 450 && f < 515) || (f >= 945 && f < 1205), onLump = (f >= 450 && f < 515) || (f >= 945 && f < 1130), onCubes = f >= 876 && f < 945;
  const showP = (o, v) => o.traverse(m => { if (m.isMesh && !m.userData.hl) m.visible = v; m.userData.hidden = !v; });
  showP(crownPan, onCrown); showP(lumpPan, onLump); showP(cubeG, onCubes); showP(cubeS, onCubes);
  crownPed.visible = !(onCrown || f >= 1205); crownPed.traverse(m => { if (m.isMesh && !m.userData.hl) m.visible = crownPed.visible; });
  let tilt = 0; if (onCubes) tilt = ease(Math.min(1, Math.max(0, (f - 880) / 18))) * 0.16 + Math.sin((f - 880) * 0.5) * 0.02 * Math.exp(-Math.max(0, f - 898) / 8) * (f > 898 ? 1 : 0);
  else if (onCrown && !onLump) tilt = ease(Math.min(1, (f - 1130) / 16)) * 0.2;
  else if (f >= 450 && f < 470) tilt = Math.sin((f - 450) * 0.6) * 0.05 * (1 - (f - 450) / 20);
  BEAM.rotation.z = tilt; pans.forEach(({ P, sd, str }) => { const ex = BAL_X + sd * 0.45 * Math.cos(tilt), ey = PIV + sd * 0.45 * Math.sin(tilt); P.position.set(ex, ey - 0.42, TZ); str.position.set(ex, ey - 0.21, TZ); str.scale.y = 0.42; });
  // the drops: lump into bowl A, crown into bowl B; each bowl spills, B spills more
  const hand = handWorld(archPC, 1, 1.9, 0.3, 0, tmpA);
  lumpDrop.visible = f >= 1130 && f < 1310; crownDrop.visible = f >= 1205 && f < 1310; crownDrop.traverse(m => { if (m.isMesh && !m.userData.hl) m.visible = crownDrop.visible; });
  const restA = tmpB.set(bowlA.x, TT + 0.02 + 0.07, TZ);
  toss(lumpDrop.position, hand.clone(), restA, f, 1146, 8, TT + 0.55);
  lumpDrop.rotation.set(f * 0.2, f * 0.13, 0);
  const restB = new THREE.Vector3(bowlB.x, TT + 0.02 + 0.03, TZ);
  if (f >= 1205) toss(crownDrop.position, hand.clone().add(new THREE.Vector3(0, -0.04, 0)), restB, f, 1222, 9, TT + 0.6);
  const spillA = Math.min(1, Math.max(0, (f - 1162) / 14)), spillB = Math.min(1, Math.max(0, (f - 1240) / 26));
  bowlA.pud.scale.setScalar(f >= 1162 ? 0.225 + spillA * 0.02 : 0.001); bowlB.pud.scale.setScalar(f >= 1240 ? 0.225 + spillB * 0.16 : 0.001);
  bowlA.spill.material.opacity = f >= 1162 && f < 1180 ? 0.75 * Math.sin((f - 1162) / 18 * Math.PI) : 0; bowlB.spill.material.opacity = f >= 1240 && f < 1274 ? 0.8 * Math.sin((f - 1240) / 34 * Math.PI) : 0;
  bowlA.spill.material.map.offset.y = f * 0.06; bowlB.spill.material.map.offset.y = f * 0.06;
  // ---- workshop: the goldsmith pockets a gold bar into a sack, then pours cheap silver into the crucible
  smithW.visible = f >= 332 && f < 450; smithP.visible = f >= 1310 && f < 1360;
  const sArmR = f < 392 ? 0.55 : 0.3, sArmL = f >= 400 && f < 445 ? 1.9 : 0.3;
  if (smithW.visible) { drawPuppet(smith, smithW, f, { expr: 'smirk', armL: sArmL, bendL: 0.3, armR: sArmR, bendR: 0.3, look: f < 392 ? 1 : -1, turn: f < 392 ? 0.3 : -0.3, headTilt: 0.2, blink: (f % 60) > 56 }); smithW.position.y = CH / 2; }
  if (smithP.visible) { drawPuppet(smith, smithP, f, { expr: 'shock', armL: 2.5, armR: 2.5, bendL: 0.4, bendR: 0.4, headTilt: Math.sin(f * 0.6) * 0.15, hop: 0 }); smithP.position.y = CH / 2; }
  goldBar.visible = f >= 332 && f < 450;
  { const hR = handWorld(smithW, 1, 0.55, 0.3, 0, new THREE.Vector3()); const inSack = new THREE.Vector3(SACK_X, 0.3, SACK_Z);
    toss(goldBar.position, hR, inSack, f, 372, 8, 0.95); goldBar.rotation.set(0, 0.3, 0); }
  { const hL = handWorld(smithW, -1, 1.9, 0.3, 0, new THREE.Vector3()); pellets.forEach((p, i) => { p.visible = f >= 400 && f < 450; const t0 = 408 + i * 4; const rest = new THREE.Vector3(FUR_X + Math.sin(i * 2.1) * 0.08, 1.15 + 0.2, FUR_Z + Math.cos(i * 2.1) * 0.08);
    toss(p.position, hL.clone().add(new THREE.Vector3(Math.sin(i) * 0.03, -0.02 * i, 0)), rest, f, t0, 6, 1.7); p.rotation.set(f * 0.3 + i, i, 0); }); }
  molten.material.color.setHSL(0.11, 1, 0.6 + Math.sin(f * 0.4) * 0.04);
  flames.forEach(({ fl, fl2, pl }, i) => { const w = 1 + Math.sin(f * 0.9 + i * 2) * 0.12 + Math.sin(f * 2.3 + i) * 0.06; fl.scale.set(1, w, 1); fl2.scale.set(1, w * 1.1, 1); pl.intensity = setName === 'palace' ? 2.0 + Math.sin(f * 1.1 + i) * 0.4 : 0; });
  sparks.forEach((m, i) => { const t = ((f * 0.04 + i * 0.137) % 1); m.visible = setName === 'shop'; m.position.set(FUR_X + Math.sin(i * 2.4) * 0.15 * (1 + t), 1.5 + t * 1.2, FUR_Z + Math.cos(i * 2.4) * 0.12); m.scale.setScalar(1 - t); });
  // ---- study: stuck for days
  archSC.visible = f >= 670 && f < 716;
  if (archSC.visible) { drawPuppet(archP, archSC, f, { pose: 'sit', sitDrop: sitDropFor(CH, STOOL_TOP), expr: 'sad', armL: 0.4, armR: 2.4, bendR: 2.1, headTilt: -0.6, blink: (f % 50) > 40 }); archSC.position.y = CH / 2; }
  // ---- bath: steps in, sits, the water rises and spills; Eureka; the payoff
  archBC.visible = f >= 716 && f < 876 || f >= 1360;
  const sitU = f < 734 ? 0 : f < 754 ? ease((f - 734) / 20) : f < 826 ? 1 : f < 832 ? 1 - ease((f - 826) / 6) : f >= 1360 ? 1 : 0;
  const level = f >= 1360 ? 0.6 : (0.4 + 0.24 * ease(Math.min(1, Math.max(0, (f - 736) / 40)))) - (f >= 826 ? 0.2 * ease(Math.min(1, (f - 826) / 10)) : 0);
  tubWater.position.y = Math.min(RIM + 0.02, level);
  const sitDropB = Math.round(sitDropFor(CH, 0.32 - TUB_FLOOR) * sitU); const eureka = f >= 826 && f < 876;
  if (archBC.visible) { drawPuppet(archB, archBC, f, { pose: sitU > 0.02 ? 'sit' : '', sitDrop: sitDropB, noLegs: sitU > 0.6, expr: eureka ? (f < 836 ? 'shock' : 'laugh') : f >= 1360 ? 'smile' : (f >= 790 ? 'curious' : 'smile'),
      armL: eureka ? 2.9 + Math.sin(f * 0.8) * 0.15 : f >= 1360 ? 1.5 : 0.5, armR: eureka ? 2.9 - Math.sin(f * 0.8) * 0.15 : f >= 1360 ? 1.5 : 0.4, bendL: eureka ? 0.2 : 0.4, bendR: eureka ? 0.2 : 0.4,
      headTilt: f >= 1360 ? 0.5 : eureka ? Math.sin(f * 0.5) * 0.4 : 0, look: f >= 790 && f < 824 ? -0.6 : 0, hairBounce: eureka ? Math.abs(Math.sin(f * 0.8)) : 0, stretch: f >= 826 && f < 838 ? Math.sin((f - 826) / 12 * Math.PI) : 0, blink: f >= 1360 ? true : (f % 70) > 66 });
    archBC.position.set(TUB_X, TUB_FLOOR + CH / 2 + (eureka ? Math.max(0, Math.sin((f - 826) / 14 * Math.PI)) * 0.08 * (f < 840 ? 1 : 0) : 0), TUB_Z); }
  const sp = f >= 772 && f < 830 ? Math.min(1, (f - 772) / 8) * (f > 818 ? 1 - (f - 818) / 12 : 1) : 0;
  tubSpill.material.opacity = 0.8 * sp; STREAK.offset.y = -f * 0.05;
  tubPud.scale.setScalar(f < 772 ? TUB_R : TUB_R + Math.min(1, (f - 772) / 40) * 0.55); tubPud.visible = f >= 772;
  drops.forEach((d, i) => { const t = (f - 828 - (i % 3) * 2) / 30; d.visible = t > 0 && t < 0.7 && f < 876; if (!d.visible) return; const a = i / 8 * Math.PI * 2;
    d.position.set(TUB_X + Math.sin(a) * (0.3 + t * 1.6), 0.9 + t * 3.2 - 0.5 * G * t * t, TUB_Z + Math.cos(a) * (0.3 + t * 1.2)); });
  // ---- light rays on the sacred crown
  rays.material.opacity = f >= 515 && f < 609 ? 0.16 * Math.min(1, (f - 515) / 10) : 0;
  // ---- highlights (semantic)
  crownHL(pulse(f, 228, 262, 1), 'attention');
  barHL(pulse(f, 352, 386, 1), 'bad'); pelletHL.forEach(h => h(pulse(f, 412, 446, 1), 'bad'));
  beamHL(pulse(f, 470, 510, 1), 'good');
  toolsHL(pulse(f, 568, 606, 2), 'bad');
  tubWaterHL(pulse(f, 784, 820, 1) * 0.7, 'attention');
  cubeSHL(pulse(f, 900, 940, 1), 'attention');
  crownPanHL(pulse(f, 1050, 1078, 1), 'attention');
  pudBHL(pulse(f, 1266, 1306, 1), 'bad');
  tubHL(pulse(f, 1384, 1418, 1), 'good');
}
// ================================================================ gates
window.FLOOR_Y = 0;
const contacts = {
  'king|throne': () => Math.abs(hipWorld(kingC, sitDropFor(2.7, TH_SEAT + 0.06 - DAIS_TOP)) - (TH_SEAT + 0.06)) - 0.03 + 0.011, 'king|dais': () => 0,
  'archS|stool': () => Math.abs(hipWorld(archSC, sitDropFor(CH, STOOL_TOP)) - STOOL_TOP) - 0.03 + 0.011,
  'archB|tub': () => { const p = archBC.position; return Math.hypot(p.x - TUB_X, p.z - TUB_Z) + 0.32 - TUB_IN; },
  'crown|pedestal': () => 0,
  'lumpD|bowlA': () => { const p = lumpDrop.position; if (p.y > TT + 0.02 + BOWL_H + 0.06) return 0; return Math.hypot(p.x - bowlA.x, p.z - TZ) + 0.06 - BOWL_IN; },
  'crownD|bowlB': () => { const p = crownDrop.position; if (p.y > TT + 0.02 + BOWL_H + 0.06) return 0; return Math.hypot(p.x - bowlB.x, p.z - TZ) + 0.15 - BOWL_IN; },
  'archP|lumpD': () => 0, 'archP|crownD': () => 0, 'smithW|goldbar': () => 0, 'smithW|pellet': () => 0, 'goldbar|sack': () => 0,
  'pellet|furnace': (f, a, b) => { const i = +(a.startsWith('pellet') ? a : b).split('#')[1]; const p = pellets[i].position; const r = Math.hypot(p.x - FUR_X, p.z - FUR_Z), pr = 0.04;
    if (r < 0.3) return p.y - pr > 1.15 + 0.3 ? 0 : r + pr - CRU_IN;                                  /* inside the crucible: never through its wall */
    if (p.y - pr > 1.15) return 0;                                                                     /* above the furnace top, outside the crucible */
    return Math.min(0.725 - Math.abs(p.x - FUR_X), 0.625 - Math.abs(p.z - FUR_Z), 1.15 - (p.y - pr)) + pr * 0; },
  'pellet|pellet': () => 0 };
const castList = [{ name: 'runner', card: runC, w: 0.34 }, { name: 'archP', card: archPC, w: 0.36 }, { name: 'archS', card: archSC, w: 0.36 }, { name: 'archB', card: archBC, w: 0.32 }, { name: 'king', card: kingC, w: 0.38 },
  { name: 'smithW', card: smithW, w: 0.36 }, { name: 'smithP', card: smithP, w: 0.36 }, ...guards.map(({ c }, i) => ({ name: 'guard' + i, card: c, w: 0.34 })), ...courtiers.map(({ c, i }) => ({ name: 'courtier' + i, card: c, w: 0.34 })),
  ...town.map(({ c, i }) => ({ name: 'town' + i, card: c, w: 0.3 }))];
window.collide = makeCollide(pose, castList, contacts);
finalizeShadows();
[tubFloor, tubWater].forEach(o => { o.receiveShadow = false; });
const frame = makeFrame(pose, N);
window.renderFrame = f => { frame(f); return true; };
frame(0);
window.ready = true;

// Mizo 2.5D: STORY 2 "The Dragon Jar" (Zhang Heng's seismoscope, AD 132). Built on kit.js (same engine as the speed-bump test drives).
// Original take, no reference shots copied: a scholar shows the emperor a bronze jar; the emperor laughs; a dragon drops its ball into a toad: the far quake is real.
import { THREE, W, H, INK, cv, tex, lin, rr, inkStroke, makePuppet, renderer, scene, cam, sun, POST, GRAD, toon, vol, own, card, ground, T,
  makeHL, pulse, ease, lerp, camRig, makeFrame, makeCollide, finalizeShadows } from './kit.js';

const N = 2430; window.N = N;   // 81 s at 30 fps, timed to the Liam voiceover lines
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

// ---------------------------------------------------------------- interior light: warm lanterns + cool window key
scene.background = new THREE.Color('#7a6a5a'); scene.fog = new THREE.Fog('#9a8a74', 16, 46);
// v13 interior grade (v12 measured too dark/contrasty: ink .186, p5 .098, local contrast overdone)
POST.uniforms.expo.value = 0.96; POST.uniforms.lift.value = 0.02; POST.uniforms.satB.value = 1.6; POST.uniforms.con.value = 0.0;
GRAD.image.data[0] = 85; GRAD.image.data[1] = 170; GRAD.needsUpdate = true;   // softer toon dark step indoors
scene.traverse(o => { if (o.isHemisphereLight) { o.color.set('#ffe2b8'); o.groundColor.set('#5a2f3a'); o.intensity = 1.7; } });
{ const rim = new THREE.DirectionalLight('#ffd49a', 1.3); rim.position.set(4, 7, -12); scene.add(rim); }
sun.color.set('#fff0d6'); sun.intensity = 2.4; sun.position.set(-9, 12, 10);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 }); sun.shadow.camera.updateProjectionMatrix();

// ---------------------------------------------------------------- painted surfaces
function paintFloor() { const [c, g] = cv(1024, 1024); g.fillStyle = '#b9a58a'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 0.9 + rnd() * 0.16; g.fillStyle = `rgb(${185 * v | 0},${163 * v | 0},${134 * v | 0})`; g.fillRect(x * 256 + 6, y * 256 + 6, 244, 244);
    for (let i = 0; i < 260; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,245,225,0.16)' : 'rgba(70,45,30,0.16)'; g.fillRect(x * 256 + rnd() * 240, y * 256 + rnd() * 240, 3 + rnd() * 5, 3 + rnd() * 5); } }
  g.strokeStyle = '#6a5040'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 1024); g.moveTo(0, i * 256); g.lineTo(1024, i * 256); g.stroke(); }
  g.strokeStyle = 'rgba(60,40,30,0.5)'; g.lineWidth = 3; for (let i = 0; i < 10; i++) { let x = rnd() * 1024, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 50; y += (rnd() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
  return tex(c, [7, 7]); }
function paintWall() { const [c, g] = cv(1024, 768);
  g.fillStyle = lin(g.createLinearGradient(0, 0, 0, 768), [[0, '#c98e3e'], [1, '#e2b462']]); g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 2; i++) { const x0 = 40 + i * 512, w = 432;
    g.fillStyle = '#e2b25a'; rr(x0, 90, w, 470, 18, g); g.fill(); inkStroke(g, 7);                      // lattice window (paper glowing)
    g.fillStyle = lin(g.createLinearGradient(0, 110, 0, 540), [[0, '#bfe0f4'], [0.6, '#f4ecd2'], [1, '#ffe2a8']]); rr(x0 + 22, 112, w - 44, 426, 10, g); g.fill();
    g.strokeStyle = 'rgba(138,90,58,0.75)'; g.lineWidth = 6; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x0 + 22 + k * (w - 44) / 6, 112); g.lineTo(x0 + 22 + k * (w - 44) / 6, 538); g.stroke(); }
    for (let k = 1; k < 7; k++) { g.beginPath(); g.moveTo(x0 + 22, 112 + k * 426 / 7); g.lineTo(x0 + w - 22, 112 + k * 426 / 7); g.stroke(); }
    g.fillStyle = '#7a2e22'; rr(x0, 600, w, 130, 10, g); g.fill(); inkStroke(g, 6);                  // lower panel
    g.strokeStyle = '#d8a84a'; g.lineWidth = 6; g.strokeRect(x0 + 24, 624, w - 48, 82);
    g.lineWidth = 4; for (let m = 0; m < 5; m++) { const cx = x0 + 60 + m * (w - 120) / 4, cy = 665; g.beginPath(); for (let t = 0; t < 2.4 * Math.PI; t += 0.25) { const r = 3 + t * 4; g.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); } g.stroke(); } }
  g.fillStyle = '#7a3a1c'; g.fillRect(0, 0, 1024, 40); g.fillRect(0, 740, 1024, 28);
  return tex(c, [3, 1]); }
function paintRug() { const [c, g] = cv(256, 1024); g.fillStyle = '#b4232a'; g.fillRect(0, 0, 256, 1024);
  g.strokeStyle = '#f0c24a'; g.lineWidth = 12; g.strokeRect(18, -10, 220, 1044); g.lineWidth = 4; g.strokeRect(36, -10, 184, 1044);
  for (let y = 60; y < 1024; y += 160) { g.fillStyle = '#f0c24a'; g.beginPath(); g.moveTo(128, y); g.lineTo(168, y + 40); g.lineTo(128, y + 80); g.lineTo(88, y + 40); g.closePath(); g.fill(); g.strokeStyle = '#7a1218'; g.lineWidth = 4; g.stroke(); }
  return tex(c, [1, 2]); }
const FLOOR = ground(paintFloor(), 40, 30, 0, -2);
const RUG = ground(paintRug(), 2.4, 16, 0, -4.6, 0.012);   // v5: centre aisle from the jar to the throne
// back + side walls (painted lacquer panels), ceiling with beams
const wallT = paintWall();
{ const back = new THREE.Mesh(new THREE.PlaneGeometry(24, 7), new THREE.MeshBasicMaterial({ map: wallT })); back.position.set(0, 3.5, -13.2); scene.add(back);
  for (const sx of [-1, 1]) { const t = wallT.clone(); t.needsUpdate = true; t.repeat.set(4, 1); const s = new THREE.Mesh(new THREE.PlaneGeometry(32, 7), new THREE.MeshBasicMaterial({ map: t })); s.rotation.y = -sx * Math.PI / 2; s.position.set(sx * 9, 3.5, 2); scene.add(s); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, 32), toon('#9a6038')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 7, -1); scene.add(ceil);
  for (let z = -12.2; z <= 9; z += 2.4) { own('beam'); vol(new THREE.BoxGeometry(18, 0.35, 0.4), '#8a5230', 0, 6.75, z, 1.04, null, 'beam'); } }
// red columns with gold caps
for (const x of [-6.2, 6.2]) for (const z of [-9.5, -5.5, -1.5, 2.5]) { own('column'); vol(new THREE.CylinderGeometry(0.34, 0.38, 6.2, 18), '#a3241f', x, 3.1, z, 1.06, null, 'column');
  for (const yy of [1.2, 4.8]) vol(new THREE.TorusGeometry(0.37, 0.035, 8, 24), '#d9a640', x, yy, z, 0, null, 'column').rotation.x = Math.PI / 2;
  vol(new THREE.CylinderGeometry(0.48, 0.42, 0.3, 18), '#d9a640', x, 6.3, z, 1.06, null, 'column'); vol(new THREE.CylinderGeometry(0.5, 0.5, 0.22, 18), '#5a2a1a', x, 0.11, z, 1.06, null, 'column'); }
// hanging lanterns (glowing)
const lanterns = [];
for (const [x, z] of [[-3.6, -8.4], [3.6, -8.4], [-3.6, -3.5], [3.6, -3.5], [-3.6, 3.0], [3.6, 3.0]]) { own('lantern');
  vol(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), '#2a1a12', x, 6.3, z, 0, null, 'lantern');
  const l = vol(new THREE.SphereGeometry(0.36, 18, 14), new THREE.MeshBasicMaterial({ color: '#ff8a3c' }), x, 5.4, z, 1.06, null, 'lantern'); l.scale.y = 1.25; lanterns.push(l);
  vol(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), '#e2b04a', x, 5.88, z, 1.1, null, 'lantern'); vol(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), '#e2b04a', x, 4.92, z, 1.1, null, 'lantern');
  const pl = new THREE.PointLight('#ffae5c', 3.0, 9, 1.6); pl.position.set(x, 5.2, z); scene.add(pl); }
// dais (3 steps) + throne
own('dais'); for (let i = 0; i < 3; i++) vol(new THREE.BoxGeometry(5.0 - i * 0.6, 0.18, 3.4 - i * 0.5), i % 2 ? '#8a3a26' : '#6e2c1e', 0, 0.09 + i * 0.18, -10.6 + i * 0.12, 1.02, null, 'dais');
const DAIS_TOP = 0.54;
own('throne');
const TH_SEAT = DAIS_TOP + 0.55;
vol(new THREE.BoxGeometry(1.5, 0.55, 0.9), '#e2b040', 0, DAIS_TOP + 0.275, -11.4, 1.05, null, 'throne');                    // seat base
vol(new THREE.BoxGeometry(1.3, 0.06, 0.8), '#c0261f', 0, TH_SEAT + 0.03, -11.42, 1.04, null, 'throne');                  // cushion
vol(new THREE.BoxGeometry(1.9, 2.3, 0.16), '#b8261f', 0, TH_SEAT + 1.15, -11.9, 1.04, null, 'throne');                   // tall backrest
vol(new THREE.BoxGeometry(2.1, 0.18, 0.24), '#e8b94a', 0, TH_SEAT + 2.36, -11.9, 1.06, null, 'throne');                  // gold crest
for (const sx of [-1, 1]) { vol(new THREE.BoxGeometry(0.14, 2.4, 0.22), '#e8b94a', sx * 0.98, TH_SEAT + 1.15, -11.9, 1.06, null, 'throne');      // gold side posts
  vol(new THREE.SphereGeometry(0.17, 16, 12), '#ffd75a', sx * 1.0, TH_SEAT + 2.6, -11.9, 1.08, null, 'throne');                                     // finials
  vol(new THREE.ConeGeometry(0.08, 0.28, 10), '#ffd75a', sx * 1.0, TH_SEAT + 2.86, -11.9, 1.08, null, 'throne');
  vol(new THREE.BoxGeometry(0.16, 0.5, 0.9), '#e8b94a', sx * 0.82, TH_SEAT + 0.25, -11.4, 1.06, null, 'throne');                                  // armrests
  vol(new THREE.SphereGeometry(0.1, 12, 10), '#ffd75a', sx * 0.82, TH_SEAT + 0.55, -10.98, 1.08, null, 'throne'); }
function paintEmblem() { const [c, g] = cv(512, 512); g.fillStyle = '#c0261f'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#ffd75a'; g.beginPath(); g.arc(256, 256, 200, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#c0261f'; g.beginPath(); g.arc(256, 256, 165, 0, 7); g.fill(); g.strokeStyle = '#ffd75a'; g.lineWidth = 22; g.lineCap = 'round';
  g.beginPath(); g.moveTo(160, 340); g.bezierCurveTo(130, 200, 320, 360, 330, 230); g.bezierCurveTo(338, 170, 280, 160, 270, 205); g.stroke(); g.fillStyle = '#ffd75a'; g.beginPath(); g.arc(345, 215, 20, 0, 7); g.fill();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.beginPath(); g.arc(256 + Math.cos(a) * 225, 256 + Math.sin(a) * 225, 12, 0, 7); g.fill(); } return tex(c); }
{ const em = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: paintEmblem(), transparent: true })); em.position.set(0, TH_SEAT + 1.45, -11.81); scene.add(em); }
function paintScreen() { const [c, g] = cv(1024, 512); g.fillStyle = lin(g.createLinearGradient(0, 0, 0, 512), [[0, '#f4d27a'], [1, '#e2a83a']]); g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#d0442a'; g.beginPath(); g.arc(780, 140, 70, 0, 7); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#3f7a6a', '#5a9a7a', '#2f6a5a'][i % 3]; g.beginPath(); g.moveTo(i * 190 - 80, 512); g.lineTo(i * 190 + 60, 200 + (i % 2) * 60); g.lineTo(i * 190 + 200, 512); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(100 + i * 200, 470); g.quadraticCurveTo(150 + i * 200, 440, 200 + i * 200, 470); g.stroke(); }
  g.strokeStyle = '#7a3a1e'; g.lineWidth = 18; for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(i * 204.8, 0); g.lineTo(i * 204.8, 512); g.stroke(); } g.strokeRect(0, 0, 1024, 512); return tex(c); }
{ const sc = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshBasicMaterial({ map: paintScreen() })); sc.position.set(0, 1.9, -12.75); scene.add(sc); }
const fanBearers = [-1.55, 1.55].map((x, i) => { const p = makePuppet({ costume: 'robe', sleeve: true, coat: '#e8d8b0', coat2: '#f4e8c8', coat3: '#b8a070', trim: '#c0261f', tie: '#c0261f', hair: '#1f1a1c', hairStyle: 'topknot' });
  const c = card(p.tex, 1.4, 2.3, x, 0.18, -12.1); c.userData.kind = 'character'; c.userData.yaw0 = 0; c.userData.yawLim = 0.6;
  const F = new THREE.Group(); F.position.set(x + (i ? -0.32 : 0.32), 0, -12.18); scene.add(F); own('fan');
  vol(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 8), '#7a3a1e', 0, 0.18 + 1.75, 0, 1.15, F, 'fan');
  const disc = vol(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 32), '#c0261f', 0, 3.2, 0, 1.06, F, 'fan'); disc.rotation.x = Math.PI / 2;
  const rim = vol(new THREE.TorusGeometry(0.62, 0.04, 8, 40), '#ffd75a', 0, 3.2, 0.03, 0, F, 'fan');
  const ring = vol(new THREE.TorusGeometry(0.36, 0.03, 8, 32), '#ffd75a', 0, 3.2, 0.03, 0, F, 'fan');
  return { p, c, F }; });
const kingKey = new THREE.SpotLight('#ffe2a0', 6, 9, 0.45, 0.6, 1.2); kingKey.position.set(0, 6.4, -8.6); kingKey.target.position.set(0, 1.4, -11.2); scene.add(kingKey); scene.add(kingKey.target);
own('burner'); vol(new THREE.CylinderGeometry(0.32, 0.22, 0.4, 16), '#6b5a3a', 1.8, DAIS_TOP + 0.2, -9.9, 1.06, null, 'burner');
for (const [x, z] of [[-7.9, -12.0], [7.9, -12.0], [-7.9, -7.0], [7.9, -7.0]]) { own('plant'); vol(new THREE.CylinderGeometry(0.42, 0.32, 0.7, 16), '#2f5a7a', x, 0.35, z, 1.06, null, 'plant');
  for (let i = 0; i < 5; i++) vol(new THREE.IcosahedronGeometry(0.42 + rnd() * 0.2, 1), '#3f8a46', x + (rnd() - 0.5) * 0.7, 1.1 + rnd() * 0.8, z + (rnd() - 0.5) * 0.5, 1.06, null, 'plant'); }
{ own('cat'); vol(new THREE.SphereGeometry(0.09, 12, 10), '#f2efe6', -6.4, 0.09, -6.3, 1.12, null, 'cat'); vol(new THREE.SphereGeometry(0.065, 12, 10), '#f2efe6', -6.4, 0.24, -6.27, 1.12, null, 'cat'); }

// ---------------------------------------------------------------- the dragon jar (hero mechanism, all real 3D)
const JAR = new THREE.Group(); scene.add(JAR); own('jar'); const jarOwner = 'jar';
const PROF = [[0.0, 0.0], [0.62, 0.0], [0.7, 0.12], [0.82, 0.5], [0.98, 1.05], [1.0, 1.35], [0.9, 1.75], [0.62, 2.05], [0.5, 2.15], [0.52, 2.28], [0.0, 2.36]];
const jarR = y => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][1]) { const [r0, y0] = PROF[i - 1], [r1, y1] = PROF[i]; return lerp(r0, r1, (y - y0) / Math.max(1e-6, y1 - y0)); } return 0; };
const BRONZE = '#4f9a86', BRONZE_D = '#2c5f55';   // verdigris bronze: hero prop contrasts the warm red room (L139)
// engraved bronze: cloud-scroll (yunwen) spirals + thunder-meander bands painted into the lathe's UVs (detail gap in v17)
function paintJar() { const [c, g] = cv(1024, 512); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 512);
  const ln = (w, col) => { g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; };
  for (let i = 0; i < 16; i++) { const x = i * 64 + 32, y = 250 + (i % 2) * 40; ln(5, 'rgba(20,60,50,0.55)'); g.beginPath(); for (let t = 0; t < 2.6 * Math.PI; t += 0.2) { const r = 4 + t * 4.2; g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.stroke(); }
  for (const yb of [120, 400]) { ln(4, 'rgba(20,60,50,0.6)'); g.beginPath(); for (let x = 0; x < 1024; x += 32) { g.moveTo(x, yb); g.lineTo(x, yb - 18); g.lineTo(x + 20, yb - 18); g.lineTo(x + 20, yb - 6); g.lineTo(x + 10, yb - 6); } g.stroke(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,230,0.18)' : 'rgba(10,40,30,0.18)'; g.fillRect(Math.random() * 1024, Math.random() * 512, 4, 4); }
  return tex(c); }
const jarMat = new THREE.MeshToonMaterial({ color: BRONZE, gradientMap: GRAD, map: paintJar() });
const jarBody = vol(new THREE.LatheGeometry(PROF.map(([r, y]) => new THREE.Vector2(r, y)), 40), jarMat, 0, 0, 0, 1.03, JAR, 'jar');
for (const [y, r] of [[0.5, 0.83], [1.05, 0.99], [1.75, 0.91]]) vol(new THREE.TorusGeometry(r + 0.01, 0.035, 8, 48), BRONZE_D, 0, y, 0, 0, JAR, 'jar').rotation.x = Math.PI / 2;
JAR.traverse(o => { if (o.userData.solid) o.userData.owner = jarOwner; });
const dragons = []; const D_Y = 1.5, D_R = 0.84, DS = 1.0;   // dragon heads at readable size (DS scale)
const BR = 0.1, IVORY = '#efe2b0';
// sculpted part helper: centre the geometry so the ink hull scales about the part's own centre
function part(geo, col, parent, x = 0, y = 0, z = 0, ink = 1.07) { geo.computeBoundingBox(); const c = new THREE.Vector3(); geo.boundingBox.getCenter(c); geo.translate(-c.x, -c.y, -c.z);
  const m = vol(geo, col, x + c.x, y + c.y, z + c.z, ink, parent, 'jar'); m.userData.owner = jarOwner; return m; }
const ext = (pts, depth, bev = 0.012) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -depth / 2); return g; };
const tube = (pts, r, seg = 16) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8, false);
function dragonHead(i) { const a = i / 8 * Math.PI * 2; const G = new THREE.Group(); G.position.set(Math.sin(a) * D_R, D_Y, Math.cos(a) * D_R); G.rotation.y = a - Math.PI / 2; G.scale.setScalar(1.5); JAR.add(G);
  part(tube([[-0.06, 0.16, 0], [0.06, 0.3, 0], [0.2, 0.3, 0], [0.28, 0.16, 0]], 0.075), BRONZE, G);                      // serpent neck
  for (let k = 0; k < 5; k++) { const t = k / 4, x = -0.04 + t * 0.3, y = 0.24 + Math.sin(t * Math.PI) * 0.13; const sp = part(new THREE.ConeGeometry(0.028, 0.11, 6), BRONZE_D, G, x, y, 0, 1.08); sp.rotation.z = 0.5 - t * 1.1; }   // spines
  const HG = new THREE.Group(); HG.position.set(0.26, 0.1, 0); G.add(HG);
  part(ext([[0, 0], [0, 0.13], [0.06, 0.2], [0.16, 0.17], [0.22, 0.12], [0.36, 0.1], [0.43, 0.13], [0.47, 0.08], [0.45, 0.02], [0.4, 0], [0, 0]], 0.17), BRONZE, HG);   // head profile: brow + upturned snout
  for (const sz of [-1, 1]) {
    part(new THREE.BoxGeometry(0.11, 0.03, 0.05), BRONZE_D, HG, 0.17, 0.185, sz * 0.07, 1.1).rotation.z = -0.35;           // angry brow
    part(new THREE.SphereGeometry(0.036, 12, 10), '#f2cf5a', HG, 0.17, 0.145, sz * 0.085, 1.12);                             // eye
    part(new THREE.SphereGeometry(0.017, 8, 8), '#141018', HG, 0.19, 0.145, sz * 0.112, 0);                                  // pupil
    part(tube([[0.1, 0.17, sz * 0.06], [0.02, 0.29, sz * 0.1], [-0.12, 0.35, sz * 0.13], [-0.22, 0.33, sz * 0.15]], 0.02, 12), IVORY, HG, 0, 0, 0, 1.12);   // swept-back horn
    part(tube([[0.44, 0.07, sz * 0.06], [0.52, 0.03, sz * 0.15], [0.56, -0.08, sz * 0.2], [0.53, -0.18, sz * 0.22]], 0.008, 12), BRONZE_D, HG, 0, 0, 0, 1.3);  // whisker
    for (let t = 0; t < 4; t++) { const th = part(new THREE.ConeGeometry(0.014, 0.045, 6), IVORY, HG, 0.16 + t * 0.075, -0.012, sz * 0.06, 1.1); th.rotation.x = Math.PI; }   // upper fangs
  }
  part(new THREE.SphereGeometry(0.02, 8, 8), '#141018', HG, 0.46, 0.09, 0.035, 0); part(new THREE.SphereGeometry(0.02, 8, 8), '#141018', HG, 0.46, 0.09, -0.035, 0);   // nostrils
  const jaw = new THREE.Group(); jaw.position.set(0.03, 0.0, 0); HG.add(jaw);                                             // hinged lower jaw + teeth
  part(ext([[0, 0], [0.4, 0], [0.43, -0.025], [0.3, -0.08], [0.04, -0.07]], 0.14), BRONZE_D, jaw);
  for (const sz of [-1, 1]) for (let t = 0; t < 3; t++) part(new THREE.ConeGeometry(0.012, 0.04, 6), IVORY, jaw, 0.18 + t * 0.08, 0.018, sz * 0.05, 1.1);
  const ball = vol(new THREE.SphereGeometry(BR, 20, 16), '#f2cf5a', 0, 0, 0, 1.08, scene, 'ball'); ball.userData.owner = 'ball#' + i;
  dragons.push({ G, HG, jaw, ball, a }); }
for (let i = 0; i < 8; i++) dragonHead(i);
// mouth point in world space (where the ball sits between the jaws)
const mouthAt = (d, out = new THREE.Vector3()) => { d.HG.updateWorldMatrix(true, false); return out.set(0.47, -0.06, 0).applyMatrix4(d.HG.matrixWorld); };   // ball held at the tip of the open mouth
// toads: squat bodies, mouths open to the sky (a lip ring catches the ball)
const toads = []; const LIP_R = 0.115, LIP_T = 0.035;
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const tg = new THREE.Group(); scene.add(tg); own('toad'); const ow = 'toad#' + i;
  const mouthXZ = mouthAt(dragons[i]);
  tg.position.set(mouthXZ.x, 0, mouthXZ.z); tg.rotation.y = a;
  const body = vol(new THREE.SphereGeometry(0.26, 18, 12), '#8f6a2c', 0, 0.2, -0.06, 1.06, tg, 'toad'); body.scale.set(1.15, 0.8, 1.2);
  for (const sx of [-0.12, 0.12]) vol(new THREE.SphereGeometry(0.06, 10, 8), '#f4e6b8', sx, 0.38, 0.1, 1.1, tg, 'toad');
  const lip = vol(new THREE.TorusGeometry(LIP_R, LIP_T, 8, 24), BRONZE_D, 0, 0.42, 0, 1.0, tg, 'toad'); lip.rotation.x = Math.PI / 2;
  tg.traverse(o => { if (o.userData.solid) o.userData.owner = ow; }); toads.push({ tg, lip, top: 0.42 }); }
const HERO = 0;      // the dragon that faces the camera side (+z) drops its ball

// ---------------------------------------------------------------- cast
// v15 THEME: Han dynasty court. Costumes, hair, headwear, props and behaviour follow the story's setting (no modern suits).
const zhang = makePuppet({ costume: 'robe', sleeve: true, coat: '#2f5f8a', coat2: '#4a7fb0', coat3: '#1f3f60', trim: '#f2ead4', tie: '#c9a040', hair: '#1f1a1c', hairStyle: 'topknot', headwear: 'scholar', mustache: true, beard: 'long', prop: 'scroll' });
const zhangCard = card(zhang.tex, 1.62, 2.7, -2.15, 0, 1.25); zhangCard.userData.kind = 'character'; zhangCard.castShadow = true;
const emperor = makePuppet({ costume: 'dragon_robe', sleeve: true, coat: '#e6b42e', coat2: '#f7d35e', coat3: '#a87a14', trim: '#c0261f', tie: '#c0261f', hair: '#1f1a1c', hairStyle: 'topknot', headwear: 'mian', mustache: true, beard: 'long' });
const empCard = card(emperor.tex, 1.62, 2.7, 0, DAIS_TOP, -10.93); empCard.userData.yaw0 = 0; empCard.userData.yawLim = 0.6;   // v5: seated on the throne at the back of the hall empCard.userData.kind = 'character'; empCard.castShadow = true;
// sub-characters: two palace guards with halberds flank the dais, one court official bows near the jar
const guardLook = { costume: 'armor', coat: '#8a2a22', coat2: '#b8443a', coat3: '#3a2a30', tie: '#d9a640', hair: '#1f1a1c', hairStyle: 'topknot', headwear: 'helmet', mustache: true, prop: 'halberd' };
const guards = [[-2.9, -9.7], [2.9, -9.7]].map(([x, z]) => { const p = makePuppet(guardLook); const c = card(p.tex, 1.5, 2.5, x, 0, z); c.userData.kind = 'character'; c.castShadow = true; return { p, c }; });
const official = makePuppet({ costume: 'robe', sleeve: true, coat: '#3f7a52', coat2: '#5a9a6a', coat3: '#2a5a3a', trim: '#f2ead4', tie: '#d9a640', hair: '#1f1a1c', hairStyle: 'topknot', headwear: 'scholar', prop: 'tablet' });
const offCard = card(official.tex, 1.5, 2.5, -3.7, 0, -1.4); offCard.userData.kind = 'character'; offCard.castShadow = true;
// ---------------------------------------------------------------- highlights (L151 semantic colours, L150 not overdone: 3 beats)
const jarHL = makeHL(jarBody, 1.025), dragonHL = makeHL(dragons[HERO].G, 1.04), toadHL = makeHL(toads[HERO].tg, 1.06);


// ================================================================ FULL VIDEO additions (81 s)
const sec = s => Math.round(s * 30);
// voice line starts (vidIQ Liam, seconds) -> frames
const LN = [0, 4.598, 14.315, 21.629, 28.865, 34.429, 41.587, 47.778, 52.689, 64.0, 72.281, 74.475, 81.006].map(sec);
const HOOK_DROP = 40, MAIN_DROP = 1150, CUT_DROP = 1870;

// ---- more court: two officials (smirk / laugh / bow at the end), dozing-guard gag later
const offLook2 = { costume: 'robe', sleeve: true, coat: '#7a3a6a', coat2: '#9a5a8a', coat3: '#4a2040', trim: '#f2ead4', tie: '#d9a640', hair: '#1f1a1c', hairStyle: 'topknot', headwear: 'scholar', mustache: true, prop: 'tablet' };
const offLook3 = { costume: 'robe', sleeve: true, coat: '#3a5a8a', coat2: '#5a7aaa', coat3: '#203a60', trim: '#f2ead4', tie: '#c9a040', hair: '#1f1a1c', hairStyle: 'topknot', headwear: 'scholar', beard: 'long', prop: 'tablet' };
const officials = [[offLook2, -4.8, -2.8], [offLook3, 4.2, -3.0]].map(([lk, x, z]) => { const p = makePuppet(lk); const c = card(p.tex, 1.5, 2.5, x, 0, z); c.userData.kind = 'character'; c.castShadow = true; return { p, c }; });
// ---- v4 court crowd: 8 courtiers along both sides (the whole court laughs at L7)
const CROWD_COL = ['#7a3a6a', '#3a6a5a', '#8a5a2a', '#4a4a8a', '#6a2a2a', '#2a5a7a', '#7a6a2a', '#5a3a7a'];
const SEAT_H = 0.46;
function chair3d(x, z, ry) { const C = new THREE.Group(); C.position.set(x, 0, z); C.rotation.y = ry; scene.add(C); own('chair');   // origin = front edge of the seat, facing local +z
  const wood = '#7a3a1e', gold = '#d9a640';
  vol(new THREE.BoxGeometry(0.62, 0.07, 0.5), wood, 0, SEAT_H - 0.035, -0.27, 1.05, C, 'chair');                     // seat
  vol(new THREE.BoxGeometry(0.56, 0.05, 0.44), '#b8261f', 0, SEAT_H + 0.01, -0.27, 1.04, C, 'chair');               // red cushion
  for (const [lx, lz] of [[-0.27, -0.06], [0.27, -0.06], [-0.27, -0.48], [0.27, -0.48]]) vol(new THREE.BoxGeometry(0.06, SEAT_H - 0.07, 0.06), wood, lx, (SEAT_H - 0.07) / 2, lz, 1.08, C, 'chair');
  vol(new THREE.BoxGeometry(0.62, 0.62, 0.06), wood, 0, SEAT_H + 0.35, -0.53, 1.05, C, 'chair');                    // backrest
  vol(new THREE.BoxGeometry(0.7, 0.07, 0.1), gold, 0, SEAT_H + 0.69, -0.53, 1.08, C, 'chair');                      // gold crest
  const ow = 'chair#' + (OWN_CH++); C.traverse(o => { if (o.userData && o.userData.solid) o.userData.owner = ow; }); return { C, ow }; }
let OWN_CH = 0;
const crowd = [[-2.75, -4.7], [-2.75, -5.8], [-2.75, -6.9], [-2.75, -8.0], [2.75, -4.7], [2.75, -5.8], [2.75, -6.9], [2.75, -8.0]].map(([x, z], i) => {
  const ry = x < 0 ? 1.0 : -1.0; const ch = chair3d(x, z, ry);
  const p = makePuppet({ costume: 'robe', sleeve: true, coat: CROWD_COL[i], coat2: CROWD_COL[(i + 3) % 8], coat3: '#2a2028', trim: '#f2ead4', tie: '#d9a640', hair: '#1f1a1c', hairStyle: 'topknot', headwear: i % 3 === 2 ? undefined : 'scholar', mustache: i % 2 === 0, beard: i % 4 === 1 ? 'long' : undefined, prop: i % 2 ? 'tablet' : undefined });
  const fx = Math.sin(ry) * 0.04, fz = Math.cos(ry) * 0.04; const c = card(p.tex, 1.45, 2.42, x + fx, 0, z + fz); c.userData.kind = 'character'; c.castShadow = true; c.userData.chair = ch.C; c.userData.yawLim = 1.6;
  return { p, c, i, ch }; });
// v6: soft contact shadow under every character (cards no longer cast flat sliver shadows)
const BLOB = (() => { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(30,18,26,0.55)'); gr.addColorStop(0.6, 'rgba(30,18,26,0.25)'); gr.addColorStop(1, 'rgba(30,18,26,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); })();
function addBlob(card, r = 0.42, floorY = 0) { const b = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.2, r * 1.3), new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, depthWrite: false })); b.rotation.x = -Math.PI / 2; scene.add(b); card.userData.blob = b; card.userData.floorY = floorY; card.castShadow = false; }
// seated physics: hip (pelvis) height on the card must sit ON the seat top (+-3 cm), not in it, not floating
const HIP_FROM_TOP = 690;
const sitDropFor = (cardH, seatTop) => Math.round((cardH * (1000 - HIP_FROM_TOP) / 1000 - seatTop) / (cardH / 1000));
const hipWorld = (card, drop) => { const h = card.geometry.parameters.height; return card.position.y - h / 2 + h * (1000 - HIP_FROM_TOP - drop) / 1000; };
// ---- messenger (dusty travel robe, headband), runs in at L9
const messenger = makePuppet({ costume: 'robe', coat: '#8a6a4a', coat2: '#a88a62', coat3: '#5a4430', trim: '#d8c8a8', tie: '#5a3a24', hair: '#1f1a1c', hairStyle: 'topknot', mustache: false, prop: 'scroll' });
const msgCard = card(messenger.tex, 1.5, 2.5, 2.8, 0, 12);
const msgDust = [0, 1, 2, 3, 4, 5].map(() => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#e8d6b0', transparent: true, opacity: 0, depthWrite: false })); scene.add(p); return p; });   // v7: dust trail msgCard.userData.kind = 'character'; msgCard.castShadow = true;
// ---- low table with wine cups ("not even a ripple in the wine cups")
own('table'); vol(new THREE.BoxGeometry(1.2, 0.08, 0.7), '#6a2a1a', -3.8, 0.38, 2.6, 1.05, null, 'table');
for (const [dx, dz] of [[-0.5, -0.27], [0.5, -0.27], [-0.5, 0.27], [0.5, 0.27]]) vol(new THREE.BoxGeometry(0.07, 0.34, 0.07), '#4a1a10', -3.8 + dx, 0.17, 2.6 + dz, 1.08, null, 'table');
const cups = [];
for (const dx of [-0.36, 0, 0.36]) { const c = vol(new THREE.CylinderGeometry(0.12, 0.09, 0.15, 20, 1, true), new THREE.MeshToonMaterial({ color: '#efe4c8', gradientMap: GRAD, side: THREE.DoubleSide }), -3.8 + dx, 0.495, 2.6, 1.1, null, 'table');   // open cup: the wine shows
  const w = new THREE.Mesh(new THREE.CircleGeometry(0.112, 24), new THREE.MeshBasicMaterial({ color: '#8a1a2c' })); w.rotation.x = -Math.PI / 2; w.position.set(-3.8 + dx, 0.55, 2.6); scene.add(w);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), new THREE.MeshBasicMaterial({ color: '#ffe8e0' })); gl.rotation.x = -Math.PI / 2; gl.position.set(-3.8 + dx - 0.03, 0.551, 2.57); scene.add(gl); cups.push(c); }
const cupGroup = new THREE.Group(); scene.add(cupGroup); cups.forEach(c => { cupGroup.attach(c); });
// ---- jar cutaway (L8): a clip plane removes the half of the jar facing the camera; pendulum + 8 levers inside
renderer.localClippingEnabled = true;
const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0); const CLIP_OFF = [];
const clipMats = [];
JAR.traverse(o => { if (!o.isMesh) return; const isBody = o.geometry === jarBody.geometry || (o.geometry.type === 'TorusGeometry'); if (!isBody) return;
  o.material = o.material.clone(); clipMats.push({ m: o.material, ink: !!(o.userData && o.userData.ink) }); });   // ink hull keeps BackSide (else it paints the jar black)
// dark interior wall (BackSide: only the far inner wall shows, and only once the near half is clipped away)
{ const inner = new THREE.Mesh(new THREE.LatheGeometry(PROF.map(([r, y]) => new THREE.Vector2(Math.max(0, r - 0.05), y)), 40), new THREE.MeshToonMaterial({ color: '#4f8a78', gradientMap: GRAD, side: THREE.BackSide })); inner.userData.noShadow = true; JAR.add(inner);
  const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(jarR(0.06) - 0.05, 40), new THREE.MeshToonMaterial({ color: '#3d6e60', gradientMap: GRAD })); floorDisc.rotation.x = -Math.PI / 2; floorDisc.position.y = 0.06; floorDisc.userData.noShadow = true; JAR.add(floorDisc); }
const jarLamp = new THREE.PointLight('#ffd08a', 0, 3.5, 1.5); jarLamp.position.set(0.2, 1.6, 0.3); scene.add(jarLamp);
const PEND = new THREE.Group(); scene.add(PEND); own('pendulum');
vol(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 10), '#c9a040', 0, 1.65, 0, 1.15, PEND, 'pendulum');
const weight = vol(new THREE.CylinderGeometry(0.2, 0.24, 0.32, 20), '#d9b04a', 0, 1.0, 0, 1.08, PEND, 'pendulum');
vol(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12), '#8a6a2a', 0, 2.16, 0, 1.1, PEND, 'pendulum');
const levers = [];
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const L = new THREE.Group(); L.rotation.y = a - Math.PI / 2; JAR.add(L);
  const r = vol(new THREE.BoxGeometry(0.5, 0.04, 0.04), '#e8c060', 0.52, 1.0, 0, 1.15, L, 'jar'); r.userData.owner = jarOwner; levers.push({ L, r }); }
PEND.traverse(o => { if (o.isMesh) o.visible = false; }); levers.forEach(l => l.L.visible = false);
// ---- v7 ground waves (L8 'faraway waves rolled through the ground'): rings travel across the floor into the jar
const WAVE = (() => { const [c, g] = cv(256, 256); const gr = g.createRadialGradient(128, 128, 78, 128, 128, 127); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(210,240,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return tex(c); })();
const waves = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: WAVE, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.03, 9); scene.add(m); return m; });
// ---- map scroll unrolled on the floor in the hero dragon's direction (L10 payoff)
function paintMap() { const [c, g] = cv(768, 1024); g.fillStyle = '#ecdcb0'; g.fillRect(0, 0, 768, 1024);
  g.strokeStyle = 'rgba(90,60,30,0.6)'; g.lineWidth = 6; for (let i = 0; i < 9; i++) { const x = 80 + (i * 83) % 600, y = 120 + (i * 151) % 800; g.beginPath(); g.moveTo(x - 50, y + 30); g.lineTo(x, y - 30); g.lineTo(x + 50, y + 30); g.stroke(); }
  g.strokeStyle = '#4a7aa8'; g.lineWidth = 10; g.beginPath(); g.moveTo(40, 300); g.bezierCurveTo(300, 380, 420, 200, 740, 520); g.stroke();
  g.fillStyle = '#b8261f'; g.fillRect(350, 90, 70, 50); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(350, 90, 70, 50);   // the capital (palace icon)
  g.setLineDash([26, 18]); g.strokeStyle = '#c0261f'; g.lineWidth = 9; g.beginPath(); g.moveTo(385, 150); g.lineTo(385, 880); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#e8483a'; g.beginPath(); g.arc(385, 900, 34, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();   // Longxi
  g.strokeStyle = '#7a4a24'; g.lineWidth = 16; g.strokeRect(8, 8, 752, 1008); return tex(c); }
const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.9), new THREE.MeshBasicMaterial({ map: paintMap() })); mapMesh.rotation.x = -Math.PI / 2; mapMesh.position.set(0, 0.016, 4.0); scene.add(mapMesh);
const mapHL = makeHL(mapMesh, 1.0); mapMesh.visible = false;
// ---- LONGXI village set (x = 200): earth ground, mountains, houses with tile roofs, villagers
const VX = 200;
function paintEarth() { const [c, g] = cv(1024, 1024); g.fillStyle = '#c9a87a'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,240,210,0.16)' : 'rgba(90,60,30,0.18)'; g.fillRect(rnd() * 1024, rnd() * 1024, 4 + rnd() * 6, 4 + rnd() * 6); }
  g.strokeStyle = 'rgba(80,55,30,0.5)'; g.lineWidth = 4; for (let i = 0; i < 12; i++) { let x = rnd() * 1024, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 80; y += (rnd() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  return tex(c, [6, 6]); }
ground(paintEarth(), 120, 120, VX, 0);
for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(14 + rnd() * 10, 18 + rnd() * 14, 7), toon(i % 2 ? '#7a8a5a' : '#8a7a5a')); m.position.set(VX - 70 + i * 18, 8, -55 - rnd() * 15); scene.add(m);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(5, 5, 7), toon('#f2f0e8')); cap.position.set(m.position.x, m.position.y + m.geometry.parameters.height / 2 - 2.4, m.position.z); scene.add(cap); }
const houses = [];
function house(x, z, w, d, h, ry) { const Hs = new THREE.Group(); Hs.position.set(x, 0, z); Hs.rotation.y = ry; scene.add(Hs); own('house'); const ow = OWN_NAME();
  vol(new THREE.BoxGeometry(w, h, d), '#ead8b2', 0, h / 2, 0, 1.03, Hs, 'house');
  vol(new THREE.BoxGeometry(0.6, 1.2, 0.06), '#5a3a24', 0, 0.6, d / 2 + 0.03, 1.08, Hs, 'house');
  for (const sx of [-1, 1]) vol(new THREE.BoxGeometry(0.5, 0.5, 0.05), '#3a2a20', sx * w * 0.3, h * 0.6, d / 2 + 0.03, 1.08, Hs, 'house');
  const prof = [[-w / 2 - 0.5, 0.25], [-w / 2 - 0.2, 0.05], [0, 1.1], [w / 2 + 0.2, 0.05], [w / 2 + 0.5, 0.25], [w / 2 + 0.25, -0.05], [0, 0.85], [-w / 2 - 0.25, -0.05]];
  const sh = new THREE.Shape(); prof.forEach(([px, py], i) => i ? sh.lineTo(px, py) : sh.moveTo(px, py));
  const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.6) / 2);
  vol(rg, '#4a4f5c', 0, h, 0, 1.03, Hs, 'house'); vol(new THREE.BoxGeometry(0.16, 0.16, d + 0.8), '#2e323c', 0, h + 1.08, 0, 1.08, Hs, 'house');
  const tiles = []; for (let k = 0; k < 6; k++) { const tg = new THREE.BoxGeometry(0.28, 0.08, 0.36); const t = vol(tg, '#5a606c', (k - 2.5) * w / 6, h + 0.35, d / 2 + 0.15, 0, Hs, 'house');
    const hull = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#1b1620', side: THREE.BackSide })); hull.scale.setScalar(1.12); hull.userData = { ink: true }; t.add(hull);
    const wp = new THREE.Vector3(t.position.x, t.position.y, t.position.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z));
    const out = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    tiles.push({ t, home: t.position.clone(), wp, out, ry, fall: 2075 + ((k * 7 + houses.length * 11) % 60) }); }
  Hs.traverse(o => { if (o.userData && o.userData.solid) o.userData.owner = ow; }); houses.push({ Hs, tiles, base: Hs.position.clone(), seed: houses.length, w, d }); }
let OWN_I = 0; const OWN_NAME = () => 'house#' + (OWN_I++);
house(VX - 6, -6, 4.2, 3.2, 2.6, 0.15); house(VX + 1, -9, 5.0, 3.4, 2.9, -0.05); house(VX + 7.5, -5, 4.0, 3.0, 2.5, -0.25); house(VX - 3, 2, 3.6, 3.0, 2.4, 0.35); house(VX + 6, 3, 3.8, 3.0, 2.5, -0.4);
const crack = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ color: '#2a1a14' })); crack.rotation.x = -Math.PI / 2; crack.position.set(VX + 0.5, 0.03, -1); scene.add(crack);
const puffs = []; for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 10), new THREE.MeshBasicMaterial({ color: '#e2cfa8', transparent: true, opacity: 0, depthWrite: false })); scene.add(p); puffs.push({ p, h: houses[i % houses.length], t0: 2062 + i * 9 }); }
const villagerLook = (coat) => ({ costume: 'robe', coat, coat2: coat, coat3: '#3a3030', trim: '#e8dcc0', tie: '#5a3a24', hair: '#1f1a1c', hairStyle: 'topknot' });
const vTrees = [[VX - 12.5, -9], [VX + 13, -4]].map(([x, z]) => { const T3 = new THREE.Group(); T3.position.set(x, 0, z); scene.add(T3); own('vtree');
  vol(new THREE.CylinderGeometry(0.18, 0.28, 2.4, 10), '#6a4428', 0, 1.2, 0, 1.06, T3, 'tree'); for (let k = 0; k < 4; k++) vol(new THREE.IcosahedronGeometry(1.0 + k * 0.1, 1), ['#6a9a4a', '#7aaa52', '#5a8a42'][k % 3], Math.sin(k * 1.7) * 0.6, 2.8 + (k % 2) * 0.5, Math.cos(k * 1.7) * 0.5, 1.05, T3, 'tree'); return T3; });
{ own('well'); vol(new THREE.CylinderGeometry(0.7, 0.75, 0.7, 20, 1, true), new THREE.MeshToonMaterial({ color: '#9a8a76', gradientMap: GRAD, side: THREE.DoubleSide }), VX - 7.5, 0.35, 5.0, 1.05, null, 'well');
  vol(new THREE.CircleGeometry(0.66, 20), '#2a3a4a', VX - 7.5, 0.3, 5.0, 0, null, 'well').rotation.x = -Math.PI / 2;
  for (const sx of [-0.6, 0.6]) vol(new THREE.BoxGeometry(0.1, 1.4, 0.1), '#6a4428', VX - 7.5 + sx, 1.05, 5.0, 1.08, null, 'well'); vol(new THREE.BoxGeometry(1.4, 0.1, 0.12), '#6a4428', VX - 7.5, 1.75, 5.0, 1.08, null, 'well'); }
const vLamps = houses.map(h => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff8a3c' })); l.scale.y = 1.3; h.Hs.add(l); l.position.set(h.w * 0.35, 2.0, h.d / 2 + 0.35); return l; });
const cracks2 = [[VX - 4, 4, 0.6], [VX + 5, 0.5, -0.9]].map(([x, z, ry]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.35), new THREE.MeshBasicMaterial({ color: '#2a1a14' })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, 0.031, z); scene.add(m); return m; });
// v8 sight gag: chickens bolting from the quake (unlabeled)
const chickens = [[VX - 2.4, 12.6, 1], [VX - 1.2, 13.4, 1], [VX - 3.4, 14.2, 1]].map(([x, z, dir], i) => { const C = new THREE.Group(); C.position.set(x, 0, z); scene.add(C); own('chicken');
  vol(new THREE.SphereGeometry(0.22, 14, 10), '#f6f2e8', 0, 0.3, 0, 1.08, C, 'chicken').scale.set(1.2, 0.9, 0.9);
  vol(new THREE.SphereGeometry(0.12, 12, 10), '#f6f2e8', 0.22, 0.48, 0, 1.08, C, 'chicken');
  vol(new THREE.ConeGeometry(0.04, 0.1, 8), '#f2a63a', 0.35, 0.47, 0, 1.1, C, 'chicken').rotation.z = -Math.PI / 2;
  vol(new THREE.BoxGeometry(0.1, 0.07, 0.03), '#d0302a', 0.22, 0.6, 0, 1.1, C, 'chicken');
  for (const sz of [-0.07, 0.07]) vol(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), '#f2a63a', 0, 0.08, sz, 0, C, 'chicken');
  return { C, x, z, dir, i }; });
const villagers = [['#6a7a8a', VX - 2, 6, 1], ['#8a6a5a', VX + 3, 7, -1], ['#7a5a6a', VX - 5, 3, -1], ['#5a7a5a', VX + 6, 5, 1], ['#8a7a4a', VX + 1, 9, 1], ['#4a5a7a', VX - 1, 11, -1]].map(([c, x, z, dir]) => { const p = makePuppet(villagerLook(c)); const cd = card(p.tex, 1.4, 2.3, x, 0, z); cd.userData.kind = 'character'; return { p, cd, x, z, dir }; });

// ---- highlights for the full cut (L151 colours; spread out, L150)
const dragonHLs = dragons.map((d, i) => i === HERO ? dragonHL : makeHL(d.G, 1.04));
const pendHL = makeHL(PEND, 1.05), leverHL = makeHL(levers[HERO].L, 1.1), cupHL = makeHL(cupGroup, 1.08);

// ================================================================ timeline
const SET = [
  [0, 70, [1.5, 1.3, 4.7], [0.0, 1.0, 1.95], [1.1, 1.1, 3.9], [0.0, 0.8, 1.95], 44, 38, 4, 38],               // hook: the ball drops
  [70, 138, [-0.8, 1.0, -7.9], [0.0, 2.1, -10.95], [-0.6, 1.1, -8.8], [0.0, 2.2, -10.95], 46, 40, 5, 96],              // the palace laughs
  [138, 290, [-0.4, 3.4, 10.5], [0.0, 1.5, -5.0], [-0.3, 2.6, 8.0], [0.0, 1.5, -5.0], 56, 50, -2, 200],        // establishing: China, 132
  [290, 429, [-4.6, 1.9, 6.4], [-1.2, 1.45, 0.5], [-3.2, 1.65, 4.4], [-1.2, 1.55, 0.6], 48, 42, -2, 392],      // Zhang shows the giant jar
  [429, 540, [2.6, 2.6, 3.4], [0.0, 1.8, 0.0], [3.2, 2.3, 1.2], [0.0, 1.7, 0.0], 46, 40, 3, 468],              // eight dragons
  [540, 649, [-2.4, 0.65, 3.4], [0.0, 0.35, 1.9], [-1.6, 0.55, 2.9], [0.0, 0.4, 1.95], 46, 40, -3, 590],      // toads, mouths open
  [649, 760, [-0.8, 1.9, 5.0], [-2.15, 2.05, 1.25], [-1.2, 1.9, 4.3], [-2.15, 2.05, 1.25], 46, 42, -2, 690], // his promise
  [760, 866, [0.6, 4.4, 3.6], [0.0, 1.4, 0.3], [0.4, 3.8, 2.6], [0.0, 1.4, 0.3], 50, 44, 0, 800],              // one dragon points
  [866, 950, [-0.3, 1.5, -4.9], [0.0, 2.15, -10.95], [-0.2, 1.55, -6.0], [0.0, 2.15, -10.95], 40, 34, 3, 880],          // the emperor smiled
  [950, 1033, [-3.0, 1.9, 3.6], [0.4, 1.5, -7.0], [-2.6, 1.85, 3.0], [0.4, 1.5, -7.0], 46, 40, -2, 990],      // officials smirk
  [1033, 1140, [-5.0, 2.6, 7.4], [0.0, 1.5, -6.0], [-4.4, 2.3, 6.0], [0.0, 1.5, -6.0], 52, 48, -2, 1090],     // six years later, quiet
  [1140, 1248, [1.4, 1.25, 4.5], [0.0, 1.0, 1.95], [1.0, 1.05, 3.8], [0.0, 0.75, 1.95], 42, 36, 4, 1150],     // clank
  [1248, 1340, [-1.2, 2.2, -6.0], [2.9, 1.6, -9.7], [-1.0, 2.1, -6.9], [2.9, 1.6, -9.7], 50, 44, 3, 1280],        // nobody felt a thing (v7: from the aisle, clear of the seated rows)
  [1340, 1433, [-3.5, 1.7, 3.8], [-3.8, 0.55, 2.6], [-3.65, 1.35, 3.35], [-3.8, 0.56, 2.6], 40, 34, -3, 1372],  // ...not a ripple in the wine cups
  [1433, 1468, [0.8, 1.05, -7.6], [0.0, 2.45, -10.95], [0.6, 1.1, -8.3], [0.0, 2.5, -10.95], 46, 40, 4, 1436],     // laugh 1/4: the king, low angle, glorious throne
  [1468, 1500, [-0.1, 1.5, -4.2], [-2.75, 1.3, -5.2], [-0.1, 1.5, -7.0], [-2.75, 1.3, -8.0], 50, 48, -3, 1470],  // laugh 2/4: tracking along the left row of seated courtiers
  [1500, 1540, [0.0, 3.0, 2.8], [0.0, 1.3, -7.5], [0.2, 4.1, 4.2], [0.0, 1.3, -7.5], 46, 50, -2, 1502, 0],          // laugh 3/4: wide reveal over the jar, the whole court laughing
  [1540, 1581, [-0.4, 1.9, 4.6], [-2.15, 2.05, 1.25], [-0.8, 1.9, 3.9], [-2.15, 2.05, 1.25], 44, 40, -2, 1550],      // 4/4: Zhang alone (jar broken, a fancy toy)
  [1581, 1700, [0.0, 2.0, 6.0], [0.0, 1.4, 0.0], [0.0, 1.8, 4.4], [0.0, 1.4, 0.0], 46, 40, 0, 1600],          // you see: cutaway
  [1700, 1780, [0.9, 1.7, 3.4], [0.0, 1.3, 0.1], [0.7, 1.55, 2.9], [0.0, 1.3, 0.1], 44, 38, 3, 1720],         // the pendulum (cutaway)
  [1780, 1830, [3.6, 0.9, 4.6], [0.0, 0.6, 0.0], [3.0, 0.8, 3.8], [0.0, 0.7, 0.0], 48, 44, -3, 1782],          // v7: far waves roll through the ground into the jar
  [1830, 1920, [-1.9, 1.3, 3.1], [0.0, 1.0, 0.45], [-1.6, 1.2, 2.7], [0.0, 1.0, 0.5], 40, 34, -3, 1840],      // v8: lever push seen through the cut, hero lever pointing at the lens
  [1920, 2050, [5.6, 1.6, 7.6], [2.6, 1.4, 5.0], [4.6, 1.8, -1.2], [1.0, 1.6, -7.2], 50, 46, -2, 1960],        // the messenger rushes in
  [2050, 2169, [VX + 12, 4.0, 22], [VX, 1.5, 0], [VX + 8, 2.6, 16], [VX, 1.2, 0], 52, 44, -3, 2080],          // Longxi quake
  [2169, 2234, [0.95, 3.0, 0.8], [0.0, 0.2, 4.0], [0.8, 2.85, 1.1], [0.0, 0.1, 4.2], 50, 44, 0, 2180],        // exactly where the dragon pointed (v8: neck smaller at the frame edge)
  [2234, 2330, [0.4, 1.6, -5.4], [0.0, 2.2, -10.95], [0.4, 1.7, -6.4], [0.0, 2.2, -10.95], 42, 36, 3, 2240],        // nobody laughing now
  [2330, 2430, [-1.6, 1.8, 4.4], [0.0, 1.5, 0.0], [-0.6, 3.8, 10.5], [0.0, 1.4, -5.0], 44, 52, -2, 2335]];    // final pull-back
const G = 9.8, REST_Y = () => toads[HERO].top + Math.sqrt((BR + LIP_T) ** 2 - LIP_R ** 2);
function dropAt(f) { if (f < LN[1]) return HOOK_DROP; if (f < LN[8]) return MAIN_DROP; return CUT_DROP; }
function jawOpen(f) { const d = dropAt(f); return ease(Math.min(1, Math.max(0, (f - (d - 10)) / 10))) * 0.4; }
function ballY(f, y0, D) { const t = Math.max(0, (f - D) / 30); const yF = y0 - 0.5 * G * t * t; const yr = REST_Y(); if (yF > yr) return yF;
  const tl = Math.sqrt(2 * (y0 - yr) / G); const tb = t - tl; return yr + Math.max(0, Math.sin(tb * 18) * 0.06 * Math.exp(-tb * 9)); }
const at = (f, table) => { let v = table[0][1]; for (const [f0, val] of table) if (f >= f0) v = val; return v; };
const HALL = { bg: '#7a6a5a', fog: '#9a8a74' }, VILLAGE = { bg: '#a8cdea', fog: '#d8e4ea' };
let hemi = null; scene.traverse(o => { if (o.isHemisphereLight) hemi = o; }); scene.add(sun.target);
function drawPuppet(P, card, f, o) { o.talk = 0; if (o.expr === 'talk') o.expr = 'smile';   // v4: narrator tells the story -> no lip flapping
  P.draw(Object.assign({ walk: 0, phase: 0, armL: 0.2, bendL: 0.5, armR: 0.3, bendR: 0.8, headTilt: 0, expr: 'smile', talk: 0, look: 0, turn: 0, blink: (f % 70) > 66, hop: 0, hairSway: Math.sin(f * 0.08) * 0.1, hairBounce: 0, stretch: 0 }, o));
  let yaw = Math.atan2(cam.position.x - card.position.x, cam.position.z - card.position.z);
  if (card.userData.yaw0 !== undefined && !card.userData.chair) { let d = yaw - card.userData.yaw0; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw = card.userData.yaw0 + Math.max(-card.userData.yawLim, Math.min(card.userData.yawLim, d)); }
  if (card.userData.chair) { const C = card.userData.chair; C.rotation.y = yaw; C.position.set(card.position.x - Math.sin(yaw) * 0.04, 0, card.position.z - Math.cos(yaw) * 0.04); }   // v6: the chair turns with the sitter, so the card always faces the camera (never squashed flat)
  if (card.userData.blob) card.userData.blob.position.set(card.position.x, (card.userData.floorY || 0) + 0.014, card.position.z);
  card.rotation.set(0, yaw, 0); }
const talkMouth = f => Math.max(0, Math.sin(f * 0.9) * Math.sin(f * 0.23 + 1));
function pose(f) {
  const k = camRig(SET, f, [HOOK_DROP + 13, MAIN_DROP + 13, 2066, 2104, 2142]);
  const village = cam.position.x > 100;
  // set-dependent look
  const L = village ? VILLAGE : HALL; scene.background.set(L.bg); scene.fog.color.set(L.fog); scene.fog.near = village ? 30 : 16; scene.fog.far = village ? 160 : 46;
  if (hemi) hemi.intensity = village ? 1.4 : 1.7; POST.uniforms.expo.value = village ? 1.0 : (f >= LN[5] && f < LN[6] ? 0.9 : 0.96);
  sun.target.position.set(village ? VX : 0, 0, 0); sun.position.set((village ? VX : 0) - 9, 12, 10);
  // dragons + balls
  const D = dropAt(f);
  dragons.forEach((d, i) => { d.jaw.rotation.z = -(0.32 + (i === HERO ? jawOpen(f) : 0)); const m = mouthAt(d);
    if (i !== HERO || f < D) d.ball.position.copy(m); else d.ball.position.set(m.x, ballY(f, m.y, D), m.z); });
  // cutaway (L8): clip the half facing the camera, show pendulum + levers; jar shakes, pendulum stays put (inertia), lever pushes the hero dragon
  const cut = f >= LN[8] && f < LN[9];
  const toCam = new THREE.Vector3(cam.position.x, 0, cam.position.z).normalize();
  clipPlane.normal.copy(toCam).negate(); clipPlane.constant = 0.02;
  clipMats.forEach(({ m, ink }) => { const want = cut ? 1 : 0; if (m.userData.cutState !== want) { m.clippingPlanes = cut ? [clipPlane] : []; m.needsUpdate = true; m.userData.cutState = want; } });
  PEND.traverse(o => { if (o.isMesh && !o.userData.hl) o.visible = cut; }); levers.forEach(l => l.L.visible = cut); jarLamp.intensity = cut ? 4.0 : 0;
  const shakeAmp = cut && f >= 1690 && f < 1880 ? 0.05 : 0;
  JAR.position.set(Math.sin(f * 1.3) * shakeAmp, 0, Math.sin(f * 1.3) * shakeAmp * 0.6);
  levers.forEach((l, i) => { l.r.position.x = 0.52 + (i === HERO ? ease(Math.min(1, Math.max(0, (f - 1840) / 25))) * 0.12 : 0); });
  // highlights
  dragonHLs.forEach((h, i) => { let a = 0, kind = 'attention';
    if (f >= 780 && f < 866) a = pulse(f, 780 + i * 10, 780 + i * 10 + 12, 1);                       // yellow chase around the ring: one per direction
    if (i === HERO) { const r = Math.max(pulse(f, 22, 42, 1), pulse(f, 1132, 1150, 1)); if (r > 0) { a = r; kind = 'bad'; } }
    h(a, kind); });
  jarHL(Math.max(pulse(f, 380, 428, 3) * 0.9, 0), 'attention');
  if (f >= 2330) jarHL(pulse(f, 2335, 2415, 2), 'good');
  toadHL(Math.max(pulse(f, 560, 600, 1), pulse(f, 1166, 1196, 1) * 0.7), 'attention');
  cupHL(pulse(f, 1385, 1415, 1) * 0.6, 'attention');
  pendHL(cut ? pulse(f, 1712, 1770, 2) : 0, 'attention'); leverHL(cut ? pulse(f, 1838, 1868, 1) : 0, 'attention');
  mapMesh.visible = f >= LN[10] - 20; mapHL(pulse(f, LN[10], LN[11], 2), 'bad');
  // --- cast: Zhang
  const zE = at(f, [[0, 'shock'], [70, 'smile'], [138, 'talk'], [429, 'smile'], [649, 'talk'], [866, 'curious'], [1033, 'curious'], [1150, 'shock'], [1248, 'curious'], [1540, 'sad'], [1581, 'talk'], [2234, 'smile']]);
  drawPuppet(zhang, zhangCard, f, { pose: f >= 138 && f < 160 ? 'bow' : '', expr: zE, talk: zE === 'talk' ? talkMouth(f) : 0, armL: zE === 'talk' ? 1.2 + Math.sin(f * 0.2) * 0.25 : (zE === 'shock' ? 2.3 : 0.2), armR: zE === 'talk' ? 0.4 : (zE === 'smile' ? 1.4 : 0.3), bendR: 0.9,
    headTilt: zE === 'sad' ? -0.5 : zE === 'curious' ? 0.7 : Math.sin(f * 0.05) * 0.4, look: zE === 'curious' ? 1 : 0, turn: zE === 'talk' ? 0.25 : 0, stretch: f >= 1150 && f < 1166 ? Math.sin((f - 1150) / 16 * Math.PI) : 0 });
  zhangCard.position.y = 1.35 + Math.sin(f * 0.15) * 0.01;
  // --- emperor
  const eE = at(f, [[0, 'laugh'], [138, 'smile'], [905, 'smirk'], [990, 'laugh'], [1033, 'smile'], [1248, 'curious'], [1433, 'laugh'], [1581, 'smile'], [1990, 'curious'], [2234, 'shock'], [2330, 'smile']]);
  const eHop = eE === 'shock' && f < 2256 ? Math.sin((f - 2234) / 22 * Math.PI) * 0.22 : 0;
  drawPuppet(emperor, empCard, f, { pose: 'sit', sitDrop: sitDropFor(2.7, TH_SEAT + 0.06 - DAIS_TOP), expr: eE, armL: eE === 'laugh' ? 0.9 + Math.sin(f * 0.6) * 0.3 : (eE === 'shock' ? 2.4 : 0.2), bendL: 0.6, armR: eE === 'laugh' ? 1.4 : (eE === 'shock' ? 2.2 : 0.3), headTilt: eE === 'laugh' ? Math.sin(f * 0.5) * 0.6 : 0, turn: -0.2, hop: 0, hairBounce: eHop * 1.5 });
  empCard.position.y = DAIS_TOP + 1.35;   // seated: stays on the seat (reacts with arms and face, no hopping off the throne)
  // --- guards: alert; one dozes off in the quiet scene (unlabeled gag); both jump at the clank
  guards.forEach(({ p, c }, i) => { const alarm = (f >= MAIN_DROP + 4 && f < 1340) || (f >= HOOK_DROP + 4 && f < 100); const doze = i === 1 && f >= LN[5] && f < MAIN_DROP + 4;
    const hp = f >= MAIN_DROP + 4 && f < MAIN_DROP + 22 ? Math.sin((f - MAIN_DROP - 4) / 18 * Math.PI) * 0.18 : 0;
    const gE = doze ? 'curious' : alarm ? 'shock' : (f >= 1433 && f < 1581 ? 'laugh' : (f >= 2234 ? 'shock' : 'talk'));
    drawPuppet(p, c, f, { expr: gE, armL: alarm ? 0.6 : 0.1, bendL: 0.3, armR: 0.5, bendR: 1.6, headTilt: doze ? 1.0 + Math.sin(f * 0.05) * 0.2 : 0, look: alarm ? (i ? -1 : 1) : 0, turn: alarm ? (i ? -0.5 : 0.5) : 0, blink: doze || ((f + i * 23) % 80) > 76, hop: hp, hairBounce: hp * 2 });
    c.position.y = 1.25 + hp; });
  // --- officials: bow at first, smirk/laugh at the jar, bow to Zhang at the end
  const allOff = [{ p: official, c: offCard }, ...officials];
  allOff.forEach(({ p, c }, i) => { const oE = at(f, [[0, 'laugh'], [138, 'smile'], [930, 'smirk'], [990, 'laugh'], [1033, 'smile'], [1150, 'shock'], [1248, 'curious'], [1433, 'laugh'], [1581, 'smile'], [2234, 'shock'], [2290, 'smile']]);
    const bow = (f >= 138 && f < 200) || f >= 2290;
    drawPuppet(p, c, f, { pose: bow ? 'bow' : '', expr: oE, armL: 2.0, armR: 2.0, headTilt: bow ? 0.9 : (oE === 'laugh' ? Math.sin(f * 0.5 + i) * 0.5 : 0), look: f >= 2290 ? -1 : 0, turn: -0.3, blink: ((f + i * 31) % 90) > 86 });
    c.position.y = 1.25; });
  fanBearers.forEach(({ p, c }, i) => { drawPuppet(p, c, f, { expr: f >= 2234 ? 'shock' : 'smile', armL: i ? 0.2 : 2.6, armR: i ? 2.6 : 0.2, bendL: 0.3, bendR: 0.3, blink: ((f + i * 29) % 95) > 91 }); c.position.y = 0.18 + 1.15; });
  // --- crowd: same reactions as the officials, slightly out of sync (alive, not cloned)
  crowd.forEach(({ p, c, i }) => { const g0 = f - (i % 4) * 3; const cE = at(g0, [[0, 'laugh'], [138, 'smile'], [930, 'smirk'], [990, 'laugh'], [1033, 'smile'], [1150, 'shock'], [1248, 'curious'], [1433, 'laugh'], [1581, 'smile'], [2234, 'shock'], [2290, 'smile']]);
    const bow = (g0 >= 138 && g0 < 200) || g0 >= 2290; 
    drawPuppet(p, c, f, { pose: 'sit', sitDrop: sitDropFor(2.42, SEAT_H + 0.035), expr: cE, armL: cE === 'laugh' ? 1.6 + Math.sin(f * 0.5 + i) * 0.4 : 0.6, armR: cE === 'laugh' ? 0.6 : 0.5, bendL: 0.9, bendR: 1.4, headTilt: bow ? 0.9 : (cE === 'laugh' ? Math.sin(f * 0.5 + i) * 0.6 : 0), turn: c.position.x < 0 ? 0.45 : -0.45, blink: ((f + i * 17) % 85) > 81 });
    c.position.y = 1.21; });
  // --- messenger: runs in (L9), stops before the dais, bows holding the scroll
  { const t0 = LN[9], run = Math.min(1, Math.max(0, (f - t0) / 95)); const on = f >= t0 - 5;
    msgCard.visible = on; { const W = [[2.6, 9.5], [2.6, -3.0], [1.4, -4.4], [1.4, -8.3]]; const segs = W.slice(1).map((w, j) => Math.hypot(w[0] - W[j][0], w[1] - W[j][1])); const tot = segs.reduce((a, b) => a + b, 0);
      let d = on ? ease(run) * tot : 0, j = 0; while (j < segs.length - 1 && d > segs[j]) { d -= segs[j]; j++; } const u = Math.min(1, d / segs[j]);
      msgCard.position.set(on ? lerp(W[j][0], W[j + 1][0], u) : 2.6, 1.25, on ? lerp(W[j][1], W[j + 1][1], u) : 12); }   // v5: runs down the aisle, bows before the throne
    msgDust.forEach((p, k) => { const age = ((f - t0) + k * 6) % 36 / 36; const show = on && run < 1 && f >= t0; p.visible = show; if (!show) return;
      p.material.opacity = 0.55 * (1 - age); p.scale.setScalar(0.6 + age * 1.8); p.position.set(msgCard.position.x + Math.sin(k * 2.1) * 0.25, 0.2 + age * 0.5, msgCard.position.z + 0.5 + age * 1.6); });
    drawPuppet(messenger, msgCard, f, { walk: run < 1 && on ? 1 : 0, phase: f * 0.5, pose: run >= 1 ? 'bow' : '', expr: run < 1 ? 'shock' : 'talk', talk: run >= 1 ? talkMouth(f) : 0, armL: 1.4, armR: 1.2, headTilt: run >= 1 ? 0.8 : -0.2, hairSway: Math.sin(f * 0.5) * 0.3 }); }
  waves.forEach((w, i) => { const t = (f - 1690 - i * 26) / 60; const on = f >= 1690 && f < 1880 && t > 0 && t < 1; w.visible = on; if (!on) return;
    const r = 1.0 + t * 7.0; w.scale.set(r * 2, r * 2, 1); w.position.set(0, 0.03, 9 - t * 9); w.material.opacity = Math.min(1, Math.sin(t * Math.PI) * 1.4); });
  // --- wine cups: perfectly still on purpose (the joke); tiny sparkle only from the highlight
  // --- village quake (L9 second half)
  const q = f >= 2052 && f < 2169 ? Math.min(1, (f - 2052) / 12) * (1 - Math.max(0, (f - 2140) / 29)) : 0;
  houses.forEach((h, i) => { const rz = Math.sin(f * 1.7 + i * 2) * 0.035 * q; h.Hs.rotation.z = rz; h.Hs.position.x = h.base.x + Math.sin(f * 2.3 + i) * 0.06 * q;
    h.Hs.position.y = Math.abs(Math.sin(rz)) * (h.w / 2 + 0.6) + 0.002;   // rock on a bottom corner: the low corner stays ON the ground (L149)
    h.tiles.forEach(tl => { const tf = (f - tl.fall) / 30;
      if (tf <= 0 || f < 2052) { if (tl.t.parent !== h.Hs) h.Hs.add(tl.t); tl.t.position.copy(tl.home); tl.t.rotation.set(0, 0, 0); return; }
      if (tl.t.parent !== scene) scene.add(tl.t);                                   // falling: world space, lands flat ON the ground
      const yf = tl.wp.y - 0.5 * G * tf * tf, landed = yf <= 0.045; const slide = Math.min(1.2, tf * 1.4);
      tl.t.position.set(tl.wp.x + tl.out.x * slide, Math.max(0.045, yf), tl.wp.z + tl.out.z * slide);
      const tumble = landed ? 0 : Math.min(1, (yf - 0.045) / 0.6); tl.t.rotation.set(tf * 3 * tumble, tl.ry + 0.4 * (1 - tumble), tf * 2 * tumble); }); });   // tumbles in the air, flat on landing
  chickens.forEach(({ C, x, z, dir, i }) => { const t = Math.max(0, f - 2058 - i * 6); C.position.set(x + dir * t * 0.045, Math.abs(Math.sin(t * 0.7)) * 0.12 * (t > 0 ? 1 : 0), z + Math.sin(t * 0.3 + i) * 0.15); C.rotation.y = dir > 0 ? 0 : Math.PI; });
  vTrees.forEach((t, i) => { t.rotation.z = Math.sin(f * 1.5 + i) * 0.05 * q; });
  vLamps.forEach((l, i) => { l.position.x = houses[i].w * 0.35 + Math.sin(f * 0.9 + i) * 0.15 * q; });
  cracks2.forEach((m, i) => { const g0 = Math.max(0, Math.min(1, (f - 2085 - i * 15) / 35)); m.visible = f >= 2085 && f < 2200; m.scale.set(1 + g0 * 6, 1, 1); });
  crack.scale.set(1 + Math.max(0, Math.min(1, (f - 2070) / 40)) * 9, 1 + Math.max(0, Math.min(1, (f - 2070) / 40)) * 0.4, 1); crack.visible = f >= 2070 && f < 2200;
  puffs.forEach(pf => { const t = (f - pf.t0) / 40; const show = t > 0 && t < 1 && f < 2169; pf.p.visible = show; if (!show) return; pf.p.material.opacity = 0.6 * (1 - t); pf.p.scale.setScalar(0.6 + t * 2.2);
    pf.p.position.set(pf.h.base.x + (pf.t0 % 3 - 1) * 1.2, 0.8 + t * 1.4, pf.h.base.z + 1.6); });
  villagers.forEach((v, i) => { const t = Math.max(0, f - 2056); v.cd.position.set(v.x + v.dir * t * 0.05, 1.15, v.z + t * 0.02); drawPuppet(v.p, v.cd, f, { walk: 1, phase: f * 0.55 + i, expr: 'shock', armL: 2.4, armR: 2.2, hairSway: Math.sin(f * 0.5) * 0.3 }); });
}
// ================================================================ gates
window.FLOOR_Y = 0;
const contacts = {
  'jar|toad': (f, a, b) => { const ti = +(a.startsWith('toad') ? a : b).split('#')[1]; const body = toads[ti].tg.children[0]; const c = new THREE.Vector3(); body.getWorldPosition(c);
    const rs = 0.26 * 1.2, rad = Math.hypot(c.x - JAR.position.x, c.z - JAR.position.z); let need = 0; for (let kk = -4; kk <= 4; kk++) need = Math.max(need, jarR(Math.max(0, c.y + kk / 4 * rs * 0.8)));
    return need + rs - rad; },
  'ball|jar': () => 0,
  'emperor|throne': () => Math.abs(hipWorld(empCard, sitDropFor(2.7, TH_SEAT + 0.06 - DAIS_TOP)) - (TH_SEAT + 0.06)) - 0.03 + 0.011,   // seated physics: hip ON the cushion (+-3 cm)
  'emperor|dais': () => 0, 'fanbearer0|fan': () => 0, 'fanbearer1|fan': () => 0, 'fanbearer0|dais': () => 0, 'fanbearer1|dais': () => 0,
  'pendulum|jar': () => { const w = new THREE.Vector3(); weight.getWorldPosition(w); const rad = Math.hypot(w.x - JAR.position.x, w.z - JAR.position.z); return rad + 0.24 - (jarR(1.0) - 0.04); },   // weight inside the wall, levers touch it by design
  'ball|toad': (f, a, b) => { const bi = +(a.startsWith('ball') ? a : b).split('#')[1], ti = +(a.startsWith('toad') ? a : b).split('#')[1]; const B = dragons[bi].ball.position, t = toads[ti];
    const lp = new THREE.Vector3(); t.lip.getWorldPosition(lp); const rad = Math.hypot(B.x - lp.x, B.z - lp.z); if (rad > 0.2) return 0;
    const need = lp.y + Math.sqrt(Math.max(0, (BR + LIP_T) ** 2 - (LIP_R - rad) ** 2)); return need - B.y; } };
const extra = f => { const out = []; dragons.forEach((d, i) => { const B = d.ball.position; const rad = Math.hypot(B.x - JAR.position.x, B.z - JAR.position.z); const pen = jarR(B.y) + BR - rad; if (pen > 0.01) out.push({ f, a: 'ball#' + i, b: 'jar body', depth: pen }); }); return out; };
const castList = [{ name: 'zhang', card: zhangCard, w: 0.38 }, { name: 'emperor', card: empCard, w: 0.38 }, { name: 'guardL', card: guards[0].c, w: 0.36 }, { name: 'guardR', card: guards[1].c, w: 0.36 },
  { name: 'official', card: offCard, w: 0.36 }, { name: 'official2', card: officials[0].c, w: 0.36 }, { name: 'official3', card: officials[1].c, w: 0.36 }, { name: 'messenger', card: msgCard, w: 0.34 },
  { name: 'villager1', card: villagers[0].cd, w: 0.3 }, { name: 'villager2', card: villagers[1].cd, w: 0.3 },
  ...crowd.map(({ c, i }) => ({ name: 'courtier' + i, card: c, w: 0.3 }))];
window.__dbg = f => { pose(f); scene.updateMatrixWorld(true); const out = []; const B = new THREE.Box3(); scene.traverse(o => { if (o.isMesh && o.userData && o.userData.owner === 'throne#24') { o.geometry.computeBoundingBox(); B.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); out.push([o.geometry.type, B.min.toArray().map(v => +v.toFixed(2)), B.max.toArray().map(v => +v.toFixed(2)), +B.distanceToPoint(cam.position).toFixed(2)]); } }); return { cam: cam.position.toArray().map(v => +v.toFixed(2)), out }; };
[zhangCard, offCard, msgCard, ...guards.map(g => g.c), ...officials.map(o => o.c), ...crowd.map(c => c.c), ...villagers.map(v => v.cd)].forEach(c => addBlob(c)); addBlob(empCard, 0.5, DAIS_TOP); fanBearers.forEach(fb => addBlob(fb.c, 0.4, 0.18));
crowd.forEach(({ c, i, ch }) => { contacts['courtier' + i + '|' + ch.ow] = () => Math.abs(hipWorld(c, sitDropFor(2.42, SEAT_H + 0.035)) - (SEAT_H + 0.035)) - 0.03 + 0.011; });   // seated physics per courtier
castList.push(...fanBearers.map(({ c }, i) => ({ name: 'fanbearer' + i, card: c, w: 0.3 })));
window.collide = makeCollide(pose, castList, contacts, extra);
finalizeShadows();
JAR.traverse(o => { if (o.userData && o.userData.noShadow) { o.receiveShadow = false; o.castShadow = false; } });   // v4: no shadow acne / flicker inside the jar
const frame = makeFrame(pose, N);
window.renderFrame = f => { frame(f); return true; };
frame(0);
window.ready = true;

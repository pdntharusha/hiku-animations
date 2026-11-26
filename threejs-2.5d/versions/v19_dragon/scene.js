// Mizo 2.5D: STORY 2 "The Dragon Jar" (Zhang Heng's seismoscope, AD 132). Built on kit.js (same engine as the speed-bump test drives).
// Original take, no reference shots copied: a scholar shows the emperor a bronze jar; the emperor laughs; a dragon drops its ball into a toad: the far quake is real.
import { THREE, W, H, INK, cv, tex, lin, rr, inkStroke, makePuppet, renderer, scene, cam, sun, POST, GRAD, toon, vol, own, card, ground, T,
  makeHL, pulse, ease, lerp, camRig, makeFrame, makeCollide, finalizeShadows } from './kit.js';

const N = 240; window.N = N;
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

// ---------------------------------------------------------------- interior light: warm lanterns + cool window key
scene.background = new THREE.Color('#7a6a5a'); scene.fog = new THREE.Fog('#9a8a74', 16, 46);
// v13 interior grade (v12 measured too dark/contrasty: ink .186, p5 .098, local contrast overdone)
POST.uniforms.expo.value = 0.96; POST.uniforms.lift.value = 0.02; POST.uniforms.satB.value = 1.6; POST.uniforms.con.value = 0.0;
GRAD.image.data[0] = 85; GRAD.image.data[1] = 170; GRAD.needsUpdate = true;   // softer toon dark step indoors
scene.traverse(o => { if (o.isHemisphereLight) { o.color.set('#ffe2b8'); o.groundColor.set('#5a2f3a'); o.intensity = 1.7; } });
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
const RUG = ground(paintRug(), 2.2, 14, 3.2, 0.5, 0.012);
// back + side walls (painted lacquer panels), ceiling with beams
const wallT = paintWall();
{ const back = new THREE.Mesh(new THREE.PlaneGeometry(24, 7), new THREE.MeshBasicMaterial({ map: wallT })); back.position.set(0, 3.5, -8); scene.add(back);
  for (const sx of [-1, 1]) { const t = wallT.clone(); t.needsUpdate = true; t.repeat.set(4, 1); const s = new THREE.Mesh(new THREE.PlaneGeometry(24, 7), new THREE.MeshBasicMaterial({ map: t })); s.rotation.y = -sx * Math.PI / 2; s.position.set(sx * 9, 3.5, 2); scene.add(s); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), toon('#9a6038')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 7, 2); scene.add(ceil);
  for (let z = -7; z <= 9; z += 2.4) { own('beam'); vol(new THREE.BoxGeometry(18, 0.35, 0.4), '#8a5230', 0, 6.75, z, 1.04, null, 'beam'); } }
// red columns with gold caps
for (const x of [-6.2, 6.2]) for (const z of [-5.5, -1.5, 2.5]) { own('column'); vol(new THREE.CylinderGeometry(0.34, 0.38, 6.2, 18), '#a3241f', x, 3.1, z, 1.06, null, 'column');
  for (const yy of [1.2, 4.8]) vol(new THREE.TorusGeometry(0.37, 0.035, 8, 24), '#d9a640', x, yy, z, 0, null, 'column').rotation.x = Math.PI / 2;
  vol(new THREE.CylinderGeometry(0.48, 0.42, 0.3, 18), '#d9a640', x, 6.3, z, 1.06, null, 'column'); vol(new THREE.CylinderGeometry(0.5, 0.5, 0.22, 18), '#5a2a1a', x, 0.11, z, 1.06, null, 'column'); }
// hanging lanterns (glowing)
const lanterns = [];
for (const [x, z] of [[-3.6, -3.5], [3.6, -3.5], [-3.6, 3.0], [3.6, 3.0]]) { own('lantern');
  vol(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), '#2a1a12', x, 6.3, z, 0, null, 'lantern');
  const l = vol(new THREE.SphereGeometry(0.36, 18, 14), new THREE.MeshBasicMaterial({ color: '#ff8a3c' }), x, 5.4, z, 1.06, null, 'lantern'); l.scale.y = 1.25; lanterns.push(l);
  vol(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), '#e2b04a', x, 5.88, z, 1.1, null, 'lantern'); vol(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), '#e2b04a', x, 4.92, z, 1.1, null, 'lantern');
  const pl = new THREE.PointLight('#ffae5c', 3.0, 9, 1.6); pl.position.set(x, 5.2, z); scene.add(pl); }
// dais (3 steps) + throne
own('dais'); for (let i = 0; i < 3; i++) vol(new THREE.BoxGeometry(5.0 - i * 0.6, 0.18, 3.4 - i * 0.5), i % 2 ? '#8a3a26' : '#6e2c1e', 3.2, 0.09 + i * 0.18, -5.4 + i * 0.12, 1.02, null, 'dais');
const DAIS_TOP = 0.54;
own('throne'); vol(new THREE.BoxGeometry(1.5, 0.55, 0.9), '#d4a03c', 3.2, DAIS_TOP + 0.275, -6.2, 1.05, null, 'throne'); vol(new THREE.BoxGeometry(1.6, 1.6, 0.18), '#b8261f', 3.2, DAIS_TOP + 1.1, -6.6, 1.05, null, 'throne');
vol(new THREE.BoxGeometry(1.8, 0.2, 0.26), '#e8b94a', 3.2, DAIS_TOP + 1.95, -6.6, 1.06, null, 'throne');
for (const sx of [-0.8, 0.8]) vol(new THREE.BoxGeometry(0.16, 0.6, 0.9), '#e8b94a', 3.2 + sx, DAIS_TOP + 0.7, -6.2, 1.06, null, 'throne');
// incense burner + potted plants (sight gag: a tiny cat figurine on the plant pot)
own('burner'); vol(new THREE.CylinderGeometry(0.32, 0.22, 0.4, 16), '#6b5a3a', 5.0, DAIS_TOP + 0.2, -4.6, 1.06, null, 'burner');
for (const [x, z] of [[-7.9, -7.0], [7.9, -7.0]]) { own('plant'); vol(new THREE.CylinderGeometry(0.42, 0.32, 0.7, 16), '#2f5a7a', x, 0.35, z, 1.06, null, 'plant');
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
const empCard = card(emperor.tex, 1.62, 2.7, 3.2, DAIS_TOP, -4.4); empCard.userData.kind = 'character'; empCard.castShadow = true;
// sub-characters: two palace guards with halberds flank the dais, one court official bows near the jar
const guardLook = { costume: 'armor', coat: '#8a2a22', coat2: '#b8443a', coat3: '#3a2a30', tie: '#d9a640', hair: '#1f1a1c', hairStyle: 'topknot', headwear: 'helmet', mustache: true, prop: 'halberd' };
const guards = [[-0.1, -3.9], [6.5, -3.9]].map(([x, z]) => { const p = makePuppet(guardLook); const c = card(p.tex, 1.5, 2.5, x, 0, z); c.userData.kind = 'character'; c.castShadow = true; return { p, c }; });
const official = makePuppet({ costume: 'robe', sleeve: true, coat: '#3f7a52', coat2: '#5a9a6a', coat3: '#2a5a3a', trim: '#f2ead4', tie: '#d9a640', hair: '#1f1a1c', hairStyle: 'topknot', headwear: 'scholar', prop: 'tablet' });
const offCard = card(official.tex, 1.5, 2.5, -3.7, 0, -1.4); offCard.userData.kind = 'character'; offCard.castShadow = true;
// ---------------------------------------------------------------- highlights (L151 semantic colours, L150 not overdone: 3 beats)
const jarHL = makeHL(jarBody, 1.025), dragonHL = makeHL(dragons[HERO].G, 1.04), toadHL = makeHL(toads[HERO].tg, 1.06);

// ---------------------------------------------------------------- timeline
const SET = [
  [0, 60, [-4.6, 1.9, 6.4], [-1.2, 1.45, 0.5], [-3.2, 1.65, 4.4], [-1.2, 1.55, 0.6], 48, 42, -2, 30],      // Zhang presents the jar
  [60, 120, [2.9, 1.3, 3.2], [3.2, 2.1, -4.2], [3.1, 1.3, 1.5], [3.2, 2.2, -4.3], 44, 36, 3, 84],        // reverse, low: the emperor laughs
  [120, 180, [3.0, 2.2, 6.6], [0.0, 1.2, 1.9], [1.5, 1.3, 4.7], [0.0, 0.95, 1.95], 46, 38, 4, 146],     // ECU: the dragon drops its ball
  [180, 240, [-0.4, 1.8, 7.0], [0.6, 1.4, -1.0], [-0.2, 1.7, 5.8], [0.6, 1.5, -1.0], 54, 46, -2, 186]];  // two-shot: shock / smile
const G = 9.8, DROP = 150, REST_Y = () => toads[HERO].top + Math.sqrt((BR + LIP_T) ** 2 - LIP_R ** 2);
function ballY(f, y0) { const t = Math.max(0, (f - DROP) / 30); const yF = y0 - 0.5 * G * t * t; const yr = REST_Y(); if (yF > yr) return yF;
  const tl = Math.sqrt(2 * (y0 - yr) / G); const tb = t - tl; return yr + Math.max(0, Math.sin(tb * 18) * 0.06 * Math.exp(-tb * 9)); }   // land + tiny bounce
let ballLanded = false;
function pose(f) {
  camRig(SET, f, [DROP + 13]);
  // jaws: hero opens f140-150, ball falls; others stay shut (a tiny wobble when the quake wave arrives)
  dragons.forEach((d, i) => { const open = 0.32 + (i === HERO ? ease(Math.min(1, Math.max(0, (f - 140) / 10))) * 0.4 : 0); d.jaw.rotation.z = -open;
    const m = mouthAt(d); if (i !== HERO || f < DROP) { d.ball.position.copy(m); } else { const y0 = m.y; d.ball.position.set(m.x, ballY(f, y0), m.z); } });
  const quake = f >= 128 && f < 150 ? Math.sin(f * 2.1) * 0.004 * (1 - (f - 128) / 22) : 0; JAR.position.x = quake;
  // highlights: jar YELLOW (look here) 3 pulses; dragon RED (danger: quake detected) as the jaw opens; toad + ball GREEN (it worked) after the ball lands
  jarHL(pulse(f, 18, 54, 3), 'attention'); dragonHL(pulse(f, 132, 150, 1), 'bad'); toadHL(pulse(f, 168, 200, 1), 'good');
  // Zhang: talks f0-60, watches f120-180, proud smile at the end
  const zx = zhangCard.position; const zExpr = f < 60 ? 'talk' : f < 140 ? 'curious' : f < 186 ? 'shock' : 'smile';
  zhang.draw({ walk: 0, phase: 0, pose: f < 18 ? 'bow' : '', armL: zExpr === 'talk' ? 1.2 + Math.sin(f * 0.2) * 0.25 : (zExpr === 'shock' ? 2.3 : 0.2), bendL: 0.5, armR: zExpr === 'talk' ? 0.3 : (zExpr === 'smile' ? 1.6 : 0.4), bendR: 0.9,
    headTilt: zExpr === 'curious' ? 0.7 : Math.sin(f * 0.05) * 0.5, expr: zExpr, talk: zExpr === 'talk' ? Math.max(0, Math.sin(f * 0.9) * Math.sin(f * 0.23 + 1)) : 0,
    look: zExpr === 'curious' ? 1 : 0, turn: zExpr === 'talk' ? 0.25 : 0, blink: (f % 64) > 60, hop: 0, hairSway: Math.sin(f * 0.1) * 0.12, hairBounce: 0, stretch: f >= 150 && f < 166 ? Math.sin((f - 150) / 16 * Math.PI) : 0 });
  zhangCard.position.y = 1.35 + Math.sin(f * 0.15) * 0.01; zhangCard.lookAt(cam.position.x, zhangCard.position.y, cam.position.z);
  // emperor: laughs at the jar (f60-150), then shock when the ball drops
  const eExpr = f < 60 ? 'smile' : f < 156 ? 'laugh' : 'shock'; const hop = eExpr === 'shock' && f < 176 ? Math.sin((f - 156) / 20 * Math.PI) * 0.25 : 0;
  emperor.draw({ walk: 0, phase: 0, armL: eExpr === 'laugh' ? 0.9 + Math.sin(f * 0.6) * 0.3 : (eExpr === 'shock' ? 2.4 : 0.2), bendL: 0.6, armR: eExpr === 'laugh' ? 1.4 : (eExpr === 'shock' ? 2.2 : 0.3), bendR: 0.8,
    headTilt: eExpr === 'laugh' ? Math.sin(f * 0.5) * 0.6 : 0, expr: eExpr, talk: 0, look: 0, turn: -0.2, blink: (f % 75) > 71, hop, hairSway: 0, hairBounce: hop * 2, stretch: eExpr === 'shock' && f < 172 ? Math.sin((f - 156) / 16 * Math.PI) : 0 });
  empCard.position.y = DAIS_TOP + 1.35 + hop + (eExpr === 'laugh' ? Math.abs(Math.sin(f * 0.6)) * 0.03 : 0); empCard.lookAt(cam.position.x, empCard.position.y, cam.position.z);
  // guards: still and alert; they turn to the jar and jump when the ball drops (behaviour by role)
  guards.forEach(({ p, c }, i) => { const alarm = f >= 154; const hp = alarm && f < 172 ? Math.sin((f - 154) / 18 * Math.PI) * 0.18 : 0;
    p.draw({ walk: 0, phase: 0, armL: alarm ? 0.6 : 0.1, bendL: 0.3, armR: 0.5, bendR: 1.6, headTilt: 0, expr: alarm ? 'shock' : 'talk', talk: 0, look: alarm ? (i ? -1 : 1) : 0, turn: alarm ? (i ? -0.5 : 0.5) : 0, blink: ((f + i * 23) % 80) > 76, hop: hp, hairSway: Math.sin(f * 0.1 + i) * 0.1, hairBounce: hp * 2, stretch: 0 });
    c.position.y = 1.25 + hp; c.lookAt(cam.position.x, c.position.y, cam.position.z); });
  // official: bows (gongshou) to the emperor, then straightens up in surprise
  { const surprised = f >= 156; official.draw({ walk: 0, phase: 0, pose: surprised ? '' : 'bow', armL: 2.0, bendL: 0.5, armR: 2.0, bendR: 0.5, headTilt: surprised ? 0 : 0.9, expr: surprised ? 'shock' : 'smile', talk: 0, look: surprised ? -1 : 0, turn: -0.3, blink: (f % 90) > 86, hop: 0, hairSway: Math.sin(f * 0.08) * 0.1, hairBounce: 0, stretch: surprised && f < 172 ? Math.sin((f - 156) / 16 * Math.PI) : 0 });
    offCard.position.y = 1.25; offCard.lookAt(cam.position.x, offCard.position.y, cam.position.z); }

}
// ---------------------------------------------------------------- gates
window.FLOOR_Y = 0;
const contacts = {
  // the ball is HELD between the jaws (touching by design) and later rests IN the toad's lip ring: analytic tests instead of boxes
  'jar|toad': (f, a, b) => { const ti = +(a.startsWith('toad') ? a : b).split('#')[1]; const body = toads[ti].tg.children[0]; const c = new THREE.Vector3(); body.getWorldPosition(c);
    const rs = 0.26 * 1.2, rad = Math.hypot(c.x - JAR.position.x, c.z - JAR.position.z); let need = 0; for (let k = -4; k <= 4; k++) need = Math.max(need, jarR(Math.max(0, c.y + k / 4 * rs * 0.8)));
    return need + rs - rad; },
  'ball|jar': () => 0,   // held by the jaws on purpose; the exact ball-vs-jar-body test is in extra()
  'ball|toad': (f, a, b) => { const bi = +(a.startsWith('ball') ? a : b).split('#')[1], ti = +(a.startsWith('toad') ? a : b).split('#')[1]; const B = dragons[bi].ball.position, t = toads[ti];
    const lp = new THREE.Vector3(); t.lip.getWorldPosition(lp); const rad = Math.hypot(B.x - lp.x, B.z - lp.z); if (rad > 0.2) return 0;
    const need = lp.y + Math.sqrt(Math.max(0, (BR + LIP_T) ** 2 - (LIP_R - rad) ** 2)); return need - B.y; } };
// ball vs jar body (exact lathe radius) + ball never inside the closed jaw of another dragon
const extra = f => { const out = []; dragons.forEach((d, i) => { const B = d.ball.position; const rad = Math.hypot(B.x - JAR.position.x, B.z - JAR.position.z); const pen = jarR(B.y) + BR - rad; if (pen > 0.01) out.push({ f, a: 'ball#' + i, b: 'jar body', depth: pen }); }); return out; };
window.collide = makeCollide(pose, [{ name: 'zhang', card: zhangCard, w: 0.38 }, { name: 'emperor', card: empCard, w: 0.38 }, { name: 'guardL', card: guards[0].c, w: 0.36 }, { name: 'guardR', card: guards[1].c, w: 0.36 }, { name: 'official', card: offCard, w: 0.36 }], contacts, extra);
finalizeShadows();
const frame = makeFrame(pose, N);
window.renderFrame = f => { frame(f); return true; };
frame(0);
window.ready = true;

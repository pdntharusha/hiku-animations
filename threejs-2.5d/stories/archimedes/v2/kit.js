// Mizo 2.5D look test: painted 2D layers on depth planes + puppet characters, three.js.
// Everything is drawn with Canvas2D (painted in perspective, ink outlines) and laid out in 3D for real parallax.
import * as THREE from './three.module.js';

const W = 1080, H = 1920, FPS = 30;
const MODE = new URLSearchParams(location.search).get('mode') || '3d';   // 'flat' = v3-style cards, '3d' = converted volumes
const INK = '#1b1620';
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, repeat) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function lin(g, stops) { stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rr(x, y, w, h, r, g) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function inkStroke(g, w) { g.lineWidth = w * 1.2; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }

// ---------------------------------------------------------------- painted layers
function paintSky() {
  const [c, g] = cv(1024, 2048);
  g.fillStyle = lin(g.createLinearGradient(0, 0, 0, 2048), [[0, '#1d5fd6'], [0.55, '#3f8ff0'], [1, '#a9d4ff']]); g.fillRect(0, 0, 1024, 2048);
  const cloud = (x, y, s) => {
    const blobs = []; for (let i = 0; i < 9; i++) blobs.push([x + (rnd() - 0.5) * 260 * s, y + (rnd() - 0.6) * 70 * s, (50 + rnd() * 60) * s]);
    g.fillStyle = '#c9dcf2'; blobs.forEach(([bx, by, r]) => { g.beginPath(); g.arc(bx + 8, by + 12, r, 0, 7); g.fill(); });
    g.fillStyle = '#ffffff'; blobs.forEach(([bx, by, r]) => { g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(160,190,225,0.35)'; blobs.forEach(([bx, by, r]) => { g.beginPath(); g.arc(bx + r * 0.25, by + r * 0.45, r * 0.6, 0, 7); g.fill(); });
  };
  cloud(220, 420, 1.2); cloud(760, 300, 0.9); cloud(560, 760, 1.4); cloud(150, 1050, 0.8); cloud(860, 980, 1.0);
  return tex(c);
}

function bricks(g, x, y, w, h, base, mortar, bw = 38, bh = 16) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let r = 0, yy = y; yy < y + h; r++, yy += bh) {
    for (let xx = x - (r % 2) * bw / 2; xx < x + w; xx += bw) {
      const k = rnd(); g.fillStyle = k < 0.15 ? 'rgba(255,255,255,0.10)' : k > 0.85 ? 'rgba(0,0,0,0.10)' : 'rgba(0,0,0,0)';
      g.fillRect(xx + 2, yy + 2, bw - 4, bh - 4);
    }
    g.fillStyle = mortar; g.fillRect(x, yy, w, 2);
    for (let xx = x - (r % 2) * bw / 2; xx < x + w; xx += bw) g.fillRect(xx, yy, 2, bh);
  }
  // soft top light / bottom shade
  g.fillStyle = lin(g.createLinearGradient(0, y, 0, y + h), [[0, 'rgba(255,240,210,0.18)'], [1, 'rgba(40,20,60,0.25)']]); g.fillRect(x, y, w, h);
  g.restore();
}
function windowAt(g, x, y, w, h, arch = false) {
  g.fillStyle = '#efe2c6'; rr(x - 8, y - 8, w + 16, h + 16, arch ? w / 2 : 4, g); g.fill(); inkStroke(g, 5);
  const gl = lin(g.createLinearGradient(x, y, x + w, y + h), [[0, '#9fd4ff'], [0.5, '#3e7fc4'], [1, '#2a4f86']]);
  g.fillStyle = gl; rr(x, y, w, h, arch ? w / 2 : 2, g); g.fill(); inkStroke(g, 4);
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + w * 0.2, y + h * 0.75); g.lineTo(x + w * 0.65, y + h * 0.2); g.stroke();
  g.strokeStyle = '#efe2c6'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + w / 2, y + (arch ? w / 2 : 0)); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h * 0.55); g.lineTo(x + w, y + h * 0.55); g.stroke();
}
function paintHall() {
  const [c, g] = cv(2400, 1300); const GY = 1260;
  const crenel = (x0, x1, y) => { for (let x = x0; x < x1 - 30; x += 64) { g.fillStyle = '#b75a43'; g.fillRect(x, y - 40, 36, 40); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x, y - 40, 36, 40); } };
  // wings with a shaded side return (painted perspective: right-hand faces darker, receding)
  for (const [x0, x1] of [[60, 900], [1500, 2340]]) {
    const top = 520;
    bricks(g, x0, top, x1 - x0, GY - top, '#c4634b', '#7a3326', 28, 12);
    g.fillStyle = '#e8d6b6'; g.fillRect(x0 - 10, top - 26, x1 - x0 + 20, 30); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x0 - 10, top - 26, x1 - x0 + 20, 30);
    crenel(x0, x1, top - 26);
    for (let k = 0; k < 6; k++) { const wx = x0 + 60 + k * ((x1 - x0 - 120) / 6); windowAt(g, wx, top + 110, 70, 170); windowAt(g, wx, top + 420, 70, 190); }
    g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(x0, top, x1 - x0, GY - top);
  }
  // central tower: front face + receding side faces
  const tx0 = 900, tx1 = 1500, ttop = 90;
  g.fillStyle = '#8e4434'; g.beginPath(); g.moveTo(tx1, ttop); g.lineTo(tx1 + 70, ttop + 40); g.lineTo(tx1 + 70, GY); g.lineTo(tx1, GY); g.closePath(); g.fill(); inkStroke(g, 6);
  bricks(g, tx0, ttop, tx1 - tx0, GY - ttop, '#cf6c52', '#93412f', 42, 18);
  g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(tx0, ttop, tx1 - tx0, GY - ttop);
  g.fillStyle = '#e8d6b6'; g.fillRect(tx0 - 14, ttop - 30, tx1 - tx0 + 28, 34); g.strokeRect(tx0 - 14, ttop - 30, tx1 - tx0 + 28, 34);
  crenel(tx0 - 10, tx1 + 14, ttop - 30);
  for (const sx of [tx0 - 40, tx1 + 4]) {           // turrets
    g.fillStyle = '#b75a43'; g.fillRect(sx, ttop - 120, 46, GY - ttop + 120); g.lineWidth = 6; g.strokeRect(sx, ttop - 120, 46, GY - ttop + 120);
    g.fillStyle = '#4b5878'; g.beginPath(); g.moveTo(sx - 10, ttop - 120); g.lineTo(sx + 23, ttop - 230); g.lineTo(sx + 56, ttop - 120); g.closePath(); g.fill(); inkStroke(g, 6);
  }
  windowAt(g, 1080, 250, 90, 230, true); windowAt(g, 1230, 250, 90, 230, true);
  // big arch with deep shadow
  g.fillStyle = '#efe2c6'; g.beginPath(); g.moveTo(1030, GY); g.lineTo(1030, 840); g.arc(1200, 840, 170, Math.PI, 0); g.lineTo(1370, GY); g.closePath(); g.fill(); inkStroke(g, 7);
  g.fillStyle = lin(g.createLinearGradient(0, 700, 0, GY), [[0, '#2a1f2e'], [1, '#4a3a44']]);
  g.beginPath(); g.moveTo(1060, GY); g.lineTo(1060, 850); g.arc(1200, 850, 140, Math.PI, 0); g.lineTo(1340, GY); g.closePath(); g.fill(); inkStroke(g, 5);
  // steps
  for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#d9c8a8' : '#e9dbc0'; g.fillRect(980 - k * 30, GY - 60 + k * 20, 440 + k * 60, 20); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(980 - k * 30, GY - 60 + k * 20, 440 + k * 60, 20); }
  return tex(c);
}
function paintTree(seed) {
  const [c, g] = cv(640, 900); let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const blobs = []; for (let i = 0; i < 14; i++) blobs.push([320 + (r() - 0.5) * 380, 330 + (r() - 0.5) * 340, 80 + r() * 70]);
  g.lineCap = 'round';
  const limb = (x0, y0, x1, y1, w) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (x1 - x0) * 0.2, (y0 + y1) / 2 + 30, x1, y1); g.strokeStyle = INK; g.lineWidth = w + 12; g.stroke(); g.strokeStyle = '#7a4d2e'; g.lineWidth = w; g.stroke(); };
  limb(320, 560, 220, 380, 26); limb(320, 560, 430, 360, 26); limb(320, 600, 320, 300, 34);
  g.fillStyle = '#7a4d2e'; g.beginPath(); g.moveTo(282, 900); g.quadraticCurveTo(300, 700, 300, 520); g.lineTo(342, 520); g.quadraticCurveTo(342, 700, 358, 900); g.closePath(); g.fill(); inkStroke(g, 7);
  g.fillStyle = 'rgba(40,20,10,0.35)'; g.beginPath(); g.moveTo(330, 900); g.quadraticCurveTo(338, 700, 336, 520); g.lineTo(342, 520); g.quadraticCurveTo(342, 700, 358, 900); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(40,20,10,0.5)'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(305 + k * 8, 880 - k * 60); g.lineTo(312 + k * 8, 840 - k * 60); g.stroke(); }
  g.fillStyle = INK; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x, y, rr_ + 7, 0, 7); g.fill(); });
  g.fillStyle = '#e39a35'; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x, y, rr_, 0, 7); g.fill(); });
  g.fillStyle = '#c4622b'; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x + rr_ * 0.25, y + rr_ * 0.3, rr_ * 0.75, 0, 7); g.fill(); });
  g.fillStyle = '#f7cf5a'; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x - rr_ * 0.3, y - rr_ * 0.35, rr_ * 0.45, 0, 7); g.fill(); });
  g.strokeStyle = 'rgba(20,50,25,0.5)'; g.lineWidth = 3;
  blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x, y, rr_ * 0.85, 0.3, 1.4); g.stroke(); });
  return tex(c);
}
function paintLamp() {
  const [c, g] = cv(256, 1024);
  g.fillStyle = '#3d4a63'; g.fillRect(118, 140, 20, 860); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(118, 140, 20, 860);
  g.beginPath(); g.moveTo(128, 150); g.quadraticCurveTo(128, 60, 60, 70); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); g.lineWidth = 12; g.strokeStyle = '#3d4a63'; g.stroke();
  g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(52, 92, 34, 22, 0, 0, 7); g.fill(); inkStroke(g, 6);
  g.fillStyle = '#3d4a63'; g.fillRect(100, 970, 56, 40); g.strokeRect(100, 970, 56, 40);
  return tex(c);
}
function paintRoad() {
  const [c, g] = cv(2048, 1024);
  g.fillStyle = '#5a5d67'; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 16000; i++) { const v = rnd(); g.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.16)'; g.fillRect(rnd() * 2048, rnd() * 1024, 4, 4); }
  g.strokeStyle = 'rgba(25,20,30,0.55)'; g.lineWidth = 4; for (let i = 0; i < 18; i++) { let x = rnd() * 2048, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 70; y += (rnd() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, 230, 2048, 120); g.fillRect(0, 680, 2048, 120);   // worn tyre lanes
  for (let x = 0; x < 2048; x += 256) { g.fillStyle = '#f4e9c8'; rr(x + 30, 500, 150, 24, 6, g); g.fill(); }
  return tex(c, [6, 1]);
}
function paintWalk() {
  const [c, g] = cv(1024, 256);
  g.fillStyle = '#ddd2bd'; g.fillRect(0, 0, 1024, 256);
  for (let x = 0; x < 1024; x += 128) for (let y = 0; y < 256; y += 128) {
    g.fillStyle = rnd() > 0.5 ? '#e6dcc9' : '#d4c8b1'; g.fillRect(x + 3, y + 3, 122, 122);
  }
  g.strokeStyle = '#5f574a'; g.lineWidth = 7; for (let x = 0; x <= 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.strokeStyle = 'rgba(70,60,50,0.6)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { let x = rnd() * 1024, y = rnd() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 40; y += (rnd() - 0.3) * 30; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = ['#d9572a', '#f2b233', '#c9462c'][i % 3]; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 256, 9, 5, rnd() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,20,10,0.6)'; g.lineWidth = 2; g.stroke(); }
  g.beginPath(); g.moveTo(0, 128); g.lineTo(1024, 128); g.stroke();
  return tex(c, [60, 4]);
}
function paintGrass() {
  const [c, g] = cv(1024, 1024);
  g.fillStyle = '#8fae3e'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * 1024, y = rnd() * 1024; g.strokeStyle = rnd() > 0.5 ? '#b5c95a' : '#6f8a30'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 8, y - 14 - rnd() * 10); g.stroke();
  }
  return tex(c, [30, 10]);
}
function paintHump() {
  const [c, g] = cv(1024, 256);
  for (let x = -256; x < 1280; x += 128) {
    g.fillStyle = '#f5c524'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 64, 0); g.lineTo(x + 128 + 64, 256); g.lineTo(x + 128, 256); g.closePath(); g.fill();
    g.fillStyle = '#26232b'; g.beginPath(); g.moveTo(x + 64, 0); g.lineTo(x + 128, 0); g.lineTo(x + 192 + 64, 256); g.lineTo(x + 192, 256); g.closePath(); g.fill();
  }
  g.fillStyle = lin(g.createLinearGradient(0, 0, 0, 256), [[0, 'rgba(40,20,60,0.45)'], [0.35, 'rgba(255,255,255,0.15)'], [0.55, 'rgba(255,255,255,0.0)'], [1, 'rgba(40,20,60,0.5)']]); g.fillRect(0, 0, 1024, 256);
  return tex(c, [3, 1]);
}
function paintCar() {
  const [c, g] = cv(1200, 520);
  // 1950s sedan, side view, facing right
  g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 1200, 520);
  const body = () => { g.beginPath(); g.moveTo(70, 380); g.quadraticCurveTo(60, 270, 190, 250); g.lineTo(330, 240); g.quadraticCurveTo(400, 120, 560, 110);
    g.lineTo(780, 110); g.quadraticCurveTo(880, 120, 930, 235); g.lineTo(1080, 255); g.quadraticCurveTo(1150, 270, 1140, 380); g.closePath(); };
  body(); g.fillStyle = lin(g.createLinearGradient(0, 110, 0, 390), [[0, '#ff8a66'], [0.45, '#d9452b'], [1, '#93281c']]); g.fill(); inkStroke(g, 10);
  // windows
  g.fillStyle = lin(g.createLinearGradient(0, 130, 0, 240), [[0, '#d9f1ff'], [1, '#6aa6d6']]);
  g.beginPath(); g.moveTo(370, 238); g.quadraticCurveTo(430, 140, 560, 135); g.lineTo(640, 135); g.lineTo(640, 238); g.closePath(); g.fill(); inkStroke(g, 7);
  g.beginPath(); g.moveTo(670, 135); g.lineTo(780, 135); g.quadraticCurveTo(860, 145, 895, 238); g.lineTo(670, 238); g.closePath(); g.fill(); inkStroke(g, 7);
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 9; g.beginPath(); g.moveTo(450, 225); g.lineTo(520, 150); g.moveTo(720, 225); g.lineTo(790, 150); g.stroke();
  // chrome trim, bumpers, lights
  g.fillStyle = '#e8eef4'; rr(80, 330, 1060, 22, 10, g); g.fill(); inkStroke(g, 6);
  g.fillStyle = '#fff6c9'; g.beginPath(); g.ellipse(1118, 300, 22, 30, 0, 0, 7); g.fill(); inkStroke(g, 6);
  g.fillStyle = '#ff5a4a'; g.beginPath(); g.ellipse(84, 300, 14, 26, 0, 0, 7); g.fill(); inkStroke(g, 6);
  g.strokeStyle = 'rgba(20,60,60,0.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(650, 245); g.lineTo(650, 360); g.stroke();
  // driver: little bean head with a cap behind the front window
  g.save(); g.beginPath(); g.moveTo(670, 135); g.lineTo(780, 135); g.quadraticCurveTo(860, 145, 895, 238); g.lineTo(670, 238); g.closePath(); g.clip();
  g.fillStyle = '#f7f3ea'; g.beginPath(); g.ellipse(770, 205, 52, 56, 0, 0, 7); g.fill(); inkStroke(g, 6);
  g.fillStyle = INK; g.beginPath(); g.ellipse(790, 200, 7, 11, 0, 0, 7); g.fill(); g.beginPath(); g.arc(785, 225, 12, 0.2, 2.9); inkStroke(g, 4);
  g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(770, 160, 56, 22, 0, Math.PI, 0); g.fill(); inkStroke(g, 5); g.restore();
  // wheel arches (dark)
  for (const x of [300, 900]) { g.fillStyle = '#1b1620'; g.beginPath(); g.arc(x, 390, 105, Math.PI, 0); g.fill(); }
  return tex(c);
}
function paintWheel() {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#26232b'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.fillStyle = '#f2f2f2'; g.beginPath(); g.arc(128, 128, 62, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#9aa3ad'; for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5; g.beginPath(); g.arc(128 + Math.cos(a) * 34, 128 + Math.sin(a) * 34, 10, 0, 7); g.fill(); }
  g.fillStyle = '#c94a3a'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill();
  return tex(c);
}
function paintDust() {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#efe6d6'; for (const [x, y, r] of [[128, 150, 70], [80, 170, 50], [180, 170, 55], [128, 110, 45]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(60,40,40,0.5)'; g.lineWidth = 6; g.beginPath(); g.arc(128, 150, 70, 0.3, 2.6); g.stroke();
  return tex(c);
}
function paintStreak() {
  const [c, g] = cv(512, 64); g.fillStyle = lin(g.createLinearGradient(0, 0, 512, 0), [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0.95)']]);
  rr(0, 22, 512, 20, 10, g); g.fill(); return tex(c);
}
function paintCone() {
  const [c, g] = cv(256, 320);
  g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(128, 20); g.lineTo(200, 280); g.lineTo(56, 280); g.closePath(); g.fill(); inkStroke(g, 8);
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(104, 110); g.lineTo(152, 110); g.lineTo(166, 160); g.lineTo(90, 160); g.closePath(); g.fill();
  g.fillStyle = '#ff7a1a'; rr(20, 270, 216, 34, 8, g); g.fill(); inkStroke(g, 8);
  return tex(c);
}
function paintBush() {
  const [c, g] = cv(700, 420);
  const blobs = []; for (let i = 0; i < 12; i++) blobs.push([350 + (rnd() - 0.5) * 520, 260 + (rnd() - 0.5) * 140, 70 + rnd() * 50]);
  g.fillStyle = INK; blobs.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.fill(); });
  g.fillStyle = '#c4622b'; blobs.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.fillStyle = '#f2b233'; blobs.forEach(([x, y, r]) => { g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.5, 0, 7); g.fill(); });
  return tex(c);
}
function paintShadow() {
  const [c, g] = cv(256, 128);
  g.fillStyle = lin(g.createRadialGradient(128, 64, 4, 128, 64, 120), [[0, 'rgba(30,30,110,0.55)'], [1, 'rgba(30,30,110,0)']]);
  g.save(); g.scale(1, 0.5); g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.restore();
  return tex(c);
}

function paintBench() {
  const [c, g] = cv(512, 300);
  for (const x of [70, 420]) { g.fillStyle = '#2f3440'; g.fillRect(x, 120, 22, 170); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x, 120, 22, 170); }
  for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#b77a3c' : '#c98a48'; rr(30, 40 + k * 34, 452, 26, 6, g); g.fill(); inkStroke(g, 6); }
  g.fillStyle = '#c98a48'; rr(30, 160, 452, 30, 6, g); g.fill(); inkStroke(g, 6);
  return tex(c);
}
function paintBin() {
  const [c, g] = cv(200, 300);
  g.fillStyle = lin(g.createLinearGradient(20, 0, 180, 0), [[0, '#4fae5c'], [0.6, '#2f8a45'], [1, '#1f5f31']]);
  g.beginPath(); g.moveTo(30, 60); g.lineTo(170, 60); g.lineTo(155, 290); g.lineTo(45, 290); g.closePath(); g.fill(); inkStroke(g, 7);
  g.fillStyle = '#2b6b3a'; rr(18, 40, 164, 28, 8, g); g.fill(); inkStroke(g, 7);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 6; for (const x of [70, 100, 130]) { g.beginPath(); g.moveTo(x, 80); g.lineTo(x - 3, 270); g.stroke(); }
  return tex(c);
}
function paintSign() {
  const [c, g] = cv(320, 900);
  g.fillStyle = '#9aa3ad'; g.fillRect(150, 160, 20, 740); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(150, 160, 20, 740);
  g.fillStyle = '#2f7d4f'; rr(20, 40, 280, 110, 14, g); g.fill(); inkStroke(g, 8);
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; rr(32, 52, 256, 86, 10, g); g.stroke();
  g.fillStyle = '#ffffff'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('HOYT DR', 160, 115);
  return tex(c);
}
function paintFlowers() {
  const [c, g] = cv(1024, 256);
  g.fillStyle = '#3f8f3a'; g.beginPath(); g.ellipse(512, 210, 500, 90, 0, Math.PI, 0); g.fill(); inkStroke(g, 7);
  for (let i = 0; i < 160; i++) { const x = 40 + rnd() * 944, y = 140 + rnd() * 80; g.fillStyle = ['#ff5a6e', '#ffd23f', '#ffffff', '#ff8c3a'][i % 4];
    g.beginPath(); g.arc(x, y, 9 + rnd() * 6, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,20,30,0.6)'; g.lineWidth = 2; g.stroke(); }
  return tex(c);
}
function paintCloud(seed) {
  const [c, g] = cv(700, 360); let s0 = seed; const r = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  const blobs = []; for (let i = 0; i < 9; i++) blobs.push([350 + (r() - 0.5) * 420, 200 + (r() - 0.6) * 90, 60 + r() * 70]);
  g.fillStyle = '#c3d8f0'; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x + 8, y + 14, rr_, 0, 7); g.fill(); });
  g.fillStyle = '#ffffff'; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x, y, rr_, 0, 7); g.fill(); });
  return tex(c);
}
// ---------------------------------------------------------------- puppet character (drawn every frame)
function makePuppet(look) {
  const [c, g] = cv(600, 1000); const t = tex(c);
  function draw(p) {
    g.clearRect(0, 0, 600, 1000);
    const hipY = 690, hipX = 300, shY = 520;
    const leg = (side, ph) => {                       // two-bone leg with knee bend
      const a = Math.sin(ph) * 0.45 * p.walk, k = Math.max(0, Math.sin(ph + 1.2)) * 0.7 * p.walk;
      const kx = hipX + side * 18 + Math.sin(a) * 140, ky = hipY + Math.cos(a) * 140;
      const fx = kx + Math.sin(a - k) * 140, fy = Math.min(975, ky + Math.cos(a - k) * 140);
      g.beginPath(); g.moveTo(hipX + side * 18, hipY); g.lineTo(kx, ky); g.lineTo(fx, fy); inkStroke(g, 16);
      g.fillStyle = INK; g.beginPath(); g.ellipse(fx + 14, fy, 30, 14, 0, 0, 7); g.fill();
    };
    const mitt = (hx, hy, side) => {   // v6: round ball hand (user), sphere-shaded so it reads 3D
      const r = 25; const gr = g.createRadialGradient(hx - 8, hy - 9, 3, hx, hy, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#f4ece0'); gr.addColorStop(1, '#cfc3b2');
      g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, r, 0, 7); g.fill(); inkStroke(g, 3.5);
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(hx - 9, hy - 10, 6, 4, -0.6, 0, 7); g.fill(); };
    const arm = (side, ang, bend) => {
      const ex = 300 + side * 88 + Math.sin(ang) * 120 * side, ey = shY + 20 + Math.cos(ang) * 120;
      const hx = ex + Math.sin(ang + bend) * 110 * side, hy = ey + Math.cos(ang + bend) * 110;
      if (look.sleeve) {                               // wide hanfu sleeve: ink rim + cloth fill, cuff, small hand
        g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(300 + side * 80, shY + 20); g.lineTo(ex, ey); g.lineTo(hx, hy); g.lineWidth = 66; g.strokeStyle = INK; g.stroke();
        g.lineWidth = 52; g.strokeStyle = look.coat2; g.stroke();
        g.fillStyle = look.trim || '#f4ead2'; g.beginPath(); g.arc(hx, hy, 28, 0, 7); g.fill(); inkStroke(g, 5);
        mitt(hx, hy + 8, side); return [hx, hy]; }
      g.beginPath(); g.moveTo(300 + side * 80, shY + 20); g.quadraticCurveTo(ex, ey, hx, hy); inkStroke(g, 13);   // smooth bent limb
      mitt(hx, hy, side);
      return [hx, hy];
    };
    // v5 seated poses: 'sit' (on a throne/chair: robe to the knee, feet below) and 'kneel' (Han court: legs folded under a pooled robe)
    const PDY = p.pose === 'kneel' ? 250 : p.pose === 'sit' ? (p.sitDrop || 110) : 0, HEM = p.pose === 'sit' ? 800 : p.pose === 'kneel' ? 720 : 938;
    if (p.pose !== 'kneel' && !p.noLegs) { leg(-1, p.phase); leg(1, p.phase + Math.PI); }
    g.save(); g.translate(0, PDY);
    if (p.pose === 'kneel') { g.fillStyle = look.coat3 || look.coat; g.beginPath(); g.ellipse(300, 700, 175, 46, 0, 0, 7); g.fill(); inkStroke(g, 7); g.fillStyle = look.coat; g.beginPath(); g.ellipse(300, 690, 150, 30, 0, Math.PI, 0); g.fill(); }
    const bowArms = () => {                             // gongshou: hands together in front, hidden in the sleeves
      for (const side of [-1, 1]) { g.lineCap = 'round'; g.beginPath(); g.moveTo(300 + side * 80, shY + 20); g.quadraticCurveTo(300 + side * 110, shY + 120, 300 + side * 16, shY + 120);
        g.lineWidth = look.sleeve ? 66 : 30; g.strokeStyle = INK; g.stroke(); g.lineWidth = look.sleeve ? 52 : 15; g.strokeStyle = look.sleeve ? look.coat2 : INK; g.stroke(); }
      g.fillStyle = look.trim || '#f4ead2'; g.beginPath(); g.ellipse(300, shY + 120, 40, 30, 0, 0, 7); g.fill(); inkStroke(g, 5); return [300, shY + 120]; };
    if (p.pose !== 'bow') arm(-1, p.armL, p.bendL);
    const costume = look.costume || 'suit';
    const hemSway = (p.walk ? Math.sin(p.phase) * 10 : 0) + (p.hairSway || 0) * 6;
    function robeBody(hem) { g.beginPath(); g.moveTo(205, shY); g.quadraticCurveTo(300, shY - 30, 395, shY); g.lineTo(418 + hemSway, hem); g.quadraticCurveTo(300, hem + 22, 182 + hemSway, hem); g.closePath(); }
    if (costume === 'suit') {
    // torso: jacket with lapels + shading
      g.beginPath(); g.moveTo(205, shY); g.quadraticCurveTo(300, shY - 30, 395, shY); g.lineTo(380, hipY + 20); g.quadraticCurveTo(300, hipY + 40, 220, hipY + 20); g.closePath();
      g.fillStyle = lin(g.createLinearGradient(205, 0, 395, 0), [[0, look.coat2], [0.55, look.coat], [1, look.coat3]]); g.fill(); inkStroke(g, 9);
      g.strokeStyle = 'rgba(255,244,214,0.8)'; g.lineWidth = 7; g.beginPath(); g.moveTo(214, shY + 12); g.lineTo(226, hipY + 8); g.stroke();
      g.fillStyle = '#fbfaf4'; g.beginPath(); g.moveTo(270, shY - 6); g.lineTo(300, shY + 70); g.lineTo(330, shY - 6); g.closePath(); g.fill(); inkStroke(g, 5);
      g.fillStyle = look.tie; g.beginPath(); g.moveTo(292, shY + 8); g.lineTo(308, shY + 8); g.lineTo(314, shY + 120); g.lineTo(300, shY + 140); g.lineTo(286, shY + 120); g.closePath(); g.fill(); inkStroke(g, 4);
      g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(258, shY); g.lineTo(300, shY + 120); g.moveTo(342, shY); g.lineTo(300, shY + 120); g.stroke();
    } else if (costume === 'robe' || costume === 'dragon_robe') {
      robeBody(HEM); g.fillStyle = lin(g.createLinearGradient(185, 0, 415, 0), [[0, look.coat2], [0.55, look.coat], [1, look.coat3]]); g.fill(); inkStroke(g, 9);
      g.save(); robeBody(HEM); g.clip();
      if (costume === 'dragon_robe') {                 // sea-wave hem (lishui) + dragon roundel
        for (let i = 0; i < 4; i++) { g.strokeStyle = ['#2f6aa8', '#e8f0f4', '#2f8a6a', '#e8f0f4'][i]; g.lineWidth = 12; g.beginPath(); for (let x = 170; x <= 440; x += 30) { const y = 900 - i * 16; g.moveTo(x, y); g.quadraticCurveTo(x + 15, y - 14, x + 30, y); } g.stroke(); }
        g.fillStyle = '#c0261f'; g.beginPath(); g.arc(300, 660, 56, 0, 7); g.fill(); inkStroke(g, 5);
        g.strokeStyle = '#ffd75a'; g.lineWidth = 9; g.beginPath(); g.moveTo(262, 690); g.bezierCurveTo(250, 620, 330, 700, 330, 640); g.bezierCurveTo(330, 610, 300, 612, 296, 630); g.stroke();
        g.fillStyle = '#ffd75a'; g.beginPath(); g.arc(336, 632, 8, 0, 7); g.fill();
      } else { g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(185, 860, 240, 90); }
      g.restore();
      g.fillStyle = look.trim || '#f4ead2'; g.beginPath(); g.moveTo(250, shY - 6); g.lineTo(350, shY + 150); g.lineTo(330, shY + 162); g.lineTo(236, shY + 6); g.closePath(); g.fill(); inkStroke(g, 5);   // cross collar (right over left)
      g.beginPath(); g.moveTo(350, shY - 6); g.lineTo(306, shY + 70); inkStroke(g, 5);
      g.fillStyle = look.tie; rr(196, hipY - 30, 210, 34, 8, g); g.fill(); inkStroke(g, 6);                                        // sash belt
      g.fillStyle = look.tie; g.beginPath(); g.moveTo(290, hipY); g.lineTo(276, hipY + 90 + hemSway * 0.5); g.lineTo(296, hipY + 84); g.lineTo(312, hipY + 92 + hemSway * 0.5); g.lineTo(306, hipY); g.closePath(); g.fill(); inkStroke(g, 4);
      if (costume === 'dragon_robe') { g.fillStyle = '#5ab88a'; g.beginPath(); g.arc(300, hipY - 13, 11, 0, 7); g.fill(); inkStroke(g, 3); }   // jade buckle
    } else if (costume === 'chiton' || costume === 'apron' || costume === 'towel' || costume === 'bare') {
      const skinTop = costume === 'towel' || costume === 'bare'; const hem = costume === 'bare' ? hipY + 30 : costume === 'towel' ? 840 : (look.long ? 938 : 840);
      if (skinTop) { g.beginPath(); g.moveTo(215, shY); g.quadraticCurveTo(300, shY - 26, 385, shY); g.lineTo(374, hipY + 30); g.quadraticCurveTo(300, hipY + 46, 226, hipY + 30); g.closePath();
        g.fillStyle = lin(g.createLinearGradient(215, 0, 385, 0), [[0, '#fbf6ee'], [0.6, '#f1e7da'], [1, '#d6cabb']]); g.fill(); inkStroke(g, 8);
        g.strokeStyle = 'rgba(120,96,90,0.45)'; g.lineWidth = 4; g.beginPath(); g.arc(300, hipY - 40, 70, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();   /* belly line */
        if (costume === 'towel') { g.beginPath(); g.moveTo(206, hipY - 40); g.lineTo(394, hipY - 52); g.lineTo(410 + hemSway, hem); g.quadraticCurveTo(300, hem + 18, 190 + hemSway, hem); g.closePath();
          g.fillStyle = lin(g.createLinearGradient(190, 0, 410, 0), [[0, '#ffffff'], [0.6, '#eef2f4'], [1, '#c8d0d8']]); g.fill(); inkStroke(g, 8);
          g.strokeStyle = '#3f7ab0'; g.lineWidth = 9; for (const yy of [hipY + 20, hem - 28]) { g.beginPath(); g.moveTo(200, yy); g.lineTo(404, yy - 4); g.stroke(); }
          g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(352, hipY - 50); g.lineTo(392, hipY - 54); g.lineTo(380, hipY + 10); g.closePath(); g.fill(); inkStroke(g, 5); }   /* tucked corner */
      } else {
        robeBody(hem); g.fillStyle = lin(g.createLinearGradient(185, 0, 415, 0), [[0, look.coat2], [0.55, look.coat], [1, look.coat3]]); g.fill(); inkStroke(g, 9);
        g.save(); robeBody(hem); g.clip(); g.strokeStyle = 'rgba(40,24,40,0.22)'; g.lineWidth = 5;   /* vertical drape folds */
        for (const fx of [240, 282, 322, 362]) { g.beginPath(); g.moveTo(fx, hipY + 10); g.quadraticCurveTo(fx - 6 + hemSway * 0.4, (hipY + hem) / 2, fx + hemSway * 0.6, hem); g.stroke(); }
        if (look.trim) { g.fillStyle = look.trim; g.fillRect(150, hem - 34, 300, 22); g.strokeStyle = 'rgba(40,24,40,0.6)'; g.lineWidth = 4; g.beginPath();   /* Greek key border */
          for (let x = 160; x < 440; x += 28) { g.moveTo(x, hem - 14); g.lineTo(x, hem - 30); g.lineTo(x + 18, hem - 30); g.lineTo(x + 18, hem - 20); g.lineTo(x + 9, hem - 20); } g.stroke(); }
        g.restore();
        if (costume === 'apron') { g.fillStyle = lin(g.createLinearGradient(230, 0, 370, 0), [[0, '#9a6a40'], [1, '#6a4428']]); rr(232, shY + 70, 136, hem - shY - 60, 14, g); g.fill(); inkStroke(g, 7);
          g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(244, shY + 74); g.lineTo(262, shY - 4); g.moveTo(356, shY + 74); g.lineTo(338, shY - 4); g.stroke();
          g.fillStyle = 'rgba(30,20,14,0.35)'; for (const [sx, sy] of [[270, 700], [330, 760], [300, 650]]) { g.beginPath(); g.arc(sx, sy, 9, 0, 7); g.fill(); } }   /* soot marks */
        g.strokeStyle = look.tie || '#c9a040'; g.lineWidth = 12; g.beginPath(); g.moveTo(208, hipY - 24); g.quadraticCurveTo(300, hipY - 12, 392, hipY - 24); g.stroke();   /* belt cord */
        if (look.drape) { g.save(); g.beginPath(); g.moveTo(200, shY - 6); g.lineTo(262, shY - 22); g.lineTo(416, hipY + 70); g.lineTo(400, hipY + 128); g.closePath();   /* himation over one shoulder */
          g.fillStyle = look.drape; g.fill(); inkStroke(g, 7); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 5; g.beginPath(); g.moveTo(232, shY); g.lineTo(404, hipY + 92); g.stroke(); g.restore(); }
      }
    } else if (costume === 'armor') {
      g.fillStyle = look.coat3; g.beginPath(); g.moveTo(220, hipY); g.lineTo(380, hipY); g.lineTo(398 + hemSway, 830); g.lineTo(202 + hemSway, 830); g.closePath(); g.fill(); inkStroke(g, 8);   // under-skirt
      g.beginPath(); g.moveTo(205, shY); g.quadraticCurveTo(300, shY - 30, 395, shY); g.lineTo(386, hipY + 20); g.lineTo(214, hipY + 20); g.closePath();
      g.fillStyle = lin(g.createLinearGradient(205, 0, 395, 0), [[0, look.coat2], [0.55, look.coat], [1, look.coat3]]); g.fill(); inkStroke(g, 9);
      g.save(); g.clip(); g.strokeStyle = 'rgba(20,16,24,0.55)'; g.lineWidth = 3;                                               // lamellar plates
      for (let y = shY + 14; y < hipY + 20; y += 24) { g.beginPath(); g.moveTo(205, y); g.lineTo(395, y); g.stroke(); for (let x = 210 + ((y / 24) % 2) * 12; x < 395; x += 24) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 24); g.stroke(); } }
      g.restore(); g.fillStyle = '#d9a640'; rr(206, hipY - 18, 188, 26, 6, g); g.fill(); inkStroke(g, 5);
      g.fillStyle = look.coat2; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(300 + sx * 100, shY + 14, 50, 30, sx * 0.3, 0, 7); g.fill(); inkStroke(g, 6); }   // shoulder guards
    }
    { g.save(); g.globalCompositeOperation = 'source-atop';                                   // v6 torso volume: shade the far side, rim the near side
      const sh = g.createLinearGradient(190, 0, 420, 0); sh.addColorStop(0, 'rgba(255,240,215,0.28)'); sh.addColorStop(0.18, 'rgba(255,240,215,0)'); sh.addColorStop(0.62, 'rgba(40,24,60,0)'); sh.addColorStop(1, 'rgba(40,24,60,0.34)');
      g.fillStyle = sh; g.fillRect(150, shY - 40, 300, 980 - shY); g.restore(); }
    const hand = p.pose === 'bow' ? bowArms() : arm(1, p.armR, p.bendR);
    if (look.prop === 'halberd') { const px = hand[0] + 6; g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.moveTo(px, 975); g.lineTo(px, 40); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#a0682e'; g.stroke();
      g.fillStyle = '#d8dde2'; g.beginPath(); g.moveTo(px, 0); g.lineTo(px + 14, 60); g.lineTo(px - 14, 60); g.closePath(); g.fill(); inkStroke(g, 4);
      g.beginPath(); g.moveTo(px, 70); g.quadraticCurveTo(px + 70, 60, px + 74, 120); g.quadraticCurveTo(px + 30, 100, px, 110); g.closePath(); g.fill(); inkStroke(g, 4);
      g.fillStyle = '#c0261f'; g.beginPath(); g.moveTo(px - 4, 120); g.lineTo(px - 30, 190); g.lineTo(px + 4, 170); g.closePath(); g.fill(); }
    if (look.prop === 'scroll' && p.pose !== 'bow') { g.save(); g.translate(hand[0], hand[1]); g.rotate(-0.5); g.fillStyle = '#f2e6c4'; rr(-20, -70, 40, 110, 8, g); g.fill(); inkStroke(g, 5);
      g.fillStyle = '#8a5a2a'; rr(-26, -78, 52, 14, 6, g); g.fill(); inkStroke(g, 4); rr(-26, 34, 52, 14, 6, g); g.fill(); inkStroke(g, 4); g.restore(); }
    if (look.prop === 'spear') { const px = hand[0] + 4; g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.moveTo(px, 975); g.lineTo(px, 60); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#a0682e'; g.stroke();
      g.fillStyle = '#d8c070'; g.beginPath(); g.moveTo(px, -10); g.quadraticCurveTo(px + 22, 40, px, 80); g.quadraticCurveTo(px - 22, 40, px, -10); g.fill(); inkStroke(g, 4); }
    if (look.prop === 'tablet') { g.save(); g.translate(hand[0], hand[1] - 20); g.fillStyle = '#e8e0c8'; rr(-14, -90, 28, 120, 10, g); g.fill(); inkStroke(g, 5); g.restore(); }
    if (look.prop === 'notebook' && p.pose !== 'bow') { g.save(); g.translate(hand[0], hand[1]); g.rotate(-0.2); g.fillStyle = '#d63b35'; rr(-30, -60, 64, 86, 6, g); g.fill(); inkStroke(g, 6); g.fillStyle = '#f6efe0'; g.fillRect(28, -54, 7, 74); g.restore(); g.fillStyle = INK; g.beginPath(); g.arc(hand[0], hand[1], 17, 0, 7); g.fill(); }
    // head: big bean with squash/stretch, soft 3D shading (light top-left), thick ink
    const st = p.stretch || 0;
    const hx = 300 + p.headTilt * 10, hy = 330;
    g.save(); g.translate(hx, hy + 60); g.rotate(p.headTilt * 0.06); g.scale(1 - st * 0.08, 1 + st * 0.12); g.translate(0, -60);
    // hair: back tufts drawn first, they lag behind the head (walk + wind)
    const sway = p.hairSway || 0, bounce = p.hairBounce || 0;
    g.fillStyle = look.hair;
    if (look.hairStyle !== 'topknot' && look.hairStyle !== 'curly') for (const [bx, by, ang] of [[-70, -196, -0.35], [0, -206, 0.05], [72, -194, 0.4]]) {
      g.save(); g.translate(bx, by); g.rotate(ang + sway * 0.35 + bounce * 0.25 * Math.sign(ang));
      g.beginPath(); g.moveTo(-26, 10); g.quadraticCurveTo(-18, -40, 6, -46); g.quadraticCurveTo(24, -10, 26, 10); g.closePath(); g.fill(); inkStroke(g, 7); g.restore();
    }
    g.beginPath(); g.ellipse(0, 0, 185, 200, 0, 0, 7);
    g.fillStyle = lin(g.createRadialGradient(-60, -80, 20, 0, 0, 230), [[0, '#ffffff'], [0.6, '#f6f2ea'], [1, '#d4cdc3']]); g.fill(); inkStroke(g, 11);
    g.save(); g.beginPath(); g.ellipse(0, 0, 185, 200, 0, 0, 7); g.clip();
    g.fillStyle = 'rgba(110,96,150,0.26)'; g.beginPath(); g.ellipse(95, 55, 130, 175, -0.25, 0, 7); g.fill();                 // v6: deeper form shadow (volume)
    g.fillStyle = 'rgba(255,214,160,0.20)'; g.beginPath(); g.ellipse(120, 150, 70, 40, -0.5, 0, 7); g.fill();                 // warm bounce light from the floor
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(-95, -85, 42, 26, -0.6, 0, 7); g.fill(); g.restore();    // specular highlight
    if (look.hairStyle === 'curly') { g.fillStyle = look.hair; g.beginPath(); g.ellipse(0, -112, 184, 98, 0, Math.PI, 0); g.lineTo(150, -64); g.lineTo(-150, -64); g.closePath(); g.fill(); inkStroke(g, 8);
      for (let i = 0; i < 11; i++) { const a = Math.PI + i / 10 * Math.PI; const cx = Math.cos(a) * 176, cy = -104 + Math.sin(a) * 96; g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fill(); inkStroke(g, 5); }
      for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 170, -40, 28, 0, 7); g.fill(); inkStroke(g, 5); } }
    else if (look.hairStyle === 'topknot') {               // smooth combed cap + bun on top (Han men)
      g.fillStyle = look.hair; g.beginPath(); g.ellipse(0, -110, 182, 100, 0, Math.PI, 0); g.quadraticCurveTo(150, -70, 120, -60); g.lineTo(-120, -60); g.quadraticCurveTo(-150, -70, -182, -110); g.closePath(); g.fill(); inkStroke(g, 9);
      g.beginPath(); g.arc(0 + (p.hairSway || 0) * 4, -222, 46, 0, 7); g.fill(); inkStroke(g, 8); g.strokeStyle = '#d9a640'; g.lineWidth = 8; g.beginPath(); g.moveTo(-70, -228); g.lineTo(70, -216); g.stroke();
    } else {
    // hair cap with a swinging fringe
      g.fillStyle = look.hair; g.beginPath(); g.ellipse(0, -120, 175, 95, 0, Math.PI, 0);
      g.quadraticCurveTo(165 + sway * 12, -50 + bounce * 10, 118 + sway * 18, -66 + bounce * 8);
      g.quadraticCurveTo(40 + sway * 22, -112, -40 + sway * 26, -86 + bounce * 6);
      g.quadraticCurveTo(-110 + sway * 18, -100, -150, -58); g.closePath(); g.fill(); inkStroke(g, 9);
    }
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(-60, -160, 60, 16, -0.2, 0, 7); g.fill();       // hair shine
    g.save(); g.translate((p.turn || 0) * 42, 0);
    const ex = p.expr || 'smile', lk = (p.look || 0) * 14;
    // ---- face v3: sclera eyes + pupils + lids, expressive tapered brows, 8 mouth shapes
    const brows = { smile: [-48, 0.06, 0.06], talk: [-50, 0.04, 0.04], curious: [-66, -0.22, 0.12], shock: [-86, -0.12, -0.12], laugh: [-56, 0.18, 0.18],
      sad: [-58, -0.38, -0.38], smirk: [-50, 0.22, -0.1], angry: [-40, 0.42, 0.42] }[ex] || [-48, 0.06, 0.06];
    const mo = p.talk || 0; const bb = ex === 'talk' ? Math.sin(mo * 3.1) * 6 : 0;
    for (const sd of [-1, 1]) { const rot = sd < 0 ? brows[1] : brows[2]; const y0 = brows[0] - bb + (ex === 'curious' && sd > 0 ? -14 : 0) + (ex === 'smirk' && sd < 0 ? 6 : 0);
      g.save(); g.translate(sd * 64, y0); g.rotate(-sd * rot); g.fillStyle = INK; g.beginPath(); g.moveTo(-34 * sd, 4); g.quadraticCurveTo(0, -10, 34 * sd, -2); g.lineTo(32 * sd, 6); g.quadraticCurveTo(0, 4, -34 * sd, 10); g.closePath(); g.fill(); g.restore(); }
    if (ex === 'laugh') { for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 62, 22, 24, Math.PI * 1.1, Math.PI * 1.9); inkStroke(g, 7); } }
    else if (p.blink) { for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 62 - 24, 12); g.quadraticCurveTo(sd * 62, 20, sd * 62 + 24, 12); inkStroke(g, 6); } }
    else {
      const big = ex === 'shock' ? 1.25 : 1, pr = ex === 'shock' ? 8 : 13, open = ex === 'smirk' || ex === 'angry' ? 0.62 : ex === 'sad' ? 0.8 : 1;
      for (const sd of [-1, 1]) { const cx = sd * 62, cy = 10, rx = 27 * big, ry = 33 * big;
        g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.clip();
        g.fillStyle = '#1b1620'; g.beginPath(); g.arc(cx + lk * 0.9 + (ex === 'curious' ? 6 : 0), cy + (ex === 'sad' ? 8 : 4), pr * 1.15, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + lk * 0.9 - 5, cy - 4, 4.5, 0, 7); g.fill();
        if (open < 1) { g.fillStyle = '#f2ece2'; g.fillRect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * 2 * (1 - open) + 2); g.beginPath(); g.moveTo(cx - rx, cy - ry + ry * 2 * (1 - open)); g.lineTo(cx + rx, cy - ry + ry * 2 * (1 - open) + (ex === 'sad' ? -sd * 6 : sd * 4)); inkStroke(g, 4); }
        g.restore(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); inkStroke(g, 3.5); }
    }
    if (ex === 'laugh' || ex === 'smile') { g.fillStyle = 'rgba(240,120,120,0.20)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 112, 72, 24, 12, 0, 0, 7); g.fill(); } }
    const mouthFill = (path) => { g.fillStyle = '#5a2228'; path(); g.fill(); g.save(); path(); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(-60, 96, 120, 14); g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(0, 150, 26, 16, 0, 0, 7); g.fill(); g.restore(); path(); inkStroke(g, 5); };
    if (ex === 'shock') mouthFill(() => { g.beginPath(); g.ellipse(0, 132, 30, 44, 0, 0, 7); });
    else if (ex === 'laugh') mouthFill(() => { g.beginPath(); g.moveTo(-52, 102); g.quadraticCurveTo(0, 210, 52, 102); g.closePath(); });
    else if (mo > 0.12) { const w = 30 + Math.sin(mo * 7) * 10, h = 14 + mo * 40; mouthFill(() => { g.beginPath(); g.ellipse(0, 108 + h * 0.4, w, h * 0.6 + 6, 0, 0, 7); }); }
    else if (ex === 'smile') { g.beginPath(); g.moveTo(-40, 104); g.quadraticCurveTo(0, 146, 40, 104); inkStroke(g, 5); }
    else if (ex === 'smirk') { g.beginPath(); g.moveTo(-30, 116); g.quadraticCurveTo(10, 122, 40, 98); inkStroke(g, 5); }
    else if (ex === 'sad' || ex === 'angry') { g.beginPath(); g.moveTo(-30, 126); g.quadraticCurveTo(0, 104, 30, 126); inkStroke(g, 5); }
    else if (ex === 'curious') { g.fillStyle = '#5a2228'; g.beginPath(); g.ellipse(14, 118, 12, 14, 0, 0, 7); g.fill(); inkStroke(g, 4); }
    else { g.beginPath(); g.moveTo(-30, 108); g.quadraticCurveTo(0, 128, 30, 108); inkStroke(g, 5); }
    if (look.mustache) { const wig = ex === 'shock' ? 0.25 : 0; g.fillStyle = '#4a2e1f';
      g.beginPath(); g.ellipse(-32, 78, 46, 16, -0.2 - wig, 0, 7); g.ellipse(32, 78, 46, 16, 0.2 + wig, 0, 7); g.fill(); inkStroke(g, 5); }
    if (look.beard === 'long') { g.fillStyle = look.hair; const bw = (p.hairSway || 0) * 8; g.beginPath(); g.moveTo(-34, 170); g.quadraticCurveTo(-20, 250, 0 + bw, 300); g.quadraticCurveTo(20, 250, 34, 170); g.closePath(); g.fill(); inkStroke(g, 5); }
    g.restore();
    const hw = look.headwear;
    if (hw === 'scholar') {                             // black gauze cap (jin) over the topknot, ties hanging behind
      g.fillStyle = '#1d1a22'; g.beginPath(); g.moveTo(-120, -150); g.quadraticCurveTo(-110, -270, 0, -278); g.quadraticCurveTo(110, -270, 120, -150); g.closePath(); g.fill(); inkStroke(g, 8);
      g.fillStyle = '#2c2833'; rr(-150, -170, 300, 40, 12, g); g.fill(); inkStroke(g, 7);
      for (const sd of [-1, 1]) { g.save(); g.translate(sd * 140, -150); g.rotate(sd * (0.25 + (p.hairSway || 0) * 0.3)); g.fillStyle = '#1d1a22'; rr(-10, 0, 20, 110, 8, g); g.fill(); inkStroke(g, 4); g.restore(); }
    } else if (hw === 'mian') {                         // emperor's mian crown: flat board, bead strings front
      g.fillStyle = '#1d1a22'; rr(-110, -270, 220, 110, 30, g); g.fill(); inkStroke(g, 8);
      g.fillStyle = '#d9a640'; rr(-110, -200, 220, 22, 8, g); g.fill(); inkStroke(g, 4);
      g.save(); g.rotate(-0.06); g.fillStyle = '#1d1a22'; rr(-215, -300, 430, 34, 8, g); g.fill(); inkStroke(g, 7); g.fillStyle = '#d9a640'; g.fillRect(-209, -276, 418, 6); g.restore();
      for (let i = -5; i <= 5; i++) { const x = i * 38, sw = Math.sin((p.hairSway || 0) * 2 + i) * 3 + (p.hairBounce || 0) * 4; g.strokeStyle = '#3a2a1e'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, -284 + i * 2.3); g.lineTo(x + sw, -190); g.stroke();
        for (let b = 0; b < 4; b++) { g.fillStyle = ['#e8483a', '#5ab88a', '#f2d36a', '#4a8ad8'][(b + i + 8) % 4]; g.beginPath(); g.arc(x + sw * (b + 1) / 4, -264 + b * 20, 7, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); } }
    } else if (hw === 'wreath') {                       // Greek laurel wreath (gold for the king, green otherwise)
      const wc = look.wreath || '#e8c048';
      for (let i = 0; i <= 14; i++) { const t = i / 14, x = -186 + t * 372, y = -132 - Math.sin(t * Math.PI) * 74; const a = Math.atan2(-Math.cos(t * Math.PI) * 74 * Math.PI, 372) ;
        for (const sd of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + sd * 0.7); g.fillStyle = wc; g.beginPath(); g.ellipse(0, -sd * 14, 26, 11, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(); g.restore(); } }
    } else if (hw === 'helmet') {                       // guard helmet + red plume
      g.fillStyle = lin(g.createLinearGradient(-180, 0, 180, 0), [[0, '#9aa3ad'], [1, '#4a525c']]); g.beginPath(); g.ellipse(0, -120, 192, 120, 0, Math.PI, 0); g.closePath(); g.fill(); inkStroke(g, 9);
      g.fillStyle = '#d9a640'; rr(-196, -132, 392, 26, 10, g); g.fill(); inkStroke(g, 6);
      g.fillStyle = '#c0261f'; g.beginPath(); g.moveTo(-10, -236); g.quadraticCurveTo(-60 + (p.hairSway || 0) * 30, -330, 30 + (p.hairSway || 0) * 30, -320); g.quadraticCurveTo(20, -280, 14, -236); g.closePath(); g.fill(); inkStroke(g, 6);
    }
    g.strokeStyle = 'rgba(255,244,214,0.9)'; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 172, 187, 0, Math.PI * 0.8, Math.PI * 1.35); g.stroke();   // sun rim
    g.restore();
    g.restore();   // PDY
    t.needsUpdate = true;
  }
  return { tex: t, draw };
}

// ---------------------------------------------------------------- scene
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const RT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H) });
const POST = new THREE.ShaderMaterial({ uniforms: { tC: { value: RT.texture }, tD: { value: RT.depthTexture }, near: { value: 0.1 }, far: { value: 600 }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, inkW: { value: 2.3 }, alpha: { value: 1 }, expo: { value: 1.0 }, lift: { value: 0.0 }, con: { value: 0.08 }, satB: { value: 1.42 }, focus: { value: 5.0 }, dofK: { value: 0.0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tC, tD; uniform float near, far, inkW, alpha, expo, lift, con, satB, focus, dofK; uniform vec2 px; varying vec2 vUv;
  float iz(vec2 uv){ float d = texture2D(tD, uv).x; float z = (near * far) / (far - d * (far - near)); return 1.0 / z; }   // 1/z is planar-linear
  vec3 toS(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
  void main(){
    vec3 c = texture2D(tC, vUv).rgb;
    // full-v2: depth of field (film look). coc in px from distance to the focus plane; wide shots set dofK = 0
    if (dofK > 0.0) { float zc0 = 1.0 / max(iz(vUv), 1e-5); float coc = clamp(dofK * abs(zc0 - focus) / max(zc0, 0.5), 0.0, dofK);
      if (coc > 0.6) { vec3 acc = c; float ws = 1.0;
        for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996; float r = sqrt((float(i) + 0.5) / 16.0); vec2 uv2 = vUv + vec2(cos(a), sin(a)) * r * coc * px;
          float zs = 1.0 / max(iz(uv2), 1e-5); float cs = clamp(dofK * abs(zs - focus) / max(zs, 0.5), 0.0, dofK); float w = zs < zc0 - 0.3 ? clamp(cs / max(coc, 1e-3), 0.0, 1.0) : 1.0;
          acc += texture2D(tC, uv2).rgb * w; ws += w; }
        c = acc / ws; } }
    vec2 o = px * inkW; float v = iz(vUv);
    float lap = abs(4.0 * v - iz(vUv + vec2(o.x, 0.0)) - iz(vUv - vec2(o.x, 0.0)) - iz(vUv + vec2(0.0, o.y)) - iz(vUv - vec2(0.0, o.y))) / max(v, 1e-5);
    float dz = max(abs(iz(vUv + vec2(o.x, o.y)) - iz(vUv - vec2(o.x, o.y))), abs(iz(vUv + vec2(o.x, -o.y)) - iz(vUv - vec2(o.x, -o.y)))) / max(v, 1e-5);
    float zdist = 1.0 / max(v, 1e-5); float fade = 1.0 - smoothstep(40.0, 120.0, zdist);
    float ink = smoothstep(0.04, 0.10, max(lap, dz * 0.6)) * fade;
    c = toS(c * expo); c = c + lift * (1.0 - c) * (1.0 - c);   // per-story exposure + shadow lift (kit v13)
    // grade (compare v2 gaps): +saturation in mids, paler highlights, shadows a touch warmer, gentle S-curve
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    float vmax = max(c.r, max(c.g, c.b)), vmin = min(c.r, min(c.g, c.b)), hs = (vmax - vmin) / max(vmax, 1e-4);
    float satK = satB;                                                    // richer mids and shadows (refs sat 0.47)
    satK *= mix(1.0, 0.55, smoothstep(0.68, 0.88, vmax) * smoothstep(0.25, 0.6, hs));   // paler bright saturated highlights (refs hi_sat 0.52)
    c = mix(vec3(l), c, satK);
    c += vec3(0.022, 0.010, -0.018) * pow(1.0 - l, 3.0);
    c = mix(c, c * c * (3.0 - 2.0 * c), con);
    c = mix(c, vec3(0.106, 0.086, 0.125), ink);
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), alpha); }`, depthTest: false, depthWrite: false });
const postScene = new THREE.Scene(); const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), POST));
const scene = new THREE.Scene(); scene.background = new THREE.Color('#d6efff'); scene.fog = new THREE.Fog('#cfe7ff', 22, 190);
const cam = new THREE.PerspectiveCamera(46, W / H, 0.1, 600);
const sun = new THREE.DirectionalLight('#fff4e0', 2.2); sun.position.set(-30, 40, 25); scene.add(sun);
// v10: real cast shadows (refs: ~11% dark pixels come from shade, not only lines)
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
scene.add(new THREE.HemisphereLight('#cfe7ff', '#4a5aa8', 1.0));
const GRAD = (() => { const d = new Uint8Array([70, 160, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const LEAF = (() => { const [c, g] = cv(256, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { const x = rnd() * 256, y = rnd() * 256, r = 8 + rnd() * 10; g.fillStyle = rnd() > 0.5 ? 'rgba(120,60,20,0.35)' : 'rgba(255,250,210,0.45)';
    g.beginPath(); g.ellipse(x, y, r, r * 0.55, rnd() * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,25,10,0.45)'; g.lineWidth = 2; g.stroke(); }
  const t = tex(c, [3, 3]); return t; })();
const toon = (color, leafy) => new THREE.MeshToonMaterial({ color, gradientMap: GRAD, map: leafy ? LEAF : null });
const INKM = new THREE.MeshBasicMaterial({ color: '#1b1620', side: THREE.BackSide });
let OWNER = 'world', OWN_N = 0; const own = k => (OWNER = k + '#' + (OWN_N++));
function vol(geo, color, x, y, z, ink = 1.11, parent = null, kind = 'prop') {
  const m = new THREE.Mesh(geo, typeof color === 'string' ? toon(color) : color); m.position.set(x, y, z); m.userData = { flat: false, kind, solid: true, owner: OWNER };
  (parent || scene).add(m);
  if (ink) { const h = new THREE.Mesh(geo, INKM); h.position.copy(m.position); h.rotation.copy(m.rotation); h.scale.setScalar(ink); h.userData = { ink: true }; (parent || scene).add(h); }
  return m;
}
function tree3d(x, z, s) { own('tree');
  const r = (() => { let q = Math.floor(Math.abs(x * 97 + z * 31)) + 3; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
  vol(new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 4.2 * s, 10), '#7a4d2e', x, 2.1 * s, z, 1.08, null, 'tree');
  for (const [bx, by, a] of [[-0.6, 3.3, 0.7], [0.6, 3.4, -0.7]]) { const b = vol(new THREE.CylinderGeometry(0.09 * s, 0.14 * s, 1.6 * s, 8), '#7a4d2e', x + bx * s, by * s, z, 1.1, null, 'tree'); b.rotation.z = a; }
  const pal = [['#e8892b', '#f2b233', '#d9572a'], ['#f2c230', '#e8892b', '#f7d65a'], ['#c9462c', '#e8892b', '#f2b233']][Math.floor(r() * 3)];
  for (let i = 0; i < 7; i++) vol(new THREE.IcosahedronGeometry((1.1 + r() * 0.7) * s, 2), toon(pal[i % 3], true), x + (r() - 0.5) * 2.6 * s, (4.9 + (r() - 0.5) * 1.6) * s, z + (r() - 0.5) * 1.8 * s, 1.07, null, 'tree');
}
function lamp3d(x, z, flip) { own('lamp');
  vol(new THREE.CylinderGeometry(0.08, 0.11, 5.0, 10), '#3d4a63', x, 2.5, z, 1.25, null, 'lamp');
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 4.9, z), new THREE.Vector3(x, 5.6, z), new THREE.Vector3(x + flip * 0.9, 5.45, z));
  vol(new THREE.TubeGeometry(curve, 12, 0.07, 8), '#3d4a63', 0, 0, 0, 1.2, null, 'lamp');
  vol(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff3c4' }), x + flip * 0.95, 5.3, z, 1.12, null, 'lamp');
  vol(new THREE.CylinderGeometry(0.2, 0.24, 0.3, 10), '#3d4a63', x, 0.15, z, 1.1, null, 'lamp');
}
function bench3d(x, z) { own('bench');
  for (let k = 0; k < 3; k++) vol(new THREE.BoxGeometry(2.2, 0.08, 0.16), k % 2 ? '#b77a3c' : '#c98a48', x, 0.55 + (k === 2 ? 0.35 : 0), z + (k < 2 ? k * 0.2 - 0.1 : -0.22), 1.08, null, 'bench');
  for (const sx of [-0.95, 0.95]) vol(new THREE.BoxGeometry(0.08, 0.55, 0.45), '#2f3440', x + sx, 0.28, z, 1.12, null, 'bench');
}
function bin3d(x, z) { own('bin'); vol(new THREE.CylinderGeometry(0.32, 0.26, 0.9, 18), '#2f8a45', x, 0.45, z, 1.07, null, 'bin'); vol(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 18), '#2b6b3a', x, 0.93, z, 1.07, null, 'bin'); }
function sign3d(x, z) { own('sign');
  vol(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 8), '#9aa3ad', x, 1.5, z, 1.25, null, 'sign');
  const [c, g] = cv(512, 200); g.fillStyle = '#2f7d4f'; g.fillRect(0, 0, 512, 200); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(14, 14, 484, 172);
  g.fillStyle = '#fff'; g.font = 'bold 96px sans-serif'; g.textAlign = 'center'; g.fillText('HOYT DR', 256, 135);
  const face = new THREE.MeshBasicMaterial({ map: tex(c) }), edge = toon('#2f7d4f');
  const b = vol(new THREE.BoxGeometry(1.4, 0.55, 0.06), [edge, edge, edge, edge, face, face], x, 3.0, z, 1.06, null, 'sign');
}

const mat = (t, opts = {}) => new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, ...opts });
function card(t, w, h, x, y, z, anchorBottom = true) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(t)); m.userData = { flat: true, kind: (t.userData && t.userData.kind) || 'card' };
  m.position.set(x, anchorBottom ? y + h / 2 : y, z); scene.add(m); return m;
}
function ground(t, w, d, x, z, y = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m;
}
function soften(t, px, haze) { const kind = t.userData && t.userData.kind; const c0 = t.image; const [c, g] = cv(c0.width, c0.height); g.filter = `blur(${px}px)`; g.drawImage(c0, 0, 0); g.filter = 'none';
  if (haze) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = haze; g.fillRect(0, 0, c.width, c.height); } const n = tex(c); n.userData = { kind }; return n; }
const T = { sky: paintSky(), hall: paintHall(), lamp: paintLamp(), road: paintRoad(), walk: paintWalk(), grass: paintGrass(),
  hump: paintHump(), car: paintCar(), bench: paintBench(), dust: paintDust(), streak: paintStreak(), cone: paintCone(), bush: paintBush(), bin: paintBin(), sign: paintSign(), flowers: paintFlowers(), clouds: [3, 9, 17].map(paintCloud), wheel: paintWheel(), shadow: paintShadow(), trees: [11, 23, 37, 41, 53].map(paintTree) };

for (const [k, v] of Object.entries(T)) { if (Array.isArray(v)) v.forEach(t => t.userData = { kind: k === 'trees' ? 'tree' : k === 'clouds' ? 'cloud' : k }); else v.userData = { kind: k }; }

// ================================================================ kit tail (generic, story-agnostic)
const HLC = { good: '#8dffa8', bad: '#ff7b6e', attention: '#fff27a', neutral: '#ffffff' };
function makeHL(obj, hull = 1.07) { const parts = []; obj.updateMatrixWorld(true);
  obj.traverse(o => { if (!o.isMesh || (o.material && o.material.side === THREE.BackSide) || o.userData.hl || o.userData.ink) return;
    const glowM = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    const lineM = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false });
    const gl = new THREE.Mesh(o.geometry, glowM), ln = new THREE.Mesh(o.geometry, lineM); gl.userData.hl = ln.userData.hl = true; ln.scale.setScalar(hull);
    o.add(gl); o.add(ln); parts.push([glowM, lineM]); });
  return (a, kind) => parts.forEach(([g, l]) => { g.color.set(HLC[kind] || HLC.neutral); l.color.set(HLC[kind] || HLC.neutral); g.opacity = a * 0.55; l.opacity = a; g.visible = l.visible = a > 0.01; }); }
const pulse = (f, f0, f1, n) => f >= f0 && f < f1 ? Math.abs(Math.sin((f - f0) / (f1 - f0) * Math.PI * n)) : 0;
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
// camera rig: setups [f0, f1, posA, lookA, posB, lookB, fovA, fovB, roll, snapFrame]; creep 55% + 8f beat snap 45% + small arc; 6f whip between setups
const GLIDE = 14;   // v17: 14f glides between setups (refs ~15-18f); 6f read as hard cuts
function camRig(SET, f, shake = []) { let k = SET.findIndex(q => f >= q[0] && f < q[1]); if (k < 0) k = SET.length - 1; const q = SET[k];
  const uq = Math.min(1, (f - q[0]) / (q[1] - q[0])); const snp = Math.min(1, Math.max(0, (f - q[9]) / (q[11] || 6))); const e = uq * 0.5 + ease(snp) * 0.5;   // v19: 6f snaps
  const V = a => new THREE.Vector3(...a); const P = new THREE.Vector3().lerpVectors(V(q[2]), V(q[4]), e), Lk = new THREE.Vector3().lerpVectors(V(q[3]), V(q[5]), e);
  let fov = lerp(q[6], q[7], e), roll = q[8]; const g0 = f - q[0];
  if (k > 0 && g0 < GLIDE && (!window.CUTS_ONLY || q[12] === 'glide') && new THREE.Vector3(...SET[k - 1][4]).distanceTo(new THREE.Vector3(...q[2])) < 3.5) { const pq = SET[k - 1]; const w = ease(g0 / GLIDE); /* glide only for short moves; big jumps hard-cut (never glide through the set) */ P.lerpVectors(V(pq[4]), P.clone(), w); Lk.lerpVectors(V(pq[5]), Lk.clone(), w); fov = lerp(pq[7], fov, w); roll = lerp(pq[8], roll, w); }
  { const ang = (uq - 0.5) * 0.16 * (k % 2 ? 1 : -1); const dx = P.x - Lk.x, dz = P.z - Lk.z; P.x = Lk.x + dx * Math.cos(ang) - dz * Math.sin(ang); P.z = Lk.z + dx * Math.sin(ang) + dz * Math.cos(ang); }
  cam.position.copy(P); cam.lookAt(Lk); cam.rotateZ(THREE.MathUtils.degToRad(roll));
  for (const s0 of shake) if (f >= s0 && f < s0 + 8) cam.rotateZ(THREE.MathUtils.degToRad((Math.floor(f) % 2 ? -1 : 1) * 1.6 * (1 - (f - s0) / 8)));
  if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  POST.uniforms.focus.value = cam.position.distanceTo(Lk); POST.uniforms.dofK.value = q[10] !== undefined ? q[10] : (fov <= 40 ? 9 : fov <= 46 ? 5 : 0);   // per-setup lens blur (px)
  const hh = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * 0.5; if (window.__vig) window.__vig.scale.set(hh * W / H * 1.03, hh * 1.03, 1); return k; }
// vignette on the camera
{ const [c, g] = cv(512, 910); g.fillStyle = lin(g.createRadialGradient(256, 430, 200, 256, 455, 620), [[0, 'rgba(60,20,80,0.06)'], [0.7, 'rgba(40,20,80,0.16)'], [1, 'rgba(25,10,60,0.50)']]); g.fillRect(0, 0, 512, 910);
  const v = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthTest: false, depthWrite: false, fog: false }));
  v.renderOrder = 999; v.position.z = -0.5; cam.add(v); scene.add(cam); window.__vig = v; }
// frame = pose + render (+ shutter blur on fast camera frames only)
const ACC = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const copyScene = new THREE.Scene(); copyScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({ uniforms: { t: { value: ACC.texture } }, depthTest: false, glslVersion: THREE.GLSL3,
  vertexShader: 'in vec3 position; in vec2 uv; out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'precision highp float; uniform sampler2D t; in vec2 vUv; out vec4 o; void main(){ o = vec4(texture(t, vUv).rgb, 1.0); }' })));
function makeFrame(pose, N) {
  const P = f => pose(Math.max(0, Math.min(N - 0.001, f)));
  const camState = f => { P(f); cam.updateMatrixWorld(true); const d = new THREE.Vector3(); cam.getWorldDirection(d); return [cam.position.clone(), d]; };
  return f => { const [p0, d0] = camState(f - 0.5), [p1, d1] = camState(f + 0.5);
    const cutHere = p0.distanceTo(p1) > 1.0 || d0.angleTo(d1) > 0.35; const fast = !cutHere && (d0.angleTo(d1) > THREE.MathUtils.degToRad(0.9) || p0.distanceTo(p1) > 0.12); /* v8: never blur across a hard cut */ const subs = fast ? [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36] : [0];
    POST.transparent = true;
    subs.forEach((o, i) => { P(f + o); renderer.setRenderTarget(RT); renderer.render(scene, cam); POST.blending = i ? THREE.NormalBlending : THREE.NoBlending; POST.uniforms.alpha.value = 1 / (i + 1);
      renderer.setRenderTarget(ACC); renderer.autoClear = i === 0; renderer.render(postScene, postCam); renderer.autoClear = true; });
    renderer.setRenderTarget(null); renderer.render(copyScene, postCam); }; }
// collision checker (L149). chars: [{card, w}] footprints; contacts: { 'a|b': (f) => penetration_m } analytic tests replace box tests for declared touching pairs
function makeCollide(pose, chars, contacts = {}, extra = () => []) {
  return frames => { const hits = [], tol = 0.01, B = new THREE.Box3(), C = new THREE.Box3(), v = new THREE.Vector3();
    for (const f of frames) { pose(f); scene.updateMatrixWorld(true);
      const boxes = {}; scene.traverse(o => { if (!o.isMesh || !o.userData || !o.userData.solid || !o.visible) return; o.geometry.computeBoundingBox(); B.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); (boxes[o.userData.owner] = boxes[o.userData.owner] || []).push(B.clone()); });
      for (const ch of chars) { if (!ch.card.visible) continue; const p = ch.card.position, hw = ch.w || 0.35, hh = ch.card.geometry.parameters.height / 2; const hz = ch.card.userData.yawLim === undefined ? hw : Math.max(0.15, hw * Math.sin(Math.min(1.57, ch.card.userData.yawLim)) + 0.05); boxes[ch.name] = [new THREE.Box3(new THREE.Vector3(p.x - hw, p.y - hh, p.z - hz), new THREE.Vector3(p.x + hw, p.y + hh, p.z + hz))]; /* v5: billboards sweep a circle when they turn */ }
      const keys = Object.keys(boxes), base = k => k.split('#')[0];
      for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
        const ck = contacts[keys[i] + '|' + keys[j]] || contacts[keys[j] + '|' + keys[i]] || contacts[base(keys[i]) + '|' + base(keys[j])] || contacts[base(keys[j]) + '|' + base(keys[i])];
        if (ck) { const d = ck(f, keys[i], keys[j]); if (d > tol) hits.push({ f, a: keys[i], b: keys[j], depth: d }); continue; }
        for (const a of boxes[keys[i]]) for (const b of boxes[keys[j]]) if (a.intersectsBox(b)) { C.copy(a).intersect(b); const s = C.getSize(v); const d = Math.min(s.x, s.y, s.z); if (d > tol) hits.push({ f, a: keys[i], b: keys[j], depth: d }); } }
      for (const k of keys) for (const a of boxes[k]) { if (a.min.y < (window.FLOOR_Y || 0) - 0.03) hits.push({ f, a: k, b: 'ground', depth: -a.min.y }); if (a.containsPoint(cam.position)) hits.push({ f, a: 'CAMERA', b: k, depth: 0 }); else { const dl = a.distanceToPoint(cam.position); if (dl < (window.NEAR_LENS || 0.45)) hits.push({ f, a: 'NEAR-LENS', b: k, depth: (window.NEAR_LENS || 0.45) - dl + 0.011 }); } }   // L017 as code
      extra(f).forEach(h => hits.push(h)); }
    const uniq = {}; hits.forEach(h => { const key = h.a + ' x ' + h.b; (uniq[key] = uniq[key] || { pair: key, frames: [], max_depth_m: 0 }); uniq[key].frames.push(h.f); uniq[key].max_depth_m = Math.max(uniq[key].max_depth_m, +h.depth.toFixed(3)); });
    const list = Object.values(uniq).map(u => ({ pair: u.pair, first: u.frames[0], last: u.frames[u.frames.length - 1], n_frames: u.frames.length, max_depth_m: u.max_depth_m }));
    return { frames_checked: frames.length, collisions: list.length, list }; }; }
function finalizeShadows() { scene.traverse(o => { if (!o.isMesh || (o.material && o.material.side === THREE.BackSide) || o.userData.hl || o.userData.ink) return;
  if (o.userData.solid || o.userData.cast) o.castShadow = true; if (o.material && o.material.isMeshToonMaterial) o.receiveShadow = true; }); }
export { THREE, W, H, FPS, INK, rnd, cv, tex, lin, rr, inkStroke, bricks, windowAt, makePuppet, renderer, scene, cam, sun, POST, toon, INKM, GRAD, vol, own, mat, card, ground, soften, T,
  HLC, makeHL, pulse, ease, lerp, camRig, makeFrame, makeCollide, finalizeShadows };

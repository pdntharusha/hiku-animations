// Mizo 2.5D look test: painted 2D layers on depth planes + puppet characters, three.js.
// Everything is drawn with Canvas2D (painted in perspective, ink outlines) and laid out in 3D for real parallax.
import * as THREE from './three.module.js';

const W = 1080, H = 1920, FPS = 30, N = 240;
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
function inkStroke(g, w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }

// ---------------------------------------------------------------- painted layers
function paintSky() {
  const [c, g] = cv(1024, 2048);
  g.fillStyle = lin(g.createLinearGradient(0, 0, 0, 2048), [[0, '#1f6fe0'], [0.55, '#5fb0f5'], [1, '#c9ecff']]); g.fillRect(0, 0, 1024, 2048);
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
    bricks(g, x0, top, x1 - x0, GY - top, '#c4634b', '#8f3f30');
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
  g.fillStyle = '#3f8f3a'; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x, y, rr_, 0, 7); g.fill(); });
  g.fillStyle = '#2f6e33'; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x + rr_ * 0.25, y + rr_ * 0.3, rr_ * 0.75, 0, 7); g.fill(); });
  g.fillStyle = '#6cc04f'; blobs.forEach(([x, y, rr_]) => { g.beginPath(); g.arc(x - rr_ * 0.3, y - rr_ * 0.35, rr_ * 0.45, 0, 7); g.fill(); });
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
  for (let i = 0; i < 9000; i++) { const v = rnd(); g.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.10)'; g.fillRect(rnd() * 2048, rnd() * 1024, 3, 3); }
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
  g.strokeStyle = '#8f8574'; g.lineWidth = 5; for (let x = 0; x <= 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.beginPath(); g.moveTo(0, 128); g.lineTo(1024, 128); g.stroke();
  return tex(c, [24, 1]);
}
function paintGrass() {
  const [c, g] = cv(1024, 1024);
  g.fillStyle = '#58b544'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * 1024, y = rnd() * 1024; g.strokeStyle = rnd() > 0.5 ? '#79c95a' : '#4a9238'; g.lineWidth = 3;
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
  body(); g.fillStyle = lin(g.createLinearGradient(0, 110, 0, 390), [[0, '#5fd0c4'], [0.45, '#2f9c95'], [1, '#1d6966']]); g.fill(); inkStroke(g, 10);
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
  g.fillStyle = '#2f7a35'; blobs.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.fillStyle = '#56a845'; blobs.forEach(([x, y, r]) => { g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.5, 0, 7); g.fill(); });
  return tex(c);
}
function paintShadow() {
  const [c, g] = cv(256, 128);
  g.fillStyle = lin(g.createRadialGradient(128, 64, 4, 128, 64, 120), [[0, 'rgba(20,10,40,0.55)'], [1, 'rgba(20,10,40,0)']]);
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
    const arm = (side, ang, bend) => {
      const ex = 300 + side * 88 + Math.sin(ang) * 120 * side, ey = shY + 20 + Math.cos(ang) * 120;
      const hx = ex + Math.sin(ang + bend) * 110 * side, hy = ey + Math.cos(ang + bend) * 110;
      g.beginPath(); g.moveTo(300 + side * 80, shY + 20); g.lineTo(ex, ey); g.lineTo(hx, hy); inkStroke(g, 15);
      g.fillStyle = INK; g.beginPath(); g.arc(hx, hy, 17, 0, 7); g.fill();
      return [hx, hy];
    };
    leg(-1, p.phase); leg(1, p.phase + Math.PI);
    arm(-1, p.armL, p.bendL);
    // torso: jacket with lapels + shading
    g.beginPath(); g.moveTo(205, shY); g.quadraticCurveTo(300, shY - 30, 395, shY); g.lineTo(380, hipY + 20); g.quadraticCurveTo(300, hipY + 40, 220, hipY + 20); g.closePath();
    g.fillStyle = lin(g.createLinearGradient(205, 0, 395, 0), [[0, look.coat2], [0.55, look.coat], [1, look.coat3]]); g.fill(); inkStroke(g, 9);
    g.strokeStyle = 'rgba(255,244,214,0.8)'; g.lineWidth = 7; g.beginPath(); g.moveTo(214, shY + 12); g.lineTo(226, hipY + 8); g.stroke();
    g.fillStyle = '#fbfaf4'; g.beginPath(); g.moveTo(270, shY - 6); g.lineTo(300, shY + 70); g.lineTo(330, shY - 6); g.closePath(); g.fill(); inkStroke(g, 5);
    g.fillStyle = look.tie; g.beginPath(); g.moveTo(292, shY + 8); g.lineTo(308, shY + 8); g.lineTo(314, shY + 120); g.lineTo(300, shY + 140); g.lineTo(286, shY + 120); g.closePath(); g.fill(); inkStroke(g, 4);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(258, shY); g.lineTo(300, shY + 120); g.moveTo(342, shY); g.lineTo(300, shY + 120); g.stroke();
    const hand = arm(1, p.armR, p.bendR);
    if (look.prop === 'notebook') { g.save(); g.translate(hand[0], hand[1]); g.rotate(-0.2); g.fillStyle = '#d63b35'; rr(-30, -60, 64, 86, 6, g); g.fill(); inkStroke(g, 6); g.fillStyle = '#f6efe0'; g.fillRect(28, -54, 7, 74); g.restore(); g.fillStyle = INK; g.beginPath(); g.arc(hand[0], hand[1], 17, 0, 7); g.fill(); }
    // head: big bean with squash/stretch, soft 3D shading (light top-left), thick ink
    const st = p.stretch || 0;
    const hx = 300 + p.headTilt * 10, hy = 330;
    g.save(); g.translate(hx, hy + 60); g.rotate(p.headTilt * 0.06); g.scale(1 - st * 0.08, 1 + st * 0.12); g.translate(0, -60);
    // hair: back tufts drawn first, they lag behind the head (walk + wind)
    const sway = p.hairSway || 0, bounce = p.hairBounce || 0;
    g.fillStyle = look.hair;
    for (const [bx, by, ang] of [[-70, -196, -0.35], [0, -206, 0.05], [72, -194, 0.4]]) {
      g.save(); g.translate(bx, by); g.rotate(ang + sway * 0.35 + bounce * 0.25 * Math.sign(ang));
      g.beginPath(); g.moveTo(-26, 10); g.quadraticCurveTo(-18, -40, 6, -46); g.quadraticCurveTo(24, -10, 26, 10); g.closePath(); g.fill(); inkStroke(g, 7); g.restore();
    }
    g.beginPath(); g.ellipse(0, 0, 185, 200, 0, 0, 7);
    g.fillStyle = lin(g.createRadialGradient(-60, -80, 20, 0, 0, 230), [[0, '#ffffff'], [0.6, '#f6f2ea'], [1, '#d4cdc3']]); g.fill(); inkStroke(g, 11);
    g.fillStyle = 'rgba(120,110,160,0.16)'; g.beginPath(); g.ellipse(70, 60, 110, 130, -0.3, 0, 7); g.fill();       // form shadow, right side
    // hair cap with a swinging fringe
    g.fillStyle = look.hair; g.beginPath(); g.ellipse(0, -120, 175, 95, 0, Math.PI, 0);
    g.quadraticCurveTo(165 + sway * 12, -50 + bounce * 10, 118 + sway * 18, -66 + bounce * 8);
    g.quadraticCurveTo(40 + sway * 22, -112, -40 + sway * 26, -86 + bounce * 6);
    g.quadraticCurveTo(-110 + sway * 18, -100, -150, -58); g.closePath(); g.fill(); inkStroke(g, 9);
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(-60, -160, 60, 16, -0.2, 0, 7); g.fill();       // hair shine
    g.save(); g.translate((p.turn || 0) * 42, 0);
    const ex = p.expr || 'smile', lk = (p.look || 0) * 14;
    // brows
    const brow = { smile: [-40, 0.05], curious: [-62, -0.25], shock: [-78, 0.0], laugh: [-46, 0.2], talk: [-44, 0.08] }[ex];
    g.lineWidth = 11; g.strokeStyle = INK; g.lineCap = 'round';
    for (const sd of [-1, 1]) { const y0 = brow[0] + (ex === 'curious' && sd > 0 ? -16 : 0); g.save(); g.translate(sd * 64, y0); g.rotate(-sd * brow[1]); g.beginPath(); g.moveTo(-32, 0); g.lineTo(32, 0); g.stroke(); g.restore(); }
    // eyes
    if (ex === 'laugh') { for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 62, 22, 24, Math.PI * 1.1, Math.PI * 1.9); inkStroke(g, 10); } }
    else {
      const ey = ex === 'shock' ? 1.6 : (p.blink ? 0.12 : 1);
      for (const sd of [-1, 1]) { g.fillStyle = INK; g.beginPath(); g.ellipse(sd * 62 + lk, 10, 16 * (ex === 'shock' ? 1.15 : 1), 26 * ey, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sd * 62 + lk - 5, 0, 5, 0, 7); g.fill(); }
    }
    // cheeks when happy
    if (ex === 'laugh' || ex === 'smile') { g.fillStyle = 'rgba(240,120,120,0.22)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 112, 70, 26, 14, 0, 0, 7); g.fill(); } }
    // mustache + mouth
    const mo = p.talk || 0;
    if (ex === 'shock') { g.fillStyle = '#4a1d22'; g.beginPath(); g.ellipse(0, 132, 30, 42, 0, 0, 7); g.fill(); inkStroke(g, 7); g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(0, 152, 18, 12, 0, 0, 7); g.fill(); }
    else if (ex === 'laugh' || mo > 0.15) {
      const h = ex === 'laugh' ? 60 : 16 + mo * 34;
      g.fillStyle = '#4a1d22'; g.beginPath(); g.moveTo(-48, 104); g.quadraticCurveTo(0, 104 + h * 1.6, 48, 104); g.closePath(); g.fill(); inkStroke(g, 7);
      g.fillStyle = '#ffffff'; g.fillRect(-36, 104, 72, 10); g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(0, 104 + h * 0.62, 20, 10, 0, 0, 7); g.fill();
    } else if (ex === 'curious') { g.beginPath(); g.moveTo(-26, 118); g.quadraticCurveTo(10, 106, 34, 112); inkStroke(g, 7); }
    else { g.beginPath(); g.arc(0, 100, 36, 0.25, Math.PI - 0.25); inkStroke(g, 7); }
    if (look.mustache) { const wig = ex === 'shock' ? 0.25 : 0; g.fillStyle = '#4a2e1f';
      g.beginPath(); g.ellipse(-32, 78, 46, 16, -0.2 - wig, 0, 7); g.ellipse(32, 78, 46, 16, 0.2 + wig, 0, 7); g.fill(); inkStroke(g, 5); }
    g.restore();
    g.strokeStyle = 'rgba(255,244,214,0.9)'; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 172, 187, 0, Math.PI * 0.8, Math.PI * 1.35); g.stroke();   // sun rim
    g.restore();
    t.needsUpdate = true;
  }
  return { tex: t, draw };
}

// ---------------------------------------------------------------- scene
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#d6efff');
const cam = new THREE.PerspectiveCamera(46, W / H, 0.1, 600);

const mat = (t, opts = {}) => new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, ...opts });
function card(t, w, h, x, y, z, anchorBottom = true) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(t));
  m.position.set(x, anchorBottom ? y + h / 2 : y, z); scene.add(m); return m;
}
function ground(t, w, d, x, z, y = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m;
}
function soften(t, px, haze) { const c0 = t.image; const [c, g] = cv(c0.width, c0.height); g.filter = `blur(${px}px)`; g.drawImage(c0, 0, 0); g.filter = 'none';
  if (haze) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = haze; g.fillRect(0, 0, c.width, c.height); } const n = tex(c); return n; }
const T = { sky: paintSky(), hall: paintHall(), lamp: paintLamp(), road: paintRoad(), walk: paintWalk(), grass: paintGrass(),
  hump: paintHump(), car: paintCar(), bench: paintBench(), dust: paintDust(), streak: paintStreak(), cone: paintCone(), bush: paintBush(), bin: paintBin(), sign: paintSign(), flowers: paintFlowers(), clouds: [3, 9, 17].map(paintCloud), wheel: paintWheel(), shadow: paintShadow(), trees: [11, 23, 37, 41, 53].map(paintTree) };

T.hall = soften(T.hall, 2.2, 'rgba(190,220,255,0.18)');
card(T.sky, 620, 1240, 0, -260, -230, false).position.y = 160;
ground(T.grass, 400, 300, 0, -80, -0.01);
ground(T.road, 400, 8, 0, 0);
ground(T.walk, 400, 2.4, 0, -5.2, 0.02); ground(T.walk, 400, 2.4, 0, 5.2, 0.02);
for (const z of [-4.05, 4.05]) { const kerb = new THREE.Mesh(new THREE.BoxGeometry(400, 0.18, 0.22), new THREE.MeshBasicMaterial({ color: '#cfc5b2' })); kerb.position.set(0, 0.09, z); scene.add(kerb);
  const line = new THREE.Mesh(new THREE.BoxGeometry(400, 0.02, 0.06), new THREE.MeshBasicMaterial({ color: INK })); line.position.set(0, 0.18, z + (z < 0 ? 0.11 : -0.11)); scene.add(line); }
card(T.hall, 58, 31.4, 0, 0, -44);
// hump: real curved strip with painted stripes + ink hull
const HG = new THREE.CylinderGeometry(1.0, 1.0, 8, 32, 1, true, Math.PI - 0.9, 1.8); HG.rotateX(Math.PI / 2);
const hump = new THREE.Mesh(HG, new THREE.MeshBasicMaterial({ map: T.hump, side: THREE.DoubleSide })); hump.scale.set(1.5, 1, 0.42 / 1.0); hump.position.set(0, -0.62 * 0.42 / 0.42 * 0.62 + 0.0, 0);
hump.scale.set(1.5, 1, 1.0); hump.position.y = -0.72; scene.add(hump);
const humpGlow = new THREE.Mesh(HG, new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
humpGlow.position.copy(hump.position); humpGlow.position.y += 0.01; scene.add(humpGlow);
const humpInk = new THREE.Mesh(HG, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })); humpInk.scale.set(1.55, 1.004, 1.04); humpInk.position.copy(hump.position); humpInk.position.y -= 0.01; scene.add(humpInk);
const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 9.2), new THREE.MeshBasicMaterial({ color: '#fff27a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));

// rows of trees and lamps (parallax depth layers), far ones pre-faded
const treeShadows = [];
const treeRow = (z, step, s, off) => { for (let x = -60 + off; x <= 60; x += step) { const t = T.trees[Math.floor(rnd() * 5)]; const k = s * (0.85 + rnd() * 0.3);
  card(t, 6.4 * k, 9 * k, x + (rnd() - 0.5) * 2, 0, z); card(T.shadow, 7 * k, 2.4 * k, x + 1.5 * k, 0.03, z + 0.8, false).rotation.x = -Math.PI / 2; } };
const sharpTrees = T.trees; T.trees = sharpTrees.map(t => soften(t, 3.0, 'rgba(180,215,255,0.22)'));
treeRow(-20, 9, 1.35, 3); T.trees = sharpTrees; treeRow(-9.5, 14, 1.15, 0);
for (const x of [-30, -14, 14, 30]) card(T.flowers, 9, 2.2, x, 0, -24.5);
const benchAt = (x, z) => { card(T.bench, 2.4, 1.4, x, 0, z); card(T.shadow, 2.8, 0.8, x + 0.3, 0.03, z, false).rotation.x = -Math.PI / 2; };
benchAt(-8.5, -5.9); benchAt(7.5, -5.9); card(T.bin, 0.8, 1.2, -6.6, 0, -5.8); card(T.bin, 0.8, 1.2, 9.6, 0, -5.8);
card(T.sign, 1.1, 3.1, 3.4, 0, -4.9);
card(T.cone, 0.55, 0.7, 2.6, 0, 3.4); card(T.cone, 0.55, 0.7, 2.6, 0, -3.3);
card(soften(T.bush, 4, null), 4.2, 2.5, -8.2, 0, 7.8);
const dust = [0, 1, 2, 3].map(i => { const m = card(T.dust, 1.2, 1.2, -1.8 - i * 0.5, 0, -1.2 + (i % 2) * 0.6); m.material = m.material.clone(); m.material.opacity = 0; return m; });
const clouds = [[-40, 70, -160, 34], [10, 82, -170, 26], [55, 64, -150, 30]].map(([x, y, z, w], i) => { const m = card(T.clouds[i], w, w * 0.51, x, y, z, false); return [m, x]; });
for (const x of [-13.5, 6.5]) { const t = T.trees[x < 0 ? 2 : 4]; card(t, 7.5, 10.5, x, 0, 6.8); }
for (let x = -54; x <= 54; x += 18) { card(T.lamp, 1.5, 5.6, x + 9, 0, -4.7); }
// car: body + spinning wheels in a group
const car = new THREE.Group(); scene.add(car);
const body = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.25), mat(T.car)); body.position.y = 1.1; car.add(body);
const wheels = [-1.15, 1.15].map(x => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), mat(T.wheel)); w.position.set(x * 1.13, 0.47, 0.02); car.add(w); return w; });
const carShadow = card(T.shadow, 5.2, 1.4, 0, 0.03, -1.6, false); carShadow.rotation.x = -Math.PI / 2;
car.position.set(30, 0, -1.6); car.scale.x = -1;
const streaks = [0.6, 1.1, 1.6].map((y, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.12), mat(T.streak)); m.material = m.material.clone(); m.position.set(-3.6 - i * 0.4, y, 0.05); car.add(m); return m; });
// Compton puppet
const compton = makePuppet({ coat: '#8d939c', coat2: '#b4bac2', coat3: '#5f646d', tie: '#24365f', hair: '#5a3a24', mustache: true, prop: 'notebook' });
const comptonCard = card(compton.tex, 1.62, 2.7, -4.5, 0, 4.6); const cShadow = card(T.shadow, 2.4, 0.7, -4.5, 0.04, 4.6, false); cShadow.rotation.x = -Math.PI / 2;

{ const [c, g] = cv(512, 910); g.fillStyle = lin(g.createRadialGradient(256, 430, 200, 256, 455, 620), [[0, 'rgba(255,230,190,0.0)'], [0.7, 'rgba(40,20,60,0.10)'], [1, 'rgba(25,10,45,0.45)']]); g.fillRect(0, 0, 512, 910);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(g.createRadialGradient(40, 40, 10, 40, 40, 520), [[0, 'rgba(255,214,150,0.22)'], [1, 'rgba(255,214,150,0)']]); g.fillRect(0, 0, 512, 910); g.globalCompositeOperation = 'source-over';
  const v = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthTest: false, depthWrite: false }));
  v.renderOrder = 999; v.position.z = -0.5; cam.add(v); scene.add(cam); window.__vig = v; }
// ---------------------------------------------------------------- timeline
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
function frame(f) {
  const u = f / (N - 1);
  // camera: 3 setups like the references (walk-and-talk truck, low-angle hit, MCU reaction) + impact shake
  let fov = 46;
  if (f < 140) {
    const e = ease(f / 139);
    cam.position.set(lerp(-6.4, -1.6, e), lerp(1.8, 2.0, e), lerp(9.2, 11.6, e));
    cam.lookAt(lerp(-4.5, -1.3, e), lerp(1.75, 1.3, e), lerp(4.2, 1.8, e));
    cam.rotateZ(THREE.MathUtils.degToRad(lerp(-2.0, 1.0, e)));
  } else if (f < 200) {
    const e = ease((f - 140) / 59); fov = 54;
    cam.position.set(lerp(4.6, 3.8, e), lerp(0.42, 0.5, e), lerp(5.2, 4.5, e));
    cam.lookAt(lerp(-0.2, -0.9, e), lerp(0.75, 0.85, e), -1.6);
    cam.rotateZ(THREE.MathUtils.degToRad(4));
  } else {
    const e = ease((f - 200) / 39); fov = 40;
    cam.position.set(lerp(-2.0, -2.2, e), lerp(1.9, 1.85, e), lerp(8.6, 7.4, e));
    cam.lookAt(-2.5, lerp(1.55, 1.62, e), 4.6);
    cam.rotateZ(THREE.MathUtils.degToRad(-1.5));
  }
  if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  { const hh = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * 0.5; window.__vig.scale.set(hh * W / H * 1.03, hh * 1.03, 1); }
  if (f >= 150 && f < 158) cam.rotateZ(THREE.MathUtils.degToRad((f % 2 ? -1 : 1) * 1.6 * (1 - (f - 150) / 8)));
  clouds.forEach(([m, x0], i) => m.position.x = x0 + f * (0.03 + i * 0.01));
  // car: drives in, hits hump at f=150, bounces
  const cx = f <= 150 ? lerp(24, 0, f / 150) : lerp(0, -16, Math.min(1, (f - 150) / 70)); car.position.x = cx;
  const d = (cx - 0) / 1.6; let lift = 0, pitch = 0;
  if (Math.abs(d) < 1) { lift = 0.3 * Math.cos(d * Math.PI / 2) ** 2; pitch = -Math.sin(d * Math.PI) * 0.18; }
  const after = -cx - 1.6; if (after > 0 && after < 6) { lift += Math.abs(Math.sin(after * 2.2)) * 0.5 * Math.exp(-after * 0.6); }
  car.position.y = lift; car.rotation.z = -pitch; wheels.forEach(w => w.rotation.z = cx / 0.47);
  carShadow.position.x = cx;
  streaks.forEach((m, i) => m.material.opacity = f < 150 ? 0.75 - i * 0.15 : Math.max(0, 0.6 - (f - 150) * 0.05));
  dust.forEach((m, i) => { const k = f - 152 - i * 2; if (k > 0 && k < 26) { m.material.opacity = 1 - k / 26; const sc = 0.6 + k * 0.06; m.scale.set(sc, sc, 1); m.position.y = 0.3 + k * 0.012; m.lookAt(cam.position); } else m.material.opacity = 0; });
  // attention FX: hump flashes 3x before the car arrives
  const fl = f >= 84 && f < 144 ? Math.max(0, Math.sin((f - 84) / 20 * Math.PI)) : 0;
  hump.material.color.setRGB(1 + fl * 0.9, 1 + fl * 0.8, 1 + fl * 0.2);
  humpInk.material.color.set('#ff9d00').lerp(new THREE.Color(INK), 1 - fl); humpGlow.material.opacity = fl * 0.8;
  const pz = 1 + fl * 0.12; hump.scale.set(1.5 * pz, pz, 1); humpInk.scale.set((1.55 + fl * 0.16) * pz, 1.004 * pz + fl * 0.12, 1.05 + fl * 0.03); humpGlow.scale.set(1.5 * pz * 1.01, pz * 1.01, 1);
  // Compton walks, stops, watches, gets surprised at the bump
  const wk = Math.min(1, f / 95); const walking = f < 95;
  comptonCard.position.x = lerp(-5.6, -2.5, ease(wk)); cShadow.position.x = comptonCard.position.x + 0.5;
  const surprised = f > 152 && f < 215; const hop = surprised && f < 170 ? Math.sin((f - 152) / 18 * Math.PI) * 0.35 : 0;
  comptonCard.position.y = 1.35 + hop + (walking ? Math.abs(Math.sin(f * 0.42)) * 0.06 : Math.sin(f * 0.15) * 0.012);
  comptonCard.rotation.z = walking ? Math.sin(f * 0.21) * 0.025 : 0;
  const expr = f < 84 ? 'talk' : f < 150 ? 'curious' : f < 186 ? 'shock' : 'laugh';
  const talk = expr === 'talk' ? Math.max(0, Math.sin(f * 0.9) * Math.sin(f * 0.23 + 1)) : 0;
  const hairSway = (walking ? Math.sin(f * 0.42 - 0.8) * 0.5 : 0) + Math.sin(f * 0.11) * 0.18 + Math.sin(f * 0.27) * 0.08;   // walk + wind
  const hairBounce = hop > 0 ? Math.cos((f - 152) / 18 * Math.PI) * 0.8 : (walking ? Math.abs(Math.sin(f * 0.42)) * 0.3 : 0);
  const stretch = f >= 150 && f < 166 ? Math.sin((f - 150) / 16 * Math.PI) : 0;
  compton.draw({ walk: walking ? 1 : 0, phase: f * 0.42, armL: walking ? Math.sin(f * 0.42) * 0.5 : (surprised ? 2.4 : 0.15), bendL: surprised ? 0.6 : 0.2,
    armR: walking ? -Math.sin(f * 0.42) * 0.5 + 0.3 : (surprised ? 2.2 : 0.4), bendR: surprised ? 0.5 : 0.9, headTilt: expr === 'curious' ? 0.8 : (surprised ? 0 : Math.sin(f * 0.05)),
    expr, talk, look: expr === 'curious' ? 1 : 0, turn: expr === 'curious' ? 0.55 : (expr === 'talk' ? -0.15 : 0), blink: (f % 70) > 66, hop, hairSway, hairBounce, stretch });
  comptonCard.lookAt(cam.position.x, comptonCard.position.y, cam.position.z);
  renderer.render(scene, cam);
}
window.renderFrame = f => { frame(f); return true; };
window.N = N;
frame(0);
window.ready = true;

const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.56, R = Math.min(W, H) * 0.4, G = 90;
const cells = new Uint8Array(G * G); let total = 0;
for (let i = 0; i < G * G; i++) { const x = ((i % G) + 0.5) / G * 2 - 1, y = (((i / G) | 0) + 0.5) / G * 2 - 1; if (x * x + y * y < 1) total++; else cells[i] = 2; }
let painted = 0, hue = 0, brush = 14, done = 0;
const b = { x: cx, y: cy - R * 0.3, vx: 13, vy: 4 };
const layer = document.createElement('canvas'); layer.width = W; layer.height = H;
const lc = layer.getContext('2d');
function stamp() {
  lc.fillStyle = `hsl(${hue}, 90%, 60%)`; lc.beginPath(); lc.arc(b.x, b.y, brush, 0, 7); lc.fill();
  const r = brush / R * G / 2, gx = (b.x - cx) / R * G / 2 + G / 2, gy = (b.y - cy) / R * G / 2 + G / 2;
  for (let y = Math.max(0, (gy - r) | 0); y <= Math.min(G - 1, gy + r); y++) for (let x = Math.max(0, (gx - r) | 0); x <= Math.min(G - 1, gx + r); x++) {
    const i = y * G + x; if (!cells[i] && (x + 0.5 - gx) ** 2 + (y + 0.5 - gy) ** 2 < r * r) { cells[i] = 1; painted++; }
  }
}
function step() {
  if (done) return;
  for (let s = 0; s < 4; s++) {
    b.vy += 0.05; b.x += b.vx / 4; b.y += b.vy / 4;
    const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
    if (d > R - brush) {
      const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
      const j = (Math.random() - 0.5) * 0.5, c = Math.cos(j), sn = Math.sin(j);
      [b.vx, b.vy] = [b.vx * c - b.vy * sn, b.vx * sn + b.vy * c];
      const sp = Math.max(13, Math.hypot(b.vx, b.vy)), k = sp / Math.hypot(b.vx, b.vy); b.vx *= k; b.vy *= k;
      b.x = cx + nx * (R - brush); b.y = cy + ny * (R - brush);
      hue = (hue + 29) % 360; brush *= 1.053; __sfx('note');
    }
    stamp();
  }
  const pct = Math.min(100, (painted / total) * 100);
  if (pct >= 99.9) { done = 1; __sfx('boom'); }
  __sub(done ? '100% PAINTED 🎨' : `Painted: ${pct.toFixed(1)}%`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.drawImage(layer, 0, 0); ctx.restore();
  ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R + 3, 0, 7); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, Math.min(brush, 40), 0, 7); ctx.fill();
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

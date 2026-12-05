const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.56, R = Math.min(W, H) * 0.4, GAP = 1.0;
let spin = 0, escaped = 0, hue = 0;
const inside = [], out = [];
const add = () => { const a = Math.random() * 6.283; inside.push({ x: cx, y: cy, vx: Math.cos(a) * 24, vy: Math.sin(a) * 24, h: (Math.random() * 360) | 0 }); };
add();
function step() {
  spin += 0.022;
  for (let i = inside.length - 1; i >= 0; i--) {
    const b = inside[i];
    b.vy += 0.12; b.x += b.vx; b.y += b.vy;
    const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
    if (d > R - 12) {
      const off = Math.abs(((Math.atan2(dy, dx) - spin) % 6.283 + 9.425) % 6.283 - 3.1416);
      if (off < GAP / 2) { inside.splice(i, 1); out.push(b); escaped++; if (inside.length < 400) { add(); add(); } __sfx('note'); continue; }
      const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
      const sp = Math.max(24, Math.hypot(b.vx, b.vy)), k = sp / Math.hypot(b.vx, b.vy);
      b.vx *= k; b.vy *= k; b.x = cx + nx * (R - 12); b.y = cy + ny * (R - 12);
      const j = (Math.random() - 0.5) * 0.6, c = Math.cos(j), sn = Math.sin(j);
      [b.vx, b.vy] = [b.vx * c - b.vy * sn, b.vx * sn + b.vy * c];
      hue = (hue + 3) % 360;
    }
  }
  for (const b of out) { b.vy += 0.4; b.x += b.vx; b.y += b.vy; }
  for (let i = out.length - 1; i >= 0; i--) if (out[i].y > H + 50) out.splice(i, 1);
  __sub(`Escaped: ${escaped} · Inside: ${inside.length}`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = `hsl(${hue}, 90%, 60%)`; ctx.lineWidth = 12;
  ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 25;
  ctx.beginPath(); ctx.arc(cx, cy, R, spin + GAP / 2, spin + 6.283 - GAP / 2); ctx.stroke(); ctx.shadowBlur = 0;
  for (const b of [...inside, ...out]) { ctx.fillStyle = `hsl(${b.h}, 90%, 62%)`; ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, 7); ctx.fill(); }
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

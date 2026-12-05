const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.56, R0 = Math.min(W, H) * 0.42, BR = 26;
let R = R0, spin = 0, gap = 0.1, done = '', frame = 0, hue = 0;
const b = { x: cx, y: cy, vx: 13, vy: -6 };
function step() {
  if (done) return;
  frame++;
  spin += 0.03;
  R -= 0.42;
  if (R < BR * 1.4) { done = 'crushed'; __sfx('boom'); __sub('CRUSHED 💀'); return; }
  b.vy += 0.3; b.x += b.vx; b.y += b.vy;
  const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
  if (d > R - BR) {
    const off = Math.abs(((Math.atan2(dy, dx) - spin) % 6.283 + 9.425) % 6.283 - 3.1416);
    if (off < gap / 2) { done = 'escaped'; __sfx('ding'); __sfx('boom'); __sub(`ESCAPED with ${Math.round((R / R0) * 100)}% of the ring left!`); return; }
    const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
    b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
    const sp = Math.max(13, Math.hypot(b.vx, b.vy)), k = sp / Math.hypot(b.vx, b.vy);
    b.vx *= k; b.vy *= k; b.x = cx + nx * (R - BR); b.y = cy + ny * (R - BR);
    hue = (hue + 31) % 360; __sfx('note');
  }
  __sub(`Ring size: ${Math.round((R / R0) * 100)}%`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  const danger = 1 - R / R0;
  ctx.strokeStyle = `hsl(${(120 - danger * 120) | 0}, 90%, 58%)`; ctx.lineWidth = 14;
  ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.arc(cx, cy, Math.max(R, 1), spin + gap / 2, spin + 6.283 - gap / 2); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = `hsl(${hue}, 90%, 62%)`;
  if (done === 'escaped') { b.vy += 0.5; b.x += b.vx; b.y += b.vy; }
  ctx.beginPath(); ctx.arc(b.x, b.y, BR, 0, 7); ctx.fill();
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

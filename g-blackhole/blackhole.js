const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.56, S = Math.min(W, H);
let eaten = 0, bh = S * 0.035, done = 0, tick = 0;
const parts = Array.from({ length: 1000 }, () => {
  const r = S * (0.12 + Math.random() * 0.33), a = Math.random() * 6.283;
  const v = Math.sqrt(900 / r);
  return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, vx: -Math.sin(a) * v, vy: Math.cos(a) * v, h: 180 + Math.random() * 160, in: 0, drag: 0.993, t0: Math.random() * 22 * 60 };
});
function step() {
  tick++;
  for (const p of parts) {
    if (p.in) continue;
    const dx = cx - p.x, dy = cy - p.y, d = Math.hypot(dx, dy);
    const g = 900 / (d * d);
    p.vx += (dx / d) * g; p.vy += (dy / d) * g;
    if (tick > p.t0) { p.vx *= p.drag; p.vy *= p.drag; }
    p.x += p.vx; p.y += p.vy;
    if (d < bh) { p.in = 1; eaten++; bh = S * 0.035 + Math.sqrt(eaten) * 1.9; __sfx('note'); }
  }
  if (!done && eaten >= 1000) { done = 1; __sfx('boom'); }
  __sub(done ? 'ALL 1,000 EATEN!' : `Eaten: ${eaten} / 1,000`);
}
function draw() {
  ctx.fillStyle = 'rgba(5, 6, 13, 0.35)'; ctx.fillRect(0, 0, W, H);
  for (const p of parts) if (!p.in) { ctx.fillStyle = `hsl(${p.h}, 90%, 65%)`; ctx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5); }
  const g = ctx.createRadialGradient(cx, cy, bh * 0.6, cx, cy, bh * 2.2);
  g.addColorStop(0, 'rgba(255, 170, 80, 0.9)'); g.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, bh * 2.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, bh, 0, 7); ctx.fill();
}
function loop() { for (let k = 0; k < 2; k++) step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.56, R = Math.min(W, H) * 0.42;
const P = [
  { name: 'RED', h: 355, x: cx - 120, y: cy, vx: 9, vy: -11, r: 100 },
  { name: 'BLUE', h: 215, x: cx + 120, y: cy, vx: -10, vy: 8, r: 100 },
];
let winner = null;
function step() {
  for (const b of P) {
    if (b.r <= 0) continue;
    b.vy += 0.15; b.x += b.vx; b.y += b.vy;
    const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
    if (d > R - b.r) {
      const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
      const sp = Math.max(12, Math.hypot(b.vx, b.vy)), k = sp / Math.hypot(b.vx, b.vy);
      b.vx *= k; b.vy *= k; b.x = cx + nx * (R - b.r); b.y = cy + ny * (R - b.r);
      __sfx('note');
      if (winner === b) { b.r = Math.min(R, b.r + 30); if (b.r >= R) { __sfx('boom'); } }
    }
  }
  const [a, b] = P;
  if (a.r > 0 && b.r > 0) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d < a.r + b.r && d > 0) {
      const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      const ov = (a.r + b.r - d) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
      if (rel > 0) {
        a.vx -= rel * nx; a.vy -= rel * ny; b.vx += rel * nx; b.vy += rel * ny;
        const fast = Math.hypot(a.vx, a.vy) > Math.hypot(b.vx, b.vy) ? a : b, slow = fast === a ? b : a;
        const take = Math.min(slow.r, 20);
        slow.r -= take; fast.r = Math.min(R * 0.9, fast.r + take);
        __sfx('pop', 0.7);
        if (slow.r <= 4) { slow.r = 0; winner = fast; __sfx('boom'); }
      }
    }
  }
  __sub(winner ? (winner.r >= R ? `${winner.name} TAKES THE WHOLE CIRCLE!` : `${winner.name} WINS… and keeps growing`) : `🔴 ${Math.round(a.r)} · 🔵 ${Math.round(b.r)}`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, 7); ctx.stroke();
  for (const b of P) if (b.r > 0) {
    ctx.fillStyle = `hsl(${b.h}, 90%, 58%)`; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
  }
  ctx.shadowBlur = 0;
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

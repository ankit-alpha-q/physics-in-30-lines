const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const team = [['RED', 0], ['BLUE', 215], ['GREEN', 130], ['YELLOW', 50]];
const pegs = [];
const top = H * 0.22, bottom = H * 0.9, rows = 22, gapY = (bottom - top) / rows;
for (let r = 0; r < rows; r++) for (let c = 0; c < 9; c++) pegs.push({ x: W * (0.08 + (c + (r % 2) * 0.5) * 0.105), y: top + r * gapY });
const balls = team.map(([name, h], i) => ({ name, h, x: W * (0.38 + i * 0.08), y: top - 60, vx: (i - 1.5) * 0.4, vy: 0, done: 0 }));
let place = 0;
function step() {
  for (const b of balls) {
    if (b.done) continue;
    for (let s = 0; s < 2; s++) {
      b.vy += 0.06; b.vx *= 0.995; b.x += b.vx; b.y += b.vy;
      if (b.x < 26 || b.x > W - 26) { b.vx *= -0.8; b.x = Math.max(26, Math.min(W - 26, b.x)); }
      for (const p of pegs) {
        const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy);
        if (d < 34 && d > 0) {
          const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
          if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; b.vx += (Math.random() - 0.5) * 0.6; __sfx('note'); }
          b.x = p.x + nx * 34; b.y = p.y + ny * 34;
        }
      }
      for (const o of balls) if (o !== b && !o.done) {
        const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy);
        if (d < 48 && d > 0) { const nx = dx / d, ny = dy / d; b.x += nx * (48 - d) / 2; b.y += ny * (48 - d) / 2; }
      }
    }
    if (b.y > bottom + 20) { b.done = ++place; if (place === 1) { __sfx('boom'); __sfx('ding'); } }
  }
  const w = balls.find((b) => b.done === 1);
  __sub(w ? `🏆 ${w.name} WINS!` : 'Comment your colour 👇');
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#3b4261';
  for (const p of pegs) { ctx.beginPath(); ctx.arc(p.x, p.y, 10, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ffd166'; ctx.fillRect(0, bottom + 20, W, 8);
  for (const b of balls) {
    ctx.fillStyle = `hsl(${b.h}, 95%, 55%)`; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = b.done === 1 ? 60 : 20;
    ctx.beginPath(); ctx.arc(b.x, Math.min(b.y, bottom + 4), 24, 0, 7); ctx.fill();
  }
  ctx.shadowBlur = 0;
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

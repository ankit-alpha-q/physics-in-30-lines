const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.56, R = Math.min(W, H) * 0.4;
const team = [['RED', 0], ['BLUE', 215], ['GREEN', 130], ['YELLOW', 50]];
const balls = team.map(([name, h], i) => {
  const a = (i / 4) * 2 * Math.PI;
  return { name, h, x: cx + Math.cos(a) * 120, y: cy + Math.sin(a) * 120, vx: Math.cos(a + 1) * 12, vy: Math.sin(a + 1) * 12, out: false };
});
let frame = 0, spin = 0, winner = null, sparks = [];

function step() {
  frame++;
  spin += 0.02;
  const gap = Math.min(0.55, Math.max(0, (frame - 650) * 0.0012));
  for (const b of balls) {
    b.vy += 0.3;
    b.x += b.vx; b.y += b.vy;
    if (b.out) continue;
    for (const o of balls) {
      if (o === b || o.out) continue;
      const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy);
      if (d < 56 && d > 0) {
        const nx = dx / d, ny = dy / d, rel = (b.vx - o.vx) * nx + (b.vy - o.vy) * ny;
        if (rel < 0) { b.vx -= rel * nx; b.vy -= rel * ny; o.vx += rel * nx; o.vy += rel * ny; __sfx('pop', 0.6); }
      }
    }
    const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
    if (d > R - 28) {
      const off = Math.abs(((Math.atan2(dy, dx) - spin) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
      if (off < gap / 2 && !winner) {
        b.out = true; winner = b; __sfx('boom'); __sfx('ding');
        __sub(`${b.name} WINS! 🏆`);
        for (let k = 0; k < 120; k++) { const t = Math.random() * 6.283, s = 4 + Math.random() * 10; sparks.push({ x: b.x, y: b.y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, h: b.h, life: 70 }); }
        continue;
      }
      const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
      const sp = Math.max(13, Math.hypot(b.vx, b.vy)), k = sp / Math.hypot(b.vx, b.vy);
      b.vx *= k; b.vy *= k;
      b.x = cx + nx * (R - 28); b.y = cy + ny * (R - 28);
      __sfx('note');
    }
  }
  for (const p of sparks) { p.vy += 0.15; p.x += p.vx; p.y += p.vy; p.life--; }
  if (!winner) __sub(gap > 0 ? 'The gap is opening…' : 'Comment your guess 👇');
  return gap;
}

function draw(gap) {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#e8ecff';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(cx, cy, R, spin + gap / 2, spin + 2 * Math.PI - gap / 2); ctx.stroke();
  for (const p of sparks) if (p.life > 0) { ctx.fillStyle = `hsla(${p.h}, 95%, 60%, ${p.life / 70})`; ctx.fillRect(p.x, p.y, 9, 9); }
  for (const b of balls) {
    ctx.fillStyle = `hsl(${b.h}, 95%, 55%)`;
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = b === winner ? 60 : 20;
    ctx.beginPath(); ctx.arc(b.x, b.y, 28, 0, 7); ctx.fill();
  }
  ctx.shadowBlur = 0;
}
function loop() { draw(step()); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

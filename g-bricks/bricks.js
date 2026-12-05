const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const top = H * 0.2, COLS = 10, ROWS = 10, BW = W / COLS, BH = H * 0.026;
const bricks = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) bricks.push({ x: c * BW, y: top + r * BH, h: (r * 36) % 360, on: 1 });
const balls = [{ x: W / 2, y: H * 0.85, vx: 9, vy: -16 }];
let left = 100, bounces = 0, done = 0;
function step() {
  if (done) return;
  for (const b of balls) {
    for (let s = 0; s < 2; s++) {
      b.x += b.vx / 2; b.y += b.vy / 2;
      if (b.x < 14 || b.x > W - 14) { b.vx *= -1; b.x = Math.max(14, Math.min(W - 14, b.x)); bounces++; }
      if (b.y < top - BH || b.y > H - 14) { b.vy *= -1; b.y = Math.max(top - BH, Math.min(H - 14, b.y)); bounces++; }
      const c = Math.floor(b.x / BW), r = Math.floor((b.y - top) / BH);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
        const k = bricks[r * COLS + c];
        if (k.on) { k.on = 0; left--; b.vy *= -1; bounces++; __sfx('note');
          if (balls.length < 60) { const t = Math.random() * 6.283; balls.push({ x: b.x, y: b.y + BH, vx: Math.cos(t) * 12, vy: Math.abs(Math.sin(t) * 12) + 6 }); }
          if (!left) { done = 1; __sfx('boom'); } }
      }
    }
  }
  __sub(done ? `ALL 100 BROKEN in ${bounces} bounces!` : `Bricks left: ${left} · Bounces: ${bounces}`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  for (const k of bricks) if (k.on) { ctx.fillStyle = `hsl(${k.h}, 85%, 58%)`; ctx.fillRect(k.x + 3, k.y + 3, BW - 6, BH - 6); }
  for (const b of balls) { ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 25; ctx.beginPath(); ctx.arc(b.x, b.y, 14, 0, 7); ctx.fill(); }
  ctx.shadowBlur = 0;
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

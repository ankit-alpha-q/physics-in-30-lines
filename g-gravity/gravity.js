const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const box = { x: W * 0.08, y: H * 0.24, w: W * 0.84, h: H * 0.64 };
const b = { x: box.x + box.w / 2, y: box.y + 80, vx: 9, vy: 0, r: 34 };
const g0 = 0.8; let g = g0, bounces = 0, done = 0, flash = 0, hue = 0;
const trail = [];
function step() {
  if (done) { done++; return; }
  for (let s = 0; s < 3; s++) {
    b.vy += g / 3; b.x += b.vx / 3; b.y += b.vy / 3;
    if (b.x < box.x + b.r || b.x > box.x + box.w - b.r) { b.vx *= -1; b.x = Math.max(box.x + b.r, Math.min(box.x + box.w - b.r, b.x)); }
    if (b.y > box.y + box.h - b.r) {
      b.y = box.y + box.h - b.r; b.vy = -Math.abs(b.vy);
      bounces++; g *= 1.12; flash = 1; hue = (hue + 23) % 360; __sfx('note');
      if (g > 60) { done = 1; __sfx('boom'); break; }
    }
  }
  flash *= 0.85;
  trail.push([b.x, b.y, hue]); if (trail.length > 30) trail.shift();
  __sub(done ? `GRAVITY ×${Math.round(g / g0)}: FLATTENED 🥞` : `Bounces: ${bounces} · Gravity ×${(g / g0).toFixed(1)}`);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#3b4261'; ctx.lineWidth = 6; ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = `rgba(255, 209, 102, ${flash})`; ctx.fillRect(box.x, box.y + box.h - 8, box.w, 12);
  trail.forEach(([x, y, h], i) => { ctx.fillStyle = `hsla(${h}, 90%, 60%, ${(i / trail.length) * 0.4})`; ctx.beginPath(); ctx.arc(x, y, b.r * 0.6, 0, 7); ctx.fill(); });
  const squash = done ? Math.min(4, 1 + done * 0.15) : 1 + Math.min(0.5, Math.abs(b.vy) / 60);
  ctx.fillStyle = `hsl(${hue}, 90%, 60%)`; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.ellipse(b.x, done ? box.y + box.h - b.r / squash : b.y, b.r * (done ? squash : 1 / squash ** 0.5), b.r / (done ? squash : 1 / squash ** 0.5), 0, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

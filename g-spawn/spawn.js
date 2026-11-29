const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.55, R = Math.min(W, H) * 0.4;
const balls = [];
let frame = 0, burst = 0, hue = 0;
const cooldown = () => 6 + 0.5 * balls.length;
const add = (x, y) => {
  const a = Math.random() * 2 * Math.PI;
  balls.push({ x, y, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, h: (Math.random() * 360) | 0, cd: cooldown() });
};
add(cx, cy);

function step() {
  frame++;
  for (const b of balls) {
    b.vy += 0.3;
    b.x += b.vx; b.y += b.vy; b.cd--;
    if (burst) continue;
    const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
    if (d > R - 10) {
      const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
      const sp = Math.max(14, Math.hypot(b.vx, b.vy)), k = sp / Math.hypot(b.vx, b.vy);
      b.vx *= k; b.vy *= k;
      b.x = cx + nx * (R - 10); b.y = cy + ny * (R - 10);
      if (b.cd <= 0 && balls.length < 1000) { b.cd = cooldown(); add(b.x - nx * 20, b.y - ny * 20); __sfx('note'); hue = (hue + 7) % 360; }
    }
  }
  if (!burst && balls.length >= 1000) { burst = frame; __sfx('boom'); __sub('1,000 BALLS: THE RING BREAKS!'); }
  if (!burst) __sub(`Balls: ${balls.length}`);
}

function draw() {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  if (!burst) {
    ctx.strokeStyle = `hsl(${hue}, 90%, 60%)`;
    ctx.lineWidth = 10;
    ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 25;
    ctx.beginPath(); ctx.arc(cx, cy, R + 5, 0, 7); ctx.stroke();
    ctx.shadowBlur = 0;
  }
  for (const b of balls) {
    ctx.fillStyle = `hsl(${b.h}, 90%, 62%)`;
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, 7); ctx.fill();
  }
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

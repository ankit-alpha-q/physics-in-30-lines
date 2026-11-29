const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.55, R = Math.min(W, H) * 0.4;
const b = { x: cx, y: cy - R * 0.4, vx: 12, vy: 0, r: 16 };
let hue = 0, done = 0, trail = [];

function step() {
  if (done) { done++; return; }
  b.vy += 0.4;
  b.x += b.vx; b.y += b.vy;
  const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
  if (d > R - b.r) {
    const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
    b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
    const sp = Math.max(24, Math.hypot(b.vx, b.vy)), k = sp / Math.hypot(b.vx, b.vy);
    b.vx *= k; b.vy *= k;
    b.r = Math.min(R, b.r * 1.06 + 1);
    b.x = cx + nx * (R - b.r); b.y = cy + ny * (R - b.r);
    hue = (hue + 23) % 360;
    __sfx('note');
    if (b.r >= R - 2) { done = 1; __sfx('boom'); __sub('IT FILLED THE CIRCLE!'); }
  }
  trail.push([b.x, b.y, b.r, hue]);
  if (trail.length > 14) trail.shift();
  if (!done) __sub(`Size: ${Math.round((b.r / R) * 100)}%`);
}

function draw() {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, R + 3, 0, 7); ctx.stroke();
  trail.forEach(([x, y, r, h], i) => {
    ctx.fillStyle = `hsla(${h}, 90%, 60%, ${(i / trail.length) * 0.25})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  });
  ctx.fillStyle = `hsl(${hue}, 90%, 60%)`;
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = done ? 80 : 30;
  ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

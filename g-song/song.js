const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.56, S = Math.min(W, H) * 0.36;
const balls = [
  { x: cx - 60, y: cy, vx: 24, vy: -15, h: 330 },
  { x: cx + 60, y: cy + 40, vx: -18, vy: 21, h: 190 },
];
let spin = 0, flash = [0, 0, 0, 0], frame = 0;
const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

function step() {
  frame++;
  spin += 0.006;
  flash = flash.map((f) => f * 0.9);
  for (const b of balls) {
    b.x += b.vx; b.y += b.vy;
    // work in the square's own frame
    let [lx, ly] = rot(b.x - cx, b.y - cy, -spin);
    let [lvx, lvy] = rot(b.vx, b.vy, -spin);
    const lim = S - 26;
    let hit = -1;
    if (lx > lim) { lx = lim; lvx = -Math.abs(lvx); hit = 0; }
    if (lx < -lim) { lx = -lim; lvx = Math.abs(lvx); hit = 1; }
    if (ly > lim) { ly = lim; lvy = -Math.abs(lvy); hit = 2; }
    if (ly < -lim) { ly = -lim; lvy = Math.abs(lvy); hit = 3; }
    if (hit >= 0) { flash[hit] = 1; b.h = (b.h + 29) % 360; __sfx('note'); }
    [b.x, b.y] = rot(lx, ly, spin); b.x += cx; b.y += cy;
    [b.vx, b.vy] = rot(lvx, lvy, spin);
  }
}

function draw() {
  ctx.fillStyle = 'rgba(5, 6, 13, 0.28)';
  ctx.fillRect(0, 0, W, H);
  const c = [[S, -S, S, S], [-S, -S, -S, S], [-S, S, S, S], [-S, -S, S, -S]];
  c.forEach(([x1, y1, x2, y2], i) => {
    const [a, b] = rot(x1, y1, spin), [d, e] = rot(x2, y2, spin);
    ctx.strokeStyle = flash[i] > 0.05 ? `hsl(${(frame * 3) % 360}, 95%, ${55 + flash[i] * 30}%)` : '#3b4261';
    ctx.lineWidth = 10 + flash[i] * 10;
    ctx.beginPath(); ctx.moveTo(cx + a, cy + b); ctx.lineTo(cx + d, cy + e); ctx.stroke();
  });
  for (const b of balls) {
    ctx.fillStyle = `hsl(${b.h}, 95%, 60%)`;
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.arc(b.x, b.y, 26, 0, 7); ctx.fill();
  }
  ctx.shadowBlur = 0;
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

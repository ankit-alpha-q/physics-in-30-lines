const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.56, S = Math.min(W, H);
const squares = Array.from({ length: 7 }, (_, i) => ({ h: S * (0.1 + i * 0.048), a: i * 0.7, dir: i % 2 ? -1 : 1 }));
const balls = [{ x: cx, y: cy, vx: 9, vy: -7, c: 50 }];
let frame = 0, last = 0, bits = [];
const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
function step() {
  frame++;
  squares.forEach((q, i) => (q.a += q.dir * (0.012 + i * 0.002)));
  const q = squares[0];
  const gap = 0.12 + (frame - last) * 0.0012;
  for (const b of balls) {
    b.x += b.vx; b.y += b.vy; b.vy += 0.15;
    if (!q) continue;
    let [lx, ly] = rot(b.x - cx, b.y - cy, -q.a), [lvx, lvy] = rot(b.vx, b.vy, -q.a);
    const lim = q.h - 14;
    if (ly < -lim && Math.abs(lx) < gap * q.h) {
      for (let k = 0; k < 60; k++) { const t = Math.random() * 6.283; bits.push({ x: cx + Math.cos(t) * q.h, y: cy + Math.sin(t) * q.h, vx: Math.cos(t) * 7, vy: Math.sin(t) * 7, life: 50, c: b.c }); }
      squares.shift(); last = frame; balls.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 16, vy: -8, c: (Math.random() * 360) | 0 }); __sfx('boom');
      break;
    }
    let hit = false;
    if (lx > lim) { lx = lim; lvx = -Math.abs(lvx); hit = true; }
    if (lx < -lim) { lx = -lim; lvx = Math.abs(lvx); hit = true; }
    if (ly > lim) { ly = lim; lvy = -Math.abs(lvy); hit = true; }
    if (ly < -lim) { ly = -lim; lvy = Math.abs(lvy); hit = true; }
    if (hit) { const sp = Math.hypot(lvx, lvy); if (sp < 12) { lvx *= 12 / sp; lvy *= 12 / sp; } __sfx('note'); }
    [b.x, b.y] = rot(lx, ly, q.a); b.x += cx; b.y += cy; [b.vx, b.vy] = rot(lvx, lvy, q.a);
  }
  for (const p of bits) { p.vy += 0.2; p.x += p.vx; p.y += p.vy; p.life--; }
  __sub(squares.length ? `Squares left: ${squares.length} · Balls: ${balls.length}` : 'ALL 7 SQUARES BROKEN!');
  return gap;
}
function draw(gap) {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  squares.forEach((q, i) => {
    const gw = i ? 0.12 : gap;
    ctx.strokeStyle = `hsl(${(i * 45 + frame) % 360}, 85%, 60%)`; ctx.lineWidth = 9;
    const pts = [[gw * q.h, -q.h], [q.h, -q.h], [q.h, q.h], [-q.h, q.h], [-q.h, -q.h], [-gw * q.h, -q.h]];
    ctx.beginPath(); pts.forEach(([x, y]) => { const [a, b] = rot(x, y, q.a); ctx.lineTo(cx + a, cy + b); }); ctx.stroke();
  });
  for (const p of bits) if (p.life > 0) { ctx.fillStyle = `hsla(${p.c}, 90%, 60%, ${p.life / 50})`; ctx.fillRect(p.x, p.y, 8, 8); }
  for (const b of balls) { ctx.fillStyle = `hsl(${b.c}, 95%, 60%)`; ctx.beginPath(); ctx.arc(b.x, b.y, 14, 0, 7); ctx.fill(); }
}
function loop() { draw(step()); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

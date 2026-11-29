const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.55, S = Math.min(W, H);
const rings = Array.from({ length: 10 }, (_, i) => ({ r: S * (0.1 + i * 0.033), dir: i % 2 ? -1 : 1, a: i * 1.3 }));
const balls = [], bits = [];
let hue = 0, frame = 0, last = 0;
const add = () => balls.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 18, vy: -8 - Math.random() * 6, h: (Math.random() * 360) | 0 });
add();

function step() {
  frame++;
  const gap = 0.3 + ((frame - last) * 0.008) / Math.sqrt(balls.length);
  rings.forEach((g, i) => (g.a += g.dir * (0.015 + i * 0.002)));
  const ring = rings[0];
  for (const b of balls) {
    b.vy += 0.35;
    b.x += b.vx; b.y += b.vy;
    if (!ring) continue;
    const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
    if (d > ring.r - 14) {
      const off = Math.abs(((Math.atan2(dy, dx) - ring.a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
      if (off < gap / 2) {
        for (let k = 0; k < 40; k++) {
          const t = Math.random() * 2 * Math.PI;
          bits.push({ x: cx + Math.cos(t) * ring.r, y: cy + Math.sin(t) * ring.r, vx: Math.cos(t) * 6, vy: Math.sin(t) * 6, h: hue, life: 50 });
        }
        rings.shift(); __sfx('boom'); add(); last = frame; hue = (hue + 40) % 360;
        __sub(rings.length ? `Rings left: ${rings.length} · Balls: ${balls.length}` : 'ALL 10 RINGS BROKEN!');
        break;
      }
      const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
      const sp = Math.max(16, Math.hypot(b.vx, b.vy)), k = sp / Math.hypot(b.vx, b.vy);
      b.vx *= k; b.vy *= k;
      b.x = cx + nx * (ring.r - 14); b.y = cy + ny * (ring.r - 14);
      __sfx('note');
    }
  }
  for (const p of bits) { p.vy += 0.2; p.x += p.vx; p.y += p.vy; p.life--; }
}

function draw() {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  rings.forEach((g, i) => {
    ctx.strokeStyle = `hsl(${(hue + i * 30) % 360}, 90%, 60%)`;
    ctx.lineWidth = 8;
    const gp = i ? 0.3 : 0.3 + ((frame - last) * 0.008) / Math.sqrt(balls.length);
    ctx.beginPath(); ctx.arc(cx, cy, g.r, g.a + gp / 2, g.a + 2 * Math.PI - gp / 2); ctx.stroke();
  });
  for (const p of bits) if (p.life > 0) { ctx.fillStyle = `hsla(${p.h}, 90%, 60%, ${p.life / 50})`; ctx.fillRect(p.x, p.y, 8, 8); }
  for (const b of balls) { ctx.fillStyle = `hsl(${b.h}, 90%, 62%)`; ctx.beginPath(); ctx.arc(b.x, b.y, 14, 0, 7); ctx.fill(); }
}
__sub('Rings left: 10 · Balls: 1');
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

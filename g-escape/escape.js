const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const cx = W / 2, cy = H * 0.54, R = Math.min(W, H) * 0.38, GAP = 0.5;
const frozen = [], gone = [];
let ball = null, spin = 0, hue = 0, escaped = 0, frame = 0;
const spawn = () => {
  const a = Math.random() * Math.PI * 2;
  ball = { x: cx, y: cy, vx: Math.cos(a) * 20, vy: Math.sin(a) * 20, born: frame, h: (Math.random() * 360) | 0 };
};
spawn();

function step() {
  frame++;
  spin += 0.018;
  const b = ball;
  for (let s = 0; s < 4; s++) {
    b.vy += 0.09;
    b.x += b.vx / 4; b.y += b.vy / 4;
    for (const f of frozen) {
      const dx = b.x - f.x, dy = b.y - f.y, d = Math.hypot(dx, dy);
      if (d < 60) {
        const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
        b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
        b.x = f.x + nx * 60; b.y = f.y + ny * 60;
        __sfx('note');
      }
    }
    const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
    if (d > R - 30) {
      const ang = Math.atan2(dy, dx);
      const off = Math.abs(((ang - spin) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
      if (off < GAP / 2) {
        gone.push(b); escaped++; __sfx('ding');
        spawn(); break;
      }
      const nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
      b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny;
      const sp = Math.max(20, Math.hypot(b.vx, b.vy));
      const k = sp / Math.hypot(b.vx, b.vy); b.vx *= k; b.vy *= k;
      b.x = cx + nx * (R - 30); b.y = cy + ny * (R - 30);
      hue = (hue + 37) % 360;
      __sfx('note');
    }
  }
  if (frame - ball.born > 240) { frozen.push(ball); __sfx('pop', 0.3); spawn(); }
  for (const g of gone) { g.vy += 0.5; g.x += g.vx; g.y += g.vy; }
  __sub(`Escaped ${escaped} · Trapped ${frozen.length}`);
}

function draw() {
  ctx.fillStyle = '#05060d';
  ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 14;
  ctx.strokeStyle = `hsl(${hue}, 90%, 60%)`;
  ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(cx, cy, R, spin + GAP / 2, spin + 2 * Math.PI - GAP / 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  for (const f of [...frozen, ...gone, ball]) {
    ctx.fillStyle = `hsl(${f.h}, 85%, ${f === ball ? 62 : 45}%)`;
    ctx.beginPath(); ctx.arc(f.x, f.y, 30, 0, 7); ctx.fill();
  }
  const left = 1 - (frame - ball.born) / 240;
  ctx.strokeStyle = left < 0.3 ? '#ff4d4d' : '#fff';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(ball.x, ball.y, 46, -Math.PI / 2, -Math.PI / 2 + left * 2 * Math.PI); ctx.stroke();
}

function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

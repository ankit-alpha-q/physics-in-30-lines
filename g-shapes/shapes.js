const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const box = { x: W * 0.06, y: H * 0.24, w: W * 0.88, h: H * 0.62 };
const kinds = [['CIRCLE', 0, 0], ['TRIANGLE', 3, 50], ['SQUARE', 4, 200], ['STAR', 5, 300]];
const shapes = kinds.map(([name, n, h], i) => {
  const a = (i / 4) * 6.283 + 0.4;
  return { name, n, h, x: box.x + box.w / 2 + Math.cos(a) * 200, y: box.y + box.h / 2 + Math.sin(a) * 200, vx: Math.cos(a + 1.7) * 12, vy: Math.sin(a + 1.7) * 12, hp: 100, rot: 0, flash: 0 };
});
let winner = null;
const R = 62;
function step() {
  for (const s of shapes) {
    if (s.hp <= 0) continue;
    s.x += s.vx; s.y += s.vy; s.rot += 0.04; s.flash *= 0.85;
    if (s.x < box.x + R || s.x > box.x + box.w - R) { s.vx *= -1; s.x = Math.max(box.x + R, Math.min(box.x + box.w - R, s.x)); __sfx('note'); }
    if (s.y < box.y + R || s.y > box.y + box.h - R) { s.vy *= -1; s.y = Math.max(box.y + R, Math.min(box.y + box.h - R, s.y)); __sfx('note'); }
  }
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
    const a = shapes[i], b = shapes[j];
    if (a.hp <= 0 || b.hp <= 0) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d < 2 * R && d > 0) {
      const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel > 0) {
        a.vx -= rel * nx; a.vy -= rel * ny; b.vx += rel * nx; b.vy += rel * ny;
        const hit = 14 + Math.random() * 18;
        if (Math.random() < 0.5) { a.hp -= hit; a.flash = 1; } else { b.hp -= hit; b.flash = 1; }
        __sfx('pop', 0.5);
        for (const s of [a, b]) if (s.hp <= 0) { s.hp = 0; __sfx('boom'); }
      }
    }
  }
  const alive = shapes.filter((s) => s.hp > 0);
  if (!winner && alive.length === 1) { winner = alive[0]; __sfx('ding'); }
  __sub(winner ? `🏆 ${winner.name} WINS!` : shapes.map((s) => `${s.name[0]}${s.name.slice(1).toLowerCase()} ${Math.max(0, Math.round(s.hp))}`).join(' · '));
}
function shape(s) {
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
  ctx.fillStyle = s.flash > 0.1 ? '#fff' : `hsl(${s.h}, 90%, 60%)`;
  ctx.beginPath();
  if (!s.n) ctx.arc(0, 0, R, 0, 7);
  else for (let k = 0; k < s.n * (s.n === 5 ? 2 : 1); k++) {
    const a = (k / (s.n * (s.n === 5 ? 2 : 1))) * 6.283, r = s.n === 5 && k % 2 ? R * 0.45 : R;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.fill(); ctx.restore();
  ctx.fillStyle = '#232850'; ctx.fillRect(s.x - 50, s.y - R - 26, 100, 10);
  ctx.fillStyle = `hsl(${s.h}, 90%, 60%)`; ctx.fillRect(s.x - 50, s.y - R - 26, s.hp, 10);
}
function draw() {
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#3b4261'; ctx.lineWidth = 6; ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (const s of shapes) if (s.hp > 0) shape(s);
}
function loop() { step(); draw(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

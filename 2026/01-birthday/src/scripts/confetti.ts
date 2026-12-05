// A tiny confetti engine on one canvas. No libraries.
type Bit = { x: number; y: number; vx: number; vy: number; r: number; vr: number; w: number; h: number; c: string; life: number; round: boolean };

const COLORS = ["#e0674f", "#f2c46b", "#f6d5ca", "#9db59a", "#c5503a", "#fff3c8"];
const canvas = document.getElementById("confetti") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
let bits: Bit[] = [];
let raf = 0;

function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * d;
  canvas.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
size();
addEventListener("resize", size);

function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((b) => b.life > 0 && b.y < innerHeight + 40);
  for (const b of bits) {
    b.vy += 0.16;
    b.vx *= 0.985;
    b.vy *= 0.985;
    b.x += b.vx;
    b.y += b.vy;
    b.r += b.vr;
    b.life -= 1;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.r);
    ctx.globalAlpha = Math.min(1, b.life / 40);
    ctx.fillStyle = b.c;
    if (b.round) { ctx.beginPath(); ctx.arc(0, 0, b.w / 2, 0, Math.PI * 2); ctx.fill(); }
    else ctx.fillRect(-b.w / 2, -b.h / 2 * Math.abs(Math.cos(b.r * 2)), b.w, b.h * Math.abs(Math.cos(b.r * 2)) + 1);
    ctx.restore();
  }
  raf = bits.length ? requestAnimationFrame(tick) : 0;
}

/** Fire a burst of confetti from a point on screen. */
export function burst(x: number, y: number, count = 140, power = 13) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) count = Math.round(count / 4);
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const v = power * (0.4 + Math.random() * 0.8);
    bits.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      w: 6 + Math.random() * 7, h: 9 + Math.random() * 8,
      c: COLORS[(Math.random() * COLORS.length) | 0], life: 160 + Math.random() * 120, round: Math.random() < 0.25,
    });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}

/** Confetti falling from the top edge. */
export function rain(count = 120) {
  for (let i = 0; i < count; i++) {
    bits.push({
      x: Math.random() * innerWidth, y: -20 - Math.random() * 300, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2, w: 6 + Math.random() * 6, h: 9 + Math.random() * 7,
      c: COLORS[(Math.random() * COLORS.length) | 0], life: 400, round: Math.random() < 0.2,
    });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}

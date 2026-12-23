import type { Palette } from '../themes';
import { project, TAU, type Vec3 } from './sceneMath';
import type { SceneFrame } from './useCanvasScene';

type Needle = Vec3 & { size: number; tint: number };
const polar = (r: number, angle: number, y: number) => ({
  x: r * Math.cos(angle), y, z: r * Math.sin(angle),
});

// Each tier fans out from the trunk. Generate the same needles at every visit.
function makeFir() {
  const needles: Needle[] = [];
  const ornaments: Vec3[] = [];
  let seed = 2512;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  for (let tier = 0; tier < 9; tier++) {
    const radius = .16 + tier * .079;
    const tips = 11 + tier * 3;
    for (let j = 0; j < tips; j++) {
      const angle = j * TAU / tips + tier * 2.4;
      const length = radius * (.85 + random() * .18);
      const level = -.58 + tier * .176 + random() * .07;
      if (j % 4 === 0) ornaments.push(polar(length, angle, level - .04));
      for (let k = 0; k < 40; k++) {
        const t = Math.sqrt(random());
        const r = length * t;
        const y = level - (.35 + tier * .02) * (1 - t) ** 1.45 - random() * .1;
        needles.push({
          ...polar(r, angle + (random() - .5) * .28, y),
          size: .45 + random() * 1.3,
          tint: random() * .63 + t * .37,
        });
      }
    }
  }
  return { needles, ornaments };
}
let geometry: ReturnType<typeof makeFir> | undefined;

export function drawTree(frame: SceneFrame, time: number, depth: boolean, lit: boolean, palette: Palette, light: boolean) {
  const { context: ctx, width, height, lowPower } = frame;
  const fir = geometry ??= makeFir();
  const camera = { yaw: time * .17, pitch: -.1 };
  // Fit the full star halo (1.01 + .127 × 2.45 units above the origin)
  // and the base rings, shifting the origin slightly below center.
  const unit = Math.min(height, width) * .385;
  ctx.translate(0, unit * .08);
  const screen = (p: Vec3) => project(p, camera, depth, width, height, unit);
  const gold = light ? '#b2610a' : '#ffce77';
  const green = light ? '#007365' : '#39e4b2';
  const colors = [green, green, palette.lime, palette.white];
  function glow(x: number, y: number, size: number, color: string, opacity: number) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, /^#[a-f0-9]{6}$/i.test(color) ? color + '00' : 'transparent');
    ctx.globalAlpha = opacity;
    ctx.fillStyle = gradient;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
  }
  function dot(x: number, y: number, r: number, color: string, alpha: number) {
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  const base = screen({ x: 0, y: .994, z: 0 });
  glow(width / 2, height / 2, unit * 1.16, green, .12);
  ctx.strokeStyle = palette.blue;
  for (const radius of [.84, .91, 1.06]) {
    ctx.globalAlpha = radius === .91 ? .35 : .16;
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, unit * radius, unit * radius * .14, 0, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < fir.needles.length; i += lowPower ? 2 : 1) {
    const needle = fir.needles[i];
    const p = screen(needle);
    const size = needle.size * p.scale * (lowPower ? 1.28 : 1) * Math.max(.78, unit / 160);
    ctx.fillStyle = colors[Math.floor(needle.tint * colors.length)];
    ctx.globalAlpha = Math.min(1, (.6 - .48 * p.z) * needle.tint);
    ctx.fillRect(p.x, p.y, size, size);
  }

  // The spiral is sampled more densely near the wider bottom branches.
  if (lit) {
    let previous;
    for (let i = 0; i <= 280; i++) {
      const t = Math.sqrt(i / 280);
      const p = screen(polar(.045 + t * .78, t * TAU * 5, -.86 + t * 1.68));
      const alpha = p.z > 0 ? .19 : .87;
      if (previous) {
        ctx.globalAlpha = alpha * .62;
        ctx.strokeStyle = gold;
        ctx.beginPath();
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      if (i % 3 === 0) {
        const twinkle = .78 + .22 * Math.sin(i * 3.4 + time * 2.1);
        glow(p.x, p.y, 9 * p.scale, gold, alpha * twinkle * .68);
        dot(p.x, p.y, 1.6 * p.scale * twinkle, light ? gold : '#fff2cb', alpha);
      }
      previous = p;
    }
  }

  fir.ornaments.forEach((point, index) => {
    const p = screen(point);
    const color = [gold, light ? '#c02342' : '#ff536c', palette.blue][index % 3];
    const alpha = p.z > 0 ? .16 : .98;
    const r = Math.max(2.55, unit * .022) * p.scale;
    if (lit) glow(p.x, p.y, r * 4, color, alpha * .54);
    dot(p.x, p.y, r, color, alpha * (lit ? 1 : .66));
    dot(p.x - .3 * r, p.y - .38 * r, r * .32, '#fff', alpha * .85);
  });

  const star = screen({ x: 0, y: -1.01, z: 0 });
  const radius = unit * .127;
  if (lit) glow(star.x, star.y, radius * 2.45, light ? '#ffbe3b' : gold, .44 + .1 * Math.sin(time * 2));
  ctx.globalAlpha = 1;
  ctx.fillStyle = gold;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * .45;
    ctx.lineTo(star.x + Math.cos(angle) * r, star.y + Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
  if (lit) glow(star.x, star.y, radius * .75, '#fff9db', .95);
}

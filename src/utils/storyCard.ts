import type { AnimalArchetype } from '../data/personalities';
import { petImageFocus } from '../data/imageFocus';

/**
 * Instagram Story card (1080 × 1920): a celebratory "It's a match!" reveal with
 * confetti, a glowing portrait, the match score and the animal's vibe.
 * Brand palette only: navy, sky blue and white.
 */

const W = 1080;
const H = 1920;
const NAVY = '#2e1f16';
const NAVY_2 = '#3f2c1f';
const SKY = '#c98a1b';
const SKY_LIGHT = '#efd39b';
const ICE = '#f7e7c6';

const LOGO = "'Outfit', 'Inter', 'Segoe UI', sans-serif";
const DISPLAY = "'Inter', 'Segoe UI', sans-serif";
const SANS = "'Inter', 'Segoe UI', sans-serif";
const SERIF = "'Instrument Serif', Georgia, serif";

export interface StoryCardInput {
  archetype: AnimalArchetype;
  name: string;
  percent: number;
  /** Shared traits, e.g. ["Cuddly", "Night owl"]. */
  traits?: string[];
  /** Other close matches, shown as a small "also" row. */
  runnersUp?: Array<{ archetype: AnimalArchetype; percent: number }>;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image load failed: ${src}`));
    img.src = src;
  });
}

/** Deterministic random so each animal gets its own, stable confetti pattern. */
function seeded(seedText: string) {
  let s = 0;
  for (const ch of seedText) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focusY = 0.35,
  zoom = 1
) {
  const scale = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * scale;
  const dh = img.height * scale;
  if (!/\/images\/pets\//.test(img.src)) {
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) * focusY, dw, dh);
    return;
  }
  // Pet photos: put the animal's head as near the middle of the frame as the photo allows.
  const [fx, fy] = petImageFocus(img.src).map((v) => v / 100);
  const clamp = (v: number, lo: number) => Math.min(0, Math.max(lo, v));
  ctx.drawImage(img, x + clamp(w / 2 - fx * dw, w - dw), y + clamp(h / 2 - fy * dh, h - dh), dw, dh);
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, weightFamily: (px: number) => string, maxPx: number, maxWidth: number) {
  let px = maxPx;
  ctx.font = weightFamily(px);
  while (ctx.measureText(text).width > maxWidth && px > 24) {
    px -= 2;
    ctx.font = weightFamily(px);
  }
  return px;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

function pill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string | CanvasGradient, stroke?: string) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function confetti(ctx: CanvasRenderingContext2D, rand: () => number) {
  const colors = [SKY, SKY_LIGHT, '#ffffff', ICE, '#d9a441'];
  for (let i = 0; i < 140; i++) {
    // Dense around the headline and portrait; lower down only along the edges so text stays clean.
    const top = rand() < 0.78;
    const y = top ? rand() * 880 : 880 + rand() * 900;
    const x = top ? rand() * W : rand() < 0.5 ? rand() * 70 : W - rand() * 70;
    const c = colors[Math.floor(rand() * colors.length)];
    const rot = rand() * Math.PI;
    const kind = rand();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = 0.55 + rand() * 0.45;
    ctx.fillStyle = c;
    ctx.strokeStyle = c;
    if (kind < 0.45) {
      ctx.fillRect(-9, -4, 18 + rand() * 10, 8); // strip
    } else if (kind < 0.7) {
      ctx.beginPath();
      ctx.arc(0, 0, 4 + rand() * 5, 0, Math.PI * 2); // dot
      ctx.fill();
    } else if (kind < 0.88) {
      ctx.lineWidth = 5; // curl
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.bezierCurveTo(-6, -12, 6, 12, 14, 0);
      ctx.stroke();
    } else {
      sparkle(ctx, 0, 0, 10 + rand() * 8, c);
    }
    ctx.restore();
  }
}

export async function renderStoryCard({ archetype, name, percent, traits = [], runnersUp = [] }: StoryCardInput): Promise<HTMLCanvasElement> {
  try {
    await document.fonts?.ready;
  } catch {
    /* fonts are optional */
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const rand = seeded(archetype.id + name);

  // ---- Background: deep navy with sky-blue glows -------------------------
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, NAVY_2);
  bg.addColorStop(0.55, NAVY);
  bg.addColorStop(1, '#1a100a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = (x: number, y: number, r: number, a: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(201, 138, 27,${a})`);
    g.addColorStop(1, 'rgba(201, 138, 27,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  glow(W / 2, 672, 620, 0.55);
  glow(-80, 1650, 520, 0.28);
  glow(W + 60, 180, 420, 0.25);

  // Light rays behind the portrait.
  ctx.save();
  ctx.translate(W / 2, 672);
  for (let i = 0; i < 18; i++) {
    ctx.rotate((Math.PI * 2) / 18);
    const ray = ctx.createLinearGradient(0, 0, 0, -760);
    ray.addColorStop(0, 'rgba(227, 184, 98,0.16)');
    ray.addColorStop(1, 'rgba(227, 184, 98,0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-38, -760);
    ctx.lineTo(38, -760);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  confetti(ctx, rand);

  // ---- Top bar: brand + "Personality Check" sticker ----------------------
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 40px ${LOGO}`;
  ctx.fillText('Pet', 80, 150);
  let bx = 80 + ctx.measureText('Pet ').width;
  ctx.fillStyle = SKY_LIGHT;
  ctx.font = `italic 46px ${SERIF}`;
  ctx.fillText('It', bx, 150);
  bx += ctx.measureText('It ').width;
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 40px ${LOGO}`;
  ctx.fillText('Right', bx, 150);

  ctx.font = `700 24px ${SANS}`;
  const tag = 'PERSONALITY CHECK';
  const tagW = ctx.measureText(tag).width + 56;
  pill(ctx, W - 80 - tagW, 106, tagW, 60, 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.28)');
  ctx.fillStyle = '#ffffff';
  ctx.fillText(tag, W - 80 - tagW + 28, 145);

  // ---- Headline -----------------------------------------------------------
  ctx.textAlign = 'center';
  ctx.fillStyle = SKY_LIGHT;
  ctx.font = `700 30px ${SANS}`;
  ctx.fillText('🎉  IT’S OFFICIAL  🎉', W / 2, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 104px ${DISPLAY}`;
  ctx.fillText('It’s a match!', W / 2, 358);

  // ---- Portrait with glowing ring ----------------------------------------
  const cx = W / 2;
  const cy = 672;
  const r = 240;
  const img = await loadImage(archetype.imageUrl);

  ctx.save();
  ctx.shadowColor = 'rgba(201, 138, 27,0.9)';
  ctx.shadowBlur = 90;
  ctx.beginPath();
  ctx.roundRect(cx - r - 22, cy - r - 22, (r + 22) * 2, (r + 22) * 2, 58);
  const ring = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ring.addColorStop(0, '#ffffff');
  ring.addColorStop(0.5, SKY_LIGHT);
  ring.addColorStop(1, SKY);
  ctx.fillStyle = ring;
  ctx.fill();
  ctx.restore();

  // Dashed outer orbit
  ctx.save();
  ctx.setLineDash([4, 18]);
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.roundRect(cx - r - 44, cy - r - 44, (r + 44) * 2, (r + 44) * 2, 76);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx - r, cy - r, r * 2, r * 2, 40);
  ctx.clip();
  ctx.fillStyle = NAVY_2;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  drawCover(ctx, img, cx - r, cy - r, r * 2, r * 2, 0.32, 1.25);
  ctx.restore();

  sparkle(ctx, cx - r - 40, cy - r + 40, 30, '#ffffff');
  sparkle(ctx, cx + r + 30, cy - r + 110, 20, SKY_LIGHT);
  sparkle(ctx, cx + r - 10, cy + r - 10, 26, '#ffffff');
  sparkle(ctx, cx - r + 10, cy + r + 20, 16, SKY_LIGHT);

  // Match badge, rotated like a sticker
  ctx.save();
  ctx.translate(cx + r - 10, cy - r + 20);
  ctx.rotate(0.22);
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 104, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.arc(0, 0, 90, 0, Math.PI * 2);
  ctx.strokeStyle = SKY;
  ctx.setLineDash([6, 8]);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = NAVY;
  ctx.font = `800 62px ${DISPLAY}`;
  ctx.fillText(`${percent}%`, 0, 14);
  ctx.fillStyle = SKY;
  ctx.font = `800 22px ${SANS}`;
  ctx.fillText('MATCH', 0, 48);
  ctx.restore();

  // ---- Name ribbon -------------------------------------------------------
  const ribbonY = cy + r + 92;
  ctx.font = `700 34px ${SANS}`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText(name, W / 2, ribbonY);

  const animal = archetype.animalName;
  const titlePx = fitFont(ctx, animal, (px) => `800 ${px}px ${DISPLAY}`, 100, W - 160);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(animal, W / 2, ribbonY + 24 + titlePx);

  // Archetype title on a ribbon banner
  const titleY = ribbonY + 20 + titlePx + 38;
  ctx.font = `600 46px ${SANS}`;
  const arch = `“${archetype.archetypeTitle}”`;
  const archW = Math.min(W - 140, ctx.measureText(arch).width + 120);
  const rx = W / 2 - archW / 2;
  ctx.fillStyle = '#7a4f0c';
  ctx.beginPath(); // left tail
  ctx.moveTo(rx - 40, titleY + 14);
  ctx.lineTo(rx + 20, titleY + 14);
  ctx.lineTo(rx + 20, titleY + 100);
  ctx.lineTo(rx - 40, titleY + 100);
  ctx.lineTo(rx - 14, titleY + 57);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath(); // right tail
  ctx.moveTo(rx + archW + 40, titleY + 14);
  ctx.lineTo(rx + archW - 20, titleY + 14);
  ctx.lineTo(rx + archW - 20, titleY + 100);
  ctx.lineTo(rx + archW + 40, titleY + 100);
  ctx.lineTo(rx + archW + 14, titleY + 57);
  ctx.closePath();
  ctx.fill();
  const band = ctx.createLinearGradient(rx, 0, rx + archW, 0);
  band.addColorStop(0, SKY);
  band.addColorStop(1, '#d9a441');
  ctx.fillStyle = band;
  ctx.beginPath();
  ctx.roundRect(rx, titleY, archW, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  fitFont(ctx, arch, (px) => `600 ${px}px ${SANS}`, 46, archW - 60);
  ctx.fillText(arch, W / 2, titleY + 62);

  // One-liner
  let y = titleY + 146;
  ctx.font = `500 34px ${SANS}`;
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  const lines = wrapLines(ctx, archetype.oneLiner, W - 220).slice(0, 2);
  lines.forEach((l) => {
    ctx.fillText(l, W / 2, y);
    y += 48;
  });

  // ---- Vibe chips ----------------------------------------------------------
  y += 14;
  const chips = [
    `⚡ ${archetype.socialBattery}`,
    `🕒 ${archetype.peakHour}`,
    `💙 ${archetype.loveLanguage}`,
    ...traits.slice(0, 2).map((t) => `✨ ${t}`),
  ].slice(0, 4);
  ctx.font = `700 28px ${SANS}`;
  const chipH = 66;
  const gap = 14;
  const row: Array<{ text: string; w: number }> = [];
  let rowW = 0;
  for (const c of chips) {
    const w = ctx.measureText(c).width + 52;
    if (rowW + w + (row.length ? gap : 0) > W - 120) continue;
    row.push({ text: c, w });
    rowW += w + (row.length > 1 ? gap : 0);
  }
  let x = W / 2 - rowW / 2;
  ctx.textAlign = 'left';
  row.forEach((c) => {
    pill(ctx, x, y, c.w, chipH, 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.22)');
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.text, x + 26, y + 43);
    x += c.w + gap;
  });
  ctx.textAlign = 'center';

  // ---- Bottom card: besties + runners-up + CTA ----------------------------
  const cardY = H - 372;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 40;
  ctx.beginPath();
  ctx.roundRect(70, cardY, W - 140, 236, 36);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#75624f';
  ctx.font = `700 22px ${SANS}`;
  ctx.fillText('BESTIE MATCH', 120, cardY + 62);
  ctx.fillText('CHAOTIC MATCH', W / 2 + 20, cardY + 62);
  ctx.fillStyle = NAVY;
  ctx.font = `800 34px ${DISPLAY}`;
  ctx.fillText(archetype.bestFriendMatch, 120, cardY + 106, W / 2 - 160);
  ctx.fillText(archetype.chaoticMatch, W / 2 + 20, cardY + 106, W / 2 - 140);

  ctx.strokeStyle = '#eee4d6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, cardY + 140);
  ctx.lineTo(W - 120, cardY + 140);
  ctx.stroke();

  // Runners-up avatars
  const avatars = runnersUp.filter((r) => r.archetype.id !== archetype.id).slice(0, 2);
  let ax = 120;
  if (avatars.length) {
    const imgs = await Promise.all(avatars.map((a) => loadImage(a.archetype.imageUrl).catch(() => null)));
    imgs.forEach((im, i) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ax + 30 + i * 44, cardY + 196, 30, 0, Math.PI * 2);
      ctx.fillStyle = ICE;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.clip();
      if (im) drawCover(ctx, im, ax + i * 44, cardY + 166, 60, 60);
      ctx.restore();
    });
    ax += 60 + (avatars.length - 1) * 44 + 18;
    ctx.fillStyle = '#75624f';
    ctx.font = `600 24px ${SANS}`;
    ctx.fillText(
      `Also: ${avatars.map((a) => `${a.archetype.animalName} ${a.percent}%`).join(' · ')}`,
      ax,
      cardY + 205,
      W - 140 - ax - 20
    );
  } else {
    ctx.fillStyle = '#75624f';
    ctx.font = `600 26px ${SANS}`;
    ctx.fillText('Find your animal in about a minute', 120, cardY + 205);
  }

  // CTA sticker under the card
  ctx.textAlign = 'center';
  const cta = 'Which animal are you?  Take the Personality Check ↗';
  ctx.font = `800 30px ${SANS}`;
  const ctaW = ctx.measureText(cta).width + 80;
  const ctaGrad = ctx.createLinearGradient(W / 2 - ctaW / 2, 0, W / 2 + ctaW / 2, 0);
  ctaGrad.addColorStop(0, SKY);
  ctaGrad.addColorStop(1, '#d9a441');
  pill(ctx, W / 2 - ctaW / 2, H - 112, ctaW, 76, ctaGrad);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(cta, W / 2, H - 63);

  return canvas;
}

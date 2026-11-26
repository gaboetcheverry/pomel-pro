import { PaletteColors, loadImage } from "./canvasRenderer";

export type LogoStyle = "monogram" | "badge" | "tech" | "minimal";
export type LogoBgMode = "brand-light" | "brand-dark" | "gradient";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "P";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function renderGeneratedLogo(
  canvas: HTMLCanvasElement,
  opts: {
    name: string;
    slogan: string;
    emoji: string;
    colors: PaletteColors;
    style: LogoStyle;
    bgMode: LogoBgMode;
  }
) {
  const size = 800;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const [primary, lightBg, secondary, accent] = opts.colors;
  const initials = getInitials(opts.name);
  const title = (opts.name || "MI MARCA").toUpperCase();
  const isDark = opts.bgMode === "brand-dark" || opts.bgMode === "gradient";

  // Background
  if (opts.bgMode === "brand-light") {
    ctx.fillStyle = lightBg;
    ctx.fillRect(0, 0, size, size);
  } else if (opts.bgMode === "brand-dark") {
    ctx.fillStyle = secondary;
    ctx.fillRect(0, 0, size, size);
  } else {
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, secondary);
    g.addColorStop(0.55, primary);
    g.addColorStop(1, accent);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  const textMain = isDark ? "#FFFFFF" : secondary;
  const textMuted = isDark ? "rgba(255,255,255,0.78)" : "rgba(43,33,26,0.68)";

  if (opts.style === "monogram") {
    const grad = ctx.createLinearGradient(230, 140, 570, 480);
    grad.addColorStop(0, primary);
    grad.addColorStop(1, accent);

    ctx.save();
    ctx.shadowColor = primary + "55";
    ctx.shadowBlur = 36;
    ctx.fillStyle = grad;
    roundRect(ctx, 240, 140, 320, 320, 76);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 148px "Fraunces", Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, size / 2, 305);

    ctx.fillStyle = textMain;
    ctx.font = `900 54px "Fraunces", Georgia, serif`;
    ctx.fillText(title.slice(0, 18), size / 2, 545);

    if (opts.slogan) {
      ctx.fillStyle = textMuted;
      ctx.font = `500 24px "DM Sans", sans-serif`;
      ctx.fillText(opts.slogan.slice(0, 42), size / 2, 608);
    }
  } else if (opts.style === "badge") {
    ctx.save();
    ctx.strokeStyle = isDark ? accent : primary;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 310, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.28)" : secondary + "33";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 286, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.font = `110px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(opts.emoji, size / 2, 285);

    ctx.fillStyle = textMain;
    ctx.font = `900 48px "Fraunces", Georgia, serif`;
    ctx.fillText(title.slice(0, 16), size / 2, 430);

    ctx.fillStyle = accent;
    roundRect(ctx, 290, 485, 220, 6, 3);
    ctx.fill();

    if (opts.slogan) {
      ctx.fillStyle = textMuted;
      ctx.font = `600 22px "DM Sans", sans-serif`;
      ctx.fillText(opts.slogan.slice(0, 32), size / 2, 545);
    }
  } else if (opts.style === "tech") {
    // Hexagon emblem with glow
    const cx = size / 2;
    const cy = 290;
    const r = 155;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i - Math.PI / 6;
      const px = cx + r * Math.cos(ang);
      const py = cy + r * Math.sin(ang);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, primary);
    g.addColorStop(1, accent);
    ctx.shadowColor = accent + "88";
    ctx.shadowBlur = 40;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();

    // Inner circuit lines
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 96px "DM Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, cx, cy + 4);

    ctx.fillStyle = textMain;
    ctx.font = `800 54px "DM Sans", sans-serif`;
    ctx.fillText(title.slice(0, 18), cx, 530);

    if (opts.slogan) {
      ctx.fillStyle = accent;
      ctx.font = `700 21px "DM Sans", sans-serif`;
      ctx.fillText(opts.slogan.toUpperCase().slice(0, 38), cx, 592);
    }
  } else {
    // Minimal typographic
    ctx.fillStyle = primary;
    roundRect(ctx, 180, 310, 18, 130, 9);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textMain;
    ctx.font = `900 64px "Fraunces", Georgia, serif`;
    ctx.fillText(opts.name || "Mi Marca", 225, 355);

    ctx.fillStyle = accent;
    ctx.font = `700 24px "DM Sans", sans-serif`;
    ctx.fillText((opts.slogan || "ESTUDIO CREATIVO").slice(0, 36), 225, 420);
  }
}

export async function renderEnhancedLogo(
  canvas: HTMLCanvasElement,
  opts: {
    logoSrc: string;
    name: string;
    slogan: string;
    colors: PaletteColors;
    frameShape: "circle" | "rounded" | "none";
    addGlow: boolean;
    boostContrast: boolean;
    includeText: boolean;
    darkBackdrop: boolean;
  }
) {
  const size = 800;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const [primary, lightBg, secondary, accent] = opts.colors;
  const img = await loadImage(opts.logoSrc);
  if (!img) return;

  ctx.fillStyle = opts.darkBackdrop ? secondary : lightBg;
  ctx.fillRect(0, 0, size, size);

  const boxSize = opts.includeText ? 420 : 540;
  const x = (size - boxSize) / 2;
  const y = opts.includeText ? 95 : (size - boxSize) / 2;

  ctx.save();
  if (opts.addGlow) {
    ctx.shadowColor = accent + "99";
    ctx.shadowBlur = 44;
  }

  if (opts.frameShape === "circle") {
    ctx.beginPath();
    ctx.arc(size / 2, y + boxSize / 2, boxSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  } else if (opts.frameShape === "rounded") {
    roundRect(ctx, x, y, boxSize, boxSize, 64);
    ctx.clip();
  }

  if (opts.boostContrast) {
    ctx.filter = "contrast(1.12) saturate(1.18) brightness(1.04)";
  }

  const scale = Math.max(boxSize / img.width, boxSize / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, x + (boxSize - dw) / 2, y + (boxSize - dh) / 2, dw, dh);
  ctx.restore();

  // Brand border ring if framed
  if (opts.frameShape !== "none") {
    ctx.save();
    ctx.strokeStyle = primary;
    ctx.lineWidth = 10;
    if (opts.frameShape === "circle") {
      ctx.beginPath();
      ctx.arc(size / 2, y + boxSize / 2, boxSize / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      roundRect(ctx, x, y, boxSize, boxSize, 64);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (opts.includeText) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = opts.darkBackdrop ? "#FFFFFF" : secondary;
    ctx.font = `900 50px "Fraunces", Georgia, serif`;
    ctx.fillText((opts.name || "MI MARCA").toUpperCase().slice(0, 20), size / 2, 600);

    if (opts.slogan) {
      ctx.fillStyle = opts.darkBackdrop ? accent : primary;
      ctx.font = `700 22px "DM Sans", sans-serif`;
      ctx.fillText(opts.slogan.slice(0, 42), size / 2, 662);
    }
  }
}

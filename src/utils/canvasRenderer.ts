import { BackdropStyle, MotionPreset, PhotoshootTemplate } from "../types";

export type PaletteColors = [string, string, string, string];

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

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  backdrop: BackdropStyle,
  colors: PaletteColors
) {
  const [primary, cream, secondary, gold] = colors;
  const grad = ctx.createLinearGradient(0, 0, w, h);

  if (backdrop === "minimal") {
    grad.addColorStop(0, cream);
    grad.addColorStop(1, "#FFFFFF");
  } else if (backdrop === "warm-wood") {
    grad.addColorStop(0, "#F5E6D3");
    grad.addColorStop(1, "#E5C7A6");
  } else if (backdrop === "pastel-studio") {
    grad.addColorStop(0, cream);
    grad.addColorStop(0.55, primary + "26");
    grad.addColorStop(1, gold + "2E");
  } else {
    grad.addColorStop(0, "#E7F0EA");
    grad.addColorStop(1, secondary + "33");
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft studio radial light
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.35, w * 0.05, w * 0.5, h * 0.45, w * 0.7);
  rad.addColorStop(0, "rgba(255,255,255,0.65)");
  rad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  if (backdrop === "botanical") {
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.ellipse(w * 0.12, h * 0.18, w * 0.16, h * 0.06, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.88, h * 0.82, w * 0.18, h * 0.07, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawProductVisual(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  size: number,
  colors: PaletteColors,
  emoji: string,
  productName: string
) {
  const [primary, , secondary, gold] = colors;
  ctx.save();
  ctx.shadowColor = "rgba(43, 33, 26, 0.18)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 18;

  roundRect(ctx, x, y, size, size, size * 0.12);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.restore();

  if (img) {
    ctx.save();
    roundRect(ctx, x, y, size, size, size * 0.12);
    ctx.clip();
    const scale = Math.max(size / img.width, size / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.save();
    roundRect(ctx, x, y, size, size, size * 0.12);
    const g = ctx.createLinearGradient(x, y, x + size, y + size);
    g.addColorStop(0, primary + "22");
    g.addColorStop(1, gold + "33");
    ctx.fillStyle = g;
    ctx.fill();

    ctx.strokeStyle = primary + "55";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = `${Math.round(size * 0.34)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, x + size / 2, y + size * 0.44);

    ctx.fillStyle = secondary;
    ctx.font = `700 ${Math.round(size * 0.075)}px "DM Sans", sans-serif`;
    ctx.fillText(productName.slice(0, 22), x + size / 2, y + size * 0.78);
    ctx.restore();
  }
}

function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = "rgba(43, 33, 26, 0.52)";
  const pad = Math.round(w * 0.03);
  ctx.font = `600 ${Math.max(16, Math.round(w * 0.022))}px "DM Sans", sans-serif`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.fillText("IA · Pomelli Studio", w - pad, h - pad);
  ctx.restore();
}

export function loadImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderPhotoshootCanvas(
  canvas: HTMLCanvasElement,
  opts: {
    template: PhotoshootTemplate;
    backdrop: BackdropStyle;
    colors: PaletteColors;
    businessName: string;
    productName: string;
    price: string;
    emoji: string;
    imageSrc?: string;
    watermark: boolean;
  }
) {
  const dims =
    opts.template === "lifestyle"
      ? { w: 720, h: 1280 }
      : opts.template === "editorial"
      ? { w: 800, h: 1000 }
      : { w: 900, h: 900 };

  const img = await loadImage(opts.imageSrc);
  canvas.width = dims.w;
  canvas.height = dims.h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  drawBackdrop(ctx, dims.w, dims.h, opts.backdrop, opts.colors);
  const [primary, , secondary, gold] = opts.colors;

  if (opts.template === "studio") {
    // Minimalist plinth
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    roundRect(ctx, dims.w * 0.16, dims.h * 0.68, dims.w * 0.68, dims.h * 0.14, 28);
    ctx.fill();
    drawProductVisual(ctx, img, dims.w * 0.24, dims.h * 0.18, dims.w * 0.52, opts.colors, opts.emoji, opts.productName);
  } else if (opts.template === "lifestyle") {
    drawProductVisual(ctx, img, dims.w * 0.14, dims.h * 0.22, dims.w * 0.72, opts.colors, opts.emoji, opts.productName);
    ctx.fillStyle = primary;
    roundRect(ctx, dims.w * 0.14, dims.h * 0.11, dims.w * 0.72, 64, 32);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 28px "DM Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(opts.businessName.toUpperCase(), dims.w / 2, dims.h * 0.11 + 32);
  } else if (opts.template === "macro") {
    const ringSize = dims.w * 0.68;
    drawProductVisual(ctx, img, (dims.w - ringSize) / 2, (dims.h - ringSize) / 2 - 20, ringSize, opts.colors, opts.emoji, opts.productName);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 6;
    roundRect(ctx, (dims.w - ringSize) / 2 - 16, (dims.h - ringSize) / 2 - 36, ringSize + 32, ringSize + 32, ringSize * 0.14);
    ctx.stroke();
  } else {
    // Editorial 4:5
    drawProductVisual(ctx, img, dims.w * 0.16, dims.h * 0.16, dims.w * 0.68, opts.colors, opts.emoji, opts.productName);
  }

  // Bottom caption bar
  ctx.fillStyle = secondary;
  ctx.font = `700 ${Math.round(dims.w * 0.044)}px "Fraunces", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(opts.productName || "Producto Estrella", dims.w / 2, dims.h * 0.87);

  if (opts.price) {
    ctx.fillStyle = primary;
    ctx.font = `700 ${Math.round(dims.w * 0.036)}px "DM Sans", sans-serif`;
    ctx.fillText(`$${opts.price}`, dims.w / 2, dims.h * 0.925);
  }

  if (opts.watermark) drawWatermark(ctx, dims.w, dims.h);
}

export async function renderCampaignCanvas(
  canvas: HTMLCanvasElement,
  opts: {
    layoutIndex: number;
    colors: PaletteColors;
    businessName: string;
    headline: string;
    subcopy: string;
    cta: string;
    price: string;
    emoji: string;
    imageSrc?: string;
    watermark: boolean;
  }
) {
  const w = 900;
  const h = 900;
  const img = await loadImage(opts.imageSrc);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const [primary, cream, secondary, gold] = opts.colors;
  const mode = opts.layoutIndex % 3;

  ctx.fillStyle = cream;
  ctx.fillRect(0, 0, w, h);

  if (mode === 0) {
    // Centered card
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, w, 140);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 32px "DM Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(opts.businessName.toUpperCase(), w / 2, 70);

    drawProductVisual(ctx, img, 250, 175, 400, opts.colors, opts.emoji, opts.headline);

    ctx.fillStyle = "#2B211A";
    ctx.font = `900 46px "Fraunces", Georgia, serif`;
    ctx.fillText(opts.headline.slice(0, 28), w / 2, 645);

    ctx.fillStyle = "#6B5B4E";
    ctx.font = `500 26px "DM Sans", sans-serif`;
    ctx.fillText(opts.subcopy.slice(0, 44), w / 2, 705);

    ctx.fillStyle = secondary;
    roundRect(ctx, 260, 760, 380, 76, 38);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 28px "DM Sans", sans-serif`;
    ctx.fillText(opts.cta + (opts.price ? ` · $${opts.price}` : ""), w / 2, 798);
  } else if (mode === 1) {
    // Split editorial
    ctx.fillStyle = secondary;
    ctx.fillRect(0, 0, w * 0.45, h);
    drawProductVisual(ctx, img, 60, 220, 360, opts.colors, opts.emoji, opts.headline);

    ctx.textAlign = "left";
    ctx.fillStyle = primary;
    ctx.font = `700 24px "DM Sans", sans-serif`;
    ctx.fillText(opts.businessName.toUpperCase(), 455, 220);

    ctx.fillStyle = "#2B211A";
    ctx.font = `900 48px "Fraunces", Georgia, serif`;
    ctx.fillText(opts.headline.slice(0, 18), 455, 310);

    ctx.fillStyle = "#5C4D42";
    ctx.font = `500 24px "DM Sans", sans-serif`;
    ctx.fillText(opts.subcopy.slice(0, 30), 455, 380);

    if (opts.price) {
      ctx.fillStyle = gold;
      ctx.font = `900 54px "Fraunces", Georgia, serif`;
      ctx.fillText(`$${opts.price}`, 455, 500);
    }

    ctx.fillStyle = primary;
    roundRect(ctx, 455, 580, 360, 74, 22);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.font = `700 26px "DM Sans", sans-serif`;
    ctx.fillText(opts.cta, 635, 617);
  } else {
    // Bold dark-accent frame
    ctx.fillStyle = "#2B211A";
    ctx.fillRect(0, 0, w, h);
    drawProductVisual(ctx, img, 225, 110, 450, opts.colors, opts.emoji, opts.headline);

    ctx.textAlign = "center";
    ctx.fillStyle = gold;
    ctx.font = `700 24px "DM Sans", sans-serif`;
    ctx.fillText(opts.businessName.toUpperCase(), w / 2, 625);

    ctx.fillStyle = "#FFF8EE";
    ctx.font = `900 46px "Fraunces", Georgia, serif`;
    ctx.fillText(opts.headline.slice(0, 26), w / 2, 685);

    ctx.fillStyle = primary;
    roundRect(ctx, 250, 755, 400, 76, 38);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 28px "DM Sans", sans-serif`;
    ctx.fillText(opts.cta + (opts.price ? ` · $${opts.price}` : ""), w / 2, 793);
  }

  if (opts.watermark) drawWatermark(ctx, w, h);
}

export function renderAnimateFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  img: HTMLImageElement | null,
  opts: {
    preset: MotionPreset;
    colors: PaletteColors;
    businessName: string;
    productName: string;
    hookText?: string;
    proofText?: string;
    closingText: string;
    emoji: string;
    watermark: boolean;
  }
) {
  const [primary, cream, secondary, gold] = opts.colors;
  drawBackdrop(ctx, w, h, "pastel-studio", opts.colors);

  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let alpha = 1;

  if (opts.preset === "ken-burns") {
    scale = 1 + t * 0.14;
  } else if (opts.preset === "parallax") {
    offsetX = Math.sin(t * Math.PI * 2) * 18;
    offsetY = Math.cos(t * Math.PI * 2) * 10;
  } else if (opts.preset === "pulse") {
    scale = 1 + Math.sin(t * Math.PI * 2) * 0.05;
  } else if (opts.preset === "reveal") {
    alpha = Math.min(1, t * 2.2);
    offsetY = (1 - alpha) * 40;
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(w / 2 + offsetX, h * 0.44 + offsetY);
  ctx.scale(scale, scale);
  const boxSize = Math.min(w, h) * 0.56;
  drawProductVisual(ctx, img, -boxSize / 2, -boxSize / 2, boxSize, opts.colors, opts.emoji, opts.productName);
  ctx.restore();

  // Top brand pill
  ctx.fillStyle = primary;
  roundRect(ctx, w * 0.15, h * 0.07, w * 0.7, 46, 23);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 18px "DM Sans", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(opts.businessName.toUpperCase(), w / 2, h * 0.07 + 23);

  // Story caption phases (0-33%, 33-66%, 66-100%)
  const caption =
    t < 0.33
      ? opts.hookText || "¿Ya viste esto?"
      : t < 0.66
      ? opts.proofText || `Hecho con cariño en ${opts.businessName}`
      : opts.closingText;

  ctx.fillStyle = secondary;
  roundRect(ctx, w * 0.08, h * 0.78, w * 0.84, 86, 22);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 20px "DM Sans", sans-serif`;
  ctx.fillText(caption.slice(0, 38), w / 2, h * 0.78 + 43);

  // Progress bar
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(0, h - 8, w, 8);
  ctx.fillStyle = gold;
  ctx.fillRect(0, h - 8, w * t, 8);

  if (opts.watermark) drawWatermark(ctx, w, h);
}

import React, { useEffect, useRef, useState } from "react";
import { Copy, Download, LayoutGrid, RefreshCw } from "lucide-react";
import { getActivePaletteColors, visualFor } from "../data/presets";
import { CampaignGoal, CampaignPlatform, Product, Profile } from "../types";
import { PaletteColors, renderCampaignCanvas } from "../utils/canvasRenderer";

const GOALS: { id: CampaignGoal; label: string }[] = [
  { id: "lanzamiento", label: "Lanzamiento" },
  { id: "promo", label: "Promoción" },
  { id: "testimonio", label: "Confianza / Reseña" },
  { id: "temporada", label: "Temporada" },
];

const PLATFORMS: { id: CampaignPlatform; label: string }[] = [
  { id: "instagram", label: "Instagram" },
  { id: "tiktok", label: "TikTok" },
  { id: "facebook", label: "Facebook" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "linkedin", label: "LinkedIn" },
];

export function CampaignsTab({
  profile,
  products,
  onCopy,
  onToast,
}: {
  profile: Profile;
  products: Product[];
  onCopy: (text: string) => void;
  onToast: (msg: string) => void;
}) {
  const [prodIdx, setProdIdx] = useState(0);
  const [goal, setGoal] = useState<CampaignGoal>("lanzamiento");
  const [platform, setPlatform] = useState<CampaignPlatform>("instagram");
  const [layoutIndex, setLayoutIndex] = useState(0);

  const prod = products[prodIdx];
  const negocio = profile.nombre || "Mi negocio";
  const productName =
    prod?.nombre || (prodIdx === 0 ? profile.producto : "") || `Producto ${prodIdx + 1}`;
  const price = prod?.precio || "";
  const paleta = getActivePaletteColors(profile) as PaletteColors;
  const giroLabel =
    profile.giro === "Otro giro — describir en 1 frase" && profile.giroLibre
      ? profile.giroLibre
      : profile.giro || "tu negocio";
  const vis = visualFor(giroLabel);

  const [headline, setHeadline] = useState(productName);
  const [subcopy, setSubcopy] = useState(
    profile.slogan || "Hecho con cariño, para ti."
  );
  const [cta, setCta] = useState("Pídelo hoy");

  useEffect(() => {
    if (goal === "lanzamiento") {
      setHeadline(`Nuevo: ${productName}`);
      setSubcopy(profile.slogan || "Descúbrelo hoy en nuestro estudio.");
      setCta("Pídelo ahora");
    } else if (goal === "promo") {
      setHeadline(`Especial ${productName}`);
      setSubcopy("Disponibilidad limitada esta semana.");
      setCta("Aprovechar hoy");
    } else if (goal === "testimonio") {
      setHeadline(`Favorito: ${productName}`);
      setSubcopy(`Lo que más aman en ${negocio}.`);
      setCta("Ver más");
    } else {
      setHeadline(`Temporada · ${productName}`);
      setSubcopy("El detalle perfecto para regalar o disfrutar.");
      setCta("Reservar");
    }
  }, [goal, productName, profile.slogan, negocio]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    renderCampaignCanvas(canvasRef.current, {
      layoutIndex,
      colors: paleta,
      businessName: negocio,
      headline,
      subcopy,
      cta,
      price,
      emoji: vis.emoji,
      imageSrc: prod?.imagen,
      watermark: profile.aiWatermark,
    });
  }, [
    layoutIndex,
    paleta,
    negocio,
    headline,
    subcopy,
    cta,
    price,
    vis.emoji,
    prod?.imagen,
    profile.aiWatermark,
  ]);

  const generatePlatformCopy = () => {
    const wa = profile.whatsapp
      ? `https://wa.me/${profile.whatsapp}`
      : "nuestro WhatsApp";
    const tag = giroLabel.toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi, "");
    if (platform === "instagram") {
      return `✨ ${headline}\n\n${subcopy}\n\n${
        prod?.descripcion || `Conoce ${productName} en ${negocio}.`
      }${price ? `\n💰 Precio: $${price}` : ""}\n\n📲 Pídelo directo por WhatsApp: ${wa}\n\n#${tag} #consumelocal #${negocio.replace(/\s+/g, "").toLowerCase()}`;
    }
    if (platform === "tiktok") {
      return `¿Ya probaste ${productName}? 👀✨ ${subcopy} Encuéntralo en ${negocio}. Link en bio o escríbenos al ${wa}. #fyp #parati #${tag}`;
    }
    if (platform === "facebook") {
      return `📣 ${negocio} te presenta: ${headline}\n\n${
        prod?.descripcion || subcopy
      }${price ? `\nPrecio especial: $${price}` : ""}\n\nEscríbenos aquí o por WhatsApp (${wa}) para apartar el tuyo.`;
    }
    if (platform === "whatsapp") {
      return `Hola 👋 En *${negocio}* tenemos listo *${productName}*${
        price ? ` ($${price})` : ""
      }.\n${subcopy}\n\n¿Te aparto uno? Responde este mensaje para pedir.`;
    }
    return `En ${negocio} seguimos impulsando la calidad artesanal con ${productName}. ${subcopy} Conoce más sobre nuestra propuesta en ${giroLabel}.`;
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `campana-${platform}-${goal}.png`;
    a.click();
    onToast("Creativo de campaña descargado ✓");
  };

  return (
    <div className="space-y-5 mt-4">
      <div>
        <span className="chip bg-[var(--blush)] text-[var(--terracotta)]">
          Paso 3 · Constructor de Campañas
        </span>
        <h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-2">
          Campañas listas<br />para cada red.
        </h1>
        <p className="text-[var(--muted)] mt-2">
          Elige un producto y un objetivo. Edita el diseño en vivo, usa <b>Ajustar diseño</b> para probar composiciones y copia el texto para tu red favorita.
        </p>
      </div>

      <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-4 card-shadow">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="camp-prod">Producto</label>
            <select
              id="camp-prod"
              value={prodIdx}
              onChange={(e) => setProdIdx(Number(e.target.value))}
            >
              {products.map((p, i) => (
                <option key={p.id} value={i}>
                  {p.nombre || `Producto ${i + 1}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="camp-goal">Objetivo de campaña</label>
            <select
              id="camp-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value as CampaignGoal)}
            >
              {GOALS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>
            <label htmlFor="camp-head">Titular</label>
            <input
              id="camp-head"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="camp-sub">Subtítulo</label>
            <input
              id="camp-sub"
              value={subcopy}
              onChange={(e) => setSubcopy(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="camp-cta">Botón (CTA)</label>
            <input
              id="camp-cta"
              value={cta}
              onChange={(e) => setCta(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-[var(--cream)] rounded-2xl p-4 flex flex-col items-center">
          <canvas
            ref={canvasRef}
            className="max-w-full max-h-[380px] rounded-2xl shadow-lg border border-[var(--line)]"
          />
          <div className="mt-4 w-full grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLayoutIndex((v) => v + 1)}
              className="py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"
            >
              <RefreshCw size={16} /> Ajustar diseño
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="py-3.5 rounded-xl bg-[var(--green)] text-white font-bold flex items-center justify-center gap-2"
            >
              <Download size={16} /> Descargar PNG
            </button>
          </div>
        </div>
      </section>

      {/* Multi-platform Copy */}
      <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-3 card-shadow">
        <div className="flex items-center gap-2">
          <LayoutGrid size={18} className="text-[var(--terracotta)]" />
          <h2 className="font-display text-[20px]">Copy adaptado por plataforma</h2>
        </div>
        <div className="flex gap-2 overflow-x-auto tab-scroll pb-1">
          {PLATFORMS.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => setPlatform(pl.id)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-[13px] font-bold border ${
                platform === pl.id
                  ? "bg-[var(--terracotta)] text-white border-[var(--terracotta)]"
                  : "bg-[var(--cream)] border-[var(--line)]"
              }`}
            >
              {pl.label}
            </button>
          ))}
        </div>
        <pre className="prompt-box text-[14px] bg-[var(--cream)] rounded-2xl p-3.5 font-sans">
          {generatePlatformCopy()}
        </pre>
        <button
          type="button"
          onClick={() => onCopy(generatePlatformCopy())}
          className="w-full py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"
        >
          <Copy size={17} /> Copiar texto para {PLATFORMS.find((x) => x.id === platform)?.label}
        </button>
      </section>
    </div>
  );
}

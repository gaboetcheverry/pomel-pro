import React, { useEffect, useRef, useState } from "react";
import { Download, Sparkles, Trash2, Upload } from "lucide-react";
import { getActivePaletteColors, visualFor } from "../data/presets";
import { BackdropStyle, PhotoshootTemplate, Product, Profile } from "../types";
import { PaletteColors, renderPhotoshootCanvas } from "../utils/canvasRenderer";
import { fileToDataUrl } from "../utils/storage";
import { Checklist, PromptCard } from "./SharedUI";

const TEMPLATES: { id: PhotoshootTemplate; label: string; ratio: string }[] = [
  { id: "studio", label: "Studio Shot", ratio: "1:1" },
  { id: "lifestyle", label: "Lifestyle / Reels", ratio: "9:16" },
  { id: "macro", label: "Detalle / Macro", ratio: "1:1" },
  { id: "editorial", label: "Editorial", ratio: "4:5" },
];

const BACKDROPS: { id: BackdropStyle; label: string }[] = [
  { id: "minimal", label: "Estudio Minimal" },
  { id: "warm-wood", label: "Madera Cálida" },
  { id: "pastel-studio", label: "Estudio Pastel" },
  { id: "botanical", label: "Botánico" },
];

export function PhotoshootTab({
  profile,
  setProfile,
  products,
  setProducts,
  checks,
  onToggleCheck,
  onCopy,
  onToast,
}: {
  profile: Profile;
  setProfile: (p: Profile) => void;
  products: Product[];
  setProducts: (p: Product[]) => void;
  checks: boolean[];
  onToggleCheck: (i: number) => void;
  onCopy: (text: string) => void;
  onToast: (msg: string) => void;
}) {
  const [template, setTemplate] = useState<PhotoshootTemplate>("studio");
  const [backdrop, setBackdrop] = useState<BackdropStyle>("pastel-studio");
  const [selectedProdIdx, setSelectedProdIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const paleta = getActivePaletteColors(profile) as PaletteColors;
  const paletaKey = paleta.join(",");
  const giroLabel =
    profile.giro === "Otro giro — describir en 1 frase" && profile.giroLibre
      ? profile.giroLibre
      : profile.giro || "tu negocio";
  const vis = visualFor(giroLabel);
  const negocio = profile.nombre || "Mi negocio";
  const activeProd = products[selectedProdIdx];
  const productName =
    activeProd?.nombre ||
    (selectedProdIdx === 0 ? profile.producto : "") ||
    `Producto ${selectedProdIdx + 1}`;
  const productPrice = activeProd?.precio || "";
  const activeImg = activeProd?.imagen || "";

  const updateSelectedProduct = (patch: Partial<Product>) => {
    setProducts(
      products.map((p, idx) => (idx === selectedProdIdx ? { ...p, ...patch } : p))
    );
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      await renderPhotoshootCanvas(canvas, {
        template,
        backdrop,
        colors: paleta,
        businessName: negocio,
        productName,
        price: productPrice,
        emoji: vis.emoji,
        imageSrc: activeImg,
        watermark: profile.aiWatermark,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [template, backdrop, paletaKey, negocio, productName, productPrice, vis.emoji, activeImg, profile.aiWatermark]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const nextProducts = products.map((p, idx) =>
        idx === selectedProdIdx ? { ...p, imagen: dataUrl } : p
      );
      setProducts(nextProducts);
      onToast("Foto guardada en el producto y cargada en el estudio ✓");
    } catch {
      onToast("Error al leer la imagen.");
    }
  };

  const handleClearImage = () => {
    const nextProducts = products.map((p, idx) =>
      idx === selectedProdIdx ? { ...p, imagen: "" } : p
    );
    setProducts(nextProducts);
    onToast("Foto quitada del producto");
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `photoshoot-${template}-${productName.toLowerCase().replace(/\s+/g, "-")}.png`;
    a.click();
    onToast("Imagen descargada en PNG ✓");
  };

  const keywords = [profile.p1, profile.p2, profile.p3].filter(Boolean).join(", ") || "cercano, de calidad";
  const promptWithRef = `Edita la imagen adjunta manteniendo EXACTAMENTE igual el producto original (misma forma, logo, etiquetas, texto y colores; NO lo reemplaces ni inventes otro objeto). Solo cambia el fondo y la iluminación a: ${vis.fondo}, ${vis.escena}. Estilo ${template}, iluminación de estudio profesional, paleta de marca ${paleta.join(", ")}. Sin texto agregado.`;
  const promptFromScratch = `Foto profesional (${template}) para "${negocio}", producto "${productName}". ${vis.escena}. ${vis.detalle}. ${vis.fondo}. Colores ${paleta.join(", ")}. Palabras clave: ${keywords}. Ultra realista, sin texto.`;
  const promptAdSpace = `Usa el producto de la imagen adjunta sin alterarlo y colócalo sobre un fondo limpio (${vis.fondo}) con espacio libre en la parte superior para texto publicitario. Iluminación suave de estudio, tonos ${paleta.join(", ")}, acabado comercial.`;

  const promptAlternatives = [
    { label: "Con mi foto (Respetar producto)", text: promptWithRef },
    { label: "Desde cero (Sin foto)", text: promptFromScratch },
    { label: "Con espacio para anuncio", text: promptAdSpace },
  ];

  return (
    <div className="space-y-5 mt-4">
      <div>
        <span className="chip bg-[var(--blush)] text-[var(--terracotta)]">
          Paso 2 · Photoshoot de Producto
        </span>
        <h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-2">
          Fotos de estudio,<br />en un clic.
        </h1>
        <p className="text-[var(--muted)] mt-2 text-[16px]">
          Sube una foto de tu celular o usa la vista generada con tu Business DNA y descárgala lista para publicar.
        </p>
      </div>

      {/* Controls */}
      <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-4 card-shadow">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="ps-prod">Producto a fotografiar</label>
            <select
              id="ps-prod"
              value={selectedProdIdx}
              onChange={(e) => setSelectedProdIdx(Number(e.target.value))}
            >
              {products.map((p, i) => (
                <option key={p.id} value={i}>
                  {p.nombre || (i === 0 && profile.producto ? profile.producto : `Producto ${i + 1}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <label className="w-full cursor-pointer py-3 px-4 rounded-xl bg-[var(--cream)] border border-[var(--line)] font-bold text-[14px] flex items-center justify-center gap-2">
              <Upload size={16} /> {activeImg ? "Cambiar foto" : "Subir foto del producto"}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
            {activeImg && (
              <button
                type="button"
                aria-label="Quitar foto"
                onClick={handleClearImage}
                className="shrink-0 p-3 rounded-xl bg-red-50 text-red-600 border border-red-200"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2">
          <div>
            <label htmlFor="ps-prod-name">Nombre del producto {selectedProdIdx + 1}</label>
            <input
              id="ps-prod-name"
              value={activeProd?.nombre || ""}
              onChange={(e) => updateSelectedProduct({ nombre: e.target.value })}
              placeholder={
                selectedProdIdx === 0 && profile.producto
                  ? profile.producto
                  : `Ej. Producto ${selectedProdIdx + 1}`
              }
            />
          </div>
          <div>
            <label htmlFor="ps-prod-price">Precio $</label>
            <input
              id="ps-prod-price"
              inputMode="decimal"
              value={activeProd?.precio || ""}
              onChange={(e) =>
                updateSelectedProduct({ precio: e.target.value.replace(/[^\d.]/g, "") })
              }
              placeholder="0.00"
            />
          </div>
        </div>

        <div>
          <p className="font-bold text-[14px] mb-2">Plantilla de Photoshoot</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTemplate(t.id)}
                className={`py-2.5 px-3 rounded-xl border-2 text-[13px] font-bold ${
                  template === t.id
                    ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                    : "bg-[var(--cream)] border-[var(--line)]"
                }`}
              >
                {t.label} · {t.ratio}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-bold text-[14px] mb-2">Fondo / Escenario</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {BACKDROPS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBackdrop(b.id)}
                className={`py-2 px-3 rounded-xl border text-[13px] font-bold ${
                  backdrop === b.id
                    ? "bg-[var(--terracotta)] text-white border-[var(--terracotta)]"
                    : "bg-[var(--surface)] border-[var(--line)]"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--cream)] p-3 cursor-pointer">
          <span className="text-[14px] font-bold flex items-center gap-2">
            <Sparkles size={16} className="text-[var(--terracotta)]" />
            Mostrar marca de agua IA en la descarga
          </span>
          <input
            type="checkbox"
            checked={profile.aiWatermark}
            onChange={(e) => setProfile({ ...profile, aiWatermark: e.target.checked })}
            className="!w-5 !h-5 !p-0 accent-[#C65D3B]"
          />
        </label>

        {/* Live Canvas Output */}
        <div className="bg-[var(--cream)] rounded-2xl p-4 flex flex-col items-center">
          <canvas
            ref={canvasRef}
            className="max-w-full max-h-[420px] rounded-2xl shadow-lg border border-[var(--line)]"
          />
          <button
            type="button"
            onClick={handleDownload}
            className="mt-4 w-full py-4 rounded-2xl bg-[var(--green)] text-white font-bold text-[16px] flex items-center justify-center gap-2"
          >
            <Download size={18} /> Descargar imagen PNG lista
          </button>
        </div>
      </section>

      <PromptCard
        title={`Prompt IA editable — ${template.toUpperCase()}`}
        text={promptWithRef}
        alternatives={promptAlternatives}
        tip="Tip: En Meta AI / Gemini, adjunta primero tu foto con el botón '+' y luego pega este prompt para que respete tu producto."
        badge="Editable · Meta AI / Gemini"
        onCopy={onCopy}
      />

      <Checklist
        title="Checklist de Photoshoot"
        items={[
          "Generé mi Studio Shot 1:1",
          "Generé mi foto Lifestyle 9:16",
          "Generé mi foto Macro de textura",
          "Descargué mis fotos para publicar",
        ]}
        values={checks}
        onToggle={onToggleCheck}
      />
    </div>
  );
}

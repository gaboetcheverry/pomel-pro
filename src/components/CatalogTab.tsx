import React, { useState } from "react";
import { Download, Eye, Globe, Phone, Plus, Share2, Trash2, Upload } from "lucide-react";
import { getActivePaletteColors } from "../data/presets";
import { Product, Profile } from "../types";
import { fileToDataUrl } from "../utils/storage";
import { PromptCard } from "./SharedUI";

export function CatalogTab({
  profile,
  products,
  setProducts,
  onSave,
  saving,
  saveMsg,
  onCopy,
  onToast,
}: {
  profile: Profile;
  products: Product[];
  setProducts: (p: Product[]) => void;
  onSave: () => void;
  saving: boolean;
  saveMsg: string;
  onCopy: (text: string) => void;
  onToast: (msg: string) => void;
}) {
  const [previewOpen, setPreviewOpen] = useState(true);

  const paleta = { colors: getActivePaletteColors(profile), hex: getActivePaletteColors(profile).join(", ") };
  const giroLabel =
    profile.giro === "Otro giro — describir en 1 frase" && profile.giroLibre
      ? profile.giroLibre
      : profile.giro || "tu negocio";
  const negocio = profile.nombre || "Mi negocio";
  const estrella = profile.producto || "tu producto estrella";
  const keywords =
    [profile.p1, profile.p2, profile.p3].filter(Boolean).join(", ") ||
    "cercano, hecho con cariño, de calidad";

  const waLink = (p: Product) =>
    `https://wa.me/${profile.whatsapp || ""}?text=${encodeURIComponent(
      `Hola ${negocio}, quiero pedir: ${p.nombre || "tu producto estrella"} ($${
        p.precio || "—"
      }). ¿Me ayudas con mi pedido?`
    )}`;

  const catalogText = `${negocio.toUpperCase()} — CATÁLOGO\n${giroLabel}\n${
    profile.slogan
  }\n\n${products
    .filter((p) => p.nombre || p.precio)
    .map(
      (p, i) =>
        `${i + 1}. ${p.nombre} — $${p.precio}\n   ${p.descripcion}\n   Pedir: ${waLink(p)}`
    )
    .join("\n\n")}\n\nWhatsApp: https://wa.me/${profile.whatsapp}`;

  const gammaPrompt = `Crea un catálogo web premium en español para "${negocio}" (${giroLabel}). Paleta: ${paleta.hex}. Palabras clave: ${keywords}. Slogan: "${
    profile.slogan || "Hecho con cariño, para ti."
  }". Productos:\n${products
    .map(
      (p, i) =>
        `${i + 1}. ${p.nombre || `Producto ${i + 1}`} — $${p.precio || "—"} — ${
          p.descripcion || "Descripción pendiente"
        }`
    )
    .join("\n")}`;

  const handleProductImage = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      setProducts(products.map((x, j) => (j === idx ? { ...x, imagen: dataUrl } : x)));
      onToast("Imagen agregada al producto");
    } catch {
      onToast("No se pudo cargar la imagen.");
    }
  };

  const addProduct = () => {
    if (products.length >= 10) {
      onToast("Puedes incluir hasta 10 productos en tu catálogo.");
      return;
    }
    setProducts([
      ...products,
      { id: `prod-${Date.now()}`, nombre: "", precio: "", descripcion: "", imagen: "" },
    ]);
  };

  const removeProduct = (idx: number) => {
    if (products.length <= 1) return;
    setProducts(products.filter((_, j) => j !== idx));
  };

  const downloadStandaloneHtml = () => {
    const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${negocio} — Catálogo</title>
<style>
  body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:${paleta.colors[1]}; color:#2B211A; }
  .wrap { max-width:640px; margin:0 auto; padding:24px 16px 48px; }
  .hero { text-align:center; padding:32px 20px; background:#fff; border-radius:24px; box-shadow:0 8px 24px rgba(0,0,0,.06); }
  .badge { display:inline-block; background:${paleta.colors[0]}; color:#fff; padding:6px 14px; border-radius:999px; font-size:12px; font-weight:700; }
  .card { display:flex; gap:14px; align-items:center; background:#fff; border-radius:18px; padding:14px; margin-top:14px; box-shadow:0 4px 14px rgba(0,0,0,.04); }
  .thumb { width:64px; height:64px; border-radius:14px; object-fit:cover; background:${paleta.colors[0]}; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:22px; flex-shrink:0; }
  .btn { background:${paleta.colors[2]}; color:#fff; text-decoration:none; padding:10px 14px; border-radius:12px; font-weight:700; font-size:13px; flex-shrink:0; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <p style="font-size:12px;letter-spacing:.1em;font-weight:700;opacity:.7">${giroLabel.toUpperCase()}</p>
      <h1 style="margin:8px 0 4px;font-size:32px">${negocio}</h1>
      <p style="margin:0 0 14px;color:#6B5B4E">${profile.slogan || "Hecho con cariño, para ti."}</p>
      <span class="badge">★ Producto estrella: ${estrella}</span>
    </div>
    ${products
      .filter((p) => p.nombre)
      .map(
        (p) => `<div class="card">
        ${
          p.imagen
            ? `<img class="thumb" src="${p.imagen}" alt="${p.nombre}" />`
            : `<div class="thumb">${p.nombre.slice(0, 1).toUpperCase()}</div>`
        }
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;font-size:16px">${p.nombre}</div>
          <div style="font-size:13px;color:#6B5B4E;margin-top:2px">${p.descripcion || ""}</div>
          <div style="font-weight:800;font-size:18px;margin-top:4px">$${p.precio || "—"}</div>
        </div>
        <a class="btn" href="${waLink(p)}" target="_blank">Pedir</a>
      </div>`
      )
      .join("")}
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `catalogo-${negocio.toLowerCase().replace(/\s+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
    onToast("Catálogo web HTML descargado ✓");
  };

  return (
    <div className="space-y-5 mt-4">
      <div>
        <span className="chip bg-[var(--blush)] text-[var(--terracotta)]">
          Paso 5 · Catálogo + WhatsApp
        </span>
        <h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-2">
          Tu catálogo,<br />listo para vender.
        </h1>
      </div>

      <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-4 card-shadow">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[21px]">Productos ({products.length} / 10)</h2>
          <button
            type="button"
            disabled={products.length >= 10}
            onClick={addProduct}
            className="px-3.5 py-2 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-[13px] font-bold flex items-center gap-1 disabled:opacity-40"
          >
            <Plus size={15} /> {products.length >= 10 ? "Máximo 10" : "Agregar"}
          </button>
        </div>

        {products.map((p, i) => (
          <div key={p.id} className="rounded-2xl bg-[var(--cream)] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-bold text-[14px]">Producto {i + 1}</p>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--line)] text-[12px] font-bold flex items-center gap-1">
                  <Upload size={13} /> Foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleProductImage(i, e)}
                    className="hidden"
                  />
                </label>
                {products.length > 1 && (
                  <button
                    type="button"
                    aria-label="Eliminar producto"
                    onClick={() => removeProduct(i)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
            <input
              aria-label={`Nombre producto ${i + 1}`}
              value={p.nombre}
              onChange={(e) =>
                setProducts(
                  products.map((x, j) => (j === i ? { ...x, nombre: e.target.value } : x))
                )
              }
              placeholder="Nombre del producto"
            />
            <div className="grid grid-cols-[110px_1fr] gap-2">
              <input
                aria-label={`Precio producto ${i + 1}`}
                inputMode="decimal"
                value={p.precio}
                onChange={(e) =>
                  setProducts(
                    products.map((x, j) =>
                      j === i ? { ...x, precio: e.target.value.replace(/[^\d.]/g, "") } : x
                    )
                  )
                }
                placeholder="Precio $"
              />
              <input
                aria-label={`Descripción producto ${i + 1}`}
                value={p.descripcion}
                onChange={(e) =>
                  setProducts(
                    products.map((x, j) =>
                      j === i ? { ...x, descripcion: e.target.value } : x
                    )
                  )
                }
                placeholder="Descripción corta"
              />
            </div>
            <a
              href={waLink(p)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[13px] font-bold text-[var(--green)] break-all"
            >
              <Phone size={14} /> Link WhatsApp: wa.me/{profile.whatsapp || "tu-número"}
            </a>
          </div>
        ))}

        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="w-full py-4 rounded-2xl bg-[var(--green)] text-white font-bold"
        >
          {saving ? "Guardando…" : "Guardar catálogo ✓"}
        </button>
        {saveMsg && <p className="text-center font-bold text-[var(--green)]">{saveMsg}</p>}
      </section>

      {/* Live Web Catalog Preview */}
      <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 card-shadow">
        <div className="flex justify-between items-center">
          <h2 className="font-display text-[21px]">Vista previa catálogo web</h2>
          <button
            type="button"
            onClick={() => setPreviewOpen(!previewOpen)}
            className="px-3 py-2 rounded-full bg-[var(--cream)] font-bold text-[13px] flex items-center gap-1"
          >
            <Eye size={15} /> {previewOpen ? "Ocultar" : "Ver"}
          </button>
        </div>
        {previewOpen && (
          <div className="mt-4 rounded-[20px] overflow-hidden border border-[var(--line)]">
            <div className="p-5 text-center" style={{ background: paleta.colors[1] }}>
              <p className="text-[11px] tracking-widest font-bold text-[#2B211A]">
                {giroLabel.toUpperCase()}
              </p>
              <h3 className="font-display text-[26px] leading-tight mt-1 text-[#2B211A]">
                {negocio}
              </h3>
              <p className="text-[14px] text-[#7A6A5E] mt-1">
                {profile.slogan || "Hecho con cariño, para ti."}
              </p>
              <span
                className="inline-block mt-3 px-3 py-1.5 rounded-full text-white text-[13px] font-bold"
                style={{ background: paleta.colors[0] }}
              >
                ★ Producto estrella: {estrella}
              </span>
            </div>
            <div className="p-3 space-y-3 bg-[var(--surface)]">
              {products.map((p, i) => (
                <div
                  key={p.id}
                  className="flex gap-3 items-center border border-[var(--line)] rounded-2xl p-3"
                >
                  {p.imagen ? (
                    <img
                      src={p.imagen}
                      alt={p.nombre}
                      className="w-14 h-14 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div
                      className="w-14 h-14 shrink-0 rounded-xl flex items-center justify-center text-[22px] font-display text-white"
                      style={{ background: paleta.colors[i % paleta.colors.length] }}
                    >
                      {(p.nombre || "•").slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-tight [overflow-wrap:anywhere]">
                      {p.nombre || `Producto ${i + 1}`}
                    </p>
                    <p className="text-[13px] text-[var(--muted)] leading-snug [overflow-wrap:anywhere]">
                      {p.descripcion || "Añade una descripción corta."}
                    </p>
                    <p className="font-display text-[18px] mt-0.5">${p.precio || "—"}</p>
                  </div>
                  <a
                    href={waLink(p)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 px-3 py-2.5 rounded-xl bg-[var(--green)] text-white text-[13px] font-bold text-center"
                  >
                    Pedir
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <a
          href={`https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(catalogText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="py-4 rounded-2xl bg-[#25D366] text-white font-bold flex items-center justify-center gap-2 text-center"
        >
          <Share2 size={18} /> Compartir por WhatsApp
        </a>
        <button
          type="button"
          onClick={downloadStandaloneHtml}
          className="py-4 rounded-2xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"
        >
          <Globe size={18} /> Descargar Catálogo Web (.html)
        </button>
      </div>

      <PromptCard
        title="Prompt para Gamma — crear catálogo"
        text={gammaPrompt}
        badge="Gamma · Catálogo"
        onCopy={onCopy}
      />
    </div>
  );
}

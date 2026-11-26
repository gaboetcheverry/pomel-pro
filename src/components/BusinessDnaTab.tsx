import React, { useState } from "react";
import { ChevronRight, Globe, Pipette, Upload, Wand2 } from "lucide-react";
import {
  FONT_PAIRINGS,
  GIRO_GROUPS,
  PALETTES,
  extractBusinessDnaFromUrl,
  getActivePaletteColors,
} from "../data/presets";
import { Profile, ToneOfVoice } from "../types";
import { extractPaletteFromImage } from "../utils/colorExtractor";
import { fileToDataUrl } from "../utils/storage";
import { Checklist, PromptCard } from "./SharedUI";

export function BusinessDnaTab({
  profile,
  setProfile,
  checks,
  onToggleCheck,
  onSave,
  saving,
  saveMsg,
  onNext,
  onCopy,
  onToast,
}: {
  profile: Profile;
  setProfile: (p: Profile) => void;
  checks: boolean[];
  onToggleCheck: (i: number) => void;
  onSave: () => void;
  saving: boolean;
  saveMsg: string;
  onNext: () => void;
  onCopy: (text: string) => void;
  onToast: (msg: string) => void;
}) {
  const [scanning, setScanning] = useState(false);

  const activeColors = getActivePaletteColors(profile);
  const activeHexString = activeColors.join(", ");
  const giroLabel =
    profile.giro === "Otro giro — describir en 1 frase" && profile.giroLibre
      ? profile.giroLibre
      : profile.giro || "tu negocio";
  const keywords =
    [profile.p1, profile.p2, profile.p3].filter(Boolean).join(", ") ||
    "cercano, hecho con cariño, de calidad";
  const negocio = profile.nombre || "Mi negocio";
  const estrella = profile.producto || "tu producto estrella";

  const handleScanUrl = () => {
    if (!profile.websiteUrl.trim()) {
      onToast("Escribe la URL de tu web o Instagram primero.");
      return;
    }
    setScanning(true);
    setTimeout(() => {
      const extracted = extractBusinessDnaFromUrl(profile.websiteUrl);
      setProfile({ ...profile, ...extracted });
      setScanning(false);
      onToast("ADN de Marca extraído de tu enlace ✓");
    }, 650);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      try {
        const extractedColors = await extractPaletteFromImage(dataUrl);
        setProfile({
          ...profile,
          logoDataUrl: dataUrl,
          paleta: -1,
          customColors: extractedColors,
          coloresHex: extractedColors.join(", "),
        });
        onToast("Logo cargado y paleta extraída automáticamente ✓");
      } catch {
        setProfile({ ...profile, logoDataUrl: dataUrl });
        onToast("Logo cargado en tu ADN de Marca");
      }
    } catch {
      onToast("No se pudo cargar la imagen.");
    }
  };

  const handleExtractFromLogo = async () => {
    if (!profile.logoDataUrl) {
      onToast("Primero sube un logo para extraer sus colores.");
      return;
    }
    try {
      const extractedColors = await extractPaletteFromImage(profile.logoDataUrl);
      setProfile({
        ...profile,
        paleta: -1,
        customColors: extractedColors,
        coloresHex: extractedColors.join(", "),
      });
      onToast("Colores extraídos de tu logo ✓");
    } catch {
      onToast("No se pudieron extraer los colores del logo.");
    }
  };

  const updateCustomColor = (idx: number, hexValue: string) => {
    const base = [...activeColors] as [string, string, string, string];
    base[idx] = hexValue.toUpperCase();
    setProfile({
      ...profile,
      paleta: -1,
      customColors: base,
      coloresHex: base.join(", "),
    });
  };

  const brandingPrompt = `Actúa como directora de marca premium para pequeños negocios. Crea el branding completo para "${negocio}", un negocio de ${giroLabel}.

Producto estrella: ${estrella}.
Tono de voz: ${profile.tono}.
Palabras clave: ${keywords}.
Paleta: ${activeHexString}. Estilo cálido, premium, cercano, en español.

Entrega:
1) Un logo: descripción visual lista para generar imagen (sin texto difícil de leer), con símbolo, colores y fondo crema.
2) 3 opciones de slogan corto.
3) Tipografías recomendadas (${profile.tipografia}).
4) Paleta con códigos HEX y cómo usar cada color.`;

  const monogram = (negocio.trim()[0] || "P").toUpperCase();

  return (
    <div className="space-y-5 mt-4">
      <section className="rounded-[28px] overflow-hidden bg-[var(--terracotta)] text-white p-6 card-shadow">
        <span className="chip bg-white/20">Paso 1 · Business DNA (ADN de Marca)</span>
        <h1 className="font-display text-[clamp(30px,8vw,46px)] leading-[0.95] mt-3">
          Tu marca,<br />en un solo lugar.
        </h1>
        <p className="mt-3 text-white/90 text-[16px] leading-snug">
          Como en Google Pomelli, define tu ADN de Marca una sola vez. Toda tu sesión de fotos, campañas y videos usará estos colores, tono y estilo automáticamente.
        </p>
      </section>

      {/* URL Scanner like Google Pomelli */}
      <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 card-shadow space-y-3">
        <div className="flex items-center gap-2">
          <Globe size={18} className="text-[var(--terracotta)]" />
          <h2 className="font-display text-[19px]">Escáner rápido de sitio web o red social</h2>
        </div>
        <p className="text-[13px] text-[var(--muted)]">
          Ingresa tu sitio web, tienda o perfil (ej. <code>https://bellaestetica.mx</code>) para autocompletar tu Business DNA.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            aria-label="URL del sitio web"
            value={profile.websiteUrl}
            onChange={(e) => setProfile({ ...profile, websiteUrl: e.target.value })}
            placeholder="https://minegocio.com"
          />
          <button
            type="button"
            disabled={scanning}
            onClick={handleScanUrl}
            className="shrink-0 px-5 py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Wand2 size={16} />
            {scanning ? "Analizando…" : "Extraer ADN"}
          </button>
        </div>
      </section>

      {/* Core Business DNA Form */}
      <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 space-y-4 card-shadow">
        <div>
          <label htmlFor="nombre">Nombre del negocio *</label>
          <input
            id="nombre"
            value={profile.nombre}
            onChange={(e) => setProfile({ ...profile, nombre: e.target.value })}
            placeholder="Ej. Bella Estética"
          />
        </div>

        <div>
          <label htmlFor="giro">Giro de tu negocio * — 31 giros en 6 categorías</label>
          <select
            id="giro"
            value={profile.giro}
            onChange={(e) => setProfile({ ...profile, giro: e.target.value })}
          >
            <option value="">Elige tu giro…</option>
            {GIRO_GROUPS.map((g) => (
              <optgroup key={g.cat} label={g.cat}>
                {g.items.map((it) => (
                  <option key={it} value={it}>
                    {it}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {profile.giro.includes("Otro giro") && (
          <div>
            <label htmlFor="giroLibre">Describe tu negocio en 1 frase</label>
            <input
              id="giroLibre"
              value={profile.giroLibre}
              onChange={(e) => setProfile({ ...profile, giroLibre: e.target.value })}
              placeholder="Ej. Vendo velas aromáticas hechas a mano"
            />
          </div>
        )}

        <div>
          <label htmlFor="producto">Tu producto estrella *</label>
          <input
            id="producto"
            value={profile.producto}
            onChange={(e) => setProfile({ ...profile, producto: e.target.value })}
            placeholder="Ej. Facial Hidratante Bella Glow"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="slogan">Slogan</label>
            <input
              id="slogan"
              value={profile.slogan}
              onChange={(e) => setProfile({ ...profile, slogan: e.target.value })}
              placeholder="Ej. Tu piel, en su mejor versión."
            />
          </div>
          <div>
            <label htmlFor="tono">Tono de voz</label>
            <select
              id="tono"
              value={profile.tono}
              onChange={(e) =>
                setProfile({ ...profile, tono: e.target.value as ToneOfVoice })
              }
            >
              <option value="cercano">Cercano y amigable</option>
              <option value="premium">Premium y elegante</option>
              <option value="divertido">Divertido y dinámico</option>
              <option value="artesanal">Artesanal y cálido</option>
            </select>
          </div>
        </div>

        <div>
          <span className="font-bold text-[14px]">3 palabras que describen tu negocio</span>
          <div className="grid grid-cols-3 gap-2 mt-1.5">
            <input
              aria-label="Palabra clave 1"
              value={profile.p1}
              onChange={(e) => setProfile({ ...profile, p1: e.target.value })}
              placeholder="natural"
            />
            <input
              aria-label="Palabra clave 2"
              value={profile.p2}
              onChange={(e) => setProfile({ ...profile, p2: e.target.value })}
              placeholder="cercana"
            />
            <input
              aria-label="Palabra clave 3"
              value={profile.p3}
              onChange={(e) => setProfile({ ...profile, p3: e.target.value })}
              placeholder="elegante"
            />
          </div>
        </div>

        <fieldset>
          <legend className="font-bold text-[14px] mb-2">
            Colores de tu marca — 12 paletas o captura manual
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PALETTES.map((p, i) => (
              <button
                key={p.name}
                type="button"
                onClick={() =>
                  setProfile({ ...profile, paleta: i, coloresHex: p.hex })
                }
                className={`text-left rounded-2xl border-2 p-3 ${
                  profile.paleta === i
                    ? "border-[var(--terracotta)] bg-[var(--blush)]"
                    : "border-[var(--line)] bg-[var(--cream)]"
                }`}
              >
                <div className="flex gap-1">
                  {p.colors.map((c) => (
                    <span
                      key={c}
                      className="w-6 h-6 rounded-full border border-black/10"
                      style={{ background: c }}
                    />
                  ))}
                </div>
                <p className="text-[13px] font-bold mt-2 leading-tight">{p.name}</p>
              </button>
            ))}
          </div>

          {/* Manual color capture + Logo extraction */}
          <div
            className={`mt-3 rounded-2xl border-2 p-3.5 space-y-3 ${
              profile.paleta === -1
                ? "border-[var(--terracotta)] bg-[var(--blush)]"
                : "border-[var(--line)] bg-[var(--cream)]"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13px] font-bold flex items-center gap-1.5">
                <Pipette size={15} className="text-[var(--terracotta)]" />
                Paleta personalizada (manual o desde logo)
                {profile.paleta === -1 && (
                  <span className="chip bg-[var(--terracotta)] text-white !py-0.5 !px-2 text-[11px]">
                    Activa
                  </span>
                )}
              </p>
              {profile.logoDataUrl && (
                <button
                  type="button"
                  onClick={handleExtractFromLogo}
                  className="px-3 py-1.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-[12px] font-bold flex items-center gap-1.5"
                >
                  <Wand2 size={13} /> Extraer colores del logo
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {["Primario", "Fondo", "Secundario", "Acento"].map((roleLabel, idx) => (
                <div key={roleLabel} className="bg-[var(--surface)] rounded-xl p-2 border border-[var(--line)]">
                  <span className="block text-[11px] font-bold text-[var(--muted)] mb-1">
                    {roleLabel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      aria-label={`Color ${roleLabel}`}
                      value={/^#[0-9A-Fa-f]{6}$/.test(activeColors[idx]) ? activeColors[idx] : "#C65D3B"}
                      onChange={(e) => updateCustomColor(idx, e.target.value)}
                      className="!w-8 !h-8 !p-0.5 !rounded-lg shrink-0 cursor-pointer"
                    />
                    <input
                      type="text"
                      aria-label={`HEX ${roleLabel}`}
                      value={activeColors[idx]}
                      maxLength={7}
                      onChange={(e) => {
                        const val = e.target.value.startsWith("#")
                          ? e.target.value
                          : `#${e.target.value}`;
                        updateCustomColor(idx, val);
                      }}
                      className="!py-1 !px-1.5 !text-[12px] font-mono !rounded-lg"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </fieldset>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="tipo">Tipografía</label>
            <select
              id="tipo"
              value={profile.tipografia}
              onChange={(e) => setProfile({ ...profile, tipografia: e.target.value })}
            >
              {FONT_PAIRINGS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="wa">WhatsApp (con código de país)</label>
            <input
              id="wa"
              inputMode="numeric"
              value={profile.whatsapp}
              onChange={(e) =>
                setProfile({ ...profile, whatsapp: e.target.value.replace(/[^\d]/g, "") })
              }
              placeholder="5215500000000"
            />
          </div>
        </div>

        {/* Logo Upload or Live Monogram Preview */}
        <div className="rounded-2xl bg-[var(--cream)] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {profile.logoDataUrl ? (
              <img
                src={profile.logoDataUrl}
                alt="Logo"
                className="w-14 h-14 rounded-2xl object-cover border border-[var(--line)]"
              />
            ) : (
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center font-display text-[26px] font-bold text-white shadow"
                style={{ background: activeColors[0] }}
              >
                {monogram}
              </div>
            )}
            <div>
              <p className="font-bold text-[15px]">{negocio}</p>
              <p className="text-[13px] text-[var(--muted)]">
                {profile.slogan || "Tu slogan aparecerá aquí"}
              </p>
            </div>
          </div>
          <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--line)] font-bold text-[13px] flex items-center gap-2 shrink-0">
            <Upload size={15} /> Subir logo
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="w-full py-4 rounded-2xl bg-[var(--green)] text-white font-bold text-[18px] disabled:opacity-60"
        >
          {saving ? "Guardando…" : "Guardar Business DNA ✓"}
        </button>
        {saveMsg && (
          <p className="text-center font-bold text-[var(--green)]" role="status">
            {saveMsg}
          </p>
        )}
        <button
          type="button"
          onClick={onNext}
          className="w-full py-3 rounded-2xl border-2 border-[var(--ink)] font-bold flex items-center justify-center gap-1"
        >
          Siguiente: Photoshoot de producto <ChevronRight size={18} />
        </button>
      </section>

      <PromptCard
        title={`Prompt maestro de identidad — ${negocio}`}
        text={brandingPrompt}
        badge="Logo + Slogan + Brand Kit"
        onCopy={onCopy}
      />

      <Checklist
        title="Checklist de Business DNA"
        items={[
          "Definí nombre, giro y producto estrella",
          "Elegí mi paleta de colores y tipografía",
          "Configuré mi slogan y tono de voz",
          "Subí mi logo o usé el monograma",
        ]}
        values={checks}
        onToggle={onToggleCheck}
      />
    </div>
  );
}

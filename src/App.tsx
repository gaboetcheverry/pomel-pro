import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Camera,
  Check,
  Clapperboard,
  LayoutDashboard,
  Lightbulb,
  Megaphone,
  Store,
  X,
} from "lucide-react";
import { AnimateTab } from "./components/AnimateTab";
import { BusinessDnaTab } from "./components/BusinessDnaTab";
import { CampaignsTab } from "./components/CampaignsTab";
import { CatalogTab } from "./components/CatalogTab";
import { PanelTab } from "./components/PanelTab";
import { PhotoshootTab } from "./components/PhotoshootTab";
import {
  BELLA_PRODUCTS,
  BELLA_PROFILE,
  EMPTY_CHECKS,
  EMPTY_PROFILE,
  extractPrimaryFontName,
  makeEmptyProducts,
} from "./data/presets";
import { Checks, Product, Profile, StudioRecord } from "./types";
import {
  clearStudioLocal,
  loadStudioLocal,
  saveStudioLocal,
} from "./utils/storage";

export default function App() {
  const [tab, setTab] = useState("dna");
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [products, setProducts] = useState<Product[]>(makeEmptyProducts);
  const [checks, setChecks] = useState<Checks>(EMPTY_CHECKS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [toast, setToast] = useState("");
  const [showTutorial, setShowTutorial] = useState<string | null>(null);
  const [showExampleConfirm, setShowExampleConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    const saved = loadStudioLocal();
    if (saved) {
      setProfile(saved.profile);
      setProducts(saved.products);
      setChecks(saved.checks);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const fontName = extractPrimaryFontName(profile.tipografia);
    if (!fontName || fontName === "Fraunces" || fontName === "DM Sans") return;
    const id = "pomelli-dynamic-font";
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
      fontName
    )}:wght@400;700;900&display=swap`;
  }, [profile.tipografia]);

  const showToast = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 2400);
  };

  const copyText = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast("¡Copiado al portapapeles!");
        return;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("¡Copiado!");
    } catch {
      showToast("Selecciona el texto y cópialo manualmente.");
    }
    document.body.removeChild(ta);
  };

  const saveAll = (
    nextProfile = profile,
    nextProducts = products,
    nextChecks = checks
  ) => {
    setSaving(true);
    setSaveMsg("");
    try {
      const record: StudioRecord = {
        profile: nextProfile,
        products: nextProducts,
        checks: nextChecks,
        updatedAt: new Date().toISOString(),
      };
      saveStudioLocal(record);
      setSaveMsg("✓ Guardado en tu estudio.");
    } catch {
      setSaveMsg("No se pudo guardar en este navegador.");
    }
    setSaving(false);
  };

  const loadExample = () => {
    const nextChecks: Checks = {
      branding: [true, true, true, false],
      fotos: [true, false, false, false],
      final: [true, false, false, false, false],
    };
    setProfile(BELLA_PROFILE);
    setProducts(BELLA_PRODUCTS);
    setChecks(nextChecks);
    setShowExampleConfirm(false);
    setTab("panel");
    saveAll(BELLA_PROFILE, BELLA_PRODUCTS, nextChecks);
    showToast("Ejemplo Bella Estética cargado ✓");
  };

  const clearAll = () => {
    clearStudioLocal();
    const emptyProds = makeEmptyProducts();
    setProfile(EMPTY_PROFILE);
    setProducts(emptyProds);
    setChecks(EMPTY_CHECKS);
    setShowClearConfirm(false);
    setTab("dna");
    showToast("Estudio limpio. Empieza de cero.");
  };

  const downloadTxt = () => {
    const negocio = profile.nombre || "Mi negocio";
    const lines = [
      `POMELLI STUDIO PRO — ${negocio}`,
      `Web: ${profile.websiteUrl || "—"}`,
      `Giro: ${profile.giro || "—"}`,
      `Slogan: ${profile.slogan || "—"}`,
      `Paleta: ${profile.coloresHex}`,
      `WhatsApp: ${profile.whatsapp || "—"}`,
      "",
      "PRODUCTOS:",
      ...products
        .filter((p) => p.nombre)
        .map((p, i) => `${i + 1}. ${p.nombre} — $${p.precio} — ${p.descripcion}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pomelli-studio-pro.txt";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Resumen TXT descargado");
  };

  const exportJson = () => {
    const record: StudioRecord = {
      profile,
      products,
      checks,
      updatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(record, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pomelli-studio-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Respaldo JSON descargado");
  };

  const importJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<StudioRecord>;
      const nextP = { ...EMPTY_PROFILE, ...(parsed.profile || {}) };
      const nextProds =
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : makeEmptyProducts();
      const nextChecks = parsed.checks || EMPTY_CHECKS;
      setProfile(nextP);
      setProducts(nextProds);
      setChecks(nextChecks);
      saveAll(nextP, nextProds, nextChecks);
      showToast("Estudio restaurado desde JSON ✓");
    } catch {
      showToast("El archivo JSON no es válido.");
    }
  };

  const progress = useMemo(() => {
    let total = 0;
    let done = 0;
    const add = (v: boolean) => {
      total++;
      if (v) done++;
    };
    add(!!profile.nombre);
    add(!!profile.giro);
    add(!!profile.producto);
    add(!!profile.whatsapp);
    add(!!profile.slogan);
    products.slice(0, 5).forEach((p) => add(!!p.nombre && !!p.precio));
    checks.branding.forEach(add);
    checks.fotos.forEach(add);
    checks.final.forEach(add);
    return total ? Math.round((done / total) * 100) : 0;
  }, [profile, products, checks]);

  const tabs = [
    { id: "dna", label: "Business DNA", icon: Store },
    { id: "photoshoot", label: "Photoshoot", icon: Camera },
    { id: "campanas", label: "Campañas", icon: Megaphone },
    { id: "animate", label: "Animate", icon: Clapperboard },
    { id: "catalogo", label: "Catálogo", icon: BookOpen },
    { id: "panel", label: "Mi Panel", icon: LayoutDashboard },
  ];

  const tutorials: Record<string, { title: string; steps: string[] }> = {
    dna: {
      title: "Business DNA en 30 segundos",
      steps: [
        "Pega tu enlace web para autocompletar o escribe tu nombre y giro.",
        "Elige tu paleta de colores, tono de voz y sube tu logo.",
        "Pulsa Guardar Business DNA.",
      ],
    },
    photoshoot: {
      title: "Photoshoot en 30 segundos",
      steps: [
        "Elige tu producto y sube una foto (o usa la vista previa).",
        "Selecciona plantilla (Studio, Lifestyle, Macro o Editorial) y fondo.",
        "Descarga tu imagen PNG lista para publicar.",
      ],
    },
    campanas: {
      title: "Campañas en 30 segundos",
      steps: [
        "Elige producto y objetivo (Lanzamiento, Promo, etc.).",
        "Pulsa 'Ajustar diseño' para cambiar la composición visual.",
        "Descarga la imagen y copia el texto para Instagram, TikTok o WhatsApp.",
      ],
    },
    animate: {
      title: "Animate en 30 segundos",
      steps: [
        "Elige formato 9:16 (Reels/TikTok) o 1:1.",
        "Selecciona un estilo de animación (Zoom, Parallax, Pulso, Entrada).",
        "Pulsa Exportar Video para descargar el clip WebM.",
      ],
    },
    catalogo: {
      title: "Catálogo en 30 segundos",
      steps: [
        "Agrega tus productos con precio, foto y descripción.",
        "Revisa la vista previa web con botones de pedido por WhatsApp.",
        "Descarga tu Catálogo Web (.html) o compártelo por WhatsApp.",
      ],
    },
    panel: {
      title: "Tu panel en 30 segundos",
      steps: [
        "Revisa tu progreso % y completa el checklist.",
        "Copia la plantilla de email o descarga tu respaldo JSON.",
        "Cuando llegues a 100%, ¡a vender!",
      ],
    },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--cream)] flex items-center justify-center p-6 text-center">
        <div>
          <p className="font-display text-[28px]">Pomelli Studio Pro</p>
          <p className="text-[var(--muted)] mt-2">Preparando tu estudio…</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ minHeight: "100vh", background: "var(--cream)" }}
      className="overflow-x-clip"
    >
      <header className="sticky top-0 z-30 bg-[var(--cream)]/95 backdrop-blur border-b border-[var(--line)]">
        <div className="max-w-[780px] mx-auto px-4 pt-3 pb-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[var(--terracotta)] text-white flex items-center justify-center font-display text-[22px]">
                P
              </div>
              <div>
                <p className="font-display font-bold leading-none text-[19px]">
                  Pomelli Studio Pro
                </p>
                <p className="text-[12px] text-[var(--muted)]">
                  Business DNA · Photoshoot · Campañas · Animate
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowTutorial(tab)}
              className="shrink-0 text-[13px] font-bold px-3 py-2 rounded-full bg-[var(--green-soft)] text-[var(--green)] flex items-center gap-1"
            >
              <Lightbulb size={15} /> Ayuda
            </button>
          </div>

          <nav
            className="tab-scroll flex gap-2 overflow-x-auto py-3 -mx-1 px-1"
            aria-label="Pestañas"
          >
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-[14px] font-bold ${
                    active
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "bg-[var(--surface)] border border-[var(--line)]"
                  }`}
                >
                  <Icon size={16} />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-[780px] mx-auto px-4 pb-12 pt-3">
        {tab === "dna" && (
          <BusinessDnaTab
            profile={profile}
            setProfile={setProfile}
            checks={checks.branding}
            onToggleCheck={(i) => {
              const n = {
                ...checks,
                branding: checks.branding.map((v, j) => (j === i ? !v : v)),
              };
              setChecks(n);
              saveAll(profile, products, n);
            }}
            onSave={() => saveAll()}
            saving={saving}
            saveMsg={saveMsg}
            onNext={() => setTab("photoshoot")}
            onCopy={copyText}
            onToast={showToast}
          />
        )}

        {tab === "photoshoot" && (
          <PhotoshootTab
            profile={profile}
            setProfile={setProfile}
            products={products}
            setProducts={setProducts}
            checks={checks.fotos}
            onToggleCheck={(i) => {
              const n = {
                ...checks,
                fotos: checks.fotos.map((v, j) => (j === i ? !v : v)),
              };
              setChecks(n);
              saveAll(profile, products, n);
            }}
            onCopy={copyText}
            onToast={showToast}
          />
        )}

        {tab === "campanas" && (
          <CampaignsTab
            profile={profile}
            products={products}
            onCopy={copyText}
            onToast={showToast}
          />
        )}

        {tab === "animate" && (
          <AnimateTab
            profile={profile}
            setProfile={setProfile}
            products={products}
            onCopy={copyText}
            onToast={showToast}
          />
        )}

        {tab === "catalogo" && (
          <CatalogTab
            profile={profile}
            products={products}
            setProducts={setProducts}
            onSave={() => saveAll()}
            saving={saving}
            saveMsg={saveMsg}
            onCopy={copyText}
            onToast={showToast}
          />
        )}

        {tab === "panel" && (
          <PanelTab
            profile={profile}
            products={products}
            checks={checks}
            progress={progress}
            onToggleFinalCheck={(i) => {
              const n = {
                ...checks,
                final: checks.final.map((v, j) => (j === i ? !v : v)),
              };
              setChecks(n);
              saveAll(profile, products, n);
            }}
            onCopy={copyText}
            onDownloadTxt={downloadTxt}
            onExportJson={exportJson}
            onImportJson={importJson}
            onRequestExample={() => setShowExampleConfirm(true)}
            onRequestClear={() => setShowClearConfirm(true)}
          />
        )}

        <footer className="mt-10 text-center space-y-1.5">
          <p className="font-display text-[20px] leading-tight">
            No necesitas ser experta en tecnología,<br />solo en tu negocio.
          </p>
          <p className="text-[12px] text-[var(--muted)]">
            Pomelli Studio Pro · Guardado automático local en tu navegador.
          </p>
        </footer>
      </main>

      {toast && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-6 z-[60] bg-[var(--ink)] text-[var(--paper)] px-5 py-3.5 rounded-full font-bold shadow-2xl flex items-center gap-2 whitespace-nowrap"
        >
          <Check size={18} /> {toast}
        </div>
      )}

      {showTutorial && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
          <div className="min-h-full flex items-center justify-center">
            <div className="w-full max-w-md rounded-[24px] bg-[var(--surface)] p-6 card-shadow">
              <div className="flex justify-between items-start">
                <h3 className="font-display text-[22px] leading-tight">
                  {tutorials[showTutorial]?.title}
                </h3>
                <button
                  type="button"
                  aria-label="Cerrar tutorial"
                  onClick={() => setShowTutorial(null)}
                  className="p-2 rounded-full bg-[var(--cream)]"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {tutorials[showTutorial]?.steps.map((s, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="w-8 h-8 shrink-0 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center font-bold">
                      {i + 1}
                    </span>
                    <p className="pt-1 leading-snug">{s}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowTutorial(null)}
                className="mt-6 w-full py-4 rounded-2xl bg-[var(--terracotta)] text-white font-bold text-[17px]"
              >
                ¡Entendido!
              </button>
            </div>
          </div>
        </div>
      )}

      {showExampleConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
          <div className="min-h-full flex items-center justify-center">
            <div className="w-full max-w-md bg-[var(--surface)] rounded-[24px] p-6">
              <h3 className="font-display text-[22px]">
                ¿Cargar el ejemplo Bella Estética?
              </h3>
              <p className="mt-2 text-[15px] text-[var(--muted)] leading-snug">
                Esto reemplazará tus datos actuales con el ejemplo completo para que veas el flujo.
              </p>
              <div className="grid grid-cols-2 gap-2 mt-5">
                <button
                  type="button"
                  onClick={() => setShowExampleConfirm(false)}
                  className="py-3.5 rounded-xl border-2 border-[var(--ink)] font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={loadExample}
                  className="py-3.5 rounded-xl bg-[var(--terracotta)] text-white font-bold"
                >
                  Sí, cargar ejemplo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showClearConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
          <div className="min-h-full flex items-center justify-center">
            <div className="w-full max-w-md bg-[var(--surface)] rounded-[24px] p-6">
              <h3 className="font-display text-[22px]">¿Limpiar y empezar de cero?</h3>
              <p className="mt-2 text-[15px] text-[var(--muted)] leading-snug">
                Se borrarán tu negocio, productos y checklists guardados.
              </p>
              <div className="grid grid-cols-2 gap-2 mt-5">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="py-3.5 rounded-xl border-2 border-[var(--ink)] font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="py-3.5 rounded-xl bg-red-600 text-white font-bold"
                >
                  Sí, limpiar todo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

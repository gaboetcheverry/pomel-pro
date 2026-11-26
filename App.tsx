import React, { useEffect, useMemo, useState } from "react";
import { Sparkles, Copy, ExternalLink, Check, Store, Palette, Camera, Clapperboard, BookOpen, LayoutDashboard, Phone, Heart, Wand2, Share2, Download, RotateCcw, Eye, ChevronRight, X, Lightbulb, Music2, Clock3, Star } from "lucide-react";

type Product = { nombre: string; precio: string; descripcion: string };
type Profile = { nombre: string; giro: string; giroLibre: string; producto: string; p1: string; p2: string; p3: string; paleta: number; whatsapp: string; slogan: string; tipografia: string; coloresHex: string; logoElegido: string; videoFinal: string };
type Checks = { branding: boolean[]; fotos: boolean[]; final: boolean[] };

const PALETTES = [
  { name: "Terracota & Crema", colors: ["#C65D3B", "#FFF8EE", "#2F5D4A", "#D9A441"], hex: "#C65D3B, #FFF8EE, #2F5D4A, #D9A441" },
  { name: "Verde Oliva & Arena", colors: ["#2F5D4A", "#EDE6D6", "#C65D3B", "#F2C94C"], hex: "#2F5D4A, #EDE6D6, #C65D3B, #F2C94C" },
  { name: "Rosa & Dorado", colors: ["#E8A0A0", "#FFF6F0", "#7A3B2E", "#C9A24B"], hex: "#E8A0A0, #FFF6F0, #7A3B2E, #C9A24B" },
  { name: "Café & Miel", colors: ["#6B3F2A", "#FFF3D9", "#2F5D4A", "#E8A94A"], hex: "#6B3F2A, #FFF3D9, #2F5D4A, #E8A94A" },
  { name: "Azul Mar & Arena", colors: ["#1F4A5A", "#FFF8EE", "#E67E5A", "#EAC27A"], hex: "#1F4A5A, #FFF8EE, #E67E5A, #EAC27A" },
  { name: "Lila & Crema", colors: ["#7A5A8A", "#FBF3FF", "#2F5D4A", "#E9B44C"], hex: "#7A5A8A, #FBF3FF, #2F5D4A, #E9B44C" },
];

const GIRO_GROUPS: { cat: string; items: string[] }[] = [
  { cat: "Alimentos", items: ["Bolis / Helados", "Postres", "Antojitos / Tacos", "Hamburguesas", "Saludable / Vegano", "Cafetería", "Bar / Micheladas", "Mermeladas / Salsas", "Carnicería", "Quesos / Lácteos", "Panadería"] },
  { cat: "Belleza", items: ["Cosméticos", "Skincare / Jabones artesanales", "Estética / Barbería", "Spa / Masajes"] },
  { cat: "Moda", items: ["Ropa / Boutique", "Tenis / Calzado", "Bolsas / Bisutería", "Ropa bebé"] },
  { cat: "Hogar y Artesanal", items: ["Artesanía / Talavera / Barro", "Velas / Aromas", "Plantas / Vivero", "Muebles / Carpintería", "Arte / Pintura", "Tejidos / Crochet"] },
  { cat: "Servicios", items: ["Cursos / Talleres", "Servicios técnicos", "Foto / Video", "Gym / Fitness", "Veterinaria / Mascotas"] },
  { cat: "Otro", items: ["Otro giro — describir en 1 frase"] },
];

const EMPTY_PROFILE: Profile = { nombre: "", giro: "", giroLibre: "", producto: "", p1: "", p2: "", p3: "", paleta: 0, whatsapp: "", slogan: "", tipografia: "Fraunces para títulos + DM Sans para textos", coloresHex: "#C65D3B, #FFF8EE, #2F5D4A, #D9A441", logoElegido: "", videoFinal: "Pídelo hoy por WhatsApp. Hecho con cariño, para ti." };
const EMPTY_PRODUCTS: Product[] = Array.from({ length: 5 }, () => ({ nombre: "", precio: "", descripcion: "" }));
const EMPTY_CHECKS: Checks = { branding: [false, false, false, false], fotos: [false, false, false, false], final: [false, false, false, false, false] };

const BELLA_PROFILE: Profile = { nombre: "Bella Estética", giro: "Estética / Barbería", giroLibre: "", producto: "Facial Hidratante Bella Glow", p1: "natural", p2: "cercana", p3: "elegante", paleta: 2, whatsapp: "5215500000000", slogan: "Tu piel, en su mejor versión.", tipografia: "Fraunces para títulos + DM Sans para textos", coloresHex: "#E8A0A0, #FFF6F0, #7A3B2E, #C9A24B", logoElegido: "Opción 2 — Monograma B con hoja dorada", videoFinal: "Reserva tu facial hoy por WhatsApp. Bella Estética te espera." };
const BELLA_PRODUCTS: Product[] = [
  { nombre: "Facial Hidratante Bella Glow", precio: "450", descripcion: "Limpieza profunda, mascarilla hidratante y masaje relajante de 50 min." },
  { nombre: "Corte + Peinado", precio: "320", descripcion: "Corte personalizado, lavado y peinado para el día a día o evento." },
  { nombre: "Manicura Spa", precio: "280", descripcion: "Cuidado de manos, exfoliación suave y esmalte de larga duración." },
  { nombre: "Depilación con Cera", precio: "250", descripcion: "Piel suave por más tiempo, con productos calmantes y naturales." },
  { nombre: "Kit Skincare Bella", precio: "590", descripcion: "Limpiador, tónico y crema hidratante para tu rutina en casa." },
];

async function api(action: string, args: any) {
  const res = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, args }) });
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(json.error || "No se pudo guardar. Inténtalo de nuevo.");
  return json.data;
}

function visualFor(giro: string) {
  const g = giro.toLowerCase();
  if (g.includes("bolis") || g.includes("helado")) return { escena: "mesa de madera clara, bolis de fruta con hielo escarchado, colores frescos y gotas de agua", detalle: "textura cremosa, fruta real y brillo frío", fondo: "fondo crema con luz de mañana" };
  if (g.includes("postre") || g.includes("panader")) return { escena: "mesa de madera con postre recién hecho, migas y fruta, vapor suave", detalle: "capas, glaseado brillante y textura esponjosa", fondo: "fondo crema cálido" };
  if (g.includes("taco") || g.includes("antojito") || g.includes("hamburguesa")) return { escena: "tabla de madera rústica, plato humeante, limones y salsa al lado", detalle: "textura jugosa, queso derretido y colores vivos", fondo: "fondo terracota suave" };
  if (g.includes("saludable") || g.includes("vegano")) return { escena: "mesa clara con bowl verde, hojas frescas, semillas y luz natural", detalle: "frescura, color verde intenso y textura crujiente", fondo: "fondo verde muy claro" };
  if (g.includes("café") || g.includes("cafeter")) return { escena: "taza de cerámica sobre mesa de madera, granos de café y luz cálida", detalle: "espuma cremosa, vapor y textura artesanal", fondo: "fondo beige cálido" };
  if (g.includes("bar") || g.includes("michelada")) return { escena: "vaso escarchado sobre barra de madera, rodajas de limón y hielo", detalle: "burbujas, escarcha y color intenso", fondo: "fondo atardecer cálido" };
  if (g.includes("mermelada") || g.includes("salsa")) return { escena: "frascos de vidrio sobre mantel de lino, fruta fresca al lado", detalle: "brillo de la mermelada, etiquetas limpias y fruta real", fondo: "fondo crema" };
  if (g.includes("carnicer") || g.includes("queso")) return { escena: "tabla de madera con cortes frescos y hierbas, luz de mercado", detalle: "textura fresca, marmoleo y corte preciso", fondo: "fondo neutro cálido" };
  if (g.includes("cosmético") || g.includes("skincare") || g.includes("jabón")) return { escena: "frascos minimalistas sobre piedra clara, pétalos y luz suave", detalle: "textura cremosa, gotas de serum y acabado clean", fondo: "fondo piedra clean" };
  if (g.includes("estética") || g.includes("barber") || g.includes("spa") || g.includes("masaje")) return { escena: "cabina luminosa, toallas blancas dobladas, velas y plantas", detalle: "piel luminosa, calma y detalle cuidado", fondo: "fondo beige sereno" };
  if (g.includes("ropa") || g.includes("boutique") || g.includes("bebé")) return { escena: "perchero de roble con prendas en tonos crema y terracota, luz de boutique", detalle: "caída de la tela, costura y textura suave", fondo: "fondo crema de boutique" };
  if (g.includes("tenis") || g.includes("calzado")) return { escena: "par de tenis sobre pedestal de madera, luz de escaparate", detalle: "textura, suela y costuras nítidas", fondo: "fondo crema" };
  if (g.includes("bolsa") || g.includes("bisuter")) return { escena: "bolso sobre pedestal de piedra, joyas delicadas y luz dorada", detalle: "brillo suave, herrajes dorados y textura de piel", fondo: "fondo beige dorado" };
  if (g.includes("artesan") || g.includes("talavera") || g.includes("barro")) return { escena: "manos de artesano moldeando barro, piezas de talavera al fondo", detalle: "manos con barro, pinceladas y textura hecha a mano", fondo: "fondo beige artesanal" };
  if (g.includes("vela") || g.includes("aroma")) return { escena: "velas en frascos ámbar sobre bandeja de piedra, llama suave", detalle: "cera, mecha y luz cálida", fondo: "fondo beige" };
  if (g.includes("planta") || g.includes("vivero")) return { escena: "macetas de barro con plantas verdes, luz de invernadero", detalle: "hojas vivas, tierra y textura natural", fondo: "fondo verde claro" };
  if (g.includes("mueble") || g.includes("carpinter")) return { escena: "taller luminoso, madera de roble, virutas y herramientas ordenadas", detalle: "veta de madera, manos lijando y acabado mate", fondo: "fondo madera clara" };
  if (g.includes("arte") || g.includes("pintura")) return { escena: "lienzo sobre caballete, pinceles y manchas de color ordenadas", detalle: "pinceladas, pigmento y textura de lienzo", fondo: "fondo estudio crema" };
  if (g.includes("tejido") || g.includes("crochet")) return { escena: "manos tejiendo con hilo terracota, ovillos y pieza a medio hacer", detalle: "punto tejido, hilo suave y manos en proceso", fondo: "fondo beige" };
  if (g.includes("curso") || g.includes("taller")) return { escena: "mesa de taller con materiales ordenados, manos aprendiendo", detalle: "proceso, materiales y sonrisas concentradas", fondo: "fondo crema" };
  if (g.includes("técnico")) return { escena: "mesa de trabajo ordenada, herramientas y equipo reparado", detalle: "detalle técnico, manos expertas y orden", fondo: "fondo neutro" };
  if (g.includes("foto") || g.includes("video")) return { escena: "cámara sobre trípode, luz suave y fondo de estudio", detalle: "lente, luz y momento capturado", fondo: "fondo estudio" };
  if (g.includes("gym") || g.includes("fitness")) return { escena: "espacio luminoso, mancuernas ordenadas y toalla doblada", detalle: "energía, movimiento y fuerza", fondo: "fondo claro" };
  if (g.includes("veterinaria") || g.includes("mascota")) return { escena: "mascota feliz en consultorio luminoso, manos acariciando", detalle: "ternura, cuidado y pelaje suave", fondo: "fondo crema" };
  return { escena: "mesa de madera clara con tu producto estrella al centro, luz natural suave", detalle: "detalle cuidado, textura real y acabado artesanal", fondo: "fondo crema cálido" };
}

export default function App() {
  const [tab, setTab] = useState("inicio");
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [products, setProducts] = useState<Product[]>(EMPTY_PRODUCTS);
  const [checks, setChecks] = useState<Checks>(EMPTY_CHECKS);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [toast, setToast] = useState("");
  const [showTutorial, setShowTutorial] = useState<string | null>(null);
  const [showExampleConfirm, setShowExampleConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [formato, setFormato] = useState<"1:1" | "9:16">("9:16");
  const [previewOpen, setPreviewOpen] = useState(false);

  const giroLabel = profile.giro === "Otro giro — describir en 1 frase" && profile.giroLibre ? profile.giroLibre : profile.giro || "tu negocio";
  const keywords = [profile.p1, profile.p2, profile.p3].filter(Boolean).join(", ") || "cercano, hecho con cariño, de calidad";
  const paleta = PALETTES[profile.paleta] || PALETTES[0];
  const vis = visualFor(giroLabel);
  const negocio = profile.nombre || "Mi negocio";
  const estrella = profile.producto || "tu producto estrella";

  useEffect(() => {
    (async () => {
      try {
        const data = await api("records.list", { collection: "pomelli_studio" });
        const rec = data?.records?.[0];
        if (rec?.value) {
          const v = rec.value;
          if (v.profile) setProfile({ ...EMPTY_PROFILE, ...v.profile });
          if (Array.isArray(v.products)) setProducts([...v.products, ...EMPTY_PRODUCTS].slice(0, 5));
          if (v.checks) setChecks({ ...EMPTY_CHECKS, ...v.checks, branding: [...(v.checks.branding || []), ...EMPTY_CHECKS.branding].slice(0, 4), fotos: [...(v.checks.fotos || []), ...EMPTY_CHECKS.fotos].slice(0, 4), final: [...(v.checks.final || []), ...EMPTY_CHECKS.final].slice(0, 5) });
          setRecordId(rec.id);
        }
      } catch { setSaveMsg("Estás en vista previa: tus cambios se guardarán al publicar el estudio."); }
      setLoading(false);
    })();
  }, []);

  const showToast = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2200); };

  const copyText = (text: string) => {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); showToast("¡Copiado!"); } catch { showToast("Selecciona el texto y cópialo manualmente."); }
    document.body.removeChild(ta);
  };

  const saveAll = async (nextProfile = profile, nextProducts = products, nextChecks = checks) => {
    setSaving(true); setSaveMsg("");
    const value = { profile: nextProfile, products: nextProducts, checks: nextChecks, updatedAt: new Date().toISOString() };
    try {
      if (recordId) { await api("records.replace", { collection: "pomelli_studio", id: recordId, value }); }
      else { const created = await api("records.create", { collection: "pomelli_studio", value, idempotency_key: `pomelli-${Date.now()}` }); if (created?.id) setRecordId(created.id); }
      setSaveMsg("✓ Guardado en tu estudio.");
    } catch (e) { setSaveMsg(e instanceof Error ? e.message : "No se pudo guardar."); }
    setSaving(false);
  };

  const loadExample = async () => {
    setProfile(BELLA_PROFILE); setProducts(BELLA_PRODUCTS); setChecks({ branding: [true, true, false, false], fotos: [true, false, false, false], final: [true, false, false, false, false] });
    setShowExampleConfirm(false); setTab("panel");
    await saveAll(BELLA_PROFILE, BELLA_PRODUCTS, { branding: [true, true, false, false], fotos: [true, false, false, false], final: [true, false, false, false, false] });
    showToast("Ejemplo Bella Estética cargado");
  };
  const clearAll = async () => {
    try { if (recordId) await api("records.delete", { collection: "pomelli_studio", id: recordId }); } catch {}
    setProfile(EMPTY_PROFILE); setProducts(EMPTY_PRODUCTS); setChecks(EMPTY_CHECKS); setRecordId(null); setShowClearConfirm(false); setTab("inicio"); showToast("Estudio limpio. Empieza de cero.");
  };

  const brandingPrompt = `Actúa como directora de marca premium para pequeños negocios. Crea el branding completo para "${negocio}", un negocio de ${giroLabel}.

Producto estrella: ${estrella}.
Palabras clave: ${keywords}.
Paleta: ${paleta.hex}. Estilo cálido, premium, cercano, en español.

Entrega:
1) Un logo: descripción visual lista para generar imagen (sin texto difícil de leer), con símbolo, colores y fondo crema.
2) 3 opciones de slogan corto.
3) Tipografías recomendadas (1 para títulos, 1 para textos).
4) Paleta con códigos HEX y cómo usar cada color.
5) 3 ideas de foto de perfil y portada para WhatsApp / Instagram.
Todo en tono amable, claro y sin palabras técnicas.`;

  const photoPrompts = [
    `Foto de producto profesional para "${negocio}", estilo minimalista, formato 1:1. ${estrella} al centro sobre un plinto minimalista blanco. ${vis.escena}. ${vis.fondo}. Luz suave de ventana, sombras suaves, colores ${paleta.hex}. Palabras clave: ${keywords}. Sin texto, sin marcas, ultra realista.`,
    `Foto lifestyle vertical 9:16 para Reels de "${negocio}". ${estrella} en uso real, manos de una persona, ambiente cálido y cotidiano. ${vis.escena}. Luz natural dorada, sensación cercana y aspiracional. Colores ${paleta.hex}. Sin texto.`,
    `Foto macro de textura para "${negocio}", formato 1:1. Primer plano extremo de ${estrella} mostrando ${vis.detalle}. Fondo desenfocado, luz lateral suave, detalle nítido, colores ${paleta.hex}. Sin texto, fotografía comercial premium.`,
    `Foto de proceso artesano para "${negocio}", formato 4:5. Manos trabajando en ${estrella} paso a paso, herramientas y materiales ordenados. ${vis.escena}. Historia de "hecho a mano con cariño". Luz cálida, colores ${paleta.hex}. Sin texto.`,
  ];

  const videoScript = {
    b1: `0–5s · Gancho: muestra ${estrella} en primer plano. Texto en pantalla: “¿Ya viste esto?” Sonido: música alegre que sube.`,
    b2: `5–10s · Prueba: gira el producto, muestra ${vis.detalle.toLowerCase()}. Texto: “Hecho con cariño en ${negocio}”.`,
    b3: `10–15s · Cierre: sonríe a cámara, muestra el producto terminado. Texto final: “${profile.videoFinal}”`,
  };
  const videoPrompts = [
    `Video de 10 segundos, vertical 9:16, para "${negocio}". Primer plano de ${estrella}, cámara lenta suave, ${vis.escena}. Luz cálida, colores ${paleta.hex}. Movimiento suave, sin texto, música alegre.`,
    `Video de 10 segundos, estilo detrás de cámaras, para "${negocio}". Manos preparando ${estrella} paso a paso, ${vis.detalle.toLowerCase()}. Toma cercana, luz natural, ritmo rápido y alegre. Sin texto.`,
    `Video de 10 segundos, estilo testimonio, para "${negocio}". Persona feliz recibiendo ${estrella}, sonrisa real, ambiente cálido. ${vis.fondo}. Cierre con el producto al centro. Sin texto.`,
  ];
  const gammaPrompt = `Crea un catálogo web premium en español para "${negocio}" (${giroLabel}). Paleta: ${paleta.hex}. Palabras clave: ${keywords}. Slogan: "${profile.slogan || "Hecho con cariño, para ti."}". Incluye portada con el producto estrella "${estrella}", una página por producto con foto, precio y botón de WhatsApp, y página final con WhatsApp ${profile.whatsapp || "[tu WhatsApp]"}. Estilo cálido, letra grande, botones grandes, fotos luminosas. Productos:\n${products.map((p, i) => `${i + 1}. ${p.nombre || `Producto ${i + 1}`} — $${p.precio || "—"} — ${p.descripcion || "Descripción pendiente"}`).join("\n")}`;

  const emailText = `Asunto: ${negocio} — ${estrella} ya está aquí 💛\n\nHola,\nSoy de ${negocio}. Quería contarte que nuestro producto estrella es ${estrella}.\n${profile.slogan || "Hecho con cariño, para ti."}\n\nPuedes ver el catálogo y pedir por WhatsApp: ${profile.whatsapp ? `https://wa.me/${profile.whatsapp}` : "[tu WhatsApp]"}\n\nGracias por apoyar a un negocio local.\n— ${negocio}`;

  const waLink = (p: Product) => `https://wa.me/${profile.whatsapp || ""}?text=${encodeURIComponent(`Hola ${negocio}, quiero pedir: ${p.nombre || "tu producto estrella"} ($${p.precio || "—"}). ¿Me ayudas con mi pedido?`)}`;
  const catalogText = `${negocio.toUpperCase()} — CATÁLOGO\n${giroLabel}\n${profile.slogan}\n\n${products.map((p, i) => `${i + 1}. ${p.nombre} — $${p.precio}\n   ${p.descripcion}\n   Pedir: ${waLink(p)}`).join("\n\n")}\n\nWhatsApp: https://wa.me/${profile.whatsapp}`;

  const downloadTxt = () => {
    const blob = new Blob([`POMELLI STUDIO PRO — ${negocio}\n\nBRANDING\n${brandingPrompt}\n\nFOTOS\n${photoPrompts.join("\n\n")}\n\nVIDEO — GUION 15s\n${videoScript.b1}\n${videoScript.b2}\n${videoScript.b3}\n\nCATÁLOGO\n${catalogText}\n\nEMAIL\n${emailText}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "pomelli-studio-pro.txt"; a.click(); URL.revokeObjectURL(url); showToast("Archivo descargado");
  };

  const progress = useMemo(() => {
    let total = 0, done = 0;
    const add = (v: boolean) => { total++; if (v) done++; };
    add(!!profile.nombre); add(!!profile.giro); add(!!profile.producto); add(!!profile.whatsapp); add(!!profile.slogan);
    products.forEach(p => add(!!p.nombre && !!p.precio));
    checks.branding.forEach(add); checks.fotos.forEach(add); checks.final.forEach(add);
    return total ? Math.round((done / total) * 100) : 0;
  }, [profile, products, checks]);

  const tabs = [
    { id: "inicio", label: "Mi Negocio", icon: Store },
    { id: "branding", label: "Branding", icon: Palette },
    { id: "fotos", label: "Fotos", icon: Camera },
    { id: "videos", label: "Videos", icon: Clapperboard },
    { id: "catalogo", label: "Catálogo", icon: BookOpen },
    { id: "panel", label: "Mi Panel", icon: LayoutDashboard },
  ];

  const tutorials: Record<string, { title: string; steps: string[] }> = {
    inicio: { title: "Tu negocio en 30 segundos", steps: ["Escribe el nombre y elige tu giro.", "Elige tu producto estrella y 3 palabras que te describan.", "Elige paleta y WhatsApp. Pulsa Guardar."] },
    branding: { title: "Branding en 30 segundos", steps: ["Copia el prompt maestro.", "Pégalo en Meta AI y pide tu logo.", "Elige slogan y colores. Marca tu checklist."] },
    fotos: { title: "Fotos en 30 segundos", steps: ["Copia la Foto 1.", "Genérala en Meta AI.", "Repite con las otras 3 y marca el checklist."] },
    videos: { title: "Video en 30 segundos", steps: ["Lee el guion 0–15s en voz alta.", "Graba con tu celular en luz natural.", "Edita tu texto final y publícalo."] },
    catalogo: { title: "Catálogo en 30 segundos", steps: ["Completa tus 5 productos.", "Copia el prompt para Gamma.", "Comparte tu catálogo por WhatsApp."] },
    panel: { title: "Tu panel en 30 segundos", steps: ["Revisa tu progreso %.", "Marca lo que ya terminaste.", "Cuando llegues a 100%, ¡a vender!"] },
  };

  const Tutorial = () => showTutorial ? (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4 pt-[max(1rem,var(--safe-area-inset-top))]">
      <div className="min-h-full flex items-center justify-center"><div className="w-full max-w-md rounded-[24px] bg-[var(--surface)] p-6 card-shadow">
        <div className="flex justify-between items-start"><h3 className="font-display text-[22px] leading-tight">{tutorials[showTutorial]?.title}</h3><button aria-label="Cerrar tutorial" onClick={() => setShowTutorial(null)} className="p-2 rounded-full bg-[var(--cream)]"><X size={18} /></button></div>
        <div className="mt-4 space-y-3">{tutorials[showTutorial]?.steps.map((s, i) => <div key={i} className="flex gap-3"><span className="w-8 h-8 shrink-0 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center font-bold">{i + 1}</span><p className="pt-1 leading-snug">{s}</p></div>)}</div>
        <button onClick={() => setShowTutorial(null)} className="mt-6 w-full py-4 rounded-2xl bg-[var(--terracotta)] text-white font-bold text-[17px]">¡Entendido!</button>
      </div></div>
    </div>
  ) : null;

  const PromptCard = ({ title, text, badge }: { title: string; text: string; badge?: string }) => (
    <article className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-4 card-shadow">
      <div className="flex items-start justify-between gap-2"><div><p className="text-[12px] font-bold tracking-widest text-[var(--terracotta)] uppercase">{badge || "Prompt listo"}</p><h3 className="font-display text-[19px] leading-tight mt-1 [overflow-wrap:anywhere]">{title}</h3></div><span className="chip bg-[var(--green-soft)] text-[var(--green)] shrink-0">Meta AI</span></div>
      <p className="prompt-box mt-3 text-[15px] text-[var(--muted)] bg-[var(--cream)] rounded-2xl p-3">{text}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={() => copyText(text)} className="py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"><Copy size={17} /> Copiar</button>
        <a href="https://meta.ai" target="_blank" rel="noopener" onClick={() => copyText(text)} className="py-3.5 rounded-xl bg-[var(--terracotta)] text-white font-bold flex items-center justify-center gap-2 text-center">Generar aquí <ExternalLink size={16} /></a>
      </div>
      <p className="text-center text-[12px] text-[var(--muted)] mt-2">Se copia el prompt y se abre Meta AI en una pestaña nueva.</p>
    </article>
  );

  const Checklist = ({ items, values, onToggle, title }: { items: string[]; values: boolean[]; onToggle: (i: number) => void; title: string }) => (
    <section className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4"><h3 className="font-display text-[19px]">{title}</h3><div className="mt-3 space-y-2">{items.map((it, i) => (
      <label key={i} className="flex items-center gap-3 rounded-2xl bg-[var(--cream)] p-3 cursor-pointer"><input type="checkbox" checked={!!values[i]} onChange={() => onToggle(i)} className="!w-6 !h-6 !p-0 accent-[#C65D3B] shrink-0" /><span className="text-[15px] leading-snug [overflow-wrap:anywhere]">{it}</span></label>
    ))}</div></section>
  );

  if (loading) return <div className="min-h-screen bg-[var(--cream)] flex items-center justify-center p-6 text-center"><div><p className="font-display text-[28px]">Pomelli Studio Pro</p><p className="text-[var(--muted)] mt-2">Preparando tu estudio…</p></div></div>;

  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100vh", background: "var(--cream)" }} className="overflow-x-clip">
      <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-30 bg-[var(--cream)]/95 backdrop-blur border-b border-[var(--line)]">
        <div className="max-w-[760px] mx-auto px-4 pt-3 pb-2">
          <div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2.5"><div className="w-10 h-10 rounded-2xl bg-[var(--terracotta)] text-white flex items-center justify-center font-display text-[22px]">P</div><div><p className="font-display font-bold leading-none text-[19px]">Pomelli Studio Pro</p><p className="text-[12px] text-[var(--muted)]">Tu negocio, con IA. Sin tecnicismos.</p></div></div><button onClick={() => setShowTutorial(tab)} className="shrink-0 text-[13px] font-bold px-3 py-2 rounded-full bg-[var(--green-soft)] text-[var(--green)] flex items-center gap-1"><Lightbulb size={15} /> Tutorial 30s</button></div>
          <p className="mt-2.5 text-[13px] leading-snug bg-[var(--blush)] rounded-xl px-3 py-2 text-center font-medium">“No necesitas ser experta en tecnología, solo en tu negocio. La IA hace el resto.”</p>
          <nav className="tab-scroll flex gap-2 overflow-x-auto py-3 -mx-1 px-1" aria-label="Pestañas">
            {tabs.map(t => { const Icon = t.icon; const active = tab === t.id; return <button key={t.id} onClick={() => setTab(t.id)} className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-[14px] font-bold ${active ? "bg-[var(--ink)] text-[var(--paper)]" : "bg-[var(--surface)] border border-[var(--line)]"}`}><Icon size={16} />{t.label}</button>; })}
          </nav>
        </div>
      </header>

      <main className="max-w-[760px] mx-auto px-4 pb-10 pt-4">
        <p className="text-center text-[12px] font-bold tracking-widest uppercase text-[var(--green)]">Todo se genera aquí contigo en Meta AI · No necesitas Pomelli</p>

        {tab === "inicio" && (
          <div className="space-y-5 mt-4">
            <section className="rounded-[28px] overflow-hidden bg-[var(--terracotta)] text-white p-6 card-shadow">
              <span className="chip bg-white/20">Empieza aquí · Paso 1</span><h1 className="font-display text-[clamp(32px,9vw,48px)] leading-[0.95] mt-3">Cuéntame de<br />tu negocio.</h1><p className="mt-3 text-white/90 text-[16px] leading-snug">En 2 minutos tendrás prompts hechos a tu medida. Sin cuentas raras, sin palabras difíciles.</p>
              <div className="mt-4 flex gap-2 flex-wrap">{["Nombre", "Giro", "Producto estrella"].map(x => <span key={x} className="chip bg-white text-[#9E4528]">{x} ✓</span>)}</div>
            </section>

            <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 sm:p-5 space-y-4 card-shadow">
              <div><label htmlFor="nombre">Nombre del negocio *</label><input id="nombre" value={profile.nombre} onChange={e => setProfile({ ...profile, nombre: e.target.value })} placeholder="Ej. Bella Estética" /></div>
              <div><label htmlFor="giro">Giro de tu negocio * — 31 giros en 6 categorías</label><select id="giro" value={profile.giro} onChange={e => setProfile({ ...profile, giro: e.target.value })}><option value="">Elige tu giro…</option>{GIRO_GROUPS.map(g => <optgroup key={g.cat} label={g.cat}>{g.items.map(it => <option key={it} value={it}>{it}</option>)}</optgroup>)}</select></div>
              {profile.giro.includes("Otro giro") && <div><label htmlFor="giroLibre">Describe tu negocio en 1 frase</label><input id="giroLibre" value={profile.giroLibre} onChange={e => setProfile({ ...profile, giroLibre: e.target.value })} placeholder="Ej. Vendo velas aromáticas hechas a mano" /></div>}
              <div><label htmlFor="producto">Tu producto estrella *</label><input id="producto" value={profile.producto} onChange={e => setProfile({ ...profile, producto: e.target.value })} placeholder="Ej. Facial Hidratante Bella Glow" /><p className="text-[13px] text-[var(--muted)] mt-1">Ese producto que todos aman y que más se vende.</p></div>
              <div><span className="font-bold text-[14px]">3 palabras que describen tu negocio</span><div className="grid grid-cols-3 gap-2 mt-1.5"><input aria-label="Palabra clave 1" value={profile.p1} onChange={e => setProfile({ ...profile, p1: e.target.value })} placeholder="natural" /><input aria-label="Palabra clave 2" value={profile.p2} onChange={e => setProfile({ ...profile, p2: e.target.value })} placeholder="cercana" /><input aria-label="Palabra clave 3" value={profile.p3} onChange={e => setProfile({ ...profile, p3: e.target.value })} placeholder="elegante" /></div></div>
              <fieldset><legend className="font-bold text-[14px] mb-2">Colores de tu marca — elige una paleta</legend><div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{PALETTES.map((p, i) => <button key={p.name} type="button" onClick={() => setProfile({ ...profile, paleta: i, coloresHex: p.hex })} className={`text-left rounded-2xl border-2 p-3 ${profile.paleta === i ? "border-[var(--terracotta)] bg-[var(--blush)]" : "border-[var(--line)] bg-[var(--cream)]"}`}><div className="flex gap-1">{p.colors.map(c => <span key={c} className="w-6 h-6 rounded-full border border-black/10" style={{ background: c }} />)}</div><p className="text-[13px] font-bold mt-2 leading-tight">{p.name}</p><p className="text-[11px] text-[var(--muted)] [overflow-wrap:anywhere]">{p.hex}</p></button>)}</div></fieldset>
              <div><label htmlFor="wa">WhatsApp (solo números, con código de país)</label><input id="wa" inputMode="numeric" value={profile.whatsapp} onChange={e => setProfile({ ...profile, whatsapp: e.target.value.replace(/[^\d]/g, "") })} placeholder="5215500000000" /><p className="text-[13px] text-[var(--muted)] mt-1">Así tus clientes te escriben directo desde el catálogo.</p></div>
              <button disabled={saving} onClick={() => saveAll()} className="w-full py-4 rounded-2xl bg-[var(--green)] text-white font-bold text-[18px] disabled:opacity-60">{saving ? "Guardando…" : "Guardar mi negocio ✓"}</button>
              {saveMsg && <p className="text-center font-bold text-[var(--green)]" role="status">{saveMsg}</p>}
              <button onClick={() => setTab("branding")} className="w-full py-3 rounded-2xl border-2 border-[var(--ink)] font-bold flex items-center justify-center gap-1">Siguiente: crear mi Branding <ChevronRight size={18} /></button>
            </section>
            <section className="rounded-[24px] bg-[var(--green-soft)] p-4"><h2 className="font-display text-[20px]">¿Y si aún no sabes por dónde empezar?</h2><p className="text-[15px] mt-1 leading-snug">Pulsa “Cargar ejemplo Bella Estética” en Mi Panel y verás el flujo completo ya armado. Luego lo cambias por tus datos.</p><button onClick={() => setTab("panel")} className="mt-3 px-4 py-3 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold">Ver ejemplo en Mi Panel →</button></section>
          </div>
        )}

        {tab === "branding" && (
          <div className="space-y-5 mt-4">
            <div><span className="chip bg-[var(--blush)] text-[var(--terracotta)]">Paso 2 · Branding</span><h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-2">Tu marca,<br />con tu estilo.</h1><p className="text-[var(--muted)] mt-2 text-[16px]">Ya usamos tu giro y tus palabras: <b className="text-[var(--ink)]">{giroLabel} · {keywords}</b>.</p></div>
            <PromptCard title={`Prompt maestro de logo — ${negocio}`} text={brandingPrompt} badge="Logo + slogan + colores" />
            <section className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-4">
              <h2 className="font-display text-[21px]">Tu plantilla de marca — edítala a tu gusto</h2>
              <div><label htmlFor="slogan">Slogan</label><input id="slogan" value={profile.slogan} onChange={e => setProfile({ ...profile, slogan: e.target.value })} placeholder="Ej. Tu piel, en su mejor versión." /></div>
              <div><label htmlFor="tipo">Tipografías</label><input id="tipo" value={profile.tipografia} onChange={e => setProfile({ ...profile, tipografia: e.target.value })} /></div>
              <div><label htmlFor="hex">Colores HEX</label><input id="hex" value={profile.coloresHex} onChange={e => setProfile({ ...profile, coloresHex: e.target.value })} /></div>
              <div><label htmlFor="logo">Logo elegido</label><select id="logo" value={profile.logoElegido} onChange={e => setProfile({ ...profile, logoElegido: e.target.value })}><option value="">Elige después de generar…</option><option>Opción 1 — Símbolo simple + nombre</option><option>Opción 2 — Monograma con detalle dorado</option><option>Opción 3 — Sello circular artesanal</option></select></div>
              <div className="flex gap-2 items-center bg-[var(--cream)] rounded-2xl p-3"><div className="flex gap-1">{paleta.colors.map(c => <span key={c} className="w-9 h-9 rounded-full border" style={{ background: c }} />)}</div><p className="text-[14px]"><b>Vista previa:</b> {negocio}<br /><span className="text-[var(--muted)]">{profile.slogan || "Tu slogan aquí"}</span></p></div>
              <button disabled={saving} onClick={() => saveAll()} className="w-full py-4 rounded-2xl bg-[var(--green)] text-white font-bold text-[17px]">{saving ? "Guardando…" : "Guardar mi branding"}</button>{saveMsg && <p className="text-center font-bold text-[var(--green)]">{saveMsg}</p>}
            </section>
            <Checklist title="Checklist de Branding" items={["Generé mi logo en Meta AI", "Elegí mi slogan", "Elegí mis colores y tipografías", "Puse mi logo en WhatsApp / Instagram"]} values={checks.branding} onToggle={i => { const n = { ...checks, branding: checks.branding.map((v, j) => j === i ? !v : v) }; setChecks(n); saveAll(profile, products, n); }} />
          </div>
        )}

        {tab === "fotos" && (
          <div className="space-y-5 mt-4">
            <div><span className="chip bg-[var(--blush)] text-[var(--terracotta)]">Paso 3 · Fotos de producto</span><h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-2">Fotos que<br />venden solas.</h1><p className="text-[var(--muted)] mt-2 text-[16px]">Cada prompt está adaptado a <b className="text-[var(--ink)]">{giroLabel}</b> y a {estrella}.</p></div>
            {photoPrompts.map((p, i) => <PromptCard key={i} title={`Foto ${i + 1} — ${["Plinto minimalista · 1:1", "Lifestyle · 9:16", "Macro textura · 1:1", "Manos y proceso artesano · 4:5"][i]}`} text={p} badge={`Foto ${i + 1} de 4`} />)}
            <Checklist title="Checklist de Fotos" items={["Ya generé la Foto 1 — Plinto", "Ya generé la Foto 2 — Lifestyle", "Ya generé la Foto 3 — Macro", "Ya generé la Foto 4 — Proceso"]} values={checks.fotos} onToggle={i => { const n = { ...checks, fotos: checks.fotos.map((v, j) => j === i ? !v : v) }; setChecks(n); saveAll(profile, products, n); }} />
            <div className="rounded-[22px] bg-[var(--green)] text-white p-5 text-center"><Heart className="mx-auto" /><p className="font-display text-[20px] mt-2">Ya generé mis 4 fotos</p><p className="text-white/85 text-[14px] mt-1">Marca las 4 arriba y tu progreso subirá en Mi Panel.</p></div>
          </div>
        )}

        {tab === "videos" && (
          <div className="space-y-5 mt-4">
            <div><span className="chip bg-[var(--blush)] text-[var(--terracotta)]">Paso 4 · Videos Reels 15s</span><h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-2">Un Reel<br />en 15 segundos.</h1><p className="text-[var(--muted)] mt-2">Grábalo con tu celular. No tiene que ser perfecto, tiene que ser real.</p></div>
            <div className="flex gap-2"><button onClick={() => setFormato("1:1")} className={`flex-1 py-3 rounded-2xl font-bold border-2 ${formato === "1:1" ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]" : "bg-[var(--surface)] border-[var(--line)]"}`}>Formato 1:1</button><button onClick={() => setFormato("9:16")} className={`flex-1 py-3 rounded-2xl font-bold border-2 ${formato === "9:16" ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]" : "bg-[var(--surface)] border-[var(--line)]"}`}>Formato 9:16 · Reels</button></div>
            <section className="rounded-[24px] bg-[var(--ink)] text-[var(--paper)] p-5"><p className="text-[12px] tracking-widest font-bold text-[var(--gold)]">GUION CARRUSEL · FORMATO {formato}</p><div className="mt-3 space-y-3">{[videoScript.b1, videoScript.b2, videoScript.b3].map((b, i) => <p key={i} className="bg-white/10 rounded-2xl p-3 leading-snug [overflow-wrap:anywhere]">{b}</p>)}</div><div className="mt-3 flex gap-2 flex-wrap"><span className="chip bg-white/15 flex items-center gap-1"><Music2 size={14} /> Música: pop alegre, ritmo medio</span><span className="chip bg-white/15 flex items-center gap-1"><Clock3 size={14} /> 15 segundos exactos</span></div></section>
            <section className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4"><label htmlFor="videoFinal">Editor simple — tu texto final</label><textarea id="videoFinal" rows={2} value={profile.videoFinal} onChange={e => setProfile({ ...profile, videoFinal: e.target.value })} /><p className="mt-2 text-[14px] bg-[var(--cream)] rounded-xl p-3">Vista previa: <b>“{profile.videoFinal}”</b> — así aparecerá al final de tu video.</p><button onClick={() => { copyText(`${videoScript.b1}\n${videoScript.b2}\n${videoScript.b3}\nMúsica: pop alegre · Formato: ${formato}`); }} className="mt-3 w-full py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"><Copy size={17} /> Copiar guion completo</button></section>
            {videoPrompts.map((p, i) => <PromptCard key={i} title={`Prompt de video ${i + 1} — 10 segundos`} text={p} badge="Video 10s" />)}
          </div>
        )}

        {tab === "catalogo" && (
          <div className="space-y-5 mt-4">
            <div><span className="chip bg-[var(--blush)] text-[var(--terracotta)]">Paso 5 · Catálogo + WhatsApp</span><h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-2">Tu catálogo,<br />listo para vender.</h1></div>
            <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-4"><h2 className="font-display text-[21px]">Tabla editable — 5 productos</h2>{products.map((p, i) => (
              <div key={i} className="rounded-2xl bg-[var(--cream)] p-3 space-y-2"><p className="font-bold text-[14px]">Producto {i + 1}</p><input aria-label={`Nombre producto ${i + 1}`} value={p.nombre} onChange={e => setProducts(products.map((x, j) => j === i ? { ...x, nombre: e.target.value } : x))} placeholder="Nombre del producto" /><div className="grid grid-cols-[110px_1fr] gap-2"><input aria-label={`Precio producto ${i + 1}`} inputMode="decimal" value={p.precio} onChange={e => setProducts(products.map((x, j) => j === i ? { ...x, precio: e.target.value.replace(/[^\d.]/g, "") } : x))} placeholder="Precio $" /><input aria-label={`Descripción producto ${i + 1}`} value={p.descripcion} onChange={e => setProducts(products.map((x, j) => j === i ? { ...x, descripcion: e.target.value } : x))} placeholder="Descripción corta" /></div><a href={waLink(p)} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-[13px] font-bold text-[var(--green)] break-all [overflow-wrap:anywhere]"><Phone size={14} /> Link WhatsApp: wa.me/{profile.whatsapp || "tu-número"}</a></div>
            ))}
              <button disabled={saving} onClick={() => saveAll()} className="w-full py-4 rounded-2xl bg-[var(--green)] text-white font-bold">{saving ? "Guardando…" : "Guardar catálogo"}</button>{saveMsg && <p className="text-center font-bold text-[var(--green)]">{saveMsg}</p>}
            </section>
            <PromptCard title="Prompt para Gamma — crear mi catálogo" text={gammaPrompt} badge="Gamma · Catálogo" />
            <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4"><div className="flex justify-between items-center"><h2 className="font-display text-[21px]">Preview tipo catálogo web</h2><button onClick={() => setPreviewOpen(!previewOpen)} className="px-3 py-2 rounded-full bg-[var(--cream)] font-bold text-[13px] flex items-center gap-1"><Eye size={15} /> {previewOpen ? "Ocultar" : "Ver"}</button></div>{previewOpen && <div className="mt-4 rounded-[20px] overflow-hidden border border-[var(--line)]"><div className="p-5 text-center" style={{ background: paleta.colors[1] }}><p className="text-[11px] tracking-widest font-bold">{giroLabel.toUpperCase()}</p><h3 className="font-display text-[26px] leading-tight mt-1 [overflow-wrap:anywhere]">{negocio}</h3><p className="text-[14px] text-[var(--muted)] mt-1 [overflow-wrap:anywhere]">{profile.slogan || "Hecho con cariño, para ti."}</p><span className="inline-block mt-3 px-3 py-1.5 rounded-full text-white text-[13px] font-bold" style={{ background: paleta.colors[0] }}>★ Producto estrella: {estrella}</span></div><div className="p-3 space-y-3 bg-[var(--surface)]">{products.map((p, i) => <div key={i} className="flex gap-3 items-center border border-[var(--line)] rounded-2xl p-3"><div className="w-14 h-14 shrink-0 rounded-xl flex items-center justify-center text-[22px] font-display text-white" style={{ background: paleta.colors[i % paleta.colors.length] }}>{(p.nombre || "•").slice(0, 1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="font-bold leading-tight [overflow-wrap:anywhere]">{p.nombre || `Producto ${i + 1}`}</p><p className="text-[13px] text-[var(--muted)] leading-snug [overflow-wrap:anywhere]">{p.descripcion || "Añade una descripción corta."}</p><p className="font-display text-[18px] mt-0.5">${p.precio || "—"}</p></div><a href={waLink(p)} target="_blank" rel="noopener" className="shrink-0 px-3 py-2.5 rounded-xl bg-[var(--green)] text-white text-[13px] font-bold text-center">Pedir</a></div>)}</div></div>}</section>
            <div className="grid grid-cols-2 gap-2"><a href={`https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(catalogText)}`} target="_blank" rel="noopener" className="py-4 rounded-2xl bg-[#25D366] text-white font-bold flex items-center justify-center gap-2 text-center"><Share2 size={18} /> Compartir por WhatsApp</a><button onClick={downloadTxt} className="py-4 rounded-2xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"><Download size={18} /> Descargar todo TXT</button></div>
            <p className="text-center text-[13px] text-[var(--muted)]">Si tu WhatsApp está vacío, complétalo en Mi Negocio para que los botones funcionen.</p>
          </div>
        )}

        {tab === "panel" && (
          <div className="space-y-5 mt-4">
            <section className="rounded-[28px] bg-[var(--ink)] text-[var(--paper)] p-6"><span className="chip bg-white/15">Mi Panel · Tu progreso</span><h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-3">Ya vas<br />por buen camino.</h1><div className="mt-4 flex items-end gap-3"><p className="font-display text-[58px] leading-none">{progress}%</p><p className="pb-2 text-white/80">de tu estudio<br />completo</p></div><div className="h-3 bg-white/15 rounded-full overflow-hidden mt-2"><div className="h-full bg-[var(--gold)] rounded-full transition-all" style={{ width: `${progress}%` }} /></div><p className="mt-3 text-[14px] text-white/80">{progress === 100 ? "¡100%! Tu estudio está listo para vender. 🎉" : progress >= 50 ? "Ya tienes más de la mitad. Sigue con lo que falte." : "Empieza por Mi Negocio y ve marcando cada paso."}</p></section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { t: "1 · Copy", d: "Slogan, textos y guion listos para publicar.", done: !!profile.slogan, icon: Sparkles },
                { t: "2 · Foto pro", d: "4 prompts de foto adaptados a tu giro.", done: checks.fotos.every(Boolean), icon: Camera },
                { t: "3 · Catálogo web", d: "5 productos con precio y WhatsApp.", done: products.every(p => p.nombre && p.precio), icon: BookOpen },
                { t: "4 · Email plantilla", d: "Correo listo para avisar a tus clientes.", done: !!profile.nombre, icon: Share2 },
                { t: "5 · Plan 4 semanas", d: "Un paso por semana, sin agobios.", done: checks.final.every(Boolean), icon: LayoutDashboard },
              ].map(c => { const Icon = c.icon; return <article key={c.t} className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4 flex gap-3"><div className="w-11 h-11 shrink-0 rounded-2xl bg-[var(--green-soft)] text-[var(--green)] flex items-center justify-center"><Icon size={20} /></div><div><p className="font-bold flex items-center gap-2">{c.t} {c.done && <span className="text-[var(--green)] text-[12px] bg-[var(--green-soft)] px-2 py-0.5 rounded-full">Listo ✓</span>}</p><p className="text-[14px] text-[var(--muted)] leading-snug mt-0.5">{c.d}</p></div></article>; })}
            </div>

            <section className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4"><h2 className="font-display text-[20px]">Email plantilla — cópialo y úsalo</h2><p className="prompt-box mt-2 text-[14px] bg-[var(--cream)] rounded-2xl p-3">{emailText}</p><button onClick={() => copyText(emailText)} className="mt-3 w-full py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"><Copy size={17} /> Copiar email</button></section>
            <section className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4"><h2 className="font-display text-[20px]">Plan 4 semanas</h2><div className="mt-3 space-y-2">{["Semana 1 · Branding: logo, slogan y colores.", "Semana 2 · Fotos: genera tus 4 fotos y publícalas.", "Semana 3 · Video: graba tu Reel de 15s y tu catálogo.", "Semana 4 · Venta: comparte catálogo por WhatsApp y pide reseñas."].map((s, i) => <p key={i} className="bg-[var(--cream)] rounded-2xl p-3 text-[15px] leading-snug"><b>Semana {i + 1}</b> — {s.split("· ")[1]}</p>)}</div></section>
            <Checklist title="Checklist final — ¿Ya tienes todo?" items={["Mi negocio está guardado", "Mi logo y slogan están listos", "Mis 4 fotos están generadas", "Mi Reel de 15s está publicado", "Mi catálogo está compartido por WhatsApp"]} values={checks.final} onToggle={i => { const n = { ...checks, final: checks.final.map((v, j) => j === i ? !v : v) }; setChecks(n); saveAll(profile, products, n); }} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button onClick={() => setShowExampleConfirm(true)} className="py-4 rounded-2xl bg-[var(--terracotta)] text-white font-bold flex items-center justify-center gap-2"><Wand2 size={18} /> Cargar ejemplo Bella Estética</button>
              <button onClick={() => setShowClearConfirm(true)} className="py-4 rounded-2xl border-2 border-[var(--ink)] font-bold flex items-center justify-center gap-2"><RotateCcw size={18} /> Limpiar y empezar de cero</button>
            </div>
            <p className="text-center text-[13px] text-[var(--muted)]">Empiezas en blanco por defecto. El ejemplo solo se carga si tú lo pides.</p>
          </div>
        )}

        <footer className="mt-10 text-center space-y-2"><p className="font-display text-[20px] leading-tight">No necesitas ser experta en tecnología,<br />solo en tu negocio.</p><p className="text-[13px] text-[var(--muted)]">Pomelli Studio Pro · Todo se genera aquí contigo en Meta AI.</p><p className="text-[12px] text-[var(--muted)]">Tu información se guarda en tu estudio para que la encuentres al volver.</p></footer>
      </main>

      {toast && <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-6 z-[60] bg-[var(--ink)] text-[var(--paper)] px-5 py-3.5 rounded-full font-bold shadow-2xl flex items-center gap-2 whitespace-nowrap"><Check size={18} /> {toast}</div>}
      <Tutorial />

      {showExampleConfirm && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4 pt-[max(1rem,var(--safe-area-inset-top))]"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-md bg-[var(--surface)] rounded-[24px] p-6"><h3 className="font-display text-[22px]">¿Cargar el ejemplo Bella Estética?</h3><p className="mt-2 text-[15px] text-[var(--muted)] leading-snug">Esto reemplazará tus datos actuales con el ejemplo completo para que veas el flujo. Después puedes cambiarlo por tus datos.</p><div className="grid grid-cols-2 gap-2 mt-5"><button onClick={() => setShowExampleConfirm(false)} className="py-3.5 rounded-xl border-2 border-[var(--ink)] font-bold">Cancelar</button><button onClick={loadExample} className="py-3.5 rounded-xl bg-[var(--terracotta)] text-white font-bold">Sí, cargar ejemplo</button></div></div></div></div>}
      {showClearConfirm && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4 pt-[max(1rem,var(--safe-area-inset-top))]"><div className="min-h-full flex items-center justify-center"><div className="w-full max-w-md bg-[var(--surface)] rounded-[24px] p-6"><h3 className="font-display text-[22px]">¿Limpiar y empezar de cero?</h3><p className="mt-2 text-[15px] text-[var(--muted)] leading-snug">Se borrarán tu negocio, productos y checklists guardados. Esta acción no se puede deshacer.</p><div className="grid grid-cols-2 gap-2 mt-5"><button onClick={() => setShowClearConfirm(false)} className="py-3.5 rounded-xl border-2 border-[var(--ink)] font-bold">Cancelar</button><button onClick={clearAll} className="py-3.5 rounded-xl bg-red-600 text-white font-bold">Sí, limpiar todo</button></div></div></div></div>}
    </div>
  );
}

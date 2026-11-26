import { Checks, Product, Profile } from "../types";

export const PALETTES = [
  { name: "Deep Core Tech (Logo)", colors: ["#8B3DFF", "#F1F5FF", "#050814", "#00B4FF"], hex: "#8B3DFF, #F1F5FF, #050814, #00B4FF" },
  { name: "Deep Core Dark", colors: ["#00B4FF", "#0A0F1F", "#8B3DFF", "#2563EB"], hex: "#00B4FF, #0A0F1F, #8B3DFF, #2563EB" },
  { name: "Terracota & Crema", colors: ["#C65D3B", "#FFF8EE", "#2F5D4A", "#D9A441"], hex: "#C65D3B, #FFF8EE, #2F5D4A, #D9A441" },
  { name: "Verde Oliva & Arena", colors: ["#2F5D4A", "#EDE6D6", "#C65D3B", "#F2C94C"], hex: "#2F5D4A, #EDE6D6, #C65D3B, #F2C94C" },
  { name: "Rosa & Dorado", colors: ["#E8A0A0", "#FFF6F0", "#7A3B2E", "#C9A24B"], hex: "#E8A0A0, #FFF6F0, #7A3B2E, #C9A24B" },
  { name: "Café & Miel", colors: ["#6B3F2A", "#FFF3D9", "#2F5D4A", "#E8A94A"], hex: "#6B3F2A, #FFF3D9, #2F5D4A, #E8A94A" },
  { name: "Azul Mar & Arena", colors: ["#1F4A5A", "#FFF8EE", "#E67E5A", "#EAC27A"], hex: "#1F4A5A, #FFF8EE, #E67E5A, #EAC27A" },
  { name: "Lila & Crema", colors: ["#7A5A8A", "#FBF3FF", "#2F5D4A", "#E9B44C"], hex: "#7A5A8A, #FBF3FF, #2F5D4A, #E9B44C" },
  { name: "Carbón & Oro", colors: ["#1C1917", "#FAF7F2", "#78716C", "#D4AF37"], hex: "#1C1917, #FAF7F2, #78716C, #D4AF37" },
  { name: "Coral & Turquesa", colors: ["#FF6B6B", "#F7FFF7", "#1A535C", "#4ECDC4"], hex: "#FF6B6B, #F7FFF7, #1A535C, #4ECDC4" },
  { name: "Borgoña & Marfil", colors: ["#7A1C33", "#FDF8F5", "#3D2B3D", "#C89B3C"], hex: "#7A1C33, #FDF8F5, #3D2B3D, #C89B3C" },
  { name: "Menta & Chocolate", colors: ["#2D936C", "#F4FBF7", "#4A2C2A", "#E8B86D"], hex: "#2D936C, #F4FBF7, #4A2C2A, #E8B86D" },
  { name: "Mostaza & Índigo", colors: ["#D99B26", "#FFFDF7", "#2B3A67", "#E06D53"], hex: "#D99B26, #FFFDF7, #2B3A67, #E06D53" },
  { name: "Grafito & Minimal", colors: ["#334155", "#F8FAFC", "#0F172A", "#38BDF8"], hex: "#334155, #F8FAFC, #0F172A, #38BDF8" },
  { name: "Esmeralda & Ónix", colors: ["#10B981", "#ECFDF5", "#064E3B", "#F59E0B"], hex: "#10B981, #ECFDF5, #064E3B, #F59E0B" },
  { name: "Fucsia Neón & Noche", colors: ["#EC4899", "#FDF2F8", "#1E1B4B", "#8B5CF6"], hex: "#EC4899, #FDF2F8, #1E1B4B, #8B5CF6" },
  { name: "Sunset & Arena", colors: ["#F97316", "#FFF7ED", "#431407", "#FACC15"], hex: "#F97316, #FFF7ED, #431407, #FACC15" },
  { name: "Cobalto & Hielo", colors: ["#2563EB", "#EFF6FF", "#0F172A", "#38BDF8"], hex: "#2563EB, #EFF6FF, #0F172A, #38BDF8" },
  { name: "Matcha & Sésamo", colors: ["#65A30D", "#F7FEE7", "#365314", "#D97706"], hex: "#65A30D, #F7FEE7, #365314, #D97706" },
  { name: "Plata & Titanio", colors: ["#475569", "#F1F5F9", "#0F172A", "#94A3B8"], hex: "#475569, #F1F5F9, #0F172A, #94A3B8" },
];

export function extractPrimaryFontName(tipografia: string): string {
  if (!tipografia) return "Fraunces";
  const cleaned = tipografia
    .split(/\+|,|para títulos/i)[0]
    .replace(/\(.*?\)/g, "")
    .trim();
  return cleaned || "Fraunces";
}

export function getActivePaletteColors(profile: Profile): [string, string, string, string] {
  if (profile.paleta === -1 && profile.customColors?.length === 4) {
    return profile.customColors;
  }
  const preset = PALETTES[profile.paleta] || PALETTES[0];
  return preset.colors as [string, string, string, string];
}

export const FONT_PAIRINGS = [
  "Fraunces para títulos + DM Sans para textos",
  "Orbitron para títulos + Inter para textos (Tech / Futurista)",
  "Syne para títulos + DM Sans para textos (Moderno / Creativo)",
  "Space Grotesk para títulos + DM Sans para textos",
  "Playfair Display para títulos + Inter para textos (Elegante)",
  "Cormorant Garamond para títulos + Plus Jakarta Sans (Lujo)",
  "Montserrat para títulos + Open Sans para textos (Corporativo)",
  "Poppins para títulos + Lato para textos (Amigable / Startup)",
  "Cinzel para títulos + Raleway para textos (Clásico / Premium)",
  "Bebas Neue para títulos + Roboto para textos (Impacto / Urbano)",
  "Oswald para títulos + Source Sans 3 para textos (Editorial)",
  "Merriweather para títulos + Nunito para textos (Artesanal)",
  "Exo 2 para títulos + Rajdhani para textos (Cibernético / IA)",
  "JetBrains Mono para títulos + Inter para textos (Código / Dev)",
];

export const GIRO_GROUPS: { cat: string; items: string[] }[] = [
  { cat: "Alimentos", items: ["Bolis / Helados", "Postres", "Antojitos / Tacos", "Hamburguesas", "Saludable / Vegano", "Cafetería", "Bar / Micheladas", "Mermeladas / Salsas", "Carnicería", "Quesos / Lácteos", "Panadería"] },
  { cat: "Belleza", items: ["Cosméticos", "Skincare / Jabones artesanales", "Estética / Barbería", "Spa / Masajes"] },
  { cat: "Moda", items: ["Ropa / Boutique", "Tenis / Calzado", "Bolsas / Bisutería", "Ropa bebé"] },
  { cat: "Hogar y Artesanal", items: ["Artesanía / Talavera / Barro", "Velas / Aromas", "Plantas / Vivero", "Muebles / Carpintería", "Arte / Pintura", "Tejidos / Crochet"] },
  { cat: "Servicios", items: ["Cursos / Talleres", "Servicios técnicos", "Foto / Video", "Gym / Fitness", "Veterinaria / Mascotas"] },
  { cat: "Otro", items: ["Otro giro — describir en 1 frase"] },
];

export const EMPTY_PROFILE: Profile = {
  nombre: "",
  websiteUrl: "",
  giro: "",
  giroLibre: "",
  producto: "",
  p1: "",
  p2: "",
  p3: "",
  tono: "cercano",
  paleta: 0,
  whatsapp: "",
  slogan: "",
  tipografia: FONT_PAIRINGS[0],
  coloresHex: "#C65D3B, #FFF8EE, #2F5D4A, #D9A441",
  logoElegido: "",
  logoDataUrl: "",
  videoFinal: "Pídelo hoy por WhatsApp. Hecho con cariño, para ti.",
  aiWatermark: true,
};

export const makeEmptyProducts = (): Product[] =>
  Array.from({ length: 10 }, (_, i) => ({
    id: `prod-${i + 1}`,
    nombre: "",
    precio: "",
    descripcion: "",
    imagen: "",
  }));

export const EMPTY_CHECKS: Checks = {
  branding: [false, false, false, false],
  fotos: [false, false, false, false],
  final: [false, false, false, false, false],
};

export const BELLA_PROFILE: Profile = {
  nombre: "Bella Estética",
  websiteUrl: "https://bellaestetica.mx",
  giro: "Estética / Barbería",
  giroLibre: "",
  producto: "Facial Hidratante Bella Glow",
  p1: "natural",
  p2: "cercana",
  p3: "elegante",
  tono: "premium",
  paleta: 4,
  whatsapp: "5215500000000",
  slogan: "Tu piel, en su mejor versión.",
  tipografia: FONT_PAIRINGS[0],
  coloresHex: "#E8A0A0, #FFF6F0, #7A3B2E, #C9A24B",
  logoElegido: "Opción 2 — Monograma con detalle dorado",
  logoDataUrl: "",
  videoFinal: "Reserva tu facial hoy por WhatsApp. Bella Estética te espera.",
  aiWatermark: true,
};

export const BELLA_PRODUCTS: Product[] = [
  { id: "bella-1", nombre: "Facial Hidratante Bella Glow", precio: "450", descripcion: "Limpieza profunda, mascarilla hidratante y masaje relajante de 50 min." },
  { id: "bella-2", nombre: "Corte + Peinado", precio: "320", descripcion: "Corte personalizado, lavado y peinado para el día a día o evento." },
  { id: "bella-3", nombre: "Manicura Spa", precio: "280", descripcion: "Cuidado de manos, exfoliación suave y esmalte de larga duración." },
  { id: "bella-4", nombre: "Depilación con Cera", precio: "250", descripcion: "Piel suave por más tiempo, con productos calmantes y naturales." },
  { id: "bella-5", nombre: "Kit Skincare Bella", precio: "590", descripcion: "Limpiador, tónico y crema hidratante para tu rutina en casa." },
  { id: "bella-6", nombre: "Pedicura Relajante", precio: "350", descripcion: "Baño tibio con sales minerales, exfoliación e hidratación profunda." },
  { id: "bella-7", nombre: "Lifting de Pestañas", precio: "420", descripcion: "Realza tu mirada de forma natural hasta por 6 semanas." },
  { id: "bella-8", nombre: "Diseño y Laminado de Cejas", precio: "380", descripcion: "Cejas definidas, peinadas y con nutrición de keratina." },
  { id: "bella-9", nombre: "Masaje Descontracturante", precio: "550", descripcion: "60 minutos de alivio muscular con aceites esenciales cálidos." },
  { id: "bella-10", nombre: "Sérum Vitamina C Bella", precio: "490", descripcion: "Luminosidad diaria y protección antioxidante para todo tipo de piel." },
];

export function visualFor(giro: string) {
  const g = giro.toLowerCase();
  if (g.includes("bolis") || g.includes("helado")) return { escena: "mesa de madera clara, bolis de fruta con hielo escarchado, colores frescos y gotas de agua", detalle: "textura cremosa, fruta real y brillo frío", fondo: "fondo crema con luz de mañana", emoji: "🍨" };
  if (g.includes("postre") || g.includes("panader")) return { escena: "mesa de madera con postre recién hecho, migas y fruta, vapor suave", detalle: "capas, glaseado brillante y textura esponjosa", fondo: "fondo crema cálido", emoji: "🥐" };
  if (g.includes("taco") || g.includes("antojito") || g.includes("hamburguesa")) return { escena: "tabla de madera rústica, plato humeante, limones y salsa al lado", detalle: "textura jugosa, queso derretido y colores vivos", fondo: "fondo terracota suave", emoji: "🌮" };
  if (g.includes("saludable") || g.includes("vegano")) return { escena: "mesa clara con bowl verde, hojas frescas, semillas y luz natural", detalle: "frescura, color verde intenso y textura crujiente", fondo: "fondo verde muy claro", emoji: "🥗" };
  if (g.includes("café") || g.includes("cafeter")) return { escena: "taza de cerámica sobre mesa de madera, granos de café y luz cálida", detalle: "espuma cremosa, vapor y textura artesanal", fondo: "fondo beige cálido", emoji: "☕" };
  if (g.includes("bar") || g.includes("michelada")) return { escena: "vaso escarchado sobre barra de madera, rodajas de limón y hielo", detalle: "burbujas, escarcha y color intenso", fondo: "fondo atardecer cálido", emoji: "🍹" };
  if (g.includes("mermelada") || g.includes("salsa")) return { escena: "frascos de vidrio sobre mantel de lino, fruta fresca al lado", detalle: "brillo de la mermelada, etiquetas limpias y fruta real", fondo: "fondo crema", emoji: "🍯" };
  if (g.includes("carnicer") || g.includes("queso")) return { escena: "tabla de madera con cortes frescos y hierbas, luz de mercado", detalle: "textura fresca, marmoleo y corte preciso", fondo: "fondo neutro cálido", emoji: "🧀" };
  if (g.includes("cosmético") || g.includes("skincare") || g.includes("jabón")) return { escena: "frascos minimalistas sobre piedra clara, pétalos y luz suave", detalle: "textura cremosa, gotas de serum y acabado clean", fondo: "fondo piedra clean", emoji: "🧴" };
  if (g.includes("estética") || g.includes("barber") || g.includes("spa") || g.includes("masaje")) return { escena: "cabina luminosa, toallas blancas dobladas, velas y plantas", detalle: "piel luminosa, calma y detalle cuidado", fondo: "fondo beige sereno", emoji: "✨" };
  if (g.includes("ropa") || g.includes("boutique") || g.includes("bebé")) return { escena: "perchero de roble con prendas en tonos crema y terracota, luz de boutique", detalle: "caída de la tela, costura y textura suave", fondo: "fondo crema de boutique", emoji: "👗" };
  if (g.includes("tenis") || g.includes("calzado")) return { escena: "par de tenis sobre pedestal de madera, luz de escaparate", detalle: "textura, suela y costuras nítidas", fondo: "fondo crema", emoji: "👟" };
  if (g.includes("bolsa") || g.includes("bisuter")) return { escena: "bolso sobre pedestal de piedra, joyas delicadas y luz dorada", detalle: "brillo suave, herrajes dorados y textura de piel", fondo: "fondo beige dorado", emoji: "👜" };
  if (g.includes("artesan") || g.includes("talavera") || g.includes("barro")) return { escena: "manos de artesano moldeando barro, piezas de talavera al fondo", detalle: "manos con barro, pinceladas y textura hecha a mano", fondo: "fondo beige artesanal", emoji: "🏺" };
  if (g.includes("vela") || g.includes("aroma")) return { escena: "velas en frascos ámbar sobre bandeja de piedra, llama suave", detalle: "cera, mecha y luz cálida", fondo: "fondo beige", emoji: "🕯️" };
  if (g.includes("planta") || g.includes("vivero")) return { escena: "macetas de barro con plantas verdes, luz de invernadero", detalle: "hojas vivas, tierra y textura natural", fondo: "fondo verde claro", emoji: "🪴" };
  if (g.includes("mueble") || g.includes("carpinter")) return { escena: "taller luminoso, madera de roble, virutas y herramientas ordenadas", detalle: "veta de madera, manos lijando y acabado mate", fondo: "fondo madera clara", emoji: "🪑" };
  if (g.includes("arte") || g.includes("pintura")) return { escena: "lienzo sobre caballete, pinceles y manchas de color ordenadas", detalle: "pinceladas, pigmento y textura de lienzo", fondo: "fondo estudio crema", emoji: "🎨" };
  if (g.includes("tejido") || g.includes("crochet")) return { escena: "manos tejiendo con hilo terracota, ovillos y pieza a medio hacer", detalle: "punto tejido, hilo suave y manos en proceso", fondo: "fondo beige", emoji: "🧶" };
  if (g.includes("curso") || g.includes("taller")) return { escena: "mesa de taller con materiales ordenados, manos aprendiendo", detalle: "proceso, materiales y sonrisas concentradas", fondo: "fondo crema", emoji: "📚" };
  if (g.includes("técnico")) return { escena: "mesa de trabajo ordenada, herramientas y equipo reparado", detalle: "detalle técnico, manos expertas y orden", fondo: "fondo neutro", emoji: "🛠️" };
  if (g.includes("foto") || g.includes("video")) return { escena: "cámara sobre trípode, luz suave y fondo de estudio", detalle: "lente, luz y momento capturado", fondo: "fondo estudio", emoji: "📸" };
  if (g.includes("gym") || g.includes("fitness")) return { escena: "espacio luminoso, mancuernas ordenadas y toalla doblada", detalle: "energía, movimiento y fuerza", fondo: "fondo claro", emoji: "💪" };
  if (g.includes("veterinaria") || g.includes("mascota")) return { escena: "mascota feliz en consultorio luminoso, manos acariciando", detalle: "ternura, cuidado y pelaje suave", fondo: "fondo crema", emoji: "🐾" };
  return { escena: "mesa de madera clara con tu producto estrella al centro, luz natural suave", detalle: "detalle cuidado, textura real y acabado artesanal", fondo: "fondo crema cálido", emoji: "🌟" };
}

export function extractBusinessDnaFromUrl(rawUrl: string): Partial<Profile> {
  const clean = rawUrl.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "");
  const domainPart = clean.split("/")[0].split(".")[0] || "mi-negocio";
  const prettyName = domainPart
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  if (clean.includes("cafe") || clean.includes("coffee") || clean.includes("roast")) {
    return {
      nombre: prettyName,
      giro: "Cafetería",
      paleta: 3,
      coloresHex: PALETTES[3].hex,
      p1: "artesanal",
      p2: "cálido",
      p3: "auténtico",
      tono: "artesanal",
      slogan: `${prettyName}: el aroma de tu mañana.`,
      producto: "Café de Especialidad",
    };
  }
  if (clean.includes("bella") || clean.includes("spa") || clean.includes("skin") || clean.includes("salon")) {
    return {
      nombre: prettyName,
      giro: "Estética / Barbería",
      paleta: 2,
      coloresHex: PALETTES[2].hex,
      p1: "natural",
      p2: "cercana",
      p3: "elegante",
      tono: "premium",
      slogan: `${prettyName} — Tu mejor versión cada día.`,
      producto: "Tratamiento Estrella Glow",
    };
  }
  if (clean.includes("plant") || clean.includes("verde") || clean.includes("eco") || clean.includes("vegan")) {
    return {
      nombre: prettyName,
      giro: "Plantas / Vivero",
      paleta: 1,
      coloresHex: PALETTES[1].hex,
      p1: "fresco",
      p2: "orgánico",
      p3: "sustentable",
      tono: "cercano",
      slogan: `Vida natural con ${prettyName}.`,
      producto: "Kit Botánico de Casa",
    };
  }
  return {
    nombre: prettyName,
    giro: "Otro giro — describir en 1 frase",
    giroLibre: `Negocio local enfocado en ${prettyName}`,
    paleta: 0,
    coloresHex: PALETTES[0].hex,
    p1: "auténtico",
    p2: "cercano",
    p3: "calidad",
    tono: "cercano",
    slogan: `${prettyName} — Hecho con cariño para ti.`,
    producto: "Producto Estrella",
  };
}

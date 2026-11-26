import { EMPTY_CHECKS, EMPTY_PROFILE, makeEmptyProducts } from "../data/presets";
import { StudioRecord } from "../types";

const STORAGE_KEY = "pomelli_studio_pro_v2";

export function loadStudioLocal(): StudioRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudioRecord>;
    const rawProducts =
      Array.isArray(parsed.products) && parsed.products.length > 0
        ? parsed.products.map((p, idx) => ({
            id: p.id || `prod-${idx + 1}`,
            nombre: p.nombre || "",
            precio: p.precio || "",
            descripcion: p.descripcion || "",
            imagen: p.imagen || "",
          }))
        : makeEmptyProducts();

    const defaults = makeEmptyProducts();
    const paddedProducts =
      rawProducts.length < 10
        ? [...rawProducts, ...defaults.slice(rawProducts.length)]
        : rawProducts.slice(0, 10);

    return {
      profile: { ...EMPTY_PROFILE, ...(parsed.profile || {}) },
      products: paddedProducts,
      checks: {
        branding: [...(parsed.checks?.branding || []), ...EMPTY_CHECKS.branding].slice(0, 4),
        fotos: [...(parsed.checks?.fotos || []), ...EMPTY_CHECKS.fotos].slice(0, 4),
        final: [...(parsed.checks?.final || []), ...EMPTY_CHECKS.final].slice(0, 5),
      },
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveStudioLocal(record: StudioRecord): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
}

export function clearStudioLocal(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.readAsDataURL(file);
  });
}

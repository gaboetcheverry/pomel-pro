function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

function luminance(rgb: [number, number, number]): number {
  return 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
}

/**
 * Extracts 4 distinct dominant colors from a logo image Data URL
 * formatted as [primary, lightBg, secondary, accent].
 */
export function extractPaletteFromImage(
  dataUrl: string
): Promise<[string, string, string, string]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const size = 64;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas no disponible"));
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);

      const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 128) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        // Quantize to 24-step buckets
        const qr = Math.round(r / 24) * 24;
        const qg = Math.round(g / 24) * 24;
        const qb = Math.round(b / 24) * 24;
        const key = `${qr},${qg},${qb}`;
        const prev = buckets.get(key);
        if (prev) {
          prev.count++;
          prev.r += r;
          prev.g += g;
          prev.b += b;
        } else {
          buckets.set(key, { count: 1, r, g, b });
        }
      }

      const sorted = Array.from(buckets.values())
        .map((b) => ({
          count: b.count,
          rgb: [b.r / b.count, b.g / b.count, b.b / b.count] as [number, number, number],
        }))
        .sort((a, b) => b.count - a.count);

      const picked: [number, number, number][] = [];
      for (const item of sorted) {
        if (picked.every((p) => colorDistance(p, item.rgb) > 48)) {
          picked.push(item.rgb);
        }
        if (picked.length === 4) break;
      }

      if (picked.length === 0) {
        resolve(["#C65D3B", "#FFF8EE", "#2F5D4A", "#D9A441"]);
        return;
      }

      // Fill up to 4 colors if logo is monochromatic
      while (picked.length < 4) {
        if (picked.length === 1) picked.push([255, 248, 238]);
        else if (picked.length === 2) picked.push([43, 33, 26]);
        else picked.push([217, 164, 65]);
      }

      // Put lightest color in slot 1 (background) for best contrast across templates
      const byLum = [...picked].sort((a, b) => luminance(b) - luminance(a));
      const lightest = byLum[0];
      const others = picked.filter((c) => c !== lightest);
      const primary = others[0] || picked[0];
      const secondary = others[1] || picked[1];
      const accent = others[2] || picked[2];

      resolve([
        rgbToHex(primary[0], primary[1], primary[2]),
        luminance(lightest) > 205 ? rgbToHex(lightest[0], lightest[1], lightest[2]) : "#FFF8EE",
        rgbToHex(secondary[0], secondary[1], secondary[2]),
        rgbToHex(accent[0], accent[1], accent[2]),
      ]);
    };
    img.onerror = () => reject(new Error("No se pudo analizar el logo"));
    img.src = dataUrl;
  });
}

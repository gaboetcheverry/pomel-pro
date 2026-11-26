import React from "react";
import {
  BookOpen,
  Camera,
  Copy,
  Download,
  LayoutDashboard,
  RotateCcw,
  Share2,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { Checks, Product, Profile } from "../types";
import { Checklist } from "./SharedUI";

export function PanelTab({
  profile,
  products,
  checks,
  progress,
  onToggleFinalCheck,
  onCopy,
  onDownloadTxt,
  onExportJson,
  onImportJson,
  onRequestExample,
  onRequestClear,
}: {
  profile: Profile;
  products: Product[];
  checks: Checks;
  progress: number;
  onToggleFinalCheck: (i: number) => void;
  onCopy: (text: string) => void;
  onDownloadTxt: () => void;
  onExportJson: () => void;
  onImportJson: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRequestExample: () => void;
  onRequestClear: () => void;
}) {
  const negocio = profile.nombre || "Mi negocio";
  const estrella = profile.producto || "tu producto estrella";

  const emailText = `Asunto: ${negocio} — ${estrella} ya está aquí 💛\n\nHola,\nSoy de ${negocio}. Quería contarte que nuestro producto estrella es ${estrella}.\n${
    profile.slogan || "Hecho con cariño, para ti."
  }\n\nPuedes ver el catálogo y pedir por WhatsApp: ${
    profile.whatsapp ? `https://wa.me/${profile.whatsapp}` : "[tu WhatsApp]"
  }\n\nGracias por apoyar a un negocio local.\n— ${negocio}`;

  return (
    <div className="space-y-5 mt-4">
      <section className="rounded-[28px] bg-[var(--ink)] text-[var(--paper)] p-6">
        <span className="chip bg-white/15">Mi Panel · Tu progreso</span>
        <h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-3">
          Ya vas<br />por buen camino.
        </h1>
        <div className="mt-4 flex items-end gap-3">
          <p className="font-display text-[58px] leading-none">{progress}%</p>
          <p className="pb-2 text-white/80">
            de tu estudio<br />completo
          </p>
        </div>
        <div className="h-3 bg-white/15 rounded-full overflow-hidden mt-2">
          <div
            className="h-full bg-[var(--gold)] rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-3 text-[14px] text-white/80">
          {progress === 100
            ? "¡100%! Tu estudio está listo para vender. 🎉"
            : progress >= 50
            ? "Ya tienes más de la mitad. Sigue con lo que falte."
            : "Empieza por Business DNA y ve marcando cada paso."}
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          {
            t: "1 · Business DNA",
            d: "Slogan, paleta, tono y logo listos.",
            done: !!profile.slogan && !!profile.nombre,
            icon: Sparkles,
          },
          {
            t: "2 · Photoshoot",
            d: "Fotos de estudio descargables con tu marca.",
            done: checks.fotos.some(Boolean),
            icon: Camera,
          },
          {
            t: "3 · Catálogo web",
            d: "Productos con precio y botón de WhatsApp.",
            done: products.some((p) => p.nombre && p.precio),
            icon: BookOpen,
          },
          {
            t: "4 · Email plantilla",
            d: "Correo listo para avisar a tus clientes.",
            done: !!profile.nombre,
            icon: Share2,
          },
          {
            t: "5 · Plan 4 semanas",
            d: "Un paso por semana, sin agobios.",
            done: checks.final.every(Boolean),
            icon: LayoutDashboard,
          },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <article
              key={c.t}
              className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4 flex gap-3"
            >
              <div className="w-11 h-11 shrink-0 rounded-2xl bg-[var(--green-soft)] text-[var(--green)] flex items-center justify-center">
                <Icon size={20} />
              </div>
              <div>
                <p className="font-bold flex items-center gap-2">
                  {c.t}{" "}
                  {c.done && (
                    <span className="text-[var(--green)] text-[12px] bg-[var(--green-soft)] px-2 py-0.5 rounded-full">
                      Listo ✓
                    </span>
                  )}
                </p>
                <p className="text-[14px] text-[var(--muted)] leading-snug mt-0.5">{c.d}</p>
              </div>
            </article>
          );
        })}
      </div>

      <section className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4">
        <h2 className="font-display text-[20px]">Email plantilla — cópialo y úsalo</h2>
        <p className="prompt-box mt-2 text-[14px] bg-[var(--cream)] rounded-2xl p-3">
          {emailText}
        </p>
        <button
          type="button"
          onClick={() => onCopy(emailText)}
          className="mt-3 w-full py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"
        >
          <Copy size={17} /> Copiar email
        </button>
      </section>

      <Checklist
        title="Checklist final — ¿Ya tienes todo?"
        items={[
          "Mi Business DNA está guardado",
          "Mi logo y slogan están listos",
          "Mis fotos de Photoshoot están descargadas",
          "Mi Reel animado está publicado",
          "Mi catálogo está compartido por WhatsApp",
        ]}
        values={checks.final}
        onToggle={onToggleFinalCheck}
      />

      {/* Export / Backup */}
      <section className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-2">
        <h2 className="font-display text-[19px]">Respaldo y exportación</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onDownloadTxt}
            className="py-3 px-3 rounded-xl bg-[var(--cream)] border border-[var(--line)] font-bold text-[13px] flex items-center justify-center gap-1.5"
          >
            <Download size={15} /> Resumen TXT
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="py-3 px-3 rounded-xl bg-[var(--cream)] border border-[var(--line)] font-bold text-[13px] flex items-center justify-center gap-1.5"
          >
            <Download size={15} /> Respaldo JSON
          </button>
          <label className="cursor-pointer py-3 px-3 rounded-xl bg-[var(--cream)] border border-[var(--line)] font-bold text-[13px] flex items-center justify-center gap-1.5">
            <Upload size={15} /> Restaurar JSON
            <input type="file" accept=".json,application/json" onChange={onImportJson} className="hidden" />
          </label>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onRequestExample}
          className="py-4 rounded-2xl bg-[var(--terracotta)] text-white font-bold flex items-center justify-center gap-2"
        >
          <Wand2 size={18} /> Cargar ejemplo Bella Estética
        </button>
        <button
          type="button"
          onClick={onRequestClear}
          className="py-4 rounded-2xl border-2 border-[var(--ink)] font-bold flex items-center justify-center gap-2"
        >
          <RotateCcw size={18} /> Limpiar y empezar de cero
        </button>
      </div>
    </div>
  );
}

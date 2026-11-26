import React from "react";
import { Copy, ExternalLink } from "lucide-react";

export function PromptCard({
  title,
  text,
  badge,
  onCopy,
}: {
  title: string;
  text: string;
  badge?: string;
  onCopy: (text: string) => void;
}) {
  return (
    <article className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-4 card-shadow">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-bold tracking-widest text-[var(--terracotta)] uppercase">
            {badge || "Prompt listo"}
          </p>
          <h3 className="font-display text-[19px] leading-tight mt-1 [overflow-wrap:anywhere]">
            {title}
          </h3>
        </div>
        <span className="chip bg-[var(--green-soft)] text-[var(--green)] shrink-0">
          Meta AI / Gemini
        </span>
      </div>
      <p className="prompt-box mt-3 text-[15px] text-[var(--muted)] bg-[var(--cream)] rounded-2xl p-3">
        {text}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onCopy(text)}
          className="py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"
        >
          <Copy size={17} /> Copiar
        </button>
        <a
          href="https://meta.ai"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onCopy(text)}
          className="py-3.5 rounded-xl bg-[var(--terracotta)] text-white font-bold flex items-center justify-center gap-2 text-center"
        >
          Generar en Meta AI <ExternalLink size={16} />
        </a>
      </div>
    </article>
  );
}

export function Checklist({
  items,
  values,
  onToggle,
  title,
}: {
  items: string[];
  values: boolean[];
  onToggle: (i: number) => void;
  title: string;
}) {
  return (
    <section className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-4">
      <h3 className="font-display text-[19px]">{title}</h3>
      <div className="mt-3 space-y-2">
        {items.map((it, i) => (
          <label
            key={i}
            className="flex items-center gap-3 rounded-2xl bg-[var(--cream)] p-3 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={!!values[i]}
              onChange={() => onToggle(i)}
              className="!w-6 !h-6 !p-0 accent-[#C65D3B] shrink-0"
            />
            <span className="text-[15px] leading-snug [overflow-wrap:anywhere]">
              {it}
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}

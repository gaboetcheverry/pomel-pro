import React, { useEffect, useState } from "react";
import { Copy, ExternalLink, RotateCcw } from "lucide-react";

export type PromptAlternative = {
  label: string;
  text: string;
};

export function PromptCard({
  title,
  text,
  badge,
  alternatives,
  tip,
  onCopy,
}: {
  title: string;
  text: string;
  badge?: string;
  alternatives?: PromptAlternative[];
  tip?: string;
  onCopy: (text: string) => void;
}) {
  const [selectedAlt, setSelectedAlt] = useState(0);
  const [draft, setDraft] = useState(text);
  const [isDirty, setIsDirty] = useState(false);

  const activeSource =
    alternatives && alternatives[selectedAlt] ? alternatives[selectedAlt].text : text;

  useEffect(() => {
    if (!isDirty) {
      setDraft(activeSource);
    }
  }, [activeSource, isDirty]);

  const handleSelectAlt = (idx: number) => {
    setSelectedAlt(idx);
    setIsDirty(false);
    if (alternatives && alternatives[idx]) {
      setDraft(alternatives[idx].text);
    }
  };

  const handleReset = () => {
    setIsDirty(false);
    setDraft(activeSource);
  };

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

      {alternatives && alternatives.length > 0 && (
        <div className="mt-3 flex gap-1.5 flex-wrap">
          {alternatives.map((alt, i) => (
            <button
              key={alt.label}
              type="button"
              onClick={() => handleSelectAlt(i)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-bold border ${
                selectedAlt === i
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                  : "bg-[var(--cream)] border-[var(--line)] text-[var(--muted)]"
              }`}
            >
              {alt.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 relative">
        <textarea
          aria-label={`Editar prompt ${title}`}
          rows={4}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setIsDirty(true);
          }}
          className="text-[14px] leading-relaxed bg-[var(--cream)] rounded-2xl p-3 border border-[var(--line)]"
        />
        {isDirty && (
          <button
            type="button"
            onClick={handleReset}
            className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-bold text-[var(--terracotta)]"
          >
            <RotateCcw size={13} /> Restaurar prompt original
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onCopy(draft)}
          className="py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"
        >
          <Copy size={17} /> Copiar
        </button>
        <a
          href="https://meta.ai"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onCopy(draft)}
          className="py-3.5 rounded-xl bg-[var(--terracotta)] text-white font-bold flex items-center justify-center gap-2 text-center"
        >
          Generar en Meta AI <ExternalLink size={16} />
        </a>
      </div>
      {tip && (
        <p className="text-center text-[12px] text-[var(--muted)] mt-2">{tip}</p>
      )}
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

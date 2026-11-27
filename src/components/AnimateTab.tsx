import React, { useEffect, useRef, useState } from "react";
import { Clock3, Copy, Music2, Pause, Play, RotateCcw, Video } from "lucide-react";
import { getActivePaletteColors, visualFor } from "../data/presets";
import { MotionPreset, Product, Profile } from "../types";
import { PaletteColors, loadImage, renderAnimateFrame } from "../utils/canvasRenderer";
import { PromptCard } from "./SharedUI";

const PRESETS: { id: MotionPreset; label: string }[] = [
  { id: "ken-burns", label: "Zoom Cinematográfico" },
  { id: "parallax", label: "Paneo Parallax" },
  { id: "pulse", label: "Pulso Suave" },
  { id: "reveal", label: "Entrada Editorial" },
];

export function AnimateTab({
  profile,
  setProfile,
  products,
  onCopy,
  onToast,
}: {
  profile: Profile;
  setProfile: (p: Profile) => void;
  products: Product[];
  onCopy: (text: string) => void;
  onToast: (msg: string) => void;
}) {
  const [formato, setFormato] = useState<"1:1" | "9:16">("9:16");
  const [preset, setPreset] = useState<MotionPreset>("ken-burns");
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [prodIdx, setProdIdx] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const paleta = getActivePaletteColors(profile) as PaletteColors;
  const giroLabel =
    profile.giro === "Otro giro — describir en 1 frase" && profile.giroLibre
      ? profile.giroLibre
      : profile.giro || "tu negocio";
  const vis = visualFor(giroLabel);
  const negocio = profile.nombre || "Mi negocio";
  const prod = products[prodIdx];
  const estrella =
    prod?.nombre || (prodIdx === 0 ? profile.producto : "") || `Producto ${prodIdx + 1}`;

  const defaultB1 = `0–5s · Gancho: muestra ${estrella} en primer plano. Texto en pantalla: “¿Ya viste esto?” Sonido: música alegre que sube.`;
  const defaultB2 = `5–10s · Prueba: gira el producto, muestra ${vis.detalle.toLowerCase()}. Texto: “Hecho con cariño en ${negocio}”.`;
  const defaultB3 = `10–15s · Cierre: sonríe a cámara, muestra el producto terminado. Texto final: “${profile.videoFinal}”`;

  const [b1, setB1] = useState(defaultB1);
  const [b2, setB2] = useState(defaultB2);
  const [b3, setB3] = useState(defaultB3);
  const [scriptDirty, setScriptDirty] = useState(false);

  useEffect(() => {
    if (!scriptDirty) {
      setB1(defaultB1);
      setB2(defaultB2);
      setB3(defaultB3);
    }
  }, [defaultB1, defaultB2, defaultB3, scriptDirty]);

  const resetScript = () => {
    setScriptDirty(false);
    setB1(defaultB1);
    setB2(defaultB2);
    setB3(defaultB3);
  };

  useEffect(() => {
    let active = true;
    loadImage(prod?.imagen).then((loaded) => {
      if (active) imgRef.current = loaded;
    });
    return () => {
      active = false;
    };
  }, [prod?.imagen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = formato === "9:16" ? 540 : 640;
    const h = formato === "9:16" ? 960 : 640;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();
    const duration = 6000;

    const tick = (now: number) => {
      const elapsed = playing ? (now - start) % duration : 0;
      const t = elapsed / duration;
      renderAnimateFrame(ctx, w, h, t, imgRef.current, {
        preset,
        colors: paleta,
        businessName: negocio,
        productName: estrella,
        hookText: b1.split("·")[1]?.trim() || b1,
        proofText: b2.split("·")[1]?.trim() || b2,
        closingText: profile.videoFinal || "Pídelo hoy por WhatsApp.",
        emoji: vis.emoji,
        watermark: profile.aiWatermark,
      });
      if (playing) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [formato, preset, playing, paleta, negocio, estrella, b1, b2, profile.videoFinal, profile.aiWatermark, vis.emoji]);

  const handleExportVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined") {
      onToast("Tu navegador no soporta grabación de video directa.");
      return;
    }
    setPlaying(true);
    setRecording(true);
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm",
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reel-${negocio.toLowerCase().replace(/\s+/g, "-")}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setRecording(false);
      onToast("Video WebM exportado ✓");
    };

    recorder.start();
    setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, 4000);
  };

  const videoPrompts = [
    `Video de 10 segundos, vertical ${formato}, para "${negocio}". Primer plano de ${estrella}, movimiento ${preset}, ${vis.escena}. Luz cálida, colores ${paleta.join(", ")}. Sin texto.`,
    `Video de 10 segundos estilo detrás de cámaras para "${negocio}". Manos preparando ${estrella} paso a paso, ${vis.detalle.toLowerCase()}. Luz natural, ritmo alegre.`,
  ];

  return (
    <div className="space-y-5 mt-4">
      <div>
        <span className="chip bg-[var(--blush)] text-[var(--terracotta)]">
          Paso 4 · Animate (Reels & Shorts)
        </span>
        <h1 className="font-display text-[clamp(30px,8vw,42px)] leading-[0.95] mt-2">
          Anima tus fotos<br />en segundos.
        </h1>
        <p className="text-[var(--muted)] mt-2">
          Previsualiza tu Reel en tiempo real con movimiento cinematográfico y expórtalo como video o copia el guion de 15s.
        </p>
      </div>

      {/* Live Video Studio */}
      <section className="rounded-[24px] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-4 card-shadow">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFormato("1:1")}
            className={`flex-1 py-2.5 rounded-xl font-bold border-2 ${
              formato === "1:1"
                ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                : "bg-[var(--surface)] border-[var(--line)]"
            }`}
          >
            Formato 1:1
          </button>
          <button
            type="button"
            onClick={() => setFormato("9:16")}
            className={`flex-1 py-2.5 rounded-xl font-bold border-2 ${
              formato === "9:16"
                ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                : "bg-[var(--surface)] border-[var(--line)]"
            }`}
          >
            Formato 9:16 · Reels
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="anim-prod">Producto</label>
            <select
              id="anim-prod"
              value={prodIdx}
              onChange={(e) => setProdIdx(Number(e.target.value))}
            >
              {products.map((p, i) => (
                <option key={p.id} value={i}>
                  {p.nombre || `Producto ${i + 1}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="anim-preset">Estilo de animación</label>
            <select
              id="anim-preset"
              value={preset}
              onChange={(e) => setPreset(e.target.value as MotionPreset)}
            >
              {PRESETS.map((pr) => (
                <option key={pr.id} value={pr.id}>
                  {pr.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-[var(--cream)] rounded-2xl p-4 flex flex-col items-center">
          <canvas
            ref={canvasRef}
            className="max-w-full max-h-[420px] rounded-2xl shadow-lg border border-[var(--line)]"
          />
          <div className="mt-4 w-full grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="py-3.5 rounded-xl bg-[var(--ink)] text-[var(--paper)] font-bold flex items-center justify-center gap-2"
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
              {playing ? "Pausar" : "Reproducir"}
            </button>
            <button
              type="button"
              disabled={recording}
              onClick={handleExportVideo}
              className="py-3.5 rounded-xl bg-[var(--terracotta)] text-white font-bold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Video size={16} />
              {recording ? "Grabando 4s…" : "Exportar Video"}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="videoFinal">Texto de cierre del video</label>
          <textarea
            id="videoFinal"
            rows={2}
            value={profile.videoFinal}
            onChange={(e) => setProfile({ ...profile, videoFinal: e.target.value })}
          />
        </div>
      </section>

      {/* 15s Editable Carousel Script */}
      <section className="rounded-[24px] bg-[var(--ink)] text-[var(--paper)] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12px] tracking-widest font-bold text-[var(--gold)]">
            GUION CARRUSEL EDITABLE · FORMATO {formato}
          </p>
          {scriptDirty && (
            <button
              type="button"
              onClick={resetScript}
              className="text-[12px] font-bold text-[var(--gold)] flex items-center gap-1"
            >
              <RotateCcw size={13} /> Restaurar
            </button>
          )}
        </div>
        <div className="space-y-2.5">
          {[
            { label: "Escena 1 (0–5s)", val: b1, set: setB1 },
            { label: "Escena 2 (5–10s)", val: b2, set: setB2 },
            { label: "Escena 3 (10–15s)", val: b3, set: setB3 },
          ].map((item) => (
            <div key={item.label}>
              <span className="block text-[11px] font-bold text-white/70 mb-1">
                {item.label}
              </span>
              <textarea
                aria-label={item.label}
                rows={2}
                value={item.val}
                onChange={(e) => {
                  item.set(e.target.value);
                  setScriptDirty(true);
                }}
                className="!bg-white/10 !text-white !border-white/15 !rounded-2xl !p-3 text-[14px] leading-snug"
              />
            </div>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className="chip bg-white/15 flex items-center gap-1">
            <Music2 size={14} /> Música: pop alegre, ritmo medio
          </span>
          <span className="chip bg-white/15 flex items-center gap-1">
            <Clock3 size={14} /> 15 segundos exactos
          </span>
        </div>
        <button
          type="button"
          onClick={() => onCopy(`${b1}\n${b2}\n${b3}`)}
          className="w-full py-3 rounded-xl bg-white/15 hover:bg-white/25 font-bold flex items-center justify-center gap-2"
        >
          <Copy size={16} /> Copiar guion 15s
        </button>
      </section>

      {videoPrompts.map((p, i) => (
        <PromptCard
          key={i}
          title={`Prompt de video ${i + 1} — Veo / Meta AI`}
          text={p}
          badge="Video 10s"
          onCopy={onCopy}
        />
      ))}
    </div>
  );
}

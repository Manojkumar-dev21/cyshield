"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface GlyphMatrixProps extends React.HTMLAttributes<HTMLCanvasElement> {
  /** Characters to randomly pick from */
  glyphs?: string;
  /** Cell size in px (also font size) */
  cellSize?: number;
  /** Probability (0-1) a cell mutates each tick */
  mutationRate?: number;
  /** Tick interval in ms */
  interval?: number;
  /** Fade out toward bottom (0 = no fade) */
  fadeBottom?: number;
  /** Glyph color (any CSS color). Pass a theme-aware value from the consumer. */
  color?: string;
  /** Optional array of CSS colors to pick per cell (overrides single color when non-empty). */
  colors?: readonly string[];
}

type RGBA = { r: number; g: number; b: number; a: number };

function resolveColor(value: string, fallback = "#3ddc84"): RGBA {
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const probeCtx = probe.getContext("2d");
  if (!probeCtx) return { r: 61, g: 220, b: 132, a: 1 };
  probeCtx.fillStyle = fallback;
  probeCtx.fillStyle = value;
  probeCtx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
  return { r, g, b, a: a / 255 };
}

/**
 * GlyphMatrix — an animated grid of subtly shifting glyphs.
 * Supports either a single `color` or a multi-color `colors` palette.
 */
export function GlyphMatrix({
  glyphs = "01·•+*/\\<>=",
  cellSize = 14,
  mutationRate = 0.04,
  interval = 90,
  className,
  fadeBottom = 0.6,
  color = "#3ddc84",
  colors,
  style,
  ...props
}: GlyphMatrixProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef<RGBA[]>([{ r: 61, g: 220, b: 132, a: 1 }]);

  useEffect(() => {
    const list = colors && colors.length > 0 ? colors : [color];
    paletteRef.current = list.map((c) => resolveColor(c, color));
  }, [color, colors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0;
    let rows = 0;
    let cells: string[] = [];
    let alphas: number[] = [];
    let colorIdx: number[] = [];
    let raf = 0;
    let last = 0;
    let stopped = false;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const { clientWidth: w, clientHeight: h } = canvas;
      if (w <= 0 || h <= 0) {
        cols = 0;
        rows = 0;
        cells = [];
        alphas = [];
        colorIdx = [];
        return;
      }

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(w / cellSize);
      rows = Math.ceil(h / cellSize);
      const total = cols * rows;
      const pLen = Math.max(1, paletteRef.current.length);

      cells = Array.from({ length: total }, () => glyphs[Math.floor(Math.random() * glyphs.length)]);
      alphas = Array.from({ length: total }, () => 0.08 + Math.random() * 0.35);
      colorIdx = Array.from({ length: total }, () => Math.floor(Math.random() * pLen));
    };

    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (w <= 0 || h <= 0 || cols <= 0 || rows <= 0) return;
      ctx.clearRect(0, 0, w, h);

      ctx.font = `${cellSize - 2}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = "top";

      const pal = paletteRef.current;
      for (let y = 0; y < rows; y++) {
        const fade = fadeBottom > 0 ? 1 - (y / rows) * fadeBottom : 1;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const { r, g, b, a: colorAlpha } = pal[colorIdx[i] % pal.length];
          const a = alphas[i] * fade * colorAlpha;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
          ctx.fillText(cells[i], x * cellSize, y * cellSize);
        }
      }
    };

    const tick = (t: number) => {
      if (stopped) return;

      if (t - last >= interval) {
        last = t;
        const total = cols * rows;
        if (total > 0) {
          const pLen = Math.max(1, paletteRef.current.length);
          const mutations = Math.max(1, Math.floor(total * mutationRate));
          for (let n = 0; n < mutations; n++) {
            const i = Math.floor(Math.random() * total);
            cells[i] = glyphs[Math.floor(Math.random() * glyphs.length)];
            alphas[i] = 0.08 + Math.random() * 0.45;
            colorIdx[i] = Math.floor(Math.random() * pLen);
          }
          draw();
        }
      }

      raf = requestAnimationFrame(tick);
    };

    resize();
    draw();
    if (!reduceMotion) raf = requestAnimationFrame(tick);

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [glyphs, cellSize, mutationRate, interval, fadeBottom]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("pointer-events-none", className)}
      style={{ width: "100%", height: "100%", display: "block", ...style }}
      aria-hidden="true"
      {...props}
    />
  );
}

export default GlyphMatrix;

"use client";

import { useEffect, useRef } from "react";

/**
 * Ambient LED dot-matrix background (same language as the hero):
 * scanline rows of rainbow dots whose size follows slow travelling waves,
 * with occasional row-glitch shifts. Fades toward the centre (`mask`).
 */
const RAINBOW = ["#ffb02e", "#3ddc84", "#22b8f0", "#7b5cff", "#ff4fb8", "#ff8a3d"];
const LEVELS = [0, 0.26, 0.52, 0.78, 1];
const fract = (x: number) => x - Math.floor(x);
const hash = (a: number, b: number) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);

function rainbowAt(x: number) {
  const p = Math.min(0.9999, Math.max(0, x)) * (RAINBOW.length - 1);
  const i = Math.floor(p), f = p - i;
  const a = parseInt(RAINBOW[i].slice(1), 16), b = parseInt(RAINBOW[i + 1].slice(1), 16);
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

export default function DotField({
  className = "",
  intensity = 1,
  mask = "edges",
}: {
  className?: string;
  intensity?: number;
  /** "edges": dots on left/right, clear centre. "bottom": dots rise from the bottom. "full": everywhere. */
  mask?: "edges" | "bottom" | "full";
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, DPR = 1, step = 8, rowStep = 16, cols = 0, rows = 0, R = 3;
    let colors: string[] = [];
    let raf = 0;
    let visible = false;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      DPR = Math.min(2, devicePixelRatio || 1);
      canvas.width = W * DPR; canvas.height = H * DPR;
      step = Math.max(6, W / 170);
      rowStep = step * 2.05;
      cols = Math.ceil(W / step); rows = Math.ceil(H / rowStep);
      R = step * 0.46;
      colors = Array.from({ length: cols }, (_, i) => rainbowAt(i / cols));
    };

    const smooth = (a: number, b: number, x: number) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };

    const render = (t: number) => {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const tick = Math.floor(t * 7);
      for (let j = 0; j < rows; j++) {
        const shift = hash(j, tick) > 0.97 ? Math.round((hash(tick, j) - 0.5) * 8) : 0;
        const y = (j + 0.5) / rows;
        for (let i = 0; i < cols; i++) {
          const x = (i - shift + 0.5) / cols;
          let v =
            0.5 +
            0.3 * Math.sin(x * 9 + t * 0.6 + Math.sin(y * 4 + t * 0.3)) +
            0.25 * Math.sin(y * 7 - t * 0.5 + x * 3);
          if (mask === "edges") v *= smooth(0.18, 0.46, Math.abs(x - 0.5));
          else if (mask === "bottom") v *= smooth(0.35, 1, y);
          v *= intensity * (0.86 + 0.14 * Math.sin(t * 3.2 + hash(i, j) * 40));
          let level = 0;
          for (let q = LEVELS.length - 1; q > 0; q--) if (v >= LEVELS[q] - 0.13) { level = q; break; }
          if (!level) continue;
          ctx.fillStyle = colors[i];
          ctx.beginPath();
          ctx.arc((i + 0.5) * step, (j + 0.5) * rowStep, level === 1 ? R * 0.38 : R * LEVELS[level], 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    resize();
    const t0 = performance.now();
    const loop = (now: number) => {
      if (visible) render((now - t0) / 1000);
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    // Only animate while on screen.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (reduce && visible) render(4);
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [intensity, mask]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 block h-full w-full ${className}`} />;
}

"use client";

import { useEffect, useRef } from "react";

/**
 * A shape (shield, cube, globe, …) drawn as a live LED dot-matrix:
 * rainbow dots on scanline rows, slowly spinning (3D-style), shimmering,
 * with occasional row glitches. Only animates while visible.
 */
export const SHAPES = {
  shield: "M50 4 L88 18 L88 50 C88 74 70 90 50 97 C30 90 12 74 12 50 L12 18 Z M50 20 L72 28 L72 50 C72 64 62 74 50 79 C38 74 28 64 28 50 L28 28 Z",
  cube: "M50 6 L90 27 L90 73 L50 94 L10 73 L10 27 Z M10 27 L50 48 L90 27 M50 48 L50 94",
  globe: "M50 8 A42 42 0 1 1 49.9 8 Z M50 8 A18 42 0 1 1 49.9 8 Z M8 50 H92 M15 29 H85 M15 71 H85",
  hex: "M50 4 L90 27 L90 73 L50 96 L10 73 L10 27 Z M50 24 L72 37 L72 63 L50 76 L28 63 L28 37 Z",
  terminal: "M4 16 H96 V84 H4 Z M4 28 H96 M16 42 L30 52 L16 62 M36 64 H62",
  flag: "M22 6 V94 M22 10 H84 L70 30 L84 50 H22",
  lock: "M24 46 H76 V92 H24 Z M34 46 V32 A16 16 0 0 1 66 32 V46 M50 62 V76",
  chip: "M26 26 H74 V74 H26 Z M38 38 H62 V62 H38 Z M36 10 V26 M50 10 V26 M64 10 V26 M36 74 V90 M50 74 V90 M64 74 V90 M10 36 H26 M10 50 H26 M10 64 H26 M74 36 H90 M74 50 H90 M74 64 H90",
} as const;
export type ShapeName = keyof typeof SHAPES;

const RAINBOW = ["#ffb02e", "#3ddc84", "#22b8f0", "#7b5cff", "#ff4fb8", "#ff8a3d"];
const LEVELS = [0, 0.34, 0.67, 1];
const fract = (x: number) => x - Math.floor(x);
const hash = (a: number, b: number) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);

function rainbowAt(x: number) {
  const p = fract(x) * (RAINBOW.length - 1);
  const i = Math.floor(p), f = p - i;
  const a = parseInt(RAINBOW[i].slice(1), 16), b = parseInt(RAINBOW[i + 1].slice(1), 16);
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

export default function DotShape({
  shape,
  size = 160,
  spin = true,
  speed = 1,
  className = "",
}: {
  shape: ShapeName;
  size?: number;
  spin?: boolean;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const DPR = Math.min(2, devicePixelRatio || 1);
    canvas.width = size * DPR;
    canvas.height = size * DPR;

    const cols = Math.max(26, Math.round(size / 5.5));
    const step = size / cols;
    const rowStep = step * 1.55;
    const rows = Math.floor(size / rowStep);
    const R = step * 0.44;

    const field = document.createElement("canvas");
    field.width = cols;
    field.height = rows;
    const f = field.getContext("2d", { willReadFrequently: true })!;
    const path = new Path2D(SHAPES[shape]);
    const offset = Math.random();

    let raf = 0;
    let visible = false;

    const render = (t: number) => {
      // Draw the shape into the tiny field (one pixel = one dot)
      f.setTransform(1, 0, 0, 1, 0, 0);
      f.clearRect(0, 0, cols, rows);
      const sx = spin ? Math.cos(t * 0.6 * speed) : 1; // fake 3D spin
      f.translate(cols / 2, rows / 2);
      f.scale((cols / 108) * (0.25 + 0.75 * Math.abs(sx)), rows / 108);
      f.translate(-50, -50);
      f.fillStyle = "rgba(255,255,255,0.28)";
      f.fill(path, "evenodd");
      f.lineWidth = 7;
      f.lineJoin = "round";
      f.lineCap = "round";
      f.strokeStyle = "#fff";
      f.stroke(path);
      const d = f.getImageData(0, 0, cols, rows).data;

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const tick = Math.floor(t * 7);
      const yPad = (size - rows * rowStep) / 2;
      for (let j = 0; j < rows; j++) {
        const shift = hash(j + offset * 99, tick) > 0.94 ? Math.round((hash(tick, j) - 0.5) * 6) : 0;
        for (let i = 0; i < cols; i++) {
          const si = i - shift;
          if (si < 0 || si >= cols) continue;
          let v = d[(j * cols + si) * 4 + 3] / 255;
          if (v <= 0.05) continue;
          v *= 0.8 + 0.2 * Math.sin(t * 3.2 + hash(i, j) * 40);
          let level = 0;
          for (let q = LEVELS.length - 1; q > 0; q--) if (v >= LEVELS[q] - 0.17) { level = q; break; }
          if (!level) continue;
          ctx.fillStyle = rainbowAt(i / cols * 0.8 + j / rows * 0.2 + t * 0.06 + offset);
          ctx.beginPath();
          ctx.arc((i + 0.5) * step, yPad + (j + 0.5) * rowStep, level === 1 ? R * 0.42 : R * LEVELS[level], 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const t0 = performance.now();
    let last = 0;
    const loop = (now: number) => {
      if (visible && now - last >= 40) {
        last = now;
        render(((now - t0) / 1000) + offset * 10);
      }
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (reduce && visible) render(0.3);
    });
    io.observe(canvas);
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [shape, size, spin, speed]);

  return <canvas ref={ref} aria-hidden style={{ width: size, height: size }} className={`pointer-events-none block ${className}`} />;
}

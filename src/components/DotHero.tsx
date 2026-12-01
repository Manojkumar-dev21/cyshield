"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { images, symposium } from "@/lib/data";
import ScrambleText from "./ScrambleText";

/* ------------------------------------------------------------------
   Dot-matrix hero: two of the Gemini images are rendered live as a
   colourful LED halftone (scanline rows of dots). They drift, breathe,
   roll, and glitch-dissolve dot by dot into a second image and back.
------------------------------------------------------------------- */

const LOOP = 20;
const LEVELS = [0, 0.26, 0.52, 0.78, 1];
const RAINBOW = ["#ffb02e", "#3ddc84", "#22b8f0", "#7b5cff", "#ff4fb8", "#ff8a3d"];

const fract = (x: number) => x - Math.floor(x);
const hash = (a: number, b: number) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mixAt = (t: number, on: number, off: number, dur: number) => smooth(on, on + dur, t) * (1 - smooth(off, off + dur, t));

function lerpColor(stops: string[], x: number) {
  const p = Math.min(0.9999, Math.max(0, x)) * (stops.length - 1);
  const i = Math.floor(p);
  const f = p - i;
  const a = parseInt(stops[i].slice(1), 16);
  const b = parseInt(stops[i + 1].slice(1), 16);
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

function loadTile(src: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = 420;
      const h = Math.round((img.height / img.width) * w);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, w, h);
      resolve(c);
    };
    // Fall back to the original file if the optimiser is unavailable.
    img.onerror = () => {
      if (img.src.includes("/_next/image")) img.src = src;
      else reject(new Error(`Could not load ${src}`));
    };
    // Small optimised copy (the canvas only samples ~420px wide), not the full multi-MB PNG.
    img.src = `/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`;
  });
}

export default function DotHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let alive = true;

    // Pose A: left = mascot, right = prompting. Pose B: left = CTF, right = mascot (mirrored).
    const srcA = [images.mascot, images.prompting];
    const srcB = [images.ctf, images.mascot];
    if (srcA.some((s) => !s) || srcB.some((s) => !s)) return;

    let W = 0, H = 0, DPR = 1, step = 7, rowStep = 14, cols = 0, rows = 0, R = 3;
    let seeds = new Float32Array(0);
    let rainbow: string[] = [];
    const fA = document.createElement("canvas");
    const fB = document.createElement("canvas");
    const cA = fA.getContext("2d", { willReadFrequently: true })!;
    const cB = fB.getContext("2d", { willReadFrequently: true })!;
    let tiles: HTMLCanvasElement[] = [];

    function resize() {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      DPR = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * DPR;
      canvas.height = H * DPR;
      step = Math.max(6, W / 175);
      rowStep = step * 2.05;
      cols = Math.ceil(W / step);
      rows = Math.ceil(H / rowStep);
      R = step * 0.46;
      fA.width = fB.width = cols;
      fA.height = fB.height = rows;
      seeds = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) seeds[j * cols + i] = 0.55 * hash(i, j) + 0.45 * hash(j * 3.1, 7.7);
      rainbow = Array.from({ length: cols }, (_, i) => lerpColor(RAINBOW, i / cols));
    }

    function drawHand(f: CanvasRenderingContext2D, tile: HTMLCanvasElement, left: boolean, t: number, mirror: boolean) {
      const portrait = H > W;
      const a = (2 * Math.PI * t) / LOOP;
      const ph = left ? 0 : Math.PI;
      const hw = W * (portrait ? 0.5 : 0.34);
      const hh = hw * (tile.height / tile.width);
      const cy = H * (portrait ? 0.74 : 0.6);
      const reach = (0.02 * Math.sin(a + ph) + 0.008 * Math.sin(2 * a + 1.3 + ph)) * W;
      const scale = 1 + 0.06 * Math.sin(a + 0.9 + ph);
      const rot = (left ? 1 : -1) * 0.04 * Math.sin(a + 2.1 + ph);
      const x = left ? W * (portrait ? -0.02 : 0.02) + reach : W - hw - W * (portrait ? -0.02 : 0.02) - reach;
      const px = left ? x : x + hw;

      f.save();
      f.scale(cols / W, rows / H);
      f.translate(px, cy);
      f.rotate(rot);
      f.scale(scale, scale);
      f.translate(-px, -cy);
      if (mirror) {
        f.translate(x + hw, 0);
        f.scale(-1, 1);
        f.drawImage(tile, 0, cy - hh / 2, hw, hh);
      } else {
        f.drawImage(tile, x, cy - hh / 2, hw, hh);
      }
      f.restore();
    }

    function render(time: number) {
      const t = ((time % LOOP) + LOOP) % LOOP;
      for (const [f, l, r, mirrorR] of [
        [cA, tiles[0], tiles[1], false],
        [cB, tiles[2], tiles[3], true],
      ] as const) {
        f.setTransform(1, 0, 0, 1, 0, 0);
        f.fillStyle = "#000";
        f.fillRect(0, 0, cols, rows);
        drawHand(f, l, true, t, false);
        drawHand(f, r, false, t, mirrorR);
      }
      const dA = cA.getImageData(0, 0, cols, rows).data;
      const dB = cB.getImageData(0, 0, cols, rows).data;

      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const portrait = H > W;
      const mL = mixAt(t, 6.2, 14.6, 1.6);
      const mR = mixAt(t, 2.4, 10.4, 1.6);
      const tick = Math.floor(t * 7);
      const qx = portrait ? 0.44 : 0.2;
      const qy = portrait ? 0.36 : 0.4;

      for (let j = 0; j < rows; j++) {
        const shift = hash(j, tick) > 0.965 ? Math.round((hash(tick, j) - 0.5) * 8) : 0;
        const ey = ((j + 0.5) * rowStep / H - qy) / (portrait ? 0.1 : 0.12);
        for (let i = 0; i < cols; i++) {
          const seed = seeds[j * cols + i];
          const m = i < cols / 2 ? mL : mR;
          const useB = seed < m;
          const si = Math.min(cols - 1, Math.max(0, i - shift));
          const d = useB ? dB : dA;
          const k = (j * cols + si) * 4;
          const r = d[k], g = d[k + 1], b = d[k + 2];

          const max = Math.max(r, g, b), min = Math.min(r, g, b);
          const lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
          let v = Math.min(1, Math.max(0, (lum - 0.16) / 0.5));
          if (v <= 0) continue;

          if (m > 0.001 && m < 0.999) {
            const dist = Math.abs(seed - m);
            if (dist < 0.12) {
              v *= dist / 0.12;
              if (hash(i + tick, j) <= 0.4) v *= 0.3;
            }
          }
          v *= 0.86 + 0.14 * Math.sin(t * 3.2 + seed * 40);
          const cx = Math.abs((i + 0.5) / cols - 0.5);
          v *= smooth(0.035, 0.11, cx);
          v *= smooth(0.85, 1.25, Math.hypot(cx / qx, ey));

          let level = 0;
          for (let q = LEVELS.length - 1; q > 0; q--) if (v >= LEVELS[q] - 0.13) { level = q; break; }
          if (!level) continue;

          const sat = max === 0 ? 0 : (max - min) / max;
          // Quantise colours so dots can be batched into a few fills per frame.
          const color = sat > 0.35 ? quant(r, g, b) : rainbow[i];
          const rad = level === 1 ? R * 0.38 : R * LEVELS[level];
          let list = buckets.get(color);
          if (!list) buckets.set(color, (list = []));
          list.push((i + 0.5) * step, (j + 0.5) * rowStep, rad);
        }
      }

      // One path + one fill per colour instead of one per dot.
      for (const [color, list] of buckets) {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let n = 0; n < list.length; n += 3) {
          ctx.moveTo(list[n] + list[n + 2], list[n + 1]);
          ctx.arc(list[n], list[n + 1], list[n + 2], 0, Math.PI * 2);
        }
        ctx.fill();
        list.length = 0;
      }
    }

    const buckets = new Map<string, number[]>();
    const quantCache = new Map<number, string>();
    function quant(r: number, g: number, b: number) {
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      let s = quantCache.get(key);
      if (!s) quantCache.set(key, (s = `rgb(${(r >> 4) * 17},${(g >> 4) * 17},${(b >> 4) * 17})`));
      return s;
    }

    Promise.all([...srcA, ...srcB].map((s) => loadTile(s!))).then((t) => {
      if (!alive) return;
      tiles = t;
      resize();
      const t0 = performance.now();
      let last = 0;
      const loop = (now: number) => {
        // ~30 fps is plenty for this slow motion, and only while the hero is on screen.
        if (visible && now - last >= 33) {
          last = now;
          render((now - t0) / 1000);
        }
        raf = requestAnimationFrame(loop);
      };
      if (reduce) render(1);
      else raf = requestAnimationFrame(loop);
    });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const ro = new ResizeObserver(() => tiles.length && resize());
    ro.observe(canvas);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <section className="dot-hero relative flex h-screen min-h-[680px] flex-col items-center overflow-hidden bg-[#0a0b0a] font-inter text-white">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden />
      {/* soft dark halo so the headline always reads above the dots */}
      <div className="pointer-events-none absolute left-1/2 top-[38%] h-[420px] w-[min(90vw,820px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0a0b0a]/80 blur-3xl" />

      {/* Copy */}
      <div className="relative z-[3] mt-[clamp(110px,17vh,170px)] w-[min(92vw,780px)] text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-5 text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#a3a3a3]"
        >
          {symposium.department} · {symposium.collegeShort}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="text-[clamp(38px,3.9vw,70px)] font-medium leading-[1.04] tracking-[-0.035em]"
        >
          <ScrambleText text={`${symposium.kind}.`} delay={200} duration={1000} className="block text-[#8a8a8a]" />
          <span className="rainbow-text">CYSHIELD</span> — <ScrambleText text="Think. Test. Conquer." delay={600} duration={1100} />
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="mx-auto mt-5 max-w-[380px] text-[clamp(13.5px,1.05vw,16px)] leading-[1.5] text-[#b5b5b5]"
        >
          Two events. One arena. Capture The Flag and Prompting at {symposium.college}.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="cta relative mt-[clamp(34px,3.6vw,52px)] inline-block"
        >
          <a href="#register" className="relative z-[1] inline-block rounded-full bg-white px-6 py-3 text-[14px] font-medium text-[#0a0b0a] transition-transform duration-300">
            Register now
          </a>
        </motion.div>
      </div>
    </section>
  );
}

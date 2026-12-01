"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";

/**
 * Matrix-style text decode: when scrolled into view, each letter cycles
 * through random glyphs (green) and locks into place left → right.
 */
const GLYPHS = "01アイウエオカキクケコサシスセソ<>/\\{}[]#$%&*+=";

export default function ScrambleText({
  text,
  className = "",
  delay = 0,
  duration = 900,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  /** total ms for the reveal sweep */
  duration?: number;
  as?: "span" | "p" | "h1" | "h2" | "h3";
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [out, setOut] = useState<{ ch: string; done: boolean }[]>(() =>
    [...text].map((ch) => ({ ch: ch === " " ? " " : ch, done: false })),
  );
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => {
        setOut([...text].map((ch) => ({ ch, done: true })));
        setStarted(true);
      });
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    let last = 0;
    const chars = [...text];
    const per = duration / Math.max(1, chars.length);
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const el = now - start;
      if (el >= 0) setStarted(true);
      if (now - last > 45 || el > duration + 300) {
        last = now;
        const next = chars.map((ch, i) => {
          if (ch === " ") return { ch, done: true };
          const lockAt = i * per + 250;
          if (el >= lockAt) return { ch, done: true };
          return { ch: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], done: false };
        });
        setOut(next);
        if (next.every((c) => c.done)) return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, text, delay, duration]);

  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      <span aria-hidden style={{ opacity: started ? 1 : 0, transition: "opacity .2s" }}>
        {out.map((c, i) =>
          c.done ? (
            <span key={i}>{c.ch}</span>
          ) : (
            <span key={i} className="text-[#3ddc84]" style={{ textShadow: "0 0 10px rgba(61,220,132,.7)" }}>
              {c.ch}
            </span>
          ),
        )}
      </span>
    </Tag>
  );
}

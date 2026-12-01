"use client";

import { motion } from "motion/react";

// Line-only (wireframe) shapes tied to the event themes:
// cube = data block / CTF box, shield = security, globe = network, hex = circuit, terminal = prompting.

type ShapeProps = { size?: number; className?: string; stroke?: string };
const base = (stroke = "#a6f22e") => ({ fill: "none", stroke, strokeWidth: 1.2, strokeLinejoin: "round" as const });

export function WireCube({ size = 120, className = "", stroke }: ShapeProps) {
  const s = base(stroke);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      <path d="M50 8 L88 28 L88 72 L50 92 L12 72 L12 28 Z" {...s} />
      <path d="M12 28 L50 48 L88 28 M50 48 L50 92" {...s} />
      <path d="M31 18 L69 38 L69 82 M69 18 L31 38 L31 82" {...s} opacity=".35" />
    </svg>
  );
}

export function WireShield({ size = 120, className = "", stroke }: ShapeProps) {
  const s = base(stroke);
  return (
    <svg viewBox="0 0 100 110" width={size} height={size * 1.1} className={className} aria-hidden>
      <path d="M50 5 L90 20 L90 55 C90 80 70 97 50 105 C30 97 10 80 10 55 L10 20 Z" {...s} />
      <path d="M50 18 L78 29 L78 55 C78 73 64 86 50 92 C36 86 22 73 22 55 L22 29 Z" {...s} opacity=".5" />
      <path d="M50 5 L50 105 M10 20 L90 55 M90 20 L10 55" {...s} opacity=".25" />
      <rect x="40" y="48" width="20" height="16" {...s} />
      <path d="M44 48 V41 a6 6 0 0 1 12 0 V48" {...s} />
    </svg>
  );
}

export function WireGlobe({ size = 140, className = "", stroke }: ShapeProps) {
  const s = base(stroke);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      <circle cx="50" cy="50" r="42" {...s} />
      <ellipse cx="50" cy="50" rx="18" ry="42" {...s} />
      <ellipse cx="50" cy="50" rx="34" ry="42" {...s} opacity=".5" />
      <path d="M8 50 H92 M14 30 H86 M14 70 H86" {...s} opacity=".6" />
      {[[20, 32], [72, 26], [62, 68], [30, 74]].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x - 2} y={y - 2} width="4" height="4" fill={stroke ?? "#a6f22e"} />
      ))}
    </svg>
  );
}

export function WireHex({ size = 110, className = "", stroke }: ShapeProps) {
  const s = base(stroke);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      <path d="M50 4 L90 27 L90 73 L50 96 L10 73 L10 27 Z" {...s} />
      <path d="M50 22 L74 36 L74 64 L50 78 L26 64 L26 36 Z" {...s} opacity=".55" />
      <path d="M50 4 V22 M90 27 L74 36 M90 73 L74 64 M50 96 V78 M10 73 L26 64 M10 27 L26 36" {...s} opacity=".4" />
      <circle cx="50" cy="50" r="5" {...s} />
    </svg>
  );
}

export function WireTerminal({ size = 130, className = "", stroke }: ShapeProps) {
  const s = base(stroke);
  return (
    <svg viewBox="0 0 120 90" width={size} height={size * 0.75} className={className} aria-hidden>
      <rect x="4" y="4" width="112" height="82" {...s} />
      <path d="M4 18 H116" {...s} />
      <path d="M16 34 L28 44 L16 54" {...s} />
      <path d="M34 56 H58" {...s} />
      <path d="M16 70 H90 M16 78 H70" {...s} opacity=".35" />
    </svg>
  );
}

/** Wraps a shape with a slow float + rotate loop. */
export function Floating({
  children,
  className = "",
  duration = 12,
  delay = 0,
  rotate = 20,
  distance = 18,
}: {
  children: React.ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  rotate?: number;
  distance?: number;
}) {
  return (
    <motion.div
      className={`pointer-events-none absolute ${className}`}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1, y: [0, -distance, 0], rotate: [0, rotate, 0] }}
      transition={{
        opacity: { duration: 1.2, delay },
        scale: { duration: 1.2, delay },
        y: { duration, repeat: Infinity, ease: "easeInOut", delay },
        rotate: { duration: duration * 1.6, repeat: Infinity, ease: "easeInOut", delay },
      }}
    >
      {children}
    </motion.div>
  );
}

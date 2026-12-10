"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { images, symposium } from "@/lib/data";
import { ease } from "./Motion";
import { Mascot, PixelMountains } from "./Pixel";
import { Floating, WireCube, WireGlobe, WireHex, WireShield, WireTerminal } from "./Wireframes";

const TITLE = "CYSHIELD".split("");
const WORDS = ["Think", "Test", "Conquer"];

export default function Hero() {
  // Mouse parallax: layers drift by different amounts.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const farX = useTransform(sx, (v) => v * -20);
  const farY = useTransform(sy, (v) => v * -20);
  const nearX = useTransform(sx, (v) => v * 30);
  const nearY = useTransform(sy, (v) => v * 30);

  function onMove(e: React.MouseEvent) {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  return (
    <section onMouseMove={onMove} className="streaks relative overflow-hidden">
      <div className="pixel-grid absolute inset-0 opacity-60" />

      {/* Wireframe layer */}
      <motion.div style={{ x: farX, y: farY }} className="absolute inset-0 opacity-50">
        <Floating className="left-[4%] top-[12%]" duration={10}><WireCube size={110} /></Floating>
        <Floating className="right-[6%] top-[8%]" duration={14} delay={0.4} rotate={-25}><WireGlobe size={150} /></Floating>
        <Floating className="left-[10%] bottom-[22%] hidden md:block" duration={11} delay={0.8}><WireHex size={90} stroke="#2ee6b5" /></Floating>
        <Floating className="right-[3%] bottom-[30%] hidden md:block" duration={13} delay={0.2} rotate={10}><WireTerminal size={130} /></Floating>
        <Floating className="left-[46%] top-[42%] hidden lg:block" duration={16} delay={1} rotate={-12}><WireShield size={70} stroke="#2ee6b5" /></Floating>
      </motion.div>

      <div className="relative mx-auto max-w-6xl px-5 pt-14 text-center">
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="font-display text-sm font-extrabold uppercase tracking-[0.15em] sm:text-lg"
        >
          {symposium.department}
        </motion.p>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25, duration: 0.6 }} className="mt-3 flex items-center justify-center gap-4">
          <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3, duration: 0.8, ease }} className="h-px w-12 origin-right bg-lime sm:w-24" />
          <span className="font-pixel text-[10px] uppercase tracking-[0.25em] text-lime sm:text-xs">Organises</span>
          <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3, duration: 0.8, ease }} className="h-px w-12 origin-left bg-lime sm:w-24" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, letterSpacing: "1em" }}
          animate={{ opacity: 1, letterSpacing: "0.5em" }}
          transition={{ delay: 0.4, duration: 1, ease }}
          className="mt-3 text-sm font-bold uppercase text-slate-200"
        >
          {symposium.kind}
        </motion.p>

        {/* Title with drawn swoosh + letter cascade */}
        <div className="relative mx-auto mt-6 inline-block">
          <svg viewBox="0 0 600 140" className="absolute -inset-x-10 -inset-y-6 h-[calc(100%+3rem)] w-[calc(100%+5rem)]" aria-hidden>
            <motion.path
              d="M40 110 C 120 140, 420 140, 560 30"
              fill="none" stroke="#a6f22e" strokeWidth="7" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.1, duration: 1.1, ease }}
            />
            <motion.path
              d="M20 95 C 40 40, 200 10, 330 12"
              fill="none" stroke="#a6f22e" strokeWidth="3" strokeLinecap="round" opacity=".6"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.3, duration: 1, ease }}
            />
          </svg>
          <h1 className="relative flex font-display text-[3.4rem] font-black uppercase italic leading-none tracking-tight drop-shadow-[0_6px_0_rgba(0,0,0,0.5)] sm:text-[7.5rem]" aria-label="CYSHIELD">
            {TITLE.map((c, i) => (
              <motion.span
                key={i}
                aria-hidden
                initial={{ opacity: 0, y: 60, rotateX: -90, skewX: -12 }}
                animate={{ opacity: 1, y: 0, rotateX: 0, skewX: 0 }}
                transition={{ delay: 0.5 + i * 0.06, type: "spring", stiffness: 180, damping: 14 }}
                className="inline-block"
              >
                {c}
              </motion.span>
            ))}
          </h1>
        </div>

        <div className="mt-12 grid items-end gap-10 md:grid-cols-2">
          {/* Mascot (Gemini PNG if provided, otherwise pixel robot) */}
          <motion.div style={{ x: nearX, y: nearY }} className="mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -80, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 0.9, type: "spring", stiffness: 70, damping: 14 }}
            >
              <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}>
                {images.mascot ? (
                  <Image src={images.mascot} alt="CYSHIELD mascot" width={340} height={340} priority className="pixelated h-auto w-56 sm:w-80" />
                ) : (
                  <>
                    <Mascot size={9} className="hidden sm:inline-block" />
                    <Mascot size={6} className="sm:hidden" />
                  </>
                )}
              </motion.div>
            </motion.div>
          </motion.div>

          <div className="pb-16 text-left md:border-l-4 md:border-lime md:pl-8">
            <p className="font-display text-5xl font-black uppercase italic leading-[0.95] sm:text-7xl">
              {WORDS.map((w, i) => (
                <span key={w} className="block overflow-hidden">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 1.2 + i * 0.15, duration: 0.8, ease }}
                  >
                    {w}
                    <motion.span
                      className="text-lime"
                      initial={{ opacity: 0, scale: 3 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.6 + i * 0.15, type: "spring", stiffness: 300 }}
                    >
                      .
                    </motion.span>
                  </motion.span>
                </span>
              ))}
            </p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.9, duration: 0.8 }}
              className="mt-5 font-semibold italic tracking-[0.3em] text-slate-200"
            >
              Four events. One arena.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.05, duration: 0.7, ease }}
              className="mt-8 flex flex-wrap gap-4"
            >
              <motion.a
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                href={symposium.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cut bg-lime px-8 py-3.5 font-display text-lg font-black uppercase italic text-bg shadow-[0_0_30px_rgba(166,242,46,0.35)]"
              >
                Register ▸
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.05, backgroundColor: "rgba(166,242,46,0.12)" }} whileTap={{ scale: 0.95 }}
                href="#events"
                className="cut px-8 py-3.5 font-display text-lg font-black uppercase italic ring-2 ring-inset ring-lime"
              >
                View Events
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>

      <motion.div initial={{ y: 60 }} animate={{ y: 0 }} transition={{ delay: 0.6, duration: 1.2, ease }}>
        <PixelMountains className="relative -mt-10 h-20 sm:h-28" />
      </motion.div>
    </section>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { EventId, EventInfo } from "@/lib/data";
import { TiltCard, ease } from "./Motion";
import { Pixel, eye, keyboard, pixelFlag, target } from "./Pixel";
import ScrambleText from "./ScrambleText";

const EVENT_ICON: Record<EventId, string[]> = {
  ctf: pixelFlag,
  prompting: keyboard,
  "poster-design": eye,
  forensic: target,
};

export default function EventCard({
  ev,
  index,
  art,
  color,
}: {
  ev: EventInfo;
  index: number;
  art: string | null;
  color: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const showRules = hovered || pinned;
  const displayTitle = ev.displayTitle;
  const iconMap = EVENT_ICON[ev.id];

  return (
    <TiltCard className="h-full">
      <article
        onMouseLeave={() => setHovered(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setHovered(false);
            setPinned(false);
          }
        }}
        className="card relative flex h-full flex-col overflow-hidden p-3"
      >
        <div className="relative flex flex-1 flex-col">
          {art ? (
            <div className="overflow-hidden rounded-[18px]">
              <Image
                src={art}
                alt={`${ev.title} illustration`}
                width={1140}
                height={740}
                className="pixelated aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          ) : (
            <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-[18px] border border-white/10 bg-[#0d100f]">
              <div
                className="pointer-events-none absolute inset-0 opacity-35"
                style={{ background: `radial-gradient(circle at 50% 50%, ${color}, transparent 70%)` }}
              />
              <Pixel map={iconMap} size={11} />
            </div>
          )}

          <div className="flex flex-1 flex-col px-5 pt-6">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#a3a3a3]">
                Game 0{index + 1}
              </span>
              <Pixel map={iconMap} size={3} />
            </div>
            <ScrambleText
              as="h3"
              text={displayTitle}
              className="mt-3 text-[clamp(28px,2.6vw,40px)] font-medium leading-none tracking-[-0.035em] text-white"
            />
            <p className="mt-2 text-[15px]" style={{ color }}>
              {ev.subtitle}
            </p>
            <p className="mt-4 flex-1 text-[15px] leading-[1.6] text-[#c2c2c2]">{ev.pitch}</p>
          </div>

          {/* Hover / click preview of this event's individual rules */}
          <AnimatePresence>
            {showRules && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.22, ease }}
                className="absolute inset-0 z-10 flex flex-col overflow-hidden rounded-[18px] border border-white/15 bg-[#121413]/96 p-5 backdrop-blur-md"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ background: color, boxShadow: `0 0 10px ${color}` }}
                    />
                    <p className="text-[16px] font-medium tracking-[-0.02em] text-white">
                      {displayTitle} Rules
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#8a8a8a]">
                      {ev.rules.length} rules
                    </span>
                    {pinned && (
                      <button
                        type="button"
                        aria-label={`Close ${displayTitle} rules`}
                        onClick={() => {
                          setPinned(false);
                          setHovered(false);
                        }}
                        className="grid h-6 w-6 place-items-center rounded-full border border-white/15 text-xs text-white/75 transition hover:border-white/40 hover:text-white"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>

                <ol className="mt-3.5 flex-1 space-y-2.5 overflow-y-auto pr-1 text-[13.5px] leading-[1.5] text-[#d4d4d4]">
                  {ev.rules.map((rule, n) => (
                    <li key={rule} className="flex gap-3">
                      <span className="w-5 shrink-0 pt-px text-[12px] tabular-nums" style={{ color }}>
                        {String(n + 1).padStart(2, "0")}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative z-20 mx-5 mb-5 mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5 text-[13px]">
          <span className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-white/90">{ev.team}</span>
          <span className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-white/90">{ev.duration}</span>
          <button
            type="button"
            aria-expanded={showRules}
            onMouseEnter={() => setHovered(true)}
            onFocus={() => setHovered(true)}
            onBlur={() => setHovered(false)}
            onClick={() => {
              if (pinned) {
                setPinned(false);
                setHovered(false);
              } else {
                setPinned(true);
              }
            }}
            className={`ml-auto inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition ${
              showRules
                ? "border-white/40 bg-white/10 text-white"
                : "border-white/15 bg-white/[0.04] text-white/85 hover:border-white/40 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
            {pinned ? "Hide rules" : "Read rules"}
          </button>
        </div>
      </article>
    </TiltCard>
  );
}

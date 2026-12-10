"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { images, symposium } from "@/lib/data";

const links = [
  { href: "#about", label: "About", color: "#ffb02e" },
  { href: "#events", label: "Events", color: "#3ddc84" },
  { href: "#rules", label: "Rules", color: "#22b8f0" },
  { href: "#contact", label: "Contact", color: "#ff4fb8" },
];

// Deterministic 8x3 pixel cells for zero-jitter stepped pixel hover backdrop
const PIXEL_CELLS = Array.from({ length: 24 }, (_, idx) => ({
  idx,
  delayMs: ((idx * 17) % 7) * 35,
}));

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`relative z-50 -mb-[72px] text-white transition-all duration-500 md:-mb-[80px] ${
        scrolled || open ? "border-b border-white/10 bg-[#0a0b0a]/80 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <nav className={`mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center px-5 transition-all duration-500 md:grid-cols-[1fr_auto_1fr] ${scrolled ? "py-3" : "py-4 md:py-5"}`}>
        {/* Logo */}
        <a href="#top" className="flex items-center gap-2.5 justify-self-start" aria-label="CYSHIELD home">
          {images.cyshieldLogo ? (
            <Image
              src={images.cyshieldLogo}
              alt="CYSHIELD logo"
              width={26}
              height={30}
              className="h-7 w-auto object-contain"
            />
          ) : (
            <svg width="20" height="22" viewBox="0 0 16 18" aria-hidden>
              <defs>
                <linearGradient id="nav-rb" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ffcf5a" />
                  <stop offset=".35" stopColor="#7dffa8" />
                  <stop offset=".65" stopColor="#5ad7ff" />
                  <stop offset="1" stopColor="#ff6fd8" />
                </linearGradient>
              </defs>
              <path d="M8 0l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V3z" fill="url(#nav-rb)" />
              <path d="M8 4.5l4 1.5v3c0 2.3-1.7 4-4 4.6-2.3-.6-4-2.3-4-4.6V6z" fill="#0a0b0a" />
            </svg>
          )}
          <span className="text-[16px] font-semibold tracking-[-0.01em] text-white">CYSHIELD</span>
        </a>

        {/* Links (centered) with stepped pixel hover */}
        <div className="hidden items-center gap-[clamp(10px,1.8vw,24px)] text-[13.5px] md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="group relative inline-flex items-center justify-center px-3.5 py-2 text-white/75 transition-colors duration-150 hover:text-white focus-visible:text-white focus-visible:outline-none"
            >
              {/* Stepped pixel mosaic fill */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 grid grid-cols-8 grid-rows-3 gap-[2px] p-[3px] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {PIXEL_CELLS.map((cell) => (
                  <span
                    key={cell.idx}
                    style={{
                      backgroundColor: l.color,
                      transitionDelay: `${cell.delayMs}ms`,
                    }}
                    className="h-full w-full opacity-0 transition-opacity duration-75 [transition-timing-function:steps(2)] group-hover:opacity-[0.18] group-focus-visible:opacity-[0.18]"
                  />
                ))}
              </span>

              {/* Crisp 3px pixel corner brackets */}
              <span aria-hidden className="pointer-events-none absolute left-0 top-0 h-[3px] w-[3px] opacity-0 transition-all duration-150 [transition-timing-function:steps(2)] group-hover:left-[2px] group-hover:top-[2px] group-hover:opacity-100 group-focus-visible:opacity-100" style={{ backgroundColor: l.color }} />
              <span aria-hidden className="pointer-events-none absolute right-0 top-0 h-[3px] w-[3px] opacity-0 transition-all duration-150 [transition-timing-function:steps(2)] group-hover:right-[2px] group-hover:top-[2px] group-hover:opacity-100 group-focus-visible:opacity-100" style={{ backgroundColor: l.color }} />
              <span aria-hidden className="pointer-events-none absolute bottom-0 left-0 h-[3px] w-[3px] opacity-0 transition-all duration-150 [transition-timing-function:steps(2)] group-hover:bottom-[2px] group-hover:left-[2px] group-hover:opacity-100 group-focus-visible:opacity-100" style={{ backgroundColor: l.color }} />
              <span aria-hidden className="pointer-events-none absolute bottom-0 right-0 h-[3px] w-[3px] opacity-0 transition-all duration-150 [transition-timing-function:steps(2)] group-hover:bottom-[2px] group-hover:right-[2px] group-hover:opacity-100 group-focus-visible:opacity-100" style={{ backgroundColor: l.color }} />

              {/* Label + pixel bottom blocks */}
              <span className="relative z-[1] font-medium tracking-[0.02em]">{l.label}</span>
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-[2px] left-1/2 flex -translate-x-1/2 gap-[3px]"
              >
                {[0, 1, 2, 3].map((dot) => (
                  <span
                    key={dot}
                    style={{
                      backgroundColor: l.color,
                      transitionDelay: `${dot * 35}ms`,
                    }}
                    className="h-[3px] w-[3px] scale-0 transition-transform duration-150 [transition-timing-function:steps(2)] group-hover:scale-100 group-focus-visible:scale-100"
                  />
                ))}
              </span>
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 justify-self-end">
          <a
            href={symposium.registerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-white px-[21px] py-2.5 text-[13.5px] font-medium text-[#0a0b0a] transition-transform duration-[250ms] hover:-translate-y-px"
          >
            Register
          </a>
          <button className="grid h-10 w-10 place-items-center rounded-full border border-white/15 md:hidden" aria-label="Toggle menu" onClick={() => setOpen(!open)}>
            <span className="text-lg leading-none">{open ? "×" : "≡"}</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="absolute inset-x-0 top-full overflow-hidden border-b border-white/10 bg-[#0a0b0a]/95 px-5 backdrop-blur-md md:hidden"
          >
            {links.map((l) => (
              <li key={l.href} className="border-t border-white/5">
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="group flex items-center justify-between py-3.5 text-[15px] text-white/80 transition-colors hover:text-white"
                >
                  <span className="flex items-center gap-3">
                    <span className="grid grid-cols-2 gap-[2px]">
                      {[0, 1, 2, 3].map((p) => (
                        <span
                          key={p}
                          style={{ backgroundColor: l.color }}
                          className="h-[3px] w-[3px] opacity-60 transition-opacity group-hover:opacity-100"
                        />
                      ))}
                    </span>
                    {l.label}
                  </span>
                  <span style={{ color: l.color }} className="font-pixel text-[9px] opacity-0 transition-opacity group-hover:opacity-100">
                    ▸
                  </span>
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}

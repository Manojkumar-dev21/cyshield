"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const links = [
  { href: "#about", label: "About" },
  { href: "#events", label: "Events" },
  { href: "#rules", label: "Rules" },
  { href: "#contact", label: "Contact" },
];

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
      className={`fixed inset-x-0 top-0 z-50 text-white transition-all duration-500 ${
        scrolled || open ? "border-b border-white/10 bg-[#0a0b0a]/80 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <nav className={`mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center px-5 transition-all duration-500 md:grid-cols-[1fr_auto_1fr] ${scrolled ? "py-3" : "py-5 md:py-7"}`}>
        {/* Logo */}
        <a href="#top" className="flex items-center gap-2.5 justify-self-start" aria-label="CYSHIELD home">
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
          <span className="text-[16px] font-semibold tracking-[-0.01em] text-white">CYSHIELD</span>
        </a>

        {/* Links (centered) */}
        <div className="hidden items-center gap-[clamp(20px,2.6vw,40px)] text-[13.5px] md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-white/70 transition-colors duration-200 hover:text-white">
              {l.label}
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 justify-self-end">
          <a href="#register" className="rounded-full bg-white px-[21px] py-2.5 text-[13.5px] font-medium text-[#0a0b0a] transition-transform duration-[250ms] hover:-translate-y-px">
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
            className="overflow-hidden px-5 md:hidden"
          >
            {links.map((l) => (
              <li key={l.href} className="border-t border-white/5">
                <a href={l.href} onClick={() => setOpen(false)} className="block py-3.5 text-[15px] text-white/80">
                  {l.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}

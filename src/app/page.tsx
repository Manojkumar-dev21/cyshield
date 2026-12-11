import Image from "next/image";
import Navbar from "@/components/Navbar";
import DotHero from "@/components/DotHero";
import DotShape, { type ShapeName } from "@/components/DotShape";
import EventCard from "@/components/EventCard";
import ScrambleText from "@/components/ScrambleText";
import { GlyphMatrix } from "@/components/ui/glyph-matrix";
import { InteractiveParticles } from "@/components/ui/interactive-particles";
import { Floating } from "@/components/Wireframes";
import { Marquee, Reveal, Stagger, StaggerItem, TiltCard } from "@/components/Motion";
import { Pixel, chip, coin, eye, mail, pin, shield, target, users } from "@/components/Pixel";
import { symposium, events, generalRules, images, aboutContent, eventCoordinators, studentCoordinators, type EventId } from "@/lib/data";

const RB = ["#ffb02e", "#3ddc84", "#22b8f0", "#7b5cff", "#ff4fb8", "#ff8a3d"];
const EVENT_COLOR: Record<EventId, string> = {
  ctf: RB[1],
  prompting: RB[3],
  "poster-design": RB[4],
  forensic: RB[2],
};
const EVENT_ART: Record<EventId, string | null> = {
  ctf: images.ctf,
  prompting: images.prompting,
  "poster-design": images.posterDesign,
  forensic: images.forensic,
};
const WRAP = "relative mx-auto w-full max-w-6xl px-5";

/** Section heading in the hero's style: small caps kicker, grey line + white line. */
function Heading({ kicker, grey, ink }: { kicker: string; grey: string; ink: string }) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <ScrambleText as="p" text={kicker} duration={600} className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#a3a3a3]" />
      <h2 className="mt-4 text-[clamp(34px,3.6vw,60px)] font-medium leading-[1.06] tracking-[-0.035em] text-white">
        <ScrambleText text={grey} delay={150} className="block text-[#7f7f7f]" />
        <ScrambleText text={ink} delay={350} />
      </h2>
    </Reveal>
  );
}

/** Floating dot-matrix shapes placed around a section (hidden on small screens). */
function Shapes({ items }: { items: { shape: ShapeName; size: number; pos: string; delay?: number; dur?: number }[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden>
      {items.map((s, i) => (
        <Floating key={i} className={s.pos} duration={s.dur ?? 9 + i * 2} delay={s.delay ?? i * 0.3} rotate={i % 2 ? -8 : 8} distance={22}>
          <DotShape shape={s.shape} size={s.size} speed={0.6 + i * 0.15} />
        </Floating>
      ))}
    </div>
  );
}

function Dot({ c }: { c: string }) {
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c, boxShadow: `0 0 12px ${c}` }} />;
}

function CoordinatorList({ items, className = "" }: { items: { name: string; phone: string }[]; className?: string }) {
  return (
    <ul className={`space-y-2.5 text-[13.5px] ${className}`}>
      {items.map((c) => (
        <li key={c.phone} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <span className="text-white/90">{c.name}</span>
          <a href={`tel:+91${c.phone}`} className="tabular-nums text-[#b5b5b5] transition-colors hover:text-white">
            {c.phone}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      {/* TOP COLLEGE HEADER + NAVBAR (frozen on scroll) */}
      <div className="sticky top-0 z-50">
        <div className="relative z-40 w-full overflow-hidden bg-[#0a0b0a]">
        <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(90deg,transparent_0%,black_12%,black_88%,transparent_100%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,black_12%,black_88%,transparent_100%)]">
          <GlyphMatrix
            glyphs="01·•+*/\\<>="
            cellSize={14}
            mutationRate={0.045}
            interval={90}
            fadeBottom={0.45}
            colors={RB}
            color="#3ddc84"
          />
        </div>
        <div className="relative z-[1] mx-auto flex max-w-5xl items-center justify-center gap-3 px-4 py-3 [mask-image:linear-gradient(90deg,transparent_0%,black_6%,black_94%,transparent_100%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,black_6%,black_94%,transparent_100%)] sm:gap-6 sm:px-12 sm:py-3.5 sm:[mask-image:linear-gradient(90deg,transparent_0%,black_10%,black_90%,transparent_100%)] sm:[-webkit-mask-image:linear-gradient(90deg,transparent_0%,black_10%,black_90%,transparent_100%)]">
          {images.hicasLogo && (
            <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-[0_0_24px_rgba(255,255,255,0.08)] ring-1 ring-white/20">
              <Image
                src={images.hicasLogo}
                alt="HICAS logo"
                width={72}
                height={104}
                priority
                className="h-11 w-auto object-contain sm:h-[68px]"
              />
            </div>
          )}
          <div className="text-center text-white">
            <p className="text-[22px] font-extrabold leading-none tracking-tight text-white sm:text-[38px]">
              Hindusthan
            </p>
            <p className="mt-0.5 text-[12.5px] font-bold leading-tight text-white/95 sm:text-[20px]">
              College of Arts &amp; Science
            </p>
            <p className="mt-1 text-[9.5px] font-medium leading-tight text-white/75 sm:text-[12px]">
              {symposium.collegeLines[0]}
            </p>
            <p className="text-[9.5px] font-medium leading-tight text-white/75 sm:text-[12px]">
              {symposium.collegeLines[1]}
            </p>
            <p className="text-[9px] font-medium leading-tight text-white/70 sm:text-[11.5px]">
              {symposium.collegeLines[2]}
            </p>
          </div>
          {images.cyshieldLogo && (
            <Image
              src={images.cyshieldLogo}
              alt="CYSHIELD logo"
              width={72}
              height={84}
              priority
              className="h-12 w-auto shrink-0 object-contain sm:h-[72px]"
            />
          )}
        </div>
        <div className="relative z-[1] px-4 pb-3 pt-1 text-center">
          <p className="text-[13.5px] font-bold tracking-[0.04em] text-white drop-shadow-[0_1px_10px_rgba(255,255,255,0.2)] sm:text-[17px]">
            {symposium.department}
          </p>
        </div>
        </div>

        <Navbar />
      </div>

      <main id="top">
        <DotHero />

        <Marquee items={["Capture The Flag", "Prompting", "Poster Design", "Forensic", "Think Smart", "Stay Secure", "Four Events", "One Arena"]} />

        {/* ABOUT */}
        <section id="about" className="relative scroll-mt-44 overflow-hidden py-20 sm:scroll-mt-52 md:py-28">
          <Shapes items={[
            { shape: "shield", size: 150, pos: "left-[3%] top-20" },
            { shape: "globe", size: 140, pos: "right-[3%] top-36" },
          ]} />
          <div className={WRAP}>
            <Heading kicker="About the department" grey="Department of CS" ink="With Cyber Security." />

            <div className="mt-12 grid md:mt-16 items-stretch gap-6 md:grid-cols-[1.4fr_1fr]">
              <Reveal>
                <div className="card h-full space-y-4 p-6 text-[clamp(15px,1.1vw,17px)] leading-[1.65] text-[#c9c9c9] sm:p-10">
                  {aboutContent.paragraphs.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
              </Reveal>

              <Stagger className="grid grid-cols-3 gap-4 md:grid-cols-1">
                {[
                  [shield, "Secure", "Defend like a pro", RB[2]],
                  [chip, "Hack", "Break the puzzles", RB[1]],
                  [coin, "Win", "Prizes & certificates", RB[0]],
                ].map(([map, l, sub, c]) => (
                  <StaggerItem key={l as string} className="h-full">
                    <TiltCard className="card flex h-full flex-col items-center justify-center gap-3 p-5 text-center md:flex-row md:justify-start md:gap-5 md:text-left">
                      <Pixel map={map as string[]} size={4} />
                      <div>
                        <p className="text-[16px] font-medium" style={{ color: c as string }}>{l as string}</p>
                        <p className="hidden text-[13.5px] text-[#a3a3a3] md:block">{sub as string}</p>
                      </div>
                    </TiltCard>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>

            {/* Vision & Mission */}
            <Stagger className="mt-6 grid gap-6 md:grid-cols-2">
              {[
                { title: "Vision", text: aboutContent.vision, color: RB[2], icon: eye },
                { title: "Mission", text: aboutContent.mission, color: RB[1], icon: target },
              ].map((item) => (
                <StaggerItem key={item.title} className="h-full">
                  <TiltCard className="h-full">
                    <div className="card h-full p-6 sm:p-8">
                      <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <div className="flex items-center gap-3">
                          <Dot c={item.color} />
                          <ScrambleText
                            as="h3"
                            text={item.title}
                            className="text-2xl font-medium tracking-[-0.03em] text-white"
                          />
                        </div>
                        <Pixel map={item.icon} size={3} />
                      </div>
                      <p className="mt-4 text-[15px] leading-[1.65] text-[#c9c9c9]">{item.text}</p>
                    </div>
                  </TiltCard>
                </StaggerItem>
              ))}
            </Stagger>

            {/* Date / time / venue */}
            <Stagger className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                ["Date", symposium.date],
                ["Time", symposium.time],
                ["Venue", symposium.venue],
              ].map(([k, v], i) => (
                <StaggerItem key={k} className="h-full">
                  <div className="card flex h-full items-center gap-3 px-5 py-4 sm:gap-4 sm:px-6 sm:py-5">
                    <Dot c={RB[i * 2]} />
                    <span className="shrink-0 text-[14px] text-[#a3a3a3]">{k}</span>
                    <span className="ml-auto text-right text-[15.5px] font-medium leading-snug tracking-[-0.015em] text-white sm:text-[17px]">{v}</span>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* EVENTS */}
        <section id="events" className="relative scroll-mt-44 overflow-hidden py-20 sm:scroll-mt-52 md:py-28">
          <Shapes items={[
            { shape: "flag", size: 130, pos: "left-[4%] top-16" },
            { shape: "terminal", size: 140, pos: "right-[4%] top-14" },
            { shape: "chip", size: 110, pos: "right-[46%] bottom-6" },
          ]} />
          <div className={WRAP}>
            <Heading kicker="Select your game" grey="Four events." ink="One arena." />
            <div className="mt-12 grid md:mt-16 gap-6 md:grid-cols-2">
              {events.map((ev, i) => (
                <Reveal key={ev.id} delay={i * 0.12} y={60} className="h-full">
                  <EventCard ev={ev} index={i} art={EVENT_ART[ev.id]} color={EVENT_COLOR[ev.id]} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* RULES */}
        <section id="rules" className="relative scroll-mt-44 overflow-hidden py-20 sm:scroll-mt-52 md:py-28">
          <Shapes items={[
            { shape: "lock", size: 130, pos: "left-[3%] top-16" },
            { shape: "hex", size: 120, pos: "right-[4%] top-24" },
          ]} />
          <div className={WRAP}>
            <Heading kicker="Read before you play" grey="Rules &" ink="Regulations." />

            <div className="mt-12 grid md:mt-16 gap-6 lg:grid-cols-2">
              {events.map((ev, i) => (
                <Reveal key={ev.id} delay={i * 0.12} className="h-full">
                  <div id={`rules-${ev.id}`} className="card h-full scroll-mt-24 p-6 sm:p-8">
                    <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                      <Dot c={EVENT_COLOR[ev.id]} />
                      <ScrambleText
                        as="h3"
                        text={ev.displayTitle}
                        className="text-2xl font-medium tracking-[-0.03em] text-white"
                      />
                    </div>
                    <Stagger as="ol" className="mt-6 space-y-3.5">
                      {ev.rules.map((r, n) => (
                        <StaggerItem as="li" key={r} className="flex gap-4 text-[15px] leading-[1.55] text-[#cfcfcf]">
                          <span className="w-6 shrink-0 pt-px text-[13px] tabular-nums text-[#8a8a8a]">{String(n + 1).padStart(2, "0")}</span>
                          <span>{r}</span>
                        </StaggerItem>
                      ))}
                    </Stagger>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-6">
              <div className="card p-6 sm:p-8">
                <h3 className="border-b border-white/10 pb-5 text-2xl font-medium tracking-[-0.03em] text-white">
                  <span className="text-[#7f7f7f]">For everyone —</span> General rules.
                </h3>
                <Stagger as="ul" className="mt-6 grid gap-x-10 gap-y-3.5 sm:grid-cols-2">
                  {generalRules.map((r, n) => (
                    <StaggerItem as="li" key={r} className="flex items-start gap-3 text-[15px] leading-[1.55] text-[#cfcfcf]">
                      <span className="mt-[7px]"><Dot c={RB[n % 6]} /></span>
                      {r}
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </Reveal>
          </div>
        </section>

        {/* REGISTER */}
        <section id="register" className="relative scroll-mt-44 overflow-hidden py-20 sm:scroll-mt-52 md:py-28">
          <Shapes items={[
            { shape: "cube", size: 170, pos: "left-[6%] top-1/3" },
            { shape: "shield", size: 150, pos: "right-[6%] top-1/4" },
            { shape: "lock", size: 110, pos: "right-[10%] bottom-16" },
            { shape: "chip", size: 100, pos: "left-[10%] bottom-12" },
          ]} />
          <div className="relative mx-auto w-full max-w-2xl px-5">
            <Heading kicker="Insert coin" grey="Join the arena." ink="Register now." />
            <Reveal delay={0.1}>
              <p className="mx-auto mt-5 max-w-[440px] text-center text-[15px] leading-[1.5] text-[#b5b5b5]">
                Fill out the official Google Form to register your team for CTF, Prompting, Poster Design, or Forensic.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-10">
              <div className="card p-7 text-center sm:p-10">
                <div className="flex flex-wrap items-center justify-center gap-2 text-[13px]">
                  {events.map((ev) => (
                    <span key={ev.id} className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-white/90">
                      {ev.displayTitle} · {ev.team}
                    </span>
                  ))}
                  <span className="rounded-full border border-[#3ddc84]/35 bg-[#3ddc84]/10 px-3.5 py-1.5 font-medium text-[#3ddc84]">
                    Entry Fee ₹200 per team
                  </span>
                  <span className="rounded-full border border-[#ffb02e]/35 bg-[#ffb02e]/10 px-3.5 py-1.5 font-medium text-[#ffb02e]">
                    Attractive Cash Prize
                  </span>
                </div>
                <p className="mt-5 text-[14.5px] leading-[1.6] text-[#c4c4c4]">
                  Complete the registration form and upload your payment screenshot to confirm your team&apos;s slot.
                </p>
                <div className="mt-7">
                  <span className="glow relative inline-block">
                    <a
                      href={symposium.registerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-[1] inline-block rounded-full bg-white px-8 py-3.5 text-[14.5px] font-medium text-[#0a0b0a] transition-transform duration-300 hover:-translate-y-px"
                    >
                      Register on Google Form
                    </a>
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="contact" className="relative scroll-mt-44 overflow-hidden border-t border-white/10 pt-16 sm:scroll-mt-52 md:pt-20">
        <div className={WRAP}>
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StaggerItem className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[17px] font-semibold tracking-[-0.01em] text-white">CYSHIELD</p>
                <Pixel map={shield} size={2.5} />
              </div>
              <p className="mt-3 text-[14px] leading-[1.6] text-[#b5b5b5]">
                {symposium.department}
                <br />
                {symposium.college}
              </p>
              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8a8a8a]">HOD · {symposium.hodRole}</p>
                <p className="mt-1 text-[14px] font-medium text-white/90">{symposium.hod}</p>
              </div>
            </StaggerItem>
            <StaggerItem className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#8a8a8a]">Contact</p>
                <Pixel map={mail} size={2.5} />
              </div>
              <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[#8a8a8a]">Event Coordinators</p>
              <CoordinatorList items={eventCoordinators} className="mt-2" />
              <p className="mt-4 border-t border-white/10 pt-3 text-[13.5px]">
                <a href={`mailto:${symposium.email}`} className="break-all text-white/75 transition-colors hover:text-white">{symposium.email}</a>
              </p>
            </StaggerItem>
            <StaggerItem className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#8a8a8a]">Student Coordinators</p>
                <Pixel map={users} size={2.5} />
              </div>
              <CoordinatorList items={studentCoordinators} className="mt-4" />
            </StaggerItem>
            <StaggerItem className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#8a8a8a]">Address</p>
                <Pixel map={pin} size={2.5} />
              </div>
              <p className="mt-4 text-[14px] leading-[1.6] text-white/85">{symposium.address}</p>
            </StaggerItem>
          </Stagger>
        </div>

        <div className="relative mt-10 h-40 sm:h-48">
          <Shapes items={[
            { shape: "globe", size: 120, pos: "left-[6%] top-6" },
            { shape: "hex", size: 100, pos: "right-[7%] top-8" },
          ]} />
          <div className="relative flex h-full flex-col items-center justify-center gap-6 px-5 text-center">
            <p className="text-[clamp(32px,5vw,72px)] font-medium leading-none tracking-[-0.04em] text-white">
              <ScrambleText text="Think Smart." className="text-[#7f7f7f]" /> <ScrambleText text="Stay Secure." delay={300} />
            </p>
            <span className="glow relative inline-block">
              <a
                href={symposium.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-[1] inline-block rounded-full bg-white px-6 py-3 text-[14px] font-medium text-[#0a0b0a] transition-transform duration-300 hover:-translate-y-px"
              >
                Register now
              </a>
            </span>
          </div>
        </div>
        <div className="relative mx-auto h-28 w-full max-w-6xl px-4 sm:h-36 md:h-44">
          <InteractiveParticles
            text="CYSHIELD"
            colorful
            palette={RB}
            allowUpload={false}
            background="transparent"
            maxDimension={360}
            size={1.45}
            randomness={1.4}
            depth={2.6}
            touchRadius={0.16}
          />
        </div>
        <p className="relative pb-6 text-center text-xs text-[#8a8a8a]">© CYSHIELD · {symposium.collegeShort}</p>
      </footer>
    </>
  );
}

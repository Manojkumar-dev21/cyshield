import Image from "next/image";
import Navbar from "@/components/Navbar";
import DotHero from "@/components/DotHero";
import DotShape, { type ShapeName } from "@/components/DotShape";
import ScrambleText from "@/components/ScrambleText";
import { Floating } from "@/components/Wireframes";
import RegisterForm from "@/components/RegisterForm";
import { Marquee, Reveal, Stagger, StaggerItem, TiltCard } from "@/components/Motion";
import { Pixel, chip, coin, keyboard, pixelFlag, shield } from "@/components/Pixel";
import { symposium, events, generalRules, images } from "@/lib/data";

const RB = ["#ffb02e", "#3ddc84", "#22b8f0", "#7b5cff", "#ff4fb8", "#ff8a3d"];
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

export default function Home() {
  return (
    <>
      <Navbar />

      <main id="top">
        <DotHero />

        <Marquee items={["Capture The Flag", "Prompting", "Think Smart", "Stay Secure", "Two Events", "One Arena"]} />

        {/* ABOUT */}
        <section id="about" className="relative overflow-hidden py-20 md:py-28">
          <Shapes items={[
            { shape: "shield", size: 150, pos: "left-[3%] top-20" },
            { shape: "globe", size: 140, pos: "right-[3%] top-36" },
          ]} />
          <div className={WRAP}>
            <Heading kicker="About the symposium" grey="Player one, ready?" ink="What is CYSHIELD." />

            <div className="mt-12 grid md:mt-16 items-stretch gap-6 md:grid-cols-[1.4fr_1fr]">
              <Reveal>
                <div className="card h-full space-y-4 p-6 sm:p-10 text-[clamp(15px,1.1vw,17px)] leading-[1.65] text-[#c9c9c9] sm:p-10">
                  <p>
                    <span className="font-medium text-white">CYSHIELD</span> is a technical symposium organised by the{" "}
                    <span className="font-medium text-white">{symposium.department}</span>, {symposium.college}, Coimbatore.
                  </p>
                  <p>
                    It is one arena with two games. In <span className="font-medium" style={{ color: RB[1] }}>CTF</span> you hack, decode and investigate to capture the flags. In{" "}
                    <span className="font-medium" style={{ color: RB[3] }}>Prompting</span> you use the right words to make AI do exactly what you want.
                  </p>
                  <p>Come with your skills, your team and your laptop. You leave with certificates, prizes and bragging rights.</p>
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

            {/* Date / time / venue */}
            <Stagger className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                ["Date", symposium.date],
                ["Time", symposium.time],
                ["Venue", symposium.venue],
              ].map(([k, v], i) => (
                <StaggerItem key={k}>
                  <div className="card flex items-center gap-3 px-5 py-4 sm:gap-4 sm:px-6 sm:py-5">
                    <Dot c={RB[i * 2]} />
                    <span className="text-[14px] text-[#a3a3a3]">{k}</span>
                    <span className="ml-auto text-xl font-medium tracking-[-0.02em] text-white">{v}</span>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* EVENTS */}
        <section id="events" className="relative overflow-hidden py-20 md:py-28">
          <Shapes items={[
            { shape: "flag", size: 130, pos: "left-[4%] top-16" },
            { shape: "terminal", size: 140, pos: "right-[4%] top-14" },
            { shape: "chip", size: 110, pos: "right-[46%] bottom-6" },
          ]} />
          <div className={WRAP}>
            <Heading kicker="Select your game" grey="Two events." ink="One arena." />
            <div className="mt-12 grid md:mt-16 gap-6 md:grid-cols-2">
              {events.map((ev, i) => {
                const art = ev.id === "ctf" ? images.ctf : images.prompting;
                const color = ev.id === "ctf" ? RB[1] : RB[3];
                return (
                  <Reveal key={ev.id} delay={i * 0.15} y={60} className="h-full">
                    <TiltCard className="h-full">
                      <article className="card flex h-full flex-col overflow-hidden p-3">
                        {art && (
                          <div className="overflow-hidden rounded-[18px]">
                            <Image src={art} alt={`${ev.title} illustration`} width={1140} height={740} className="pixelated aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-105" />
                          </div>
                        )}
                        <div className="flex flex-1 flex-col px-5 pb-5 pt-6">
                          <div className="flex items-center justify-between">
                            <span className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#a3a3a3]">Game 0{i + 1}</span>
                            <Pixel map={ev.id === "ctf" ? pixelFlag : keyboard} size={3} />
                          </div>
                          <ScrambleText
                            as="h3"
                            text={ev.id === "ctf" ? "Capture The Flag" : "Prompting"}
                            className="mt-3 text-[clamp(28px,2.6vw,40px)] font-medium leading-none tracking-[-0.035em] text-white"
                          />
                          <p className="mt-2 text-[15px]" style={{ color }}>{ev.subtitle}</p>
                          <p className="mt-4 flex-1 text-[15px] leading-[1.6] text-[#c2c2c2]">{ev.pitch}</p>
                          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5 text-[13px]">
                            <span className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-white/90">{ev.team}</span>
                            <span className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-white/90">{ev.duration}</span>
                            <a href="#rules" className="ml-auto text-[13.5px] text-white/80 underline-offset-4 hover:text-white hover:underline">
                              Read rules →
                            </a>
                          </div>
                        </div>
                      </article>
                    </TiltCard>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* RULES */}
        <section id="rules" className="relative overflow-hidden py-20 md:py-28">
          <Shapes items={[
            { shape: "lock", size: 130, pos: "left-[3%] top-16" },
            { shape: "hex", size: 120, pos: "right-[4%] top-24" },
          ]} />
          <div className={WRAP}>
            <Heading kicker="Read before you play" grey="Rules &" ink="Regulations." />

            <div className="mt-12 grid md:mt-16 gap-6 lg:grid-cols-2">
              {events.map((ev, i) => (
                <Reveal key={ev.id} delay={i * 0.12} className="h-full">
                  <div className="card h-full p-6 sm:p-8">
                    <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                      <Dot c={ev.id === "ctf" ? RB[1] : RB[3]} />
                      <ScrambleText
                        as="h3"
                        text={ev.id === "ctf" ? "Capture The Flag" : "Prompting"}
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
        <section id="register" className="relative overflow-hidden py-20 md:py-28">
          <Shapes items={[
            { shape: "cube", size: 170, pos: "left-[6%] top-1/3" },
            { shape: "shield", size: 150, pos: "right-[6%] top-1/4" },
            { shape: "lock", size: 110, pos: "right-[10%] bottom-16" },
            { shape: "chip", size: 100, pos: "left-[10%] bottom-12" },
          ]} />
          <div className="relative mx-auto w-full max-w-2xl px-5">
            <Heading kicker="Insert coin" grey="Join the arena." ink="Register now." />
            <Reveal delay={0.1}>
              <p className="mx-auto mt-5 max-w-[380px] text-center text-[15px] leading-[1.5] text-[#b5b5b5]">
                Pick your game, fill in your details, and you&apos;re in.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-12">
              <RegisterForm />
            </Reveal>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="contact" className="relative overflow-hidden border-t border-white/10 pt-16 md:pt-20">
        <div className={WRAP}>
          <Stagger className="grid gap-6 sm:grid-cols-3">
            <StaggerItem className="card p-7">
              <p className="text-[17px] font-semibold tracking-[-0.01em] text-white">CYSHIELD</p>
              <p className="mt-3 text-[14.5px] leading-[1.6] text-[#b5b5b5]">
                {symposium.department}
                <br />
                {symposium.college}
              </p>
            </StaggerItem>
            <StaggerItem className="card p-7">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#8a8a8a]">Contact</p>
              <p className="mt-4 text-[14.5px]">
                <a href={`mailto:${symposium.email}`} className="text-white/85 hover:text-white">{symposium.email}</a>
              </p>
              <p className="mt-1 text-[14.5px]">
                <a href={`tel:${symposium.phone.replace(/\s/g, "")}`} className="text-white/85 hover:text-white">{symposium.phone}</a>
              </p>
            </StaggerItem>
            <StaggerItem className="card p-7">
              <p className="text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#8a8a8a]">Address</p>
              <p className="mt-4 text-[14.5px] leading-[1.6] text-white/85">{symposium.address}</p>
            </StaggerItem>
          </Stagger>
        </div>

        <div className="relative mt-16 h-64 sm:h-80">
          <Shapes items={[
            { shape: "globe", size: 130, pos: "left-[6%] top-10" },
            { shape: "hex", size: 110, pos: "right-[7%] top-16" },
          ]} />
          <div className="relative flex h-full flex-col items-center justify-center gap-7 px-5 text-center">
            <p className="text-[clamp(32px,5vw,72px)] font-medium leading-none tracking-[-0.04em] text-white">
              <ScrambleText text="Think Smart." className="text-[#7f7f7f]" /> <ScrambleText text="Stay Secure." delay={300} />
            </p>
            <span className="glow relative inline-block">
              <a href="#register" className="relative z-[1] inline-block rounded-full bg-white px-6 py-3 text-[14px] font-medium text-[#0a0b0a] transition-transform duration-300 hover:-translate-y-px">
                Register now
              </a>
            </span>
          </div>
        </div>
        <p className="relative pb-8 text-center text-xs text-[#8a8a8a]">© CYSHIELD · {symposium.collegeShort}</p>
      </footer>
    </>
  );
}

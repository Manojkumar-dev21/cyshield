"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type Status = { type: "idle" | "loading" | "success" | "error"; message?: string };

const collapse = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: "auto" },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
};

const input =
  "block w-full min-w-0 rounded-xl bg-white/[0.05] px-4 py-3 text-[16px] sm:text-[14.5px] text-white outline-none ring-1 ring-white/10 transition placeholder:text-white/35 focus:bg-white/[0.08] focus:ring-2 focus:ring-white/60 [&>option]:bg-[#141615]";
const label = "block text-[13px] font-medium text-[#c4c4c4]";
const RB = ["#3ddc84", "#7b5cff", "#ff4fb8"];

const OPTIONS = [
  ["CTF", "Capture The Flag", "Team of 2–3"],
  ["Prompting-Duo", "Prompting", "Team of 2"],
] as const;

export default function RegisterForm() {
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [event, setEvent] = useState<string>("CTF");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());

    setStatus({ type: "loading" });
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const directUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL?.trim();
      if ((res.status === 404 || res.status === 405) && directUrl) {
        const directRes = await fetch(directUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            ...payload,
            event: payload.event === "Prompting-Duo" ? "Prompting (Team of 2)" : payload.event,
          }),
          redirect: "follow",
        });
        const directText = await directRes.text();
        let directData: { ok?: boolean; id?: string; error?: string } = {};
        try {
          directData = JSON.parse(directText) as { ok?: boolean; id?: string; error?: string };
        } catch {
          throw new Error("Could not reach the registration server. Try again.");
        }
        if (!directData.ok) throw new Error(directData.error || "Registration failed");
        setStatus({ type: "success", message: directData.id });
        form.reset();
        setEvent("CTF");
        return;
      }

      const raw = await res.text();
      let data: { id?: string; error?: string } = {};
      try {
        data = JSON.parse(raw) as { id?: string; error?: string };
      } catch {
        throw new Error(
          res.status === 404 || res.status === 405
            ? "API routes require a Next.js server (or set NEXT_PUBLIC_GOOGLE_SCRIPT_URL for static hosting)."
            : "Registration server returned an invalid response. Please try again.",
        );
      }
      if (!res.ok) throw new Error(data.error || "Registration failed");
      setStatus({ type: "success", message: data.id });
      form.reset();
      setEvent("CTF");
    } catch (err) {
      setStatus({ type: "error", message: (err as Error).message });
    }
  }

  const isTeam = true; // all events are team events

  return (
    <AnimatePresence mode="wait">
      {status.type === "success" ? (
        <motion.div
          key="ok"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ type: "spring", stiffness: 160, damping: 18 }}
          className="card px-5 py-12 text-center sm:px-6 sm:py-14"
        >
          <div className="flex justify-center gap-1.5">
            {["#ffb02e", "#3ddc84", "#22b8f0", "#7b5cff", "#ff4fb8"].map((c, i) => (
              <motion.span
                key={c}
                className="h-3 w-3 rounded-full"
                style={{ background: c }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.15 + i * 0.07, type: "spring", stiffness: 400 }}
              />
            ))}
          </div>
          <p className="mt-6 text-[11.5px] font-medium uppercase tracking-[0.18em] text-[#9a9a9a]">You&apos;re in</p>
          <p className="mt-2 break-words text-[clamp(26px,3vw,40px)] font-medium tracking-[-0.035em] text-white">
            <span className="text-[#9a9a9a]">Player ID</span> {status.message}
          </p>
          <p className="mx-auto mt-3 max-w-[340px] text-[15px] text-[#b5b5b5]">Save this ID and bring your college ID card on the event day.</p>
          <button onClick={() => setStatus({ type: "idle" })} className="mt-8 text-[13.5px] text-white/80 underline underline-offset-4 hover:text-white">
            Register another player
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          exit={{ opacity: 0, y: -10 }}
          onSubmit={onSubmit}
          className="card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:gap-5 sm:p-9"
        >
          <fieldset className="sm:col-span-2">
            <legend className={`${label} mb-3`}>Choose your game *</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {OPTIONS.map(([value, title, sub], i) => {
                const active = event === value;
                return (
                  <label
                    key={value}
                    className={`relative cursor-pointer rounded-2xl px-4 py-3.5 transition ${active ? "bg-white text-[#0a0b0a]" : "bg-white/[0.04] text-white ring-1 ring-white/10 hover:ring-white/30"}`}
                  >
                    <input type="radio" name="event" value={value} checked={active} onChange={() => setEvent(value)} className="sr-only" />
                    <span className="flex items-center gap-2 text-[14px] font-medium leading-tight tracking-[-0.01em] sm:text-[15px]">
                      <span className="h-2 w-2 rounded-full" style={{ background: RB[i] }} />
                      {title}
                    </span>
                    <span className={`mt-1 block text-[12.5px] ${active ? "text-black/55" : "text-[#a3a3a3]"}`}>{sub}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <AnimatePresence initial={false}>
            {isTeam && (
              <motion.label key="team" {...collapse} className="block space-y-2 overflow-hidden sm:col-span-2">
                <span className={label}>Team name *</span>
                <input name="teamName" required className={input} placeholder="e.g. Null Pointers" />
              </motion.label>
            )}
          </AnimatePresence>

          <label className="space-y-2">
            <span className={label}>{isTeam ? "Team lead name *" : "Full name *"}</span>
            <input name="name" required minLength={2} className={input} placeholder="Your name" />
          </label>
          <label className="space-y-2">
            <span className={label}>Email *</span>
            <input name="email" type="email" required className={input} placeholder="you@college.edu" />
          </label>
          <label className="space-y-2">
            <span className={label}>Phone *</span>
            <input name="phone" required pattern="[0-9+\s]{10,15}" className={input} placeholder="10-digit mobile" />
          </label>
          <label className="space-y-2">
            <span className={label}>Year *</span>
            <select name="year" required defaultValue="" className={input}>
              <option value="" disabled>Select year</option>
              {["1st Year", "2nd Year", "3rd Year", "PG"].map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className={label}>College *</span>
            <input name="college" required className={input} placeholder="College name" />
          </label>
          <label className="space-y-2">
            <span className={label}>Department *</span>
            <input name="department" required className={input} placeholder="e.g. B.Sc CS with Cybersecurity" />
          </label>

          <AnimatePresence initial={false}>
            {isTeam && (
              <motion.label key="members" {...collapse} className="block space-y-2 overflow-hidden sm:col-span-2">
                <span className={label}>Teammate names {event === "CTF" ? "(1–2, comma separated) *" : "*"}</span>
                <input name="members" required className={input} placeholder={event === "CTF" ? "Member 2, Member 3" : "Member 2"} />
              </motion.label>
            )}
          </AnimatePresence>

          <label className="flex items-start gap-3 text-[14px] text-[#c9c9c9] sm:col-span-2">
            <input type="checkbox" required className="mt-1 accent-white" />
            I have read the rules and regulations and agree to follow them.
          </label>

          <div className="pt-2 text-center sm:col-span-2">
            <span className="glow relative block sm:inline-block">
              <button
                type="submit"
                disabled={status.type === "loading"}
                className="relative z-[1] w-full rounded-full bg-white px-8 py-3.5 text-[15px] font-medium text-[#0a0b0a] sm:w-auto sm:text-[14px] transition-transform duration-300 hover:-translate-y-px disabled:opacity-60"
              >
                {status.type === "loading" ? "Registering…" : "Join the arena"}
              </button>
            </span>
            <AnimatePresence>
              {status.type === "error" && (
                <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 text-[13.5px] text-[#ff6b6b]">
                  {status.message}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

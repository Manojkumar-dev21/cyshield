"use client";

import { useState } from "react";
import { Download } from "lucide-react";

export type RegistrationReceipt = {
  id: string;
  event: string;
  teamName: string;
  name: string;
  email: string;
  phone: string;
  year: string;
  college: string;
  department: string;
  members: string;
  transactionId?: string;
  emailSent: boolean;
  emailError?: string;
  driveSaved?: boolean;
  driveError?: string;
};

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getBarcodeBars(id: string) {
  let s = hashSeed(id || "CYS0001");
  return Array.from({ length: 24 }, (_, i) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return {
      w: (s % 3) + (i % 5 === 0 ? 3 : 1),
      gap: (s % 2) + 2,
      alpha: i % 4 === 0 ? 0.95 : 0.45 + (s % 4) * 0.12,
    };
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return ["—"];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function renderTeamCardPng(reg: RegistrationReceipt): Promise<Blob | null> {
  const width = 840;
  const height = 1140;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const [bgImg, symbolImg] = await Promise.all([
    loadImage("/images/pass-bg.jpg"),
    loadImage("/images/cyshield-symbol.png"),
  ]);

  // Outer backdrop
  ctx.fillStyle = "#020817";
  ctx.fillRect(0, 0, width, height);

  // Lanyard strap tip
  ctx.fillStyle = "#0a183d";
  ctx.strokeStyle = "#2b4c9b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 42, 16, 84, 38, [10, 10, 0, 0]);
  ctx.fill();
  ctx.stroke();

  const cardX = 52;
  const cardY = 52;
  const cardW = width - 104;
  const cardH = height - 96;

  // Clip rounded card
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 36);
  ctx.clip();

  // Blue gradient fallback + uploaded pass-bg.jpg
  const grad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  grad.addColorStop(0, "#020b24");
  grad.addColorStop(0.45, "#062866");
  grad.addColorStop(0.78, "#0a58c2");
  grad.addColorStop(1, "#1ea4ff");
  ctx.fillStyle = grad;
  ctx.fillRect(cardX, cardY, cardW, cardH);

  if (bgImg) {
    const scale = Math.max(cardW / bgImg.width, cardH / bgImg.height);
    const dw = bgImg.width * scale;
    const dh = bgImg.height * scale;
    ctx.drawImage(bgImg, cardX + (cardW - dw) / 2, cardY + (cardH - dh) / 2, dw, dh);
  }

  // Lanyard punch hole
  ctx.fillStyle = "#020817";
  ctx.beginPath();
  ctx.roundRect(width / 2 - 58, cardY + 26, 116, 18, 9);
  ctx.fill();
  ctx.strokeStyle = "#60a5fa";
  ctx.lineWidth = 2;
  ctx.stroke();

  const padX = cardX + 38;
  const padRight = cardX + cardW - 38;

  // Top-left CyShield Symbol + CYSHIELD title
  if (symbolImg) {
    const sw = 78;
    const sh = Math.round(symbolImg.height * (sw / symbolImg.width));
    ctx.drawImage(symbolImg, padX, cardY + 62, sw, sh);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 30px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("CYSHIELD", padX + 94, cardY + 100);
  ctx.fillStyle = "#bfdbfe";
  ctx.font = "600 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillText("SYMPOSIUM // 2026", padX + 94, cardY + 126);

  // Top-right PAID pill
  const pillW = 128;
  const pillH = 40;
  ctx.fillStyle = "#064e3b";
  ctx.beginPath();
  ctx.roundRect(padRight - pillW, cardY + 84, pillW, pillH, 20);
  ctx.fill();
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 17px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.textAlign = "center";
  ctx.fillText("● PAID", padRight - pillW / 2, cardY + 110);
  ctx.textAlign = "left";

  // Center Glassmorphic Panel
  const glassX = padX;
  const glassY = cardY + 178;
  const glassW = cardW - 76;
  const glassH = 656;
  ctx.fillStyle = "rgba(6, 18, 52, 0.84)";
  ctx.beginPath();
  ctx.roundRect(glassX, glassY, glassW, glassH, 26);
  ctx.fill();
  ctx.strokeStyle = "rgba(59, 130, 246, 0.85)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const innerX = glassX + 34;
  const innerRight = glassX + glassW - 34;
  const innerW = innerRight - innerX;

  ctx.fillStyle = "#93c5fd";
  ctx.font = "700 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillText("REGISTRATION COMPLETE", innerX, glassY + 44);

  ctx.textAlign = "right";
  ctx.fillStyle = "#34d399";
  ctx.fillText("FEE: PAID", innerRight, glassY + 44);
  ctx.textAlign = "left";

  // Team ID Highlight Box (white ID number)
  const idBoxY = glassY + 66;
  const idBoxH = 190;
  ctx.fillStyle = "#0a1d4d";
  ctx.beginPath();
  ctx.roundRect(innerX, idBoxY, innerW, idBoxH, 20);
  ctx.fill();
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillText("TEAM ID", innerX + 26, idBoxY + 38);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 64px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillText(reg.id, innerX + 26, idBoxY + 106);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 24px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(reg.teamName.toUpperCase(), innerX + 26, idBoxY + 144, innerW - 52);

  const eventColor = reg.event === "CTF" ? "#34d399" : "#a78bfa";
  ctx.fillStyle = eventColor;
  ctx.beginPath();
  ctx.arc(innerX + 32, idBoxY + 169, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#dbeafe";
  ctx.font = "600 18px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(reg.event, innerX + 48, idBoxY + 175);

  // Dashed divider
  const divY = idBoxY + idBoxH + 28;
  ctx.save();
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = "#2e59a8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(innerX, divY);
  ctx.lineTo(innerRight, divY);
  ctx.stroke();
  ctx.restore();

  // Details Grid
  const fields: [string, string][] = [
    ["TEAM LEAD", reg.name],
    ["TEAMMATES", reg.members],
    ["COLLEGE", reg.college],
    ["DEPT & YEAR", `${reg.department} · ${reg.year}`],
    ["PHONE", reg.phone],
    ["PAYMENT", reg.transactionId ? `PAID · ${reg.transactionId}` : "PAID"],
  ];
  const colW = (innerW - 24) / 2;
  let y = divY + 34;

  for (let i = 0; i < fields.length; i += 2) {
    const left = fields[i];
    const right = fields[i + 1];
    ctx.font = "500 19px system-ui, -apple-system, Segoe UI, sans-serif";
    const leftLines = wrapLines(ctx, left[1], colW);
    const rightLines = right ? wrapLines(ctx, right[1], colW) : [];
    const maxLines = Math.max(leftLines.length, rightLines.length);

    ctx.fillStyle = "#93c5fd";
    ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.fillText(left[0], innerX, y);
    if (right) ctx.fillText(right[0], innerX + colW + 24, y);

    ctx.fillStyle = "#ffffff";
    ctx.font = "500 19px system-ui, -apple-system, Segoe UI, sans-serif";
    leftLines.forEach((line, idx) => ctx.fillText(line, innerX, y + 26 + idx * 24));
    rightLines.forEach((line, idx) => ctx.fillText(line, innerX + colW + 24, y + 26 + idx * 24));

    y += 42 + maxLines * 24;
  }

  ctx.fillStyle = "#93c5fd";
  ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillText("EMAIL", innerX, y);
  ctx.fillStyle = "#ffffff";
  ctx.font = "500 19px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(reg.email, innerX, y + 26, innerW);

  // Bottom Neon Barcode Strip
  const stubY = cardY + cardH - 166;
  ctx.fillStyle = "rgba(5, 16, 46, 0.88)";
  ctx.beginPath();
  ctx.roundRect(padX, stubY, glassW, 132, 20);
  ctx.fill();
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.stroke();

  let bx = padX + 26;
  getBarcodeBars(reg.id).forEach((bar) => {
    ctx.fillStyle = `rgba(255,255,255,${bar.alpha})`;
    ctx.fillRect(bx, stubY + 22, bar.w * 2.4, 34);
    bx += bar.w * 2.4 + bar.gap * 2;
  });

  ctx.fillStyle = "#dbeafe";
  ctx.font = "500 17px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("Present this Team ID pass & college ID card on event day.", padX + 26, stubY + 84);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 15px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  ctx.fillText(`TEAM ID · ${reg.id} · PAID · HICAS`, padX + 26, stubY + 110);

  ctx.restore();

  // Outer card border
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 36);
  ctx.stroke();

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export default function TeamIdCard({
  registration,
  onReset,
}: {
  registration: RegistrationReceipt;
  onReset: () => void;
}) {
  const [downloading, setDownloading] = useState(false);
  const eventColor = registration.event === "CTF" ? "#34d399" : "#a78bfa";
  const bars = getBarcodeBars(registration.id);

  async function handleDownload() {
    setDownloading(true);
    try {
      const blob = await renderTeamCardPng(registration);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `CYSHIELD-${registration.id}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  const rows: [string, string][] = [
    ["Team Lead", registration.name],
    ["Teammates", registration.members],
    ["College", registration.college],
    ["Dept & Year", `${registration.department} · ${registration.year}`],
    ["Phone", registration.phone],
    ["Payment", registration.transactionId ? `PAID · ${registration.transactionId}` : "PAID"],
  ];

  return (
    <div className="mx-auto max-w-[460px] space-y-5">
      <div className="flex flex-col items-center">
        {/* Lanyard strap top */}
        <div className="h-4 w-11 rounded-t-md border border-b-0 border-[#2b4c9b] bg-[#0a183d]" />

        {/* Blue Glassmorphic Pass Card with Background Image */}
        <div
          className="w-full overflow-hidden rounded-[24px] border border-[#2563eb] bg-[#031238] bg-cover bg-center p-5 text-left shadow-[0_30px_80px_-20px_rgba(10,88,194,0.6)] sm:p-6"
          style={{
            backgroundImage:
              "url('/images/pass-bg.jpg'), linear-gradient(160deg, #020b24 0%, #062866 44%, #0a58c2 78%, #1ea4ff 100%)",
          }}
        >
          {/* Lanyard punch hole */}
          <div className="mb-4 flex justify-center">
            <div className="h-3 w-16 rounded-full border border-[#60a5fa] bg-[#020817]" />
          </div>

          {/* Top Corner Row: CYSHIELD Symbol in TOP-LEFT + PAID badge in TOP-RIGHT */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cyshield-symbol.png"
                alt="CYSHIELD"
                width={44}
                height={51}
                className="h-[51px] w-[44px] shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
              />
              <div>
                <p className="text-[18px] font-black leading-tight tracking-[0.04em] text-white">CYSHIELD</p>
                <p className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#bfdbfe]">
                  SYMPOSIUM {"// 2026"}
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#34d399] bg-[#064e3b] px-3.5 py-1.5 font-mono text-[11px] font-extrabold uppercase tracking-[0.16em] text-white shadow-[0_0_20px_rgba(52,211,153,0.3)]">
              <span className="h-2 w-2 rounded-full bg-[#34d399]" />
              PAID
            </span>
          </div>

          {/* Center Glassmorphic Inner Card */}
          <div className="rounded-[18px] border border-[#3b82f6]/80 bg-[#061234]/85 p-5 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em]">
              <span className="text-[#93c5fd]">REGISTRATION COMPLETE</span>
              <span className="text-[#34d399]">FEE: PAID</span>
            </div>

            {/* White Team ID Block */}
            <div className="mt-3.5 rounded-[14px] border border-[#38bdf8] bg-[#0a1d4d] px-4 py-4">
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-white">TEAM ID</p>
              <p className="mt-1 font-mono text-[38px] font-black leading-none tracking-[0.06em] text-white">
                {registration.id}
              </p>
              <p className="mt-2.5 text-[16px] font-extrabold uppercase tracking-[0.04em] text-white">
                {registration.teamName}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-2 text-[13px] font-semibold text-[#dbeafe]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: eventColor }} />
                {registration.event}
              </p>
            </div>

            <div className="my-4 border-t border-dashed border-[#2e59a8]" />

            <dl className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#93c5fd]">{k}</dt>
                  <dd className="mt-0.5 break-words text-[13.5px] font-medium text-white">{v}</dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#93c5fd]">Email</dt>
                <dd className="mt-0.5 break-words text-[13.5px] font-medium text-white">{registration.email}</dd>
              </div>
            </dl>
          </div>

          {/* Bottom Neon Barcode Strip */}
          <div className="mt-3.5 rounded-[14px] border border-[#38bdf8] bg-[#05102e]/90 p-4">
            <div className="flex h-6 items-end gap-[2px]" aria-hidden>
              {bars.map((bar, idx) => (
                <span
                  key={idx}
                  className="inline-block h-full rounded-[1px] bg-white"
                  style={{ width: `${bar.w * 2}px`, opacity: bar.alpha }}
                />
              ))}
            </div>
            {registration.emailSent ? (
              <p className="mt-2.5 text-[12.5px] text-[#34d399]">
                Team ID pass sent to {registration.email} from CYSHIELD.
              </p>
            ) : (
              <p className="mt-2.5 text-[12.5px] text-[#fbbf24]">
                Email not sent
                {registration.emailError
                  ? `: ${registration.emailError}`
                  : " — check Apps Script deployment and email permission."}
              </p>
            )}
            {registration.driveError && (
              <p className="mt-1.5 text-[12px] text-[#ff6b6b]">
                Sheet/Drive warning: {registration.driveError}
              </p>
            )}
            <p className="mt-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-white">
              TEAM ID · {registration.id} · PAID · HICAS
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <span className="glow relative inline-block">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="relative z-[1] inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14px] font-medium text-[#0a0b0a] transition-transform duration-300 hover:-translate-y-px disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Generating…" : "Download Team ID Card"}
          </button>
        </span>
        <button
          type="button"
          onClick={onReset}
          className="text-[13.5px] text-white/80 underline underline-offset-4 hover:text-white"
        >
          Register another team
        </button>
      </div>
    </div>
  );
}

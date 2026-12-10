"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ImagePlus, X } from "lucide-react";
import TeamIdCard, { type RegistrationReceipt } from "@/components/TeamIdCard";

type Status =
  | { type: "idle" | "loading" }
  | { type: "success"; registration: RegistrationReceipt }
  | { type: "error"; message: string };

type DetailsState = {
  event: "CTF" | "Prompting-Duo";
  teamName: string;
  name: string;
  email: string;
  phone: string;
  year: string;
  college: string;
  department: string;
  members: string;
  agreed: boolean;
};

type ScreenshotState = {
  base64: string;
  mimeType: string;
  name: string;
  previewUrl: string;
  sizeKb: number;
};

type FieldErrors = Partial<Record<keyof DetailsState | "transactionId" | "screenshot", string>>;

const INITIAL_DETAILS: DetailsState = {
  event: "CTF",
  teamName: "",
  name: "",
  email: "",
  phone: "",
  year: "",
  college: "",
  department: "",
  members: "",
  agreed: false,
};

const inputBase =
  "block w-full min-w-0 scroll-mt-52 rounded-xl bg-white/[0.05] px-4 py-3 text-[16px] sm:text-[14.5px] text-white outline-none ring-1 transition placeholder:text-white/35 focus:bg-white/[0.08] focus:ring-2 [&>option]:bg-[#141615]";
const inputClass = (hasError?: string) =>
  `${inputBase} ${hasError ? "ring-[#ff6b6b] focus:ring-[#ff6b6b]" : "ring-white/10 focus:ring-white/60"}`;
const label = "block text-[13px] font-medium text-[#c4c4c4]";
const RB = ["#3ddc84", "#7b5cff", "#ff4fb8"];

const OPTIONS = [
  ["CTF", "Capture The Flag", "Team of 2–3"],
  ["Prompting-Duo", "Prompting", "Team of 2"],
] as const;

function validateStep1(d: DetailsState): FieldErrors {
  const errs: FieldErrors = {};
  if (!d.teamName.trim()) errs.teamName = "Required";
  if (d.name.trim().length < 2) errs.name = "Required (min 2 characters)";
  if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) errs.email = "Enter a valid email";
  if (!/^[0-9+\s]{10,15}$/.test(d.phone.trim())) errs.phone = "Enter a valid 10–15 digit phone";
  if (!d.year) errs.year = "Required";
  if (!d.college.trim()) errs.college = "Required";
  if (!d.department.trim()) errs.department = "Required";
  if (!d.members.trim()) errs.members = "Required";
  if (!d.agreed) errs.agreed = "Please accept the rules to continue";
  return errs;
}

function validateStep2(transactionId: string, screenshot: ScreenshotState | null): FieldErrors {
  const errs: FieldErrors = {};
  if (transactionId.trim().length < 4) errs.transactionId = "Required (min 4 characters)";
  if (!screenshot) errs.screenshot = "Payment screenshot is required";
  return errs;
}

async function compressScreenshot(file: File): Promise<ScreenshotState> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Please upload a valid image file (JPG, PNG, or WebP)."));
    image.src = dataUrl;
  });

  const maxDim = 1200;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process the uploaded image.");
  ctx.drawImage(img, 0, 0, w, h);

  const jpegUrl = canvas.toDataURL("image/jpeg", 0.82);
  const base64 = jpegUrl.split(",")[1] ?? "";
  const sizeKb = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));
  if (base64.length > 2_000_000) {
    throw new Error("Screenshot is still too large after compression. Please choose a smaller image.");
  }

  return {
    base64,
    mimeType: "image/jpeg",
    name: file.name,
    previewUrl: jpegUrl,
    sizeKb,
  };
}

function buildReceipt(
  details: DetailsState,
  transactionId: string,
  id: string,
  emailSent: unknown,
  emailError?: string,
  paymentSaved?: unknown,
  driveSaved?: unknown,
  driveError?: string,
): RegistrationReceipt {
  const sent = emailSent === true;
  const resolvedError =
    emailError ||
    (typeof emailSent !== "boolean"
      ? "Apps Script is still on the old version. Paste google-apps-script.js, run authorizeAndTestEmail, and deploy a New version."
      : undefined);
  const resolvedDriveError =
    driveError ||
    (paymentSaved !== true
      ? "Transaction ID & Screenshot were NOT saved because your deployed Apps Script is still on the old version. Redeploy google-apps-script.js (New version) and re-authorize."
      : undefined);
  return {
    id,
    event: details.event === "Prompting-Duo" ? "Prompting (Team of 2)" : details.event,
    teamName: details.teamName.trim(),
    name: details.name.trim(),
    email: details.email.trim().toLowerCase(),
    phone: details.phone.trim(),
    year: details.year,
    college: details.college.trim(),
    department: details.department.trim(),
    members: details.members.trim(),
    transactionId: transactionId.trim(),
    emailSent: sent,
    emailError: sent ? undefined : resolvedError,
    driveSaved: Boolean(driveSaved),
    driveError: resolvedDriveError,
  };
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <span className="block text-[12px] text-[#ff6b6b]">{msg}</span>;
}

export default function RegisterForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [details, setDetails] = useState<DetailsState>(INITIAL_DETAILS);
  const [transactionId, setTransactionId] = useState("");
  const [screenshot, setScreenshot] = useState<ScreenshotState | null>(null);
  const [processingFile, setProcessingFile] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  function updateField<K extends keyof DetailsState>(key: K, value: DetailsState[K]) {
    setDetails((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (status.type === "error") setStatus({ type: "idle" });
  }

  function scrollToFirstError(errs: FieldErrors) {
    const firstKey = Object.keys(errs)[0];
    if (!firstKey || !formRef.current) return;
    const el = formRef.current.querySelector<HTMLElement>(`[data-field="${firstKey}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function resetAll() {
    setDetails(INITIAL_DETAILS);
    setTransactionId("");
    setScreenshot(null);
    setErrors({});
    setStep(1);
    setStatus({ type: "idle" });
  }

  function handleContinueToPayment() {
    const stepErrors = validateStep1(details);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      setStatus({ type: "error", message: "Please fill all required fields before continuing to payment." });
      scrollToFirstError(stepErrors);
      return;
    }
    setErrors({});
    setStatus({ type: "idle" });
    setStep(2);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingFile(true);
    setStatus({ type: "idle" });
    setErrors((prev) => ({ ...prev, screenshot: undefined }));
    try {
      const compressed = await compressScreenshot(file);
      setScreenshot(compressed);
    } catch (err) {
      setScreenshot(null);
      const msg = (err as Error).message;
      setErrors((prev) => ({ ...prev, screenshot: msg }));
      setStatus({ type: "error", message: msg });
    } finally {
      setProcessingFile(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1) {
      handleContinueToPayment();
      return;
    }

    const stepErrors = validateStep2(transactionId, screenshot);
    if (Object.keys(stepErrors).length > 0 || !screenshot) {
      setErrors(stepErrors);
      setStatus({ type: "error", message: "Please enter Transaction / UTR ID and upload your payment screenshot." });
      scrollToFirstError(stepErrors);
      return;
    }

    const payload = {
      event: details.event,
      teamName: details.teamName.trim(),
      name: details.name.trim(),
      email: details.email.trim(),
      phone: details.phone.trim(),
      year: details.year,
      college: details.college.trim(),
      department: details.department.trim(),
      members: details.members.trim(),
      transactionId: transactionId.trim(),
      screenshotBase64: screenshot.base64,
      screenshotMime: screenshot.mimeType,
      screenshotName: screenshot.name,
    };

    setErrors({});
    setStatus({ type: "loading" });
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const directUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL?.trim();
      if ((res.status === 404 || res.status === 405) && directUrl) {
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        const publicOrigin =
          origin.startsWith("https://") && !origin.includes("localhost") && !origin.includes("127.0.0.1")
            ? origin
            : "";
        const directRes = await fetch(directUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            ...payload,
            event: payload.event === "Prompting-Duo" ? "Prompting (Team of 2)" : payload.event,
            bgUrl: publicOrigin ? `${publicOrigin}/images/pass-bg.jpg` : "",
          }),
          redirect: "follow",
        });
        const directText = await directRes.text();
        let directData: {
          ok?: boolean;
          id?: string;
          paymentSaved?: boolean;
          driveSaved?: boolean;
          driveError?: string;
          emailSent?: boolean;
          emailError?: string;
          error?: string;
        } = {};
        try {
          directData = JSON.parse(directText) as {
            ok?: boolean;
            id?: string;
            paymentSaved?: boolean;
            driveSaved?: boolean;
            driveError?: string;
            emailSent?: boolean;
            emailError?: string;
            error?: string;
          };
        } catch {
          throw new Error("Could not reach the registration server. Try again.");
        }
        if (!directData.ok) throw new Error(directData.error || "Registration failed");
        const receipt = buildReceipt(
          details,
          transactionId,
          directData.id ?? "",
          directData.emailSent,
          directData.emailError,
          directData.paymentSaved,
          directData.driveSaved,
          directData.driveError,
        );
        setDetails(INITIAL_DETAILS);
        setTransactionId("");
        setScreenshot(null);
        setErrors({});
        setStep(1);
        setStatus({ type: "success", registration: receipt });
        return;
      }

      const raw = await res.text();
      let data: {
        id?: string;
        driveSaved?: boolean;
        driveError?: string;
        emailSent?: boolean;
        emailError?: string;
        registration?: RegistrationReceipt;
        error?: string;
      } = {};
      try {
        data = JSON.parse(raw) as {
          id?: string;
          driveSaved?: boolean;
          driveError?: string;
          emailSent?: boolean;
          emailError?: string;
          registration?: RegistrationReceipt;
          error?: string;
        };
      } catch {
        throw new Error(
          res.status === 404 || res.status === 405
            ? "API routes require a Next.js server (or set NEXT_PUBLIC_GOOGLE_SCRIPT_URL for static hosting)."
            : "Registration server returned an invalid response. Please try again.",
        );
      }
      if (!res.ok) throw new Error(data.error || "Registration failed");
      const receipt =
        data.registration ??
        buildReceipt(details, transactionId, data.id ?? "", data.emailSent, data.emailError, true, data.driveSaved, data.driveError);
      setDetails(INITIAL_DETAILS);
      setTransactionId("");
      setScreenshot(null);
      setErrors({});
      setStep(1);
      setStatus({ type: "success", registration: receipt });
    } catch (err) {
      setStatus({ type: "error", message: (err as Error).message });
    }
  }

  return (
    <AnimatePresence mode="wait">
      {status.type === "success" ? (
        <motion.div
          key="ok"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ type: "spring", stiffness: 160, damping: 18 }}
        >
          <TeamIdCard registration={status.registration} onReset={resetAll} />
        </motion.div>
      ) : (
        <motion.form
          ref={formRef}
          key="form"
          noValidate
          exit={{ opacity: 0, y: -10 }}
          onSubmit={onSubmit}
          className="card space-y-5 p-5 sm:p-9"
        >
          {/* Step indicator */}
          <div className="grid grid-cols-2 gap-2.5 border-b border-white/10 pb-5">
            {[
              [1, "01", "Team Details"],
              [2, "02", "Payment & Screenshot"],
            ].map(([num, code, title]) => {
              const active = step === num;
              const completed = step > (num as number);
              return (
                <div
                  key={code}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] transition ${
                    active
                      ? "bg-white/10 text-white ring-1 ring-white/25"
                      : completed
                        ? "bg-[#3ddc84]/10 text-[#3ddc84] ring-1 ring-[#3ddc84]/30"
                        : "bg-white/[0.03] text-[#7f7f7f]"
                  }`}
                >
                  <span className="font-mono text-[11px] font-bold">{code}</span>
                  <span className="truncate font-medium">{title}</span>
                </div>
              );
            })}
          </div>

          {step === 1 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <fieldset className="sm:col-span-2">
                <legend className={`${label} mb-3`}>Choose your game *</legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {OPTIONS.map(([value, title, sub], i) => {
                    const active = details.event === value;
                    return (
                      <label
                        key={value}
                        className={`relative cursor-pointer rounded-2xl px-4 py-3.5 transition ${active ? "bg-white text-[#0a0b0a]" : "bg-white/[0.04] text-white ring-1 ring-white/10 hover:ring-white/30"}`}
                      >
                        <input
                          type="radio"
                          name="event"
                          value={value}
                          checked={active}
                          onChange={() => updateField("event", value)}
                          className="sr-only"
                        />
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

              <label className="block space-y-2 sm:col-span-2">
                <span className={label}>Team name *</span>
                <input
                  data-field="teamName"
                  name="teamName"
                  required
                  value={details.teamName}
                  onChange={(e) => updateField("teamName", e.target.value)}
                  className={inputClass(errors.teamName)}
                  placeholder="e.g. Null Pointers"
                />
                <FieldError msg={errors.teamName} />
              </label>

              <label className="space-y-2">
                <span className={label}>Team lead name *</span>
                <input
                  data-field="name"
                  name="name"
                  required
                  minLength={2}
                  value={details.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className={inputClass(errors.name)}
                  placeholder="Your name"
                />
                <FieldError msg={errors.name} />
              </label>
              <label className="space-y-2">
                <span className={label}>Email *</span>
                <input
                  data-field="email"
                  name="email"
                  type="email"
                  required
                  value={details.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className={inputClass(errors.email)}
                  placeholder="you@college.edu"
                />
                <FieldError msg={errors.email} />
              </label>
              <label className="space-y-2">
                <span className={label}>Phone *</span>
                <input
                  data-field="phone"
                  name="phone"
                  required
                  pattern="[0-9+\s]{10,15}"
                  value={details.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className={inputClass(errors.phone)}
                  placeholder="10-digit mobile"
                />
                <FieldError msg={errors.phone} />
              </label>
              <label className="space-y-2">
                <span className={label}>Year *</span>
                <select
                  data-field="year"
                  name="year"
                  required
                  value={details.year}
                  onChange={(e) => updateField("year", e.target.value)}
                  className={inputClass(errors.year)}
                >
                  <option value="" disabled>Select year</option>
                  {["1st Year", "2nd Year", "3rd Year", "PG"].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <FieldError msg={errors.year} />
              </label>
              <label className="space-y-2">
                <span className={label}>College *</span>
                <input
                  data-field="college"
                  name="college"
                  required
                  value={details.college}
                  onChange={(e) => updateField("college", e.target.value)}
                  className={inputClass(errors.college)}
                  placeholder="College name"
                />
                <FieldError msg={errors.college} />
              </label>
              <label className="space-y-2">
                <span className={label}>Department *</span>
                <input
                  data-field="department"
                  name="department"
                  required
                  value={details.department}
                  onChange={(e) => updateField("department", e.target.value)}
                  className={inputClass(errors.department)}
                  placeholder="e.g. B.Sc CS with Cybersecurity"
                />
                <FieldError msg={errors.department} />
              </label>

              <label className="block space-y-2 sm:col-span-2">
                <span className={label}>Teammate names {details.event === "CTF" ? "(1–2, comma separated) *" : "*"}</span>
                <input
                  data-field="members"
                  name="members"
                  required
                  value={details.members}
                  onChange={(e) => updateField("members", e.target.value)}
                  className={inputClass(errors.members)}
                  placeholder={details.event === "CTF" ? "Member 2, Member 3" : "Member 2"}
                />
                <FieldError msg={errors.members} />
              </label>

              <div data-field="agreed" className="scroll-mt-52 space-y-1.5 sm:col-span-2">
                <label className="flex items-start gap-3 text-[14px] text-[#c9c9c9]">
                  <input
                    type="checkbox"
                    required
                    checked={details.agreed}
                    onChange={(e) => updateField("agreed", e.target.checked)}
                    className="mt-1 accent-white"
                  />
                  <span>I have read the rules and regulations and agree to follow them. *</span>
                </label>
                <FieldError msg={errors.agreed} />
              </div>

              <div className="pt-2 text-center sm:col-span-2">
                <span className="glow relative block sm:inline-block">
                  <button
                    type="button"
                    onClick={handleContinueToPayment}
                    className="relative z-[1] inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-[15px] font-medium text-[#0a0b0a] transition-transform duration-300 hover:-translate-y-px sm:w-auto sm:text-[14px]"
                  >
                    Continue to Payment
                    <ArrowRight className="h-4 w-4" />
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
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8a8a8a]">
                    {details.event === "Prompting-Duo" ? "Prompting (Team of 2)" : "CTF"}
                  </p>
                  <p className="truncate text-[15px] font-semibold text-white">
                    {details.teamName} <span className="font-normal text-[#a3a3a3]">· {details.name}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setStatus({ type: "idle" });
                    setStep(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12.5px] text-white/85 transition hover:border-white/40 hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Edit details
                </button>
              </div>

              {/* Fee instructions */}
              <div className="rounded-2xl border border-[#3ddc84]/30 bg-[#3ddc84]/[0.07] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#3ddc84]">
                    Registration Fee
                  </span>
                  <span className="text-[16px] font-bold text-white">Rs. 200 per team</span>
                </div>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#c9c9c9]">
                  Complete the Rs. 200 team registration payment, then enter your Transaction / UTR ID and upload the payment screenshot below.
                </p>
              </div>

              {/* Transaction ID */}
              <label className="block space-y-2">
                <span className={label}>Transaction / UTR ID *</span>
                <input
                  data-field="transactionId"
                  name="transactionId"
                  required
                  minLength={4}
                  maxLength={100}
                  value={transactionId}
                  onChange={(e) => {
                    setTransactionId(e.target.value);
                    if (errors.transactionId) setErrors((prev) => ({ ...prev, transactionId: undefined }));
                    if (status.type === "error") setStatus({ type: "idle" });
                  }}
                  className={inputClass(errors.transactionId)}
                  placeholder="e.g. 412345678901 or UPI Ref No."
                />
                <FieldError msg={errors.transactionId} />
              </label>

              {/* Payment Screenshot Upload */}
              <div data-field="screenshot" className="scroll-mt-52 space-y-2">
                <span className={label}>Payment Screenshot *</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />

                {screenshot ? (
                  <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={screenshot.previewUrl}
                        alt="Payment screenshot preview"
                        className="h-36 w-full rounded-xl border border-white/10 bg-[#0a0b0a] object-contain sm:w-36"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <p className="truncate text-[14px] font-medium text-white">{screenshot.name}</p>
                        <p className="text-[12.5px] text-[#3ddc84]">Ready ({screenshot.sizeKb} KB compressed)</p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="rounded-full border border-white/20 px-3.5 py-1.5 text-[12.5px] text-white/90 transition hover:border-white/50"
                          >
                            Change image
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScreenshot(null);
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-[12.5px] text-[#a3a3a3] transition hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={processingFile}
                    className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-8 text-center transition disabled:opacity-60 ${
                      errors.screenshot
                        ? "border-[#ff6b6b] bg-[#ff6b6b]/[0.06] hover:bg-[#ff6b6b]/10"
                        : "border-white/20 bg-white/[0.03] hover:border-white/45 hover:bg-white/[0.05]"
                    }`}
                  >
                    <ImagePlus className={`h-7 w-7 ${errors.screenshot ? "text-[#ff6b6b]" : "text-[#3ddc84]"}`} />
                    <span className="text-[14px] font-medium text-white">
                      {processingFile ? "Optimizing image…" : "Click to upload payment screenshot"}
                    </span>
                    <span className="text-[12px] text-[#8a8a8a]">JPG, PNG, or WebP · automatically compressed for fast upload</span>
                  </button>
                )}
                <FieldError msg={errors.screenshot} />
              </div>

              <div className="pt-2 text-center">
                <span className="glow relative block sm:inline-block">
                  <button
                    type="submit"
                    disabled={status.type === "loading" || processingFile}
                    className="relative z-[1] w-full rounded-full bg-white px-8 py-3.5 text-[15px] font-medium text-[#0a0b0a] transition-transform duration-300 hover:-translate-y-px disabled:opacity-60 sm:w-auto sm:text-[14px]"
                  >
                    {status.type === "loading" ? "Uploading & Registering…" : "Complete Registration"}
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
            </div>
          )}
        </motion.form>
      )}
    </AnimatePresence>
  );
}

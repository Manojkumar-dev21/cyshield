// Forwards registrations to a Google Sheet through a Google Apps Script web app.
// Setup steps: see GOOGLE_SHEETS_SETUP.md. Put the web app URL in .env.local as GOOGLE_SCRIPT_URL.

const DEFAULT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzBOoEGfAfLFw9o1P6ES78SaTyGXz7kl1fcI5rS2Eeop137bUDbbXb3gwsXFROT2_qM/exec";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BASE64_CHARS = 2_000_000; // ~1.5 MB decoded image

const EVENTS: Record<string, string> = {
  CTF: "CTF",
  "Prompting-Duo": "Prompting (Team of 2)",
};

export async function POST(request: Request) {
  const rawUrl =
    process.env.GOOGLE_SCRIPT_URL || process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || DEFAULT_SCRIPT_URL;
  const scriptUrl = rawUrl.trim().replace(/^["']|["']$/g, "");
  if (!scriptUrl) {
    return Response.json(
      { error: "Registration server is not configured on this host (missing GOOGLE_SCRIPT_URL)." },
      { status: 503 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const eventKey = str(body.event);
  const isTeam = true; // every event is a team event
  const reqOrigin = new URL(request.url).origin;
  const publicOrigin =
    reqOrigin.startsWith("https://") && !reqOrigin.includes("localhost") && !reqOrigin.includes("127.0.0.1")
      ? reqOrigin
      : "";

  const screenshotBase64 = typeof body.screenshotBase64 === "string" ? body.screenshotBase64.trim() : "";
  const screenshotMime = str(body.screenshotMime, 40).toLowerCase();
  const screenshotName = str(body.screenshotName, 120) || "payment.jpg";

  const data = {
    event: EVENTS[eventKey] ?? "",
    teamName: isTeam ? str(body.teamName) : "",
    name: str(body.name),
    email: str(body.email).toLowerCase(),
    phone: str(body.phone, 20),
    year: str(body.year),
    college: str(body.college),
    department: str(body.department),
    members: isTeam ? str(body.members, 300) : "",
    transactionId: str(body.transactionId, 100),
    screenshotBase64,
    screenshotMime,
    screenshotName,
    bgUrl: publicOrigin ? `${publicOrigin}/images/pass-bg.jpg` : "",
  };

  if (!data.event) return Response.json({ error: "Choose an event." }, { status: 400 });
  if (!data.name || !data.college || !data.department || !data.year)
    return Response.json({ error: "Please fill all required fields." }, { status: 400 });
  if (isTeam && (!data.teamName || !data.members))
    return Response.json({ error: "Enter team name and teammate names." }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(data.email)) return Response.json({ error: "Enter a valid email." }, { status: 400 });
  if (!/^[0-9+\s]{10,15}$/.test(data.phone)) return Response.json({ error: "Enter a valid phone number." }, { status: 400 });
  if (!data.transactionId || data.transactionId.length < 4)
    return Response.json({ error: "Enter a valid Transaction / UTR ID." }, { status: 400 });
  if (!screenshotBase64)
    return Response.json({ error: "Upload your payment screenshot." }, { status: 400 });
  if (!ALLOWED_IMAGE_MIMES.has(screenshotMime))
    return Response.json({ error: "Screenshot must be a JPG, PNG, or WebP image." }, { status: 400 });
  if (screenshotBase64.length > MAX_BASE64_CHARS || !/^[A-Za-z0-9+/=]+$/.test(screenshotBase64))
    return Response.json({ error: "Payment screenshot is too large or invalid." }, { status: 400 });

  try {
    const res = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
      redirect: "follow",
      cache: "no-store",
    });
    const text = await res.text();
    let result: {
      ok?: boolean;
      id?: string;
      paymentSaved?: boolean;
      driveSaved?: boolean;
      driveError?: string;
      emailSent?: boolean;
      emailError?: string;
      error?: string;
    };
    try {
      result = JSON.parse(text) as {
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
      return Response.json(
        { error: "Registration sheet endpoint returned an invalid response. Check Apps Script deployment access (Anyone)." },
        { status: 502 },
      );
    }
    if (!result.ok) {
      return Response.json({ error: result.error || "Could not save registration." }, { status: 409 });
    }
    const hasEmailStatus = typeof result.emailSent === "boolean";
    const emailError =
      result.emailError ||
      (!hasEmailStatus
        ? "Apps Script is still on the old version. Paste google-apps-script.js, run authorizeAndTestEmail, and deploy a New version."
        : undefined);
    const driveError =
      result.driveError ||
      (result.paymentSaved !== true
        ? "Transaction ID & Screenshot were NOT saved because your deployed Apps Script is still on the old version. Redeploy google-apps-script.js (New version) and re-authorize."
        : undefined);
    return Response.json(
      {
        id: result.id,
        emailSent: Boolean(result.emailSent),
        emailError,
        driveSaved: Boolean(result.driveSaved),
        driveError,
        registration: {
          id: result.id ?? "",
          event: data.event,
          teamName: data.teamName,
          name: data.name,
          email: data.email,
          phone: data.phone,
          year: data.year,
          college: data.college,
          department: data.department,
          members: data.members,
          transactionId: data.transactionId,
          emailSent: Boolean(result.emailSent),
          emailError,
          driveSaved: Boolean(result.driveSaved),
          driveError,
        },
      },
      { status: 201 },
    );
  } catch {
    return Response.json({ error: "Could not reach the registration server. Try again." }, { status: 502 });
  }
}

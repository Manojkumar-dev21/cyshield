// Forwards registrations to a Google Sheet through a Google Apps Script web app.
// Setup steps: see GOOGLE_SHEETS_SETUP.md. Put the web app URL in .env.local as GOOGLE_SCRIPT_URL.

const DEFAULT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzBOoEGfAfLFw9o1P6ES78SaTyGXz7kl1fcI5rS2Eeop137bUDbbXb3gwsXFROT2_qM/exec";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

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
  };

  if (!data.event) return Response.json({ error: "Choose an event." }, { status: 400 });
  if (!data.name || !data.college || !data.department || !data.year)
    return Response.json({ error: "Please fill all required fields." }, { status: 400 });
  if (isTeam && (!data.teamName || !data.members))
    return Response.json({ error: "Enter team name and teammate names." }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(data.email)) return Response.json({ error: "Enter a valid email." }, { status: 400 });
  if (!/^[0-9+\s]{10,15}$/.test(data.phone)) return Response.json({ error: "Enter a valid phone number." }, { status: 400 });

  try {
    const res = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
      redirect: "follow",
      cache: "no-store",
    });
    const text = await res.text();
    let result: { ok?: boolean; id?: string; error?: string };
    try {
      result = JSON.parse(text) as { ok?: boolean; id?: string; error?: string };
    } catch {
      return Response.json(
        { error: "Registration sheet endpoint returned an invalid response. Check Apps Script deployment access (Anyone)." },
        { status: 502 },
      );
    }
    if (!result.ok) {
      return Response.json({ error: result.error || "Could not save registration." }, { status: 409 });
    }
    return Response.json({ id: result.id }, { status: 201 });
  } catch {
    return Response.json({ error: "Could not reach the registration server. Try again." }, { status: 502 });
  }
}

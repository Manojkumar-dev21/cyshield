// Forwards registrations to a Google Sheet through a Google Apps Script web app.
// Setup steps: see GOOGLE_SHEETS_SETUP.md. Put the web app URL in .env.local as GOOGLE_SCRIPT_URL.

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const EVENTS: Record<string, string> = {
  CTF: "CTF",
  "Prompting-Solo": "Prompting (Solo)",
  "Prompting-Duo": "Prompting (Team of 2)",
};

export async function POST(request: Request) {
  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  if (!scriptUrl) {
    return Response.json({ error: "Registration is not configured yet. Please try again later." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const eventKey = str(body.event);
  const isTeam = eventKey !== "Prompting-Solo";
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
      body: JSON.stringify({ ...data, secret: process.env.GOOGLE_SCRIPT_SECRET ?? "" }),
      redirect: "follow",
    });
    const result = await res.json();
    if (!result.ok) {
      return Response.json({ error: result.error || "Could not save registration." }, { status: 409 });
    }
    return Response.json({ id: result.id }, { status: 201 });
  } catch {
    return Response.json({ error: "Could not reach the registration server. Try again." }, { status: 502 });
  }
}

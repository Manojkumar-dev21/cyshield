// CYSHIELD registration → Google Sheet (with Screenshot Image) + Google Drive + Team Pass email
// Paste this into Extensions → Apps Script of your Google Sheet. See GOOGLE_SHEETS_SETUP.md.

const SHEET_NAME = "Registrations";
const DRIVE_FOLDER_NAME = "CYSHIELD Payment Screenshots";
const DRIVE_FOLDER_ID = ""; // Optional: paste an existing Drive folder ID, or leave blank to auto-create
const HEADERS = [
  "ID",
  "Timestamp",
  "Event",
  "Team Name",
  "Team Lead",
  "Email",
  "Phone",
  "Year",
  "College",
  "Department",
  "Teammates",
  "Transaction ID",
  "Screenshot",
  "Drive Link",
];
const ALLOWED_EVENTS = ["CTF", "Prompting (Team of 2)"];

// Optional: set your deployed HTTPS URL (e.g. "https://your-site.vercel.app/images/pass-bg.jpg")
// so authorizeAndTestEmail() also uses the background image directly.
const DEFAULT_BG_URL = "";

// 72x83 transparent PNG base64 of public/images/cyshield-symbol.png (top-left corner logo symbol)
const CYSHIELD_SYMBOL_B64 = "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";

function esc(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getBarcodeBars(id) {
  let s = hashSeed(id || "CYS0001");
  const bars = [];
  for (let i = 0; i < 24; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    bars.push({
      w: (s % 3) + (i % 5 === 0 ? 3 : 1),
      alpha: i % 4 === 0 ? 0.95 : 0.45 + (s % 4) * 0.12,
    });
  }
  return bars;
}

function fieldCell(label, value) {
  return (
    '<td width="50%" valign="top" style="padding:0 12px 14px 0;">' +
    '<div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10px;font-weight:600;letter-spacing:0.15em;text-transform:uppercase;color:#93c5fd;margin-bottom:3px;">' + esc(label) + "</div>" +
    '<div style="font-size:13.5px;font-weight:500;line-height:1.4;color:#ffffff;word-break:break-word;">' + esc(value) + "</div>" +
    "</td>"
  );
}

function getLogoInlineImages() {
  return {
    cyshieldSymbol: Utilities.newBlob(Utilities.base64Decode(CYSHIELD_SYMBOL_B64), "image/png", "cyshield-symbol.png"),
  };
}

function buildTeamIdEmailHtml(id, d) {
  const rawBg = typeof d.bgUrl === "string" && d.bgUrl.indexOf("https://") === 0 ? d.bgUrl : DEFAULT_BG_URL;
  const bgAttr = rawBg ? ' background="' + esc(rawBg) + '"' : "";
  const bgStyle = rawBg
    ? "background-color:#031238;background-image:url('" + esc(rawBg) + "'),linear-gradient(160deg,#020b24 0%,#062866 44%,#0a58c2 78%,#1ea4ff 100%);background-size:cover;background-position:center;"
    : "background-color:#031238;background-image:linear-gradient(160deg,#020b24 0%,#062866 44%,#0a58c2 78%,#1ea4ff 100%);";

  const eventDot = d.event === "CTF" ? "#34d399" : "#a78bfa";

  const barcodeHtml = getBarcodeBars(id)
    .map(function (bar) {
      const shade = Math.round(bar.alpha * 255);
      const hex = shade.toString(16).padStart(2, "0");
      return '<td style="padding-right:2px;"><div style="width:' + (bar.w * 2) + 'px;height:22px;background-color:#' + hex + hex + hex + ';border-radius:1px;"></div></td>';
    })
    .join("");

  return (
    '<!doctype html><html><body style="margin:0;padding:24px 12px;background-color:#020817;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#ffffff;">' +
    // Lanyard strap top
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:460px;margin:0 auto;">' +
    '<tr><td align="center" style="padding-bottom:0;">' +
    '<div style="width:46px;height:18px;background-color:#0a183d;border:1px solid #2b4c9b;border-bottom:none;border-radius:6px 6px 0 0;"></div>' +
    "</td></tr>" +

    // Outer Blue Neon Pass Card with Background Image
    "<tr><td>" +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"' + bgAttr + ' style="border-radius:24px;overflow:hidden;border:1.5px solid #2563eb;' + bgStyle + '">' +
    '<tr><td style="padding:20px 22px 24px 22px;">' +

    // Lanyard punch hole
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:16px;">' +
    '<tr><td align="center"><div style="width:72px;height:11px;border-radius:999px;background-color:#020817;border:1.5px solid #60a5fa;"></div></td></tr>' +
    "</table>" +

    // Top Corner Row: CYSHIELD Symbol in TOP-LEFT + PAID badge in TOP-RIGHT
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:16px;">' +
    "<tr>" +
    '<td valign="middle">' +
    '<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>' +
    '<td valign="middle" style="padding-right:11px;">' +
    '<img src="cid:cyshieldSymbol" alt="CYSHIELD" width="44" height="51" style="display:block;border:0;outline:none;" />' +
    "</td>" +
    '<td valign="middle">' +
    '<div style="font-size:18px;font-weight:900;letter-spacing:0.04em;color:#ffffff;line-height:1.1;">CYSHIELD</div>' +
    '<div style="margin-top:3px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#bfdbfe;">SYMPOSIUM // 2026</div>' +
    "</td>" +
    "</tr></table>" +
    "</td>" +
    '<td align="right" valign="middle">' +
    '<span style="display:inline-block;padding:6px 14px;border-radius:999px;background-color:#064e3b;border:1.5px solid #34d399;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#ffffff;">&#9679; PAID</span>' +
    "</td>" +
    "</tr></table>" +

    // Center Glassmorphic Inner Card
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#071436;background:rgba(6,18,52,0.82);border:1px solid #3b82f6;border-radius:18px;">' +
    '<tr><td style="padding:22px 22px 22px 22px;">' +

    // Registration Complete + Fee Status pill
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">' +
    "<tr>" +
    '<td valign="middle" style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#93c5fd;">REGISTRATION COMPLETE</td>' +
    '<td align="right" valign="middle" style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#34d399;">FEE: PAID</td>' +
    "</tr></table>" +

    // Team ID Number in crisp WHITE
    '<div style="margin-top:14px;padding:16px 18px;border-radius:14px;background-color:#0a1d4d;border:1px solid #38bdf8;">' +
    '<div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#ffffff;">TEAM ID</div>' +
    '<div style="margin-top:4px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:38px;font-weight:900;line-height:1.05;letter-spacing:0.06em;color:#ffffff;">' + esc(id) + "</div>" +
    '<div style="margin-top:10px;font-size:16px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;color:#ffffff;">' + esc(d.teamName) + "</div>" +
    '<div style="margin-top:6px;font-size:13px;font-weight:600;color:#dbeafe;">' +
    '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:' + eventDot + ';margin-right:7px;"></span>' + esc(d.event) +
    "</div>" +
    "</div>" +

    // Dashed divider
    '<div style="margin:18px 0 16px 0;border-top:1px dashed #2e59a8;"></div>' +

    // Details Grid
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">' +
    "<tr>" + fieldCell("Team Lead", d.name) + fieldCell("Teammates", d.members) + "</tr>" +
    "<tr>" + fieldCell("College", d.college) + fieldCell("Dept & Year", d.department + " · " + d.year) + "</tr>" +
    "<tr>" + fieldCell("Phone", d.phone) + fieldCell("Payment", d.transactionId ? "PAID · " + d.transactionId : "PAID") + "</tr>" +
    "<tr>" + '<td colspan="2" valign="top" style="padding:0 0 4px 0;"><div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10px;font-weight:600;letter-spacing:0.15em;text-transform:uppercase;color:#93c5fd;margin-bottom:3px;">Email</div><div style="font-size:13.5px;font-weight:500;color:#ffffff;word-break:break-word;">' + esc(d.email) + "</div></td>" + "</tr>" +
    "</table>" +

    "</td></tr></table>" +

    // Bottom Neon Check-in Strip
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:14px;background-color:#05102e;background:rgba(5,16,46,0.86);border:1px solid #38bdf8;border-radius:14px;">' +
    '<tr><td style="padding:14px 18px;">' +
    '<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>' + barcodeHtml + "</tr></table>" +
    '<div style="margin-top:9px;font-size:12px;line-height:1.45;color:#dbeafe;">Present this Team ID pass &amp; your college ID card on event day.</div>' +
    '<div style="margin-top:5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#ffffff;">TEAM ID · ' + esc(id) + " · PAID · HICAS</div>" +
    "</td></tr></table>" +

    "</td></tr></table>" +
    "</td></tr></table>" +
    "</body></html>"
  );
}

function buildTeamIdEmailText(id, d) {
  return [
    "CYSHIELD // 2026 — A Technical Symposium (HICAS)",
    "REGISTRATION COMPLETE · TEAM PASS (PAID)",
    "",
    "Team ID: " + id,
    "Payment Status: PAID" + (d.transactionId ? " (Txn: " + d.transactionId + ")" : ""),
    "Team Name: " + d.teamName,
    "Event: " + d.event,
    "Team Lead: " + d.name,
    "Teammates: " + d.members,
    "College: " + d.college,
    "Department & Year: " + d.department + " · " + d.year,
    "Phone: " + d.phone,
    "Email: " + d.email,
    "",
    "Present this Team ID pass & your college ID card on event day.",
    "TEAM ID · " + id + " · PAID · CYSHIELD · HICAS",
  ].join("\n");
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#d9f99d");
    sheet.setFrozenRows(1);
    return;
  }
  const existingCols = sheet.getLastColumn();
  if (existingCols < HEADERS.length) {
    const missing = HEADERS.slice(existingCols);
    sheet.getRange(1, existingCols + 1, 1, missing.length).setValues([missing]).setFontWeight("bold").setBackground("#d9f99d");
  }
}

function getOrCreateScreenshotsFolder() {
  if (DRIVE_FOLDER_ID) {
    return DriveApp.getFolderById(DRIVE_FOLDER_ID);
  }
  const existing = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (existing.hasNext()) {
    return existing.next();
  }
  return DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

function saveScreenshotToDrive(id, d) {
  const mime = d.screenshotMime === "image/png" || d.screenshotMime === "image/webp" ? d.screenshotMime : "image/jpeg";
  const ext = mime === "image/png" ? ".png" : mime === "image/webp" ? ".webp" : ".jpg";
  const safeTeam = String(d.teamName || "team")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "team";
  const bytes = Utilities.base64Decode(d.screenshotBase64);
  const blob = Utilities.newBlob(bytes, mime, id + "_" + safeTeam + ext);
  const folder = getOrCreateScreenshotsFolder();
  const file = folder.createFile(blob);
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr) {
    // Workspace admin policies may restrict Anyone-with-link; file is still saved in Drive
  }
  return { id: file.getId(), url: file.getUrl() };
}

function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (parseErr) {
    return json({ ok: false, error: "Invalid request payload." });
  }

  if (ALLOWED_EVENTS.indexOf(d.event) === -1) return json({ ok: false, error: "Invalid event." });
  if (!d.name || !d.email || !d.teamName || !d.members) return json({ ok: false, error: "Missing required fields." });
  if (!d.transactionId) return json({ ok: false, error: "Missing Transaction / UTR ID." });
  if (!d.screenshotBase64) return json({ ok: false, error: "Missing payment screenshot." });

  const lock = LockService.getScriptLock();
  let id = "";
  let sheet;
  let rowIndex = 0;

  lock.waitLock(25000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    ensureHeaders(sheet);

    // Block the same email registering twice for the same event
    const last = sheet.getLastRow();
    if (last > 1) {
      const rows = sheet.getRange(2, 3, last - 1, 4).getValues(); // Event, Team Name, Team Lead, Email
      const dup = rows.some(function (r) {
        return r[0] === d.event && String(r[3]).toLowerCase() === String(d.email).toLowerCase();
      });
      if (dup) return json({ ok: false, error: "This email is already registered for " + d.event + "." });
    }

    id = "CYS" + String(last).padStart(4, "0");
    sheet.appendRow([
      id,
      new Date(),
      d.event,
      d.teamName,
      d.name,
      d.email,
      "'" + d.phone, // keep leading zeros / + sign
      d.year,
      d.college,
      d.department,
      d.members,
      "'" + d.transactionId,
      "",
      "",
    ]);
    SpreadsheetApp.flush();
    rowIndex = sheet.getLastRow();
  } catch (err) {
    return json({ ok: false, error: "Server error" });
  } finally {
    lock.releaseLock();
  }

  let driveSaved = false;
  let driveUrl = "";
  let driveError = "";
  try {
    const saved = saveScreenshotToDrive(id, d);
    driveUrl = saved.url;
    const thumbFormula = '=IMAGE("https://drive.google.com/thumbnail?sz=w600&id=' + saved.id + '")';
    const linkFormula = '=HYPERLINK("' + saved.url + '", "Open Screenshot")';
    sheet.getRange(rowIndex, 13, 1, 2).setValues([[thumbFormula, linkFormula]]);
    sheet.setRowHeight(rowIndex, 96);
    driveSaved = true;
  } catch (errDrive) {
    driveError = errDrive && errDrive.message ? errDrive.message : String(errDrive);
    sheet.getRange(rowIndex, 13, 1, 2).setValues([["Upload failed", driveError]]);
  }

  let emailSent = false;
  let emailError = "";
  try {
    MailApp.sendEmail(
      d.email,
      "CYSHIELD Team Pass — " + id + " (" + d.teamName + ") [PAID]",
      buildTeamIdEmailText(id, d),
      {
        name: "CYSHIELD",
        htmlBody: buildTeamIdEmailHtml(id, d),
        inlineImages: getLogoInlineImages(),
      }
    );
    emailSent = true;
  } catch (mailErr) {
    emailError = mailErr && mailErr.message ? mailErr.message : String(mailErr);
  }

  return json({
    ok: true,
    id: id,
    paymentSaved: true,
    driveSaved: driveSaved,
    driveUrl: driveUrl,
    driveError: driveError,
    emailSent: emailSent,
    emailError: emailError,
  });
}

// Run this once in the Apps Script editor (Run -> authorizeAndTestEmail)
// to grant DriveApp + MailApp permissions, create the Drive folder, and send a test Team Pass email.
function authorizeAndTestEmail() {
  const folder = getOrCreateScreenshotsFolder();
  Logger.log("Screenshots Drive folder ready: " + folder.getName() + " (" + folder.getId() + ")");
  const quota = MailApp.getRemainingDailyQuota();
  Logger.log("Remaining daily MailApp quota: " + quota);
  const me = Session.getEffectiveUser().getEmail() || Session.getActiveUser().getEmail();
  if (!me) {
    Logger.log("Authorized DriveApp + MailApp successfully. Deploy a New version (or New deployment) now.");
    return;
  }
  const sample = {
    event: "CTF",
    teamName: "Null Pointers",
    name: "Team Lead",
    email: me,
    phone: "9999999999",
    year: "3rd Year",
    college: "Hindusthan College of Arts & Science",
    department: "B.Sc CS with Cybersecurity",
    members: "Member 2, Member 3",
    transactionId: "TESTUTR123456",
    bgUrl: DEFAULT_BG_URL,
  };
  MailApp.sendEmail(
    me,
    "CYSHIELD Team Pass — CYS0000 (Null Pointers) [PAID]",
    buildTeamIdEmailText("CYS0000", sample),
    {
      name: "CYSHIELD",
      htmlBody: buildTeamIdEmailHtml("CYS0000", sample),
      inlineImages: getLogoInlineImages(),
    }
  );
  Logger.log("Test email sent to: " + me);
}

// Open the URL in a browser to check it's live, Drive-ready, and email-authorized
function doGet() {
  let emailReady = false;
  let emailError = "";
  let mailQuota = 0;
  try {
    mailQuota = MailApp.getRemainingDailyQuota();
    emailReady = true;
  } catch (err) {
    emailError = err && err.message ? err.message : String(err);
  }

  let driveReady = false;
  let driveError = "";
  let driveFolder = "";
  try {
    const folder = getOrCreateScreenshotsFolder();
    driveFolder = folder.getName();
    driveReady = true;
  } catch (errDrive) {
    driveError = errDrive && errDrive.message ? errDrive.message : String(errDrive);
  }

  return json({
    ok: true,
    emailReady: emailReady,
    mailQuota: mailQuota,
    emailError: emailError,
    driveReady: driveReady,
    driveFolder: driveFolder,
    driveError: driveError,
    message: "CYSHIELD registration endpoint is running.",
  });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

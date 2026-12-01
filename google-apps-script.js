// CYSHIELD registration → Google Sheet
// Paste this into Extensions → Apps Script of your Google Sheet. See GOOGLE_SHEETS_SETUP.md.

const SHEET_NAME = "Registrations";
const HEADERS = ["ID", "Timestamp", "Event", "Team Name", "Team Lead", "Email", "Phone", "Year", "College", "Department", "Teammates"];
const ALLOWED_EVENTS = ["CTF", "Prompting (Team of 2)"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);

    if (ALLOWED_EVENTS.indexOf(d.event) === -1) return json({ ok: false, error: "Invalid event." });
    if (!d.name || !d.email || !d.teamName || !d.members) return json({ ok: false, error: "Missing required fields." });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#d9f99d");
      sheet.setFrozenRows(1);
    }

    // Block the same email registering twice for the same event
    const last = sheet.getLastRow();
    if (last > 1) {
      const rows = sheet.getRange(2, 3, last - 1, 4).getValues(); // Event, Team Name, Team Lead, Email
      const dup = rows.some(function (r) {
        return r[0] === d.event && String(r[3]).toLowerCase() === String(d.email).toLowerCase();
      });
      if (dup) return json({ ok: false, error: "This email is already registered for " + d.event + "." });
    }

    const id = "CYS" + String(last).padStart(4, "0");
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
    ]);

    return json({ ok: true, id: id });
  } catch (err) {
    return json({ ok: false, error: "Server error" });
  } finally {
    lock.releaseLock();
  }
}

// Open the URL in a browser to check it's live
function doGet() {
  return json({ ok: true, message: "CYSHIELD registration endpoint is running." });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

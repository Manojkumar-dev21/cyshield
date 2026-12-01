// Paste this into Extensions → Apps Script of your Google Sheet. See GOOGLE_SHEETS_SETUP.md.
// Set SECRET to the same value as GOOGLE_SCRIPT_SECRET in the website's .env.local.

const SECRET = "change-me-to-a-long-random-string";
const SHEET_NAME = "Registrations";
const HEADERS = ["ID", "Timestamp", "Event", "Team Name", "Name", "Email", "Phone", "Year", "College", "Department", "Teammates"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SECRET) return json({ ok: false, error: "Unauthorized" });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    // Block duplicate email for the same event
    const rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 3, sheet.getLastRow() - 1, 4).getValues() : [];
    if (rows.some((r) => r[0] === d.event && String(r[3]).toLowerCase() === d.email)) {
      return json({ ok: false, error: "This email is already registered for " + d.event + "." });
    }

    const id = "CYS" + String(sheet.getLastRow()).padStart(4, "0");
    sheet.appendRow([id, new Date(), d.event, d.teamName, d.name, d.email, "'" + d.phone, d.year, d.college, d.department, d.members]);
    return json({ ok: true, id: id });
  } catch (err) {
    return json({ ok: false, error: "Server error" });
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

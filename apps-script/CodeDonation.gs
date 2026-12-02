/* ==========================================================================
   Amplify Tyee — donation recorder (Google Apps Script)
   --------------------------------------------------------------------------
   This is a SECOND, SEPARATE Apps Script project from apps-script/Code.gs,
   with its own /exec URL and its own spreadsheet. Code.gs records orders and
   knows nothing about donations; this file records donations and knows
   nothing about orders. Neither can break the other, and each can be
   redeployed on its own.

   WHERE IT LIVES
     Create it from the donations spreadsheet itself, so no spreadsheet ID is
     needed anywhere and no extra permission is involved:
       1. Open the Google Sheet that should hold the donations.
       2. Extensions -> Apps Script. Delete the sample code in Code.gs and
          paste THIS file in (the file name inside the project does not
          matter; the repo calls it CodeDonation.gs).
       3. Deploy -> New deployment -> Web app.
            Execute as:      Me
            Who has access:  Anyone
          Copy the /exec URL it gives you.
       4. Put that URL in DONATIONS_SCRIPT_URL in assets/js/config.js.
     After that, publish changes with Deploy -> Manage deployments -> Edit ->
     Version: New version. "New deployment" would mint a different URL and
     silently stop recording, the same trap as the order script.

   WHAT IT WRITES
     One row per submission on the "Donations" tab of this spreadsheet,
     created with its header row the first time something arrives.
   ========================================================================== */

/* Bump this with every paste into the editor: the health check prints it, so
   you can tell which code the live /exec is actually running. */
var SCRIPT_VERSION = "2026-12-01b";

var BOARD_EMAIL = "amplifytyee@gmail.com";   // reply-to on the parent's email
var NOTIFY_BOARD = false;                    // true = email the board on every
                                             // submission. Off: they are all on
                                             // the Donations tab anyway, and the
                                             // board address does not want one
                                             // message per family.
var SEND_PARENT_CONFIRMATION = true;         // thank the parent by email
var DONATIONS_SHEET = "Donations";

var DONATION_HEADERS = [
  "Timestamp", "First Name", "Last Name", "Elective", "Level", "Parent Email",
  "Donation Path", "Confirmed?"
];

/* ------------------------------ endpoints ------------------------------ */

function doGet() {
  return json({
    ok: true,
    service: "Amplify Tyee donation recorder",
    version: SCRIPT_VERSION,
    tab: DONATIONS_SHEET,
    columns: DONATION_HEADERS.join(" | ")
  });
}

function doPost(e) {
  // A lock keeps two submissions at once from writing to the same row.
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
  } catch (err) {
    return json({ ok: false, error: "busy" });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return json({ ok: false, error: "empty request" });
    }
    return recordDonation(JSON.parse(e.postData.contents));
  } catch (err) {
    // Log the raw body so nothing is lost if parsing ever fails.
    console.error("Donation recording failed: " + err + " | body: " +
                  (e && e.postData ? e.postData.contents : "(none)"));
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------- recording ----------------------------- */

/* One row on the Donations tab, then the two emails. "Confirmed?" is left for
   the board to tick once the gift actually shows up in PayPal, the bank, or
   the employer's portal. */
function recordDonation(d) {
  sheet(DONATIONS_SHEET, DONATION_HEADERS).appendRow([
    new Date(),
    d.firstName || "",
    d.lastName || "",
    d.elective || "",
    d.level || "",
    d.parentEmail || "",
    d.donationPath || "",
    ""
  ]);

  notify(d);
  return json({ ok: true });
}

/* ------------------------------- helpers ------------------------------- */

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
                       .setMimeType(ContentService.MimeType.JSON);
}

// Returns the named sheet of THIS spreadsheet, creating it with a frozen
// header row if it is not there yet.
function sheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function notify(d) {
  var student = ((d.firstName || "") + " " + (d.lastName || "")).trim();
  var about = [d.elective, d.level].filter(Boolean).join(", ");
  var path = d.donationPath || "";

  if (NOTIFY_BOARD) try {
    MailApp.sendEmail(
      BOARD_EMAIL,
      "New donation details: " + student + (path ? " (" + path + ")" : ""),
      ["A family told us about a donation.",
       "",
       "Student:  " + student + (about ? " (" + about + ")" : ""),
       "Path:     " + path,
       "Parent:   " + (d.parentEmail || ""),
       "",
       "It is on the " + DONATIONS_SHEET + " tab, waiting to be confirmed."
      ].join("\n")
    );
  } catch (err) {
    console.error("Board donation email failed: " + err);
  }

  if (!SEND_PARENT_CONFIRMATION || !d.parentEmail) return;

  try {
    MailApp.sendEmail({
      to: d.parentEmail,
      subject: "Thank you from Amplify Tyee",
      body: ["Hi,",
             "",
             "Thank you for supporting Tyee Music! We have noted your donation" +
               (path ? " by " + path : "") + " for " + student + ".",
             "",
             "As a token of our appreciation, please pick up the complimentary ",
             "name tag at your child's upcoming Winter Concert(Entry/Intermediate Dec 9th, Advanced Dec 15th)",
             "",
             "Questions? Just reply to this email or write to " + BOARD_EMAIL + ".",
             "",
             "— Amplify Tyee",
             "Advancing Music Programs, Learning, and Inspiration for Youth"
            ].join("\n"),
      name: "Amplify Tyee",
      replyTo: BOARD_EMAIL
    });
  } catch (err) {
    console.error("Parent donation email failed: " + err);
  }
}

/* ---------------------------------------------------------------------- */
/* Run this once from the editor to check the whole path end to end. It     */
/* writes a real row and sends real email - delete the row afterwards.      */
/* ---------------------------------------------------------------------- */
function testDonation() {
  var fake = {
    kind: "donation",
    firstName: "Test", lastName: "Donor",
    elective: "Band", level: "Entry(6)",
    parentEmail: BOARD_EMAIL, donationPath: "Benevity"
  };
  var res = doPost({ postData: { contents: JSON.stringify(fake) } });
  console.log(res.getContent());
}

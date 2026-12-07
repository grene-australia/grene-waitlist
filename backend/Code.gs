/**
 * Grené waitlist backend.
 *
 * A tiny web app that saves each signup as a row in the Google Sheet it's
 * attached to, and tells the page how many of the 50 discount spots are left.
 * Paste this into Extensions → Apps Script on the sheet and deploy it as a web app
 * (see backend/SETUP.md).
 *
 *   POST  {name, email, wants_to_stop, source}  → {ok, position, discount, spotsLeft}
 *   GET   ?                                     → {ok, count, spotsLeft}
 */

var SHEET_NAME = 'Signups';
var DISCOUNT_SPOTS = 50;
var HEADERS = ['Joined', 'Name', 'Email', 'Wants to stop', 'Came from', 'Number', '30% off'];
var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);               // one signup at a time, so numbers never clash
  try {
    var d = {};
    try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}

    if (d.website) return json({ ok: true });            // honeypot: bots fill hidden fields

    var email = String(d.email || '').trim().toLowerCase().slice(0, 200);
    var name = String(d.name || '').trim().slice(0, 80);
    if (!EMAIL_OK.test(email)) return json({ ok: false, error: 'email' });
    if (!name) return json({ ok: false, error: 'name' });

    var sh = sheet_();
    var count = Math.max(sh.getLastRow() - 1, 0);

    // Already on the list? Don't add twice, just tell them their number.
    if (count > 0) {
      var emails = sh.getRange(2, 3, count, 1).getValues();
      for (var i = 0; i < emails.length; i++) {
        if (String(emails[i][0]).toLowerCase() === email) {
          var pos = i + 1;
          return json({ ok: true, duplicate: true, position: pos, discount: pos <= DISCOUNT_SPOTS,
                        spotsLeft: Math.max(DISCOUNT_SPOTS - count, 0) });
        }
      }
    }

    var position = count + 1;
    var discount = position <= DISCOUNT_SPOTS;
    sh.appendRow([new Date(), safe_(name), email, safe_(d.wants_to_stop), safe_(d.source),
                  position, discount ? 'Yes' : 'No']);

    return json({ ok: true, position: position, discount: discount,
                  spotsLeft: Math.max(DISCOUNT_SPOTS - position, 0) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  var count = Math.max(sheet_().getLastRow() - 1, 0);
  return json({ ok: true, count: count, spotsLeft: Math.max(DISCOUNT_SPOTS - count, 0) });
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

// Stop anything typed into the form from being run as a spreadsheet formula.
function safe_(v) {
  var s = String(v == null ? '' : v).slice(0, 300);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

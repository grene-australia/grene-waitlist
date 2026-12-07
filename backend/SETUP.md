# Grené waitlist backend: setup (about 3 minutes)

Signups are saved into a Google Sheet you own. Nothing else to pay for or host.

1. Go to **sheets.new** (signed in to your Google account). Name the sheet **Grené waitlist**.
2. In the sheet: **Extensions → Apps Script**.
3. Delete everything in the editor, paste in all of `Code.gs` from this folder, and press **Save** (💾).
4. Click **Deploy → New deployment**.
   - Click the ⚙️ next to "Select type" → **Web app**.
   - Description: `waitlist`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**. Google asks you to authorise it: choose your account → **Advanced** → **Go to (project name)** → **Allow**. (It's your own script; it only touches this sheet.)
5. Copy the **Web app URL** (starts with `https://script.google.com/macros/s/…/exec`) and send it to Claude.

Every signup then appears as a new row: date, name, email, what they want to stop, where they came from, their number, and whether they got the 30% off.

**If you change Code.gs later:** Deploy → Manage deployments → ✏️ → Version: **New version** → Deploy. The URL stays the same.

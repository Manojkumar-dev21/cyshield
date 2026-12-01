# Connect the register form to Google Sheets

1. Create a new Google Sheet (e.g. "CYSHIELD Registrations").
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the sample code, paste everything from `google-apps-script.js`, and change `SECRET` to a long random string.
4. Click **Deploy → New deployment** → type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, allow the permissions, and copy the **Web app URL** (ends with `/exec`).
6. In the website folder, create a file named `.env.local`:

   ```
   GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/XXXXXXXX/exec
   GOOGLE_SCRIPT_SECRET=the-same-secret-you-put-in-the-script
   ```

7. Restart `npm run dev`. Submissions now appear in the **Registrations** tab of the sheet.

When deploying (e.g. on Vercel), add the same two variables in the hosting dashboard.
If you edit the script later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

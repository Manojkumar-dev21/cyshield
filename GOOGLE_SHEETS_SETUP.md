# Connect the register form to Google Sheets

1. Create a new Google Sheet (e.g. "CYSHIELD Registrations").
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the sample code and paste everything from `google-apps-script.js`.
4. Click **Deploy → New deployment** → type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, allow the permissions, and copy the **Web app URL** (ends with `/exec`).
6. In the website folder, create `.env.local` (already gitignored so it stays private locally):

   ```
   GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/XXXXXXXX/exec
   ```

7. Restart `npm run dev`. Submissions now appear in the **Registrations** tab of the sheet.

## Deploying / Uploading the Project

`.env.local` is ignored by `.gitignore` and is **not** pushed to GitHub. When deploying to **Vercel**, **Netlify**, or **Render**:

1. Open your project settings → **Environment Variables** in the hosting dashboard.
2. Add `GOOGLE_SCRIPT_URL` with your `/exec` Web app URL (for static-only hosting where `/api/register` does not run, add `NEXT_PUBLIC_GOOGLE_SCRIPT_URL` instead).
3. Redeploy the project so the environment variable takes effect.

If you edit `google-apps-script.js` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

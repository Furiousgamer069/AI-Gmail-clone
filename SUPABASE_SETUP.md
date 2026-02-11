# 🛠️ Fix Your Supabase Configuration

You are facing two distinct issues that need to be resolved in your Supabase Dashboard.

## 1. Fix "Unsupported provider" Error (Critical)
The error `provider is not enabled` means Google Sign-In is disabled in your Supabase project.

1. Go to your **Supabase Dashboard** -> **Authentication** -> **Providers**.
2. Find **Google** in the list and click to expand it.
3. Toggle the **Enable Google** switch to **ON**.
4. You will need to paste your **Client ID** and **Client Secret** here (the same ones from your `.env` file).
   - **Client ID:** `30284178664-p4djf62hn8uq9anuadmdaack13prdhjk.apps.googleusercontent.com`
   - **Client Secret:** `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`
5. Click **Save**.

## 2. Fix Database Connection
I also tried to set up your database tables, but the connection failed. This usually happens if the password is wrong or the database is paused.

1. **Check if Project is Paused:**
   - In the Supabase Dashboard, see if your project has a "Restore" button. If so, click it.
   
2. **Verify Password:**
   - In your `.env` file, you have the password `[Lolman_12]`. 
   - **Important:** If your actual password contains special characters like `[`, `]`, or `@`, you must URL-encode them. 
   - *Example:* If your password is literally `[Lolman_12]`, try wrapping it in single quotes or checking if the brackets are actually part of the password or just placeholders I shouldn't be using.
   - **If you are unsure**, go to **Settings** -> **Database** -> **Reset Database Password** and creating a new simple one (alphanumeric only is safest for now), then update your `.env` file.

3. **Run the Setup Command:**
   - Once you have fixed the above, run this command in your terminal:
     ```powershell
     npx prisma db push
     ```

## 3. Restart Server
After fixing these, stop your running server (Ctrl+C) and restart it:
```powershell
npm run dev
```

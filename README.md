# Remakerrs Business Inspection (Next.js + Supabase)

## Setup
1. Create a project at supabase.com.
2. SQL editor: run `supabase/01_schema.sql`, then `supabase/02_setup.sql`.
3. Auth -> Email templates -> "Magic Link": include `{{ .Token }}` so people get a 6-digit code.
4. `cp .env.example .env.local` and fill in the project URL and anon key (Settings -> API).
5. `npm install && npm run dev`, open http://localhost:3000, sign in once, then run the "make yourself admin" SQL at the end of `02_setup.sql`.
6. As admin: Admin page -> set roles, assign outlets (supervisors need outlet access to inspect; managers see only assigned outlets).
7. Deploy: push to GitHub, import in Vercel, add the same two env vars.

## Not built yet
Offline queue, corrective actions screen, PDF export, outlet-wise trend charts, push/WhatsApp automation, phone-OTP login.

import { createBrowserClient } from "@supabase/ssr";
// In the browser, talk to our own /sb proxy (see next.config.mjs) instead of supabase.co.
export const supabaseBrowser = () =>
  createBrowserClient(
    typeof window !== "undefined" ? `${window.location.origin}/sb` : process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookieOptions: { name: "sb-remakerrs-auth" } }
  );

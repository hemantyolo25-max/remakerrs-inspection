/** @type {import("next").NextConfig} */
// /sb/* is proxied to Supabase so phones never need to reach supabase.co directly
// (some Indian ISPs block it). Browser code talks to this site only.
export default {
  reactStrictMode: true,
  async rewrites() {
    return [{ source: "/sb/:path*", destination: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/:path*` }];
  },
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Deployed on Vercel (also runs on any Node 20 host with `npm run build` + `npm start`)
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async redirects() {
    return [
      { source: "/experts", destination: "/team", permanent: true },
      { source: "/experts/apply", destination: "/team/join", permanent: true },
      { source: "/experts/:slug", destination: "/team/:slug", permanent: true },
      { source: "/vault", destination: "/store", permanent: true },
    ];
  },
};
export default nextConfig;

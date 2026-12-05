/** @type {import('next').NextConfig} */
const nextConfig = {
  // Deployed on Vercel (also runs on any Node 20 host with `npm run build` + `npm start`)
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};
export default nextConfig;

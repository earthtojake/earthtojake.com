/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export to `out/`, served by a Cloudflare Worker (see wrangler.jsonc).
  output: "export",
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.STATIC_EXPORT === '1' ? 'export' : undefined,
  trailingSlash: true,
  basePath: process.env.PREVIEW_BASE || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
};
export default nextConfig;

/** @type {import('next').NextConfig} */
const port = process.env.PORT || '3001';
const nextConfig = {
  distDir: `.next-${port}`,
};
module.exports = nextConfig;

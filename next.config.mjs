/** @type {import('next').NextConfig} */
const nextConfig = {
  staticPageGenerationTimeout: 120,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

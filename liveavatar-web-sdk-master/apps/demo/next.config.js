/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ensure strict mode doesn't double-render unnecessarily if not wanted, but standard is true
  reactStrictMode: true,
  // Ensure it outputs standalone for optimal Vercel deployment and prevents NotFound issues on static routes
  output: 'standalone',
  async redirects() {
    return [
      // Example redirect if you used to have /home and want it to go to /
      // { source: '/home', destination: '/', permanent: true }
    ];
  },
};

export default nextConfig;

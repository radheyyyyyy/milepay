/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['res.cloudinary.com'],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // pdfkit needs these Node.js modules
      config.externals = [...(config.externals || []), 'canvas', 'pdfkit'];
    }
    return config;
  },
};

module.exports = nextConfig;

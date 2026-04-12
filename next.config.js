/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,

  eslint: {
    dirs: ["src"],
  },

  images: {
    remotePatterns: [
      {
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "user-images.githubusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "github-production-user-asset-6210df.s3.amazonaws.com",
        pathname: "/**",
      },
    ],
  },
};
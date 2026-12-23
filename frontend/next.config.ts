import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/files/**",
      },
    ],
  },
  // El paquete backend se publica como TypeScript sin compilar.
  transpilePackages: ["@lauburu/backend"],
  experimental: {
    // Documento de identidad del titular (hasta 4 MB, ver MAX_BYTES_DOCUMENTO).
    // Por debajo del límite de 6 MB por petición de las funciones de Netlify.
    serverActions: { bodySizeLimit: "5mb" },
  },
  allowedDevOrigins: ['recording-creative-publications-magnet.trycloudflare.com'],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;

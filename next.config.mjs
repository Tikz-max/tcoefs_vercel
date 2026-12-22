// Public host of the R2 bucket that stores images uploaded from the admin.
const r2Host = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_R2_PUBLIC_BASE_URL ?? "").hostname;
  } catch {
    return null;
  }
})();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The share pictures (lib/og.tsx) read these files when they are drawn.
  outputFileTracingIncludes: {
    "/publications/[slug]/opengraph-image": ["./assets/fonts/*.woff", "./public/brand/icon-192.png"],
    "/data/states/[slug]/opengraph-image": ["./assets/fonts/*.woff", "./public/brand/icon-192.png"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90, 95],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hebbkx1anhila5yf.public.blob.vercel-storage.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "blog.tcoefs-unijos.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      ...(r2Host
        ? [{ protocol: "https", hostname: r2Host, pathname: "/**" }]
        : []),
    ],
  },
};

export default nextConfig;

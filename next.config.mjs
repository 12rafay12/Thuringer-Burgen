import createNextIntlPlugin from "next-intl/plugin";

// Resolves the request config at src/i18n/request.js.
const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Castle photos come from Wikimedia Commons (see the licences in data/castles).
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org", pathname: "/wikipedia/commons/**" },
      { protocol: "https", hostname: "thumb.wikimedia.org", pathname: "/wikipedia/commons/**" },
    ],
  },
  // Tailwind CSS: the Turbopack loader processes every CSS file (see the Next.js CSS guide).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default withNextIntl(nextConfig);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The Electron desktop build (DESKTOP_BUILD=1) emits a self-contained server
  // in .next/standalone; the normal web build/dev is unaffected.
  ...(process.env.DESKTOP_BUILD ? { output: "standalone" } : {}),
  // Our workspace packages ship TypeScript source; let Next compile them.
  transpilePackages: ["@ccna/core", "@ccna/db"],
  experimental: {
    // Keep Prisma's engine out of the server bundle so it loads at runtime.
    serverComponentsExternalPackages: ["@prisma/client", ".prisma/client"],
  },
  webpack: (config) => {
    // Our workspace packages are ESM TypeScript source and use NodeNext-style
    // `.js` import specifiers (e.g. `./password.js`). Teach webpack to resolve
    // those to the real `.ts`/`.tsx` files when compiling via transpilePackages.
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js"],
      ".mjs": [".mts", ".mjs"],
    };
    return config;
  },
};

export default nextConfig;

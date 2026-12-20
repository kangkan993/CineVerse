// Evaluated by Vercel during deployment, never shipped to the browser.
const backend = new URL(process.env.BACKEND_ORIGIN || "");
if (backend.protocol !== "https:" || backend.origin !== process.env.BACKEND_ORIGIN) {
  throw new Error("BACKEND_ORIGIN must be an HTTPS origin without a trailing slash");
}

export const config = {
  rewrites: [
    { source: "/api/:path*", destination: backend.origin + "/api/:path*" },
    { source: "/(.*)", destination: "/index.html" },
  ],
};

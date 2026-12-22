/** @type {import('next').NextConfig} */
const nextConfig = {
  // Don't say which framework runs the site.
  poweredByHeader: false,
  // The old address of the About page.
  redirects: async () => [{ source: "/how-it-works", destination: "/about", permanent: true }],
  // Browser protections on every page: no showing the site inside another site's frame (clickjacking), no
  // guessing file types, links to other sites don't carry the full address, and no camera, microphone or location.
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      ],
    },
  ],
};

export default nextConfig;

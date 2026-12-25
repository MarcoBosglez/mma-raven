export const AUTHOR = "Marco Bosquez";
export const GITHUB = "https://github.com/MarcoBosglez";
export const PORTFOLIO = "https://macdmrk.vercel.app";
export const COFFEE = "https://buymeacoffee.com/macdmrk"; // Buy Me a Coffee, for anyone who wants to support the site
export const SITE_NAME = "Raven";

// The site's public address, for links that have to be complete: the sitemap, link
// previews, and which page is the original. On Vercel it is the custom domain;
// NEXT_PUBLIC_SITE_URL (https://...) overrides it if the domain ever changes.
export const DOMAIN = "https://www.mmaraven.com";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL ? DOMAIN : "http://localhost:3000")
).replace(/\/$/, "");

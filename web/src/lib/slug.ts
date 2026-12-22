// Addresses from names. Kept apart from lib/data so the browser can make a fighter's link without the data files.

// "UFC 335: Oliveira vs. Lopes" -> "ufc-335-oliveira-vs-lopes"
export const toSlug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// A fighter's page goes by their name: "Diego Lopes" -> /fighters/diego-lopes. Namesakes share one page.
export const fighterHref = (name: string) => `/fighters/${toSlug(name)}`;

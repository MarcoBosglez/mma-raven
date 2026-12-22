// The logo as pictures: the link preview for pages that aren't about one fight, and the Twitter profile picture
// and header. Same raven as the site (components/ui/raven.tsx), white with the yellow eye, on the site's black.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Raven } from "@/components/ui/raven";
import { SITE_NAME } from "@/lib/site";

const BG = "#0b0b0c";
const INK = "#f4f4f5";
const INK2 = "#a1a1aa";
const STRIPE = ["#ff3b4f", "#ffd23f", "#3d8bff"]; // red corner, our pick, blue corner

export const BRAND = {
  card: { width: 1200, height: 630 }, // link previews
  avatar: { width: 400, height: 400 }, // Twitter profile picture: shown as a circle, so the raven stays in the middle
  banner: { width: 1500, height: 500 }, // Twitter header: the profile picture covers its lower left
} as const;
export type BrandKind = keyof typeof BRAND;

function Stripe({ width }: { width: number }) {
  return (
    <div style={{ display: "flex", width, height: 10, transform: "skewX(-20deg)" }}>
      {STRIPE.map((color) => (
        <div key={color} style={{ flex: 1, background: color }} />
      ))}
    </div>
  );
}

function Wordmark({ size, line }: { size: number; line?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: size * 0.14 }}>
      <span style={{ fontSize: size, lineHeight: 0.85 }}>{SITE_NAME.toUpperCase()}</span>
      <Stripe width={size * 2.6} />
      {line && <span style={{ fontSize: size * 0.3, fontWeight: 700, fontStyle: "normal", color: INK2 }}>{line}</span>}
    </div>
  );
}

export async function brandImage(kind: BrandKind) {
  const [black, bold] = await Promise.all(
    ["BarlowCondensed-BlackItalic.ttf", "BarlowCondensed-Bold.ttf"].map((f) => readFile(join(process.cwd(), "assets", f))),
  );
  const line = "UFC PREDICTIONS AND PICKS";
  const body =
    kind === "avatar" ? (
      <Raven size={250} id="avatar" gap={BG} />
    ) : kind === "banner" ? (
      // Right of center: the profile picture sits over the lower left.
      <div style={{ display: "flex", alignItems: "center", gap: 48, marginLeft: 380 }}>
        <Raven size={250} id="banner" gap={BG} />
        <Wordmark size={170} line={line} />
      </div>
    ) : (
      <div style={{ display: "flex", alignItems: "center", gap: 56 }}>
        <Raven size={300} id="card" gap={BG} />
        <Wordmark size={190} line={line} />
      </div>
    );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: kind === "banner" ? "flex-start" : "center",
          background: BG,
          color: INK,
          fontFamily: "Barlow Condensed",
          fontWeight: 900,
          fontStyle: "italic",
        }}
      >
        {body}
      </div>
    ),
    {
      ...BRAND[kind],
      fonts: [
        { name: "Barlow Condensed", data: black, weight: 900, style: "italic" },
        { name: "Barlow Condensed", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}

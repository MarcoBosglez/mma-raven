// The picture that shows when someone shares a link: two names, the model's chances and the logo. For the next
// card it also has both fighters' photos, and the posts on X use it as their picture.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Raven } from "@/components/ui/raven";
import type { Bout, Fighter } from "@/lib/data";
import { readBout } from "@/lib/derive";
import { longDate } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";

export const previewSize = { width: 1200, height: 630 };

const BG = "#0b0b0c";
const INK = "#f4f4f5";
const INK2 = "#a1a1aa";
const EYE = "#ffd23f";

type PhotoData = { src: string; width: number; height: number };

// One photo from ufc.com as a data address with its size, or nothing if it doesn't come back as a PNG in time.
async function photoData(fighter: Fighter): Promise<PhotoData | undefined> {
  const url = fighter.photoLarge ?? fighter.photo;
  if (!url) return undefined;
  try {
    const answer = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!answer.ok) return undefined;
    const png = Buffer.from(await answer.arrayBuffer());
    // A PNG starts with its signature, then its width and height in the first block.
    if (png.length < 24 || png.toString("ascii", 1, 4) !== "PNG") return undefined;
    return { src: `data:image/png;base64,${png.toString("base64")}`, width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
  } catch {
    return undefined;
  }
}

// Both photos, or none: one fighter alone would look lopsided.
export async function fighterPhotos(bout: Bout) {
  const [red, blue] = await Promise.all([photoData(bout.red), photoData(bout.blue)]);
  return red && blue ? { red, blue } : undefined;
}

// Each photo fills a 300 by 470 box from the top down. ufc.com's usual photos are full-length (185 by 641), so the
// box cuts them at the waist; the main event's larger ones (460 by 700) end near the knees.
const BOX = { width: 300, height: 470 };

function Photo({ photo, side }: { photo: PhotoData; side: "left" | "right" }) {
  const scale = Math.max(BOX.width / photo.width, BOX.height / photo.height);
  const width = Math.round(photo.width * scale);
  return (
    <div style={{ position: "absolute", bottom: 0, [side]: 56, ...BOX, display: "flex", overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a PNG, not a page */}
      <img
        src={photo.src}
        width={width}
        height={Math.round(photo.height * scale)}
        alt=""
        style={{ position: "absolute", top: 0, left: Math.round((BOX.width - width) / 2) }}
      />
    </div>
  );
}

export async function previewImage(
  bout: Bout,
  event: { series?: string; title: string; date?: string }, // no date for a fantasy fight
  photos?: { red: PhotoData; blue: PhotoData },
) {
  const [black, bold] = await Promise.all(
    ["BarlowCondensed-BlackItalic.ttf", "BarlowCondensed-Bold.ttf"].map((f) => readFile(join(process.cwd(), "assets", f))),
  );
  const { model } = readBout(bout);
  const names = `${bout.red.lastName} vs ${bout.blue.lastName}`.toUpperCase();
  const name = event.series ?? event.title;
  const when = (event.date ? `${name} · ${longDate(event.date, "en")}` : name).toUpperCase();
  const fonts = [
    { name: "Barlow Condensed", data: black, weight: 900 as const, style: "italic" as const },
    { name: "Barlow Condensed", data: bold, weight: 700 as const, style: "normal" as const },
  ];
  const header = (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 46 }}>
      <span style={{ color: EYE }}>UFC PREDICTIONS & PICKS</span>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Raven size={110} id="preview" gap={BG} />
        <span>{SITE_NAME.toUpperCase()}</span>
      </div>
    </div>
  );
  const bar = (size: number, height: number) =>
    model && (
      <div style={{ display: "flex", alignItems: "center", gap: size * 0.4, fontSize: size }}>
        <span style={{ color: model.side === "red" ? EYE : INK2 }}>{`${model.red}%`}</span>
        <div style={{ display: "flex", flex: 1, height, gap: 6, transform: "skewX(-12deg)" }}>
          <div style={{ width: `${model.red}%`, background: EYE, opacity: model.side === "red" ? 1 : 0.3 }} />
          <div style={{ flex: 1, background: EYE, opacity: model.side === "red" ? 0.3 : 1 }} />
        </div>
        <span style={{ color: model.side === "red" ? INK2 : EYE }}>{`${model.blue}%`}</span>
      </div>
    );
  const page = {
    width: "100%",
    height: "100%",
    display: "flex",
    background: BG,
    color: INK,
    fontFamily: "Barlow Condensed",
    fontWeight: 900,
    fontStyle: "italic",
  } as const;

  // The fighters on either side, red corner on the left, with the names and the chances between them.
  if (photos) {
    const fit = (name: string) => Math.min(112, 860 / name.length);
    const red = bout.red.lastName.toUpperCase();
    const blue = bout.blue.lastName.toUpperCase();
    return new ImageResponse(
      (
        <div style={{ ...page, position: "relative" }}>
          <Photo photo={photos.red} side="left" />
          <Photo photo={photos.blue} side="right" />
          <div style={{ position: "absolute", top: 48, left: 72, right: 72, display: "flex", flexDirection: "column" }}>{header}</div>
          <div
            style={{
              position: "absolute",
              top: 190,
              bottom: 52,
              left: 380,
              right: 380,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              textAlign: "center",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 0.95 }}>
              <span style={{ fontSize: fit(red) }}>{red}</span>
              <span style={{ fontSize: 40, color: INK2, margin: "6px 0" }}>VS</span>
              <span style={{ fontSize: fit(blue) }}>{blue}</span>
            </div>
            <div style={{ display: "flex", width: "100%", flexDirection: "column" }}>{bar(48, 30)}</div>
            <span style={{ fontSize: 26, fontWeight: 700, fontStyle: "normal", color: INK2 }}>{when}</span>
          </div>
        </div>
      ),
      { ...previewSize, fonts },
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          ...page,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
        }}
      >
        {header}
        {/* Sized by name length, so both names stay on one line. */}
        <div style={{ display: "flex", fontSize: Math.min(170, 2500 / names.length), lineHeight: 0.9 }}>{names}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {bar(64, 38)}
          <span style={{ fontSize: 36, fontWeight: 700, fontStyle: "normal", color: INK2 }}>{when}</span>
        </div>
      </div>
    ),
    { ...previewSize, fonts },
  );
}

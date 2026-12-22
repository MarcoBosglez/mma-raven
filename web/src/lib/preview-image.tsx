// The picture that shows when someone shares a link: two names, the model's chances and the logo.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Raven } from "@/components/ui/raven";
import type { Bout } from "@/lib/data";
import { readBout } from "@/lib/derive";
import { longDate } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";

export const previewSize = { width: 1200, height: 630 };

const BG = "#0a0914";
const INK = "#f3f4f8";
const INK2 = "#9aa0b4";
const EYE = "#ffd23f";

export async function previewImage(bout: Bout, event: { series?: string; title: string; date: string }) {
  const [black, bold] = await Promise.all(
    ["BarlowCondensed-BlackItalic.ttf", "BarlowCondensed-Bold.ttf"].map((f) => readFile(join(process.cwd(), "assets", f))),
  );
  const { model } = readBout(bout);
  const names = `${bout.red.lastName} vs ${bout.blue.lastName}`.toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          background: `radial-gradient(ellipse 70% 60% at 50% 0%, #3a2470, ${BG} 70%)`,
          color: INK,
          fontFamily: "Barlow Condensed",
          fontWeight: 900,
          fontStyle: "italic",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 46 }}>
          <span style={{ color: EYE }}>UFC PREDICTIONS & PICKS</span>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Raven size={92} id="preview" gap={BG} />
            <span>{SITE_NAME.toUpperCase()}</span>
          </div>
        </div>
        {/* Sized by name length, so both names stay on one line. */}
        <div style={{ display: "flex", fontSize: Math.min(170, 2500 / names.length), lineHeight: 0.9 }}>{names}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {model && (
            <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 64 }}>
              <span style={{ color: model.side === "red" ? EYE : INK2 }}>{`${model.red}%`}</span>
              <div style={{ display: "flex", flex: 1, height: 38, gap: 6, transform: "skewX(-12deg)" }}>
                <div style={{ width: `${model.red}%`, background: EYE, opacity: model.side === "red" ? 1 : 0.3 }} />
                <div style={{ flex: 1, background: EYE, opacity: model.side === "red" ? 0.3 : 1 }} />
              </div>
              <span style={{ color: model.side === "red" ? INK2 : EYE }}>{`${model.blue}%`}</span>
            </div>
          )}
          <span style={{ fontSize: 36, fontWeight: 700, fontStyle: "normal", color: INK2 }}>
            {`${event.series ?? event.title} · ${longDate(event.date, "en")}`.toUpperCase()}
          </span>
        </div>
      </div>
    ),
    {
      ...previewSize,
      fonts: [
        { name: "Barlow Condensed", data: black, weight: 900, style: "italic" },
        { name: "Barlow Condensed", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}

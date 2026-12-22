import { ImageResponse } from "next/og";
import { Raven } from "@/components/ui/raven";

// The icon when someone saves the site to their phone's home screen.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const BG = "#140f24";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: BG }}>
        <Raven size={140} id="apple" gap={BG} />
      </div>
    ),
    size,
  );
}

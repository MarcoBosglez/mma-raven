import { notFound } from "next/navigation";
import { getFight } from "@/lib/data";
import { fighterPhotos, previewImage, previewSize } from "@/lib/preview-image";

export const alt = "UFC prediction from Raven";
export const size = previewSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const fight = getFight((await params).id);
  if (!fight) notFound();
  // Photos for the next card only: past fights would mean hundreds of downloads from ufc.com on every build.
  return previewImage(fight.bout, fight.event, fight.past ? undefined : await fighterPhotos(fight.bout));
}

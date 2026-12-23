import { notFound } from "next/navigation";
import { fantasy, getFantasy } from "@/lib/data";
import { fighterPhotos, previewImage, previewSize } from "@/lib/preview-image";

export const alt = "UFC fantasy fight prediction from Raven";
export const size = previewSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return fantasy.fights.map(({ bout }) => ({ slug: bout.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const fight = getFantasy((await params).slug);
  if (!fight) notFound();
  return previewImage(fight.bout, { title: "Fantasy fight" }, await fighterPhotos(fight.bout));
}

import { notFound } from "next/navigation";
import { BRAND, brandImage, type BrandKind } from "@/lib/brand-image";

// /brand/card, /brand/avatar, /brand/banner: the logo as PNG pictures, made once when the site is built.
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(BRAND).map((kind) => ({ kind }));

export async function GET(_: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!(kind in BRAND)) notFound();
  return brandImage(kind as BrandKind);
}

import { fantasyOpponents, fantasyRoster } from "@/lib/fantasy-pairs";

// One fighter's possible opponents and the chances, by their place in the roster. Built once with the site.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return fantasyRoster().roster.map((_, i) => ({ id: String(i) }));
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  return Response.json(fantasyOpponents(Number((await params).id)));
}

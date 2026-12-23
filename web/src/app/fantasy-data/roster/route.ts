import { fantasyRoster } from "@/lib/fantasy-pairs";

// Everyone the fantasy picker can choose from. Built once with the site.
export const dynamic = "force-static";

export function GET() {
  return Response.json(fantasyRoster());
}

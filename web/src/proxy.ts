import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, LOCALE_HEADER } from "@/lib/i18n/dictionaries/types";

// /es, /es/past... show the same pages in Spanish. The other addresses are in English unless the visitor chose
// Spanish (lib/i18n/server.ts), so Google finds each language at its own address.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = url.pathname.replace(/^\/es/, "") || "/";
  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, "es");
  const response = NextResponse.rewrite(url, { request: { headers } });
  // Stay in Spanish on the next page too, unless they chose a language before.
  if (!request.cookies.has(LOCALE_COOKIE)) {
    response.cookies.set(LOCALE_COOKIE, "es", { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  return response;
}

export const config = { matcher: ["/es", "/es/:path*"] };

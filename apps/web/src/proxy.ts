import { NextResponse, type NextRequest } from "next/server";

import { defaultLocale, isLocale, LOCALE_COOKIE, localePath, matchLocale, stripLocale } from "@/i18n/config";

/** Maps public URLs to `app/(store)/[locale]`, keeping English unprefixed. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const first = url.pathname.split("/")[1];

  if (isLocale(first)) {
    if (first !== defaultLocale) return NextResponse.next();
    // /en/about is a duplicate of /about. Remember the explicit choice of English.
    url.pathname = stripLocale(url.pathname);
    const response = NextResponse.redirect(url);
    response.cookies.set(LOCALE_COOKIE, defaultLocale, { path: "/", maxAge: 31_536_000, sameSite: "lax" });
    return response;
  }

  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(saved) ? saved : matchLocale(request.headers.get("accept-language"));
  if (locale !== defaultLocale) {
    url.pathname = localePath(locale, url.pathname);
    return NextResponse.redirect(url);
  }
  url.pathname = `/${defaultLocale}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip the app area, API, Next internals and anything with a file extension.
  matcher: ["/((?!api(?:/|$)|_next(?:/|$)|login(?:/|$)|dashboard(?:/|$)|.*\\.).*)"],
};

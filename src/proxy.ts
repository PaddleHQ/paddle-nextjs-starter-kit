import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

// Optimistic check only: a cookie can be expired or forged, so pages and actions still call requireSession().
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    // Someone heading to checkout from /pricing is usually new, so start them on sign-up rather than login.
    const isBuying = request.nextUrl.pathname.startsWith("/checkout/pri_");
    const authURL = new URL(isBuying ? "/signup" : "/login", request.url);
    authURL.searchParams.set("callbackURL", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(authURL);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*"],
};

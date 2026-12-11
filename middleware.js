import { NextResponse } from "next/server";
import { sessionToken, COOKIE } from "./lib/auth";

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  if (pathname === "/login" || pathname === "/api/login") {
    return NextResponse.next();
  }

  const expected = await sessionToken();
  if (!expected) {
    return new NextResponse(
      "Server not configured: set APP_PASSWORD and SESSION_SECRET.",
      { status: 500 }
    );
  }

  const cookie = req.cookies.get(COOKIE)?.value;
  if (cookie && cookie === expected) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

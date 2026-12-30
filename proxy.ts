import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/authConstants";
import { verifyAdminIdToken } from "@/lib/authServer";

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAnalyticsApi = pathname.startsWith("/api/analytics");
  const isLoginPage = pathname === "/login";

  if (isAdminPage) {
    const session = token ? await verifyAdminIdToken(token) : null;
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      const res = NextResponse.redirect(loginUrl);
      if (token) {
        res.cookies.set(ADMIN_SESSION_COOKIE, "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 0,
        });
      }
      return res;
    }
    return NextResponse.next();
  }

  if (isAnalyticsApi) {
    const session = token ? await verifyAdminIdToken(token) : null;
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.next();
  }

  if (isLoginPage && token) {
    const session = await verifyAdminIdToken(token);
    if (session) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/analytics/:path*", "/login"],
};

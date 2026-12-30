import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/authConstants";
import {
  verifyAdminIdToken,
  verifyIdTokenWithFirebaseRest,
} from "@/lib/authServer";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const idToken = body?.idToken;

    if (!idToken || typeof idToken !== "string") {
      return NextResponse.json(
        { error: "Missing ID token" },
        { status: 400 }
      );
    }

    const [session, restUser] = await Promise.all([
      verifyAdminIdToken(idToken),
      verifyIdTokenWithFirebaseRest(idToken),
    ]);

    if (!session || !restUser) {
      const res = NextResponse.json(
        {
          error:
            "Akses ditolak. Hanya akun Google admin yang terdaftar yang diizinkan.",
        },
        { status: 403 }
      );
      res.cookies.set(ADMIN_SESSION_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
      return res;
    }

    const maxAge = Math.max(
      60,
      Math.min(3600, session.exp - Math.floor(Date.now() / 1000))
    );

    const response = NextResponse.json({
      ok: true,
      user: {
        email: session.email,
        name: session.name,
        picture: session.picture,
      },
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    });

    return response;
  } catch (error) {
    console.error("Session creation error:", error);
    return NextResponse.json(
      { error: "Failed to verify session" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

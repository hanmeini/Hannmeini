import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE } from "@/lib/authConstants";
import { verifyAdminIdToken } from "@/lib/authServer";

export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const session = token ? await verifyAdminIdToken(token) : null;

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vercelToken = process.env.VERCEL_API_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;

  if (!vercelToken || !projectId) {
    return NextResponse.json(
      { error: "Vercel environment variables are not set" },
      { status: 500 }
    );
  }

  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const params = new URLSearchParams({
    since: sevenDaysAgo,
    until: new Date().toISOString(),
    filter: "{}",
  });

  const apiUrl = `https://api.vercel.com/v9/projects/${projectId}/analytics/data?${params.toString()}`;

  try {
    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${vercelToken}`,
      },
      next: {
        revalidate: 3600,
      },
    });

    const data = (await response.json()) as { error?: { message?: string } };

    if (!response.ok) {
      console.error("[Vercel Analytics Error]", data);
      throw new Error(
        data.error?.message || "Failed to fetch Vercel Analytics data"
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_SESSION_COOKIE,
  isAllowedAdminEmail,
} from "@/lib/authConstants";
import type { AdminSession } from "@/types";

const GOOGLE_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

interface JwtHeader {
  alg?: string;
  kid?: string;
}

interface FirebaseJwtPayload {
  aud?: string;
  iss?: string;
  sub?: string;
  user_id?: string;
  exp?: number;
  iat?: number;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  firebase?: {
    sign_in_provider?: string;
  };
}

interface FirebaseLookupUser {
  localId?: string;
  email?: string;
  emailVerified?: boolean;
  disabled?: boolean;
}

type CertMap = Record<string, string>;

let cachedCerts: CertMap | null = null;
let cachedCertsExpiresAt = 0;

function base64UrlToBuffer(str: string): Buffer {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

function parseJsonBase64Url<T>(segment: string): T {
  return JSON.parse(base64UrlToBuffer(segment).toString("utf8")) as T;
}

async function fetchGooglePublicCerts(forceRefresh = false): Promise<CertMap> {
  const now = Date.now();
  if (!forceRefresh && cachedCerts && now < cachedCertsExpiresAt) {
    return cachedCerts;
  }

  const response = await fetch(GOOGLE_CERTS_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch Google public certificates");
  }

  const certs = (await response.json()) as CertMap;
  const cacheControl = response.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  cachedCerts = certs;
  cachedCertsExpiresAt = now + maxAgeSeconds * 1000;
  return certs;
}

export async function verifyAdminIdToken(
  token: string | undefined | null
): Promise<AdminSession | null> {
  if (!token || typeof token !== "string") return null;

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, signatureB64] = parts;
    const header = parseJsonBase64Url<JwtHeader>(headerB64);
    const payload = parseJsonBase64Url<FirebaseJwtPayload>(payloadB64);

    if (header.alg !== "RS256" || typeof header.kid !== "string") {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const expectedIssuer = `https://securetoken.google.com/${projectId}`;

    if (
      payload.aud !== projectId ||
      payload.iss !== expectedIssuer ||
      typeof payload.sub !== "string" ||
      payload.sub.length === 0 ||
      typeof payload.exp !== "number" ||
      payload.exp <= nowSec ||
      (typeof payload.iat === "number" && payload.iat > nowSec + 300)
    ) {
      return null;
    }

    if (
      payload.email_verified !== true ||
      !isAllowedAdminEmail(payload.email) ||
      payload.firebase?.sign_in_provider !== "google.com"
    ) {
      return null;
    }

    let certs = await fetchGooglePublicCerts(false);
    let cert = certs[header.kid];
    if (!cert) {
      certs = await fetchGooglePublicCerts(true);
      cert = certs[header.kid];
    }
    if (!cert) return null;

    const verifier = crypto.createVerify("RSA-SHA256");
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();

    const signature = base64UrlToBuffer(signatureB64);
    const isValidSignature = verifier.verify(cert, signature);
    if (!isValidSignature) return null;

    return {
      uid: payload.user_id || payload.sub,
      email: payload.email as string,
      name: payload.name || "Admin",
      picture: payload.picture || null,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export async function verifyIdTokenWithFirebaseRest(
  token: string
): Promise<FirebaseLookupUser | null> {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey || !token) return null;

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
      cache: "no-store",
    }
  );

  if (!response.ok) return null;
  const data = (await response.json()) as { users?: FirebaseLookupUser[] };
  const user = data?.users?.[0];
  if (!user) return null;

  if (
    user.disabled === true ||
    user.emailVerified !== true ||
    !isAllowedAdminEmail(user.email)
  ) {
    return null;
  }

  return user;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminIdToken(token);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

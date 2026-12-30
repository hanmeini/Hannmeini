import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_SESSION_COOKIE,
  isAllowedAdminEmail,
} from "@/lib/authConstants";

const GOOGLE_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let cachedCerts = null;
let cachedCertsExpiresAt = 0;

function base64UrlToBuffer(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

function parseJsonBase64Url(segment) {
  return JSON.parse(base64UrlToBuffer(segment).toString("utf8"));
}

async function fetchGooglePublicCerts(forceRefresh = false) {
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

  const certs = await response.json();
  const cacheControl = response.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  cachedCerts = certs;
  cachedCertsExpiresAt = now + maxAgeSeconds * 1000;
  return certs;
}

/**
 * Cryptographically verifies a Firebase ID token (RS256 against Google's
 * official SecureToken X.509 certificates) and ensures it belongs strictly
 * to the allowed admin Google account.
 *
 * Returns a sanitized session user object or null.
 */
export async function verifyAdminIdToken(token) {
  if (!token || typeof token !== "string") return null;

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, signatureB64] = parts;
    const header = parseJsonBase64Url(headerB64);
    const payload = parseJsonBase64Url(payloadB64);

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

    // Must be verified Google sign-in belonging strictly to admin email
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
      email: payload.email,
      name: payload.name || "Admin",
      picture: payload.picture || null,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

/**
 * Verifies a Firebase ID token directly against Firebase Auth REST API
 * (rejects disabled or revoked accounts at login time).
 */
export async function verifyIdTokenWithFirebaseRest(token) {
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
  const data = await response.json();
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

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminIdToken(token);
}

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

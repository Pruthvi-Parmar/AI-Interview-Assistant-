import "server-only";

import { auth } from "@/firebase/admin";

export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: SESSION_MAX_AGE,
  path: "/",
};

// Exchange a fresh Firebase ID token for a session cookie signed by Firebase.
export function createSession(idToken: string) {
  return auth.createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE * 1000 });
}

// Returns the verified claims, or null if the cookie is forged, expired or revoked.
export async function readSession(cookie: string | undefined) {
  if (!cookie) return null;
  try {
    return await auth.verifySessionCookie(cookie, true);
  } catch {
    return null;
  }
}

// Made by Hexo
import type { CookieOptions } from "express";
import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env";

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

const secretKey = new TextEncoder().encode(env.JWT_SECRET);

export const SESSION_COOKIE_NAME = "fastwork_session";

export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DURATION_MS,
};

/** Creates a signed session token for the given user. */
export function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(new Date(Date.now() + SESSION_DURATION_MS))
    .sign(secretKey);
}

/** Verifies a session token and returns the user ID, or null when invalid. */
export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

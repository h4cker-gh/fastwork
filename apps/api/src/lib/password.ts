// Made by Hexo
import argon2 from "argon2";

/** Hashes a plain-text password using Argon2id. */
export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password);
}

/** Checks a plain-text password against an Argon2 hash. */
export function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  return argon2.verify(passwordHash, password);
}

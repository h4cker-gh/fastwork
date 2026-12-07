// Made by Hexo
import type { Request, Response, NextFunction } from "express";

/** Adds additional security headers to responses. */
export function addSecurityHeaders(req: Request, res: Response, next: NextFunction): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  
  // Content Security Policy - restricts resources to same origin
  res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';");
  
  // HTTP Strict Transport Security - enforces HTTPS
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  
  next();
}

// Made by Hexo
import type { Request, Response, NextFunction } from "express";
import sanitizeHtml from "sanitize-html";

/** Sanitizes all string fields in the request body from potential XSS attacks. */
export function sanitizeInput(req: Request, res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === "object") {
    const sanitizeOptions = {
      allowedTags: [], // Remove all HTML tags
      allowedAttributes: {},
    };

    for (const key in req.body) {
      if (typeof req.body[key] === "string") {
        req.body[key] = sanitizeHtml(req.body[key], sanitizeOptions);
      }
    }
  }
  next();
}

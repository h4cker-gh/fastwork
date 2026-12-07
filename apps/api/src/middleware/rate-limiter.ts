// Made by Hexo
import rateLimit from "express-rate-limit";
import { env } from "../config/env";

// Tests create several accounts from the same address, so the limiter is disabled there.
const skipInTests = () => env.NODE_ENV === "test";

/** Rate limiter for authentication endpoints to prevent brute-force attacks. */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: env.AUTH_RATE_LIMIT_MAX, // Login/register attempts per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Muitas tentativas de autenticação. Tente novamente em 15 minutos.",
    },
  },
});

/** Rate limiter for password reset endpoints (separate from general auth to avoid lockouts). */
export const passwordResetRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: env.PASSWORD_RESET_RATE_LIMIT_MAX ?? 3, // 3 reset attempts per hour
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Muitas tentativas de recuperação de senha. Tente novamente em 1 hora.",
    },
  },
});

/** Rate limiter for general API endpoints. */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: env.API_RATE_LIMIT_MAX, // Requests per IP per hour
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Limite de requisições excedido. Tente novamente mais tarde.",
    },
  },
});

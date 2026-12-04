// Made by Hexo
import rateLimit from "express-rate-limit";

/** Rate limiter for authentication endpoints to prevent brute-force attacks. */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login/register attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Muitas tentativas de autenticação. Tente novamente em 15 minutos.",
    },
  },
});

/** Rate limiter for general API endpoints. */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 1000, // Limit each IP to 1000 requests per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Limite de requisições excedido. Tente novamente mais tarde.",
    },
  },
});

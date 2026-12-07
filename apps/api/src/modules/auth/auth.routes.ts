// Made by Hexo
import { Router } from "express";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@fastwork/shared";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "../../lib/jwt";
import { requireAuth } from "../../middleware/auth";
import { authRateLimiter, passwordResetRateLimiter } from "../../middleware/rate-limiter";
import {
  authenticateUser,
  getUserById,
  registerUser,
  requestPasswordReset,
  resetPassword,
} from "./auth.service";

export const authRouter = Router();

authRouter.post("/register", authRateLimiter, async (request, response) => {
  const input = registerSchema.parse(request.body);
  const user = await registerUser(input);
  const token = await createSessionToken(user.id);

  response.cookie(SESSION_COOKIE_NAME, token, sessionCookieOptions);
  response.status(201).json({ user });
});

authRouter.post("/login", authRateLimiter, async (request, response) => {
  const input = loginSchema.parse(request.body);
  const user = await authenticateUser(input);
  const token = await createSessionToken(user.id);

  response.cookie(SESSION_COOKIE_NAME, token, sessionCookieOptions);
  response.json({ user });
});

authRouter.post("/forgot-password", authRateLimiter, async (request, response) => {
  const input = forgotPasswordSchema.parse(request.body);
  await requestPasswordReset(input);

  response.status(202).json({
    message: "Se este e-mail estiver cadastrado, enviaremos as instruções de recuperação.",
  });
});

authRouter.post("/reset-password", authRateLimiter, async (request, response) => {
  const input = resetPasswordSchema.parse(request.body);
  await resetPassword(input);

  response.json({ message: "Senha redefinida com sucesso. Você já pode entrar." });
});

authRouter.post("/logout", (_request, response) => {
  response.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: sessionCookieOptions.httpOnly,
    sameSite: sessionCookieOptions.sameSite,
    secure: sessionCookieOptions.secure,
    path: sessionCookieOptions.path,
  });
  response.status(204).send();
});

authRouter.get("/me", requireAuth, async (request, response) => {
  const user = await getUserById(request.userId!);

  if (!user) {
    response.status(404).json({
      error: { code: "USER_NOT_FOUND", message: "Usuário não encontrado." },
    });
    return;
  }

  response.json({ user });
});

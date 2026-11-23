// Made by Hexo
import type { RequestHandler } from "express";
import { AppError } from "../lib/errors";
import { SESSION_COOKIE_NAME, verifySessionToken } from "../lib/jwt";

/** Rejects requests without a valid session cookie. */
export const requireAuth: RequestHandler = async (request, _response, next) => {
  const token = request.cookies[SESSION_COOKIE_NAME] as string | undefined;

  if (!token) {
    next(new AppError(401, "UNAUTHENTICATED", "Você precisa entrar para continuar."));
    return;
  }

  const userId = await verifySessionToken(token);

  if (!userId) {
    next(new AppError(401, "INVALID_SESSION", "Sua sessão expirou. Entre novamente."));
    return;
  }

  request.userId = userId;
  next();
};

// Made by Hexo
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { apiRateLimiter } from "./middleware/rate-limiter";
import { addCorsHeaders, addSecurityHeaders } from "./middleware/security-headers";
import { sanitizeInput } from "./middleware/sanitize-input";
import { errorHandler } from "./middleware/error-handler";
import { authRouter } from "./modules/auth/auth.routes";
import { networkRouter } from "./modules/network/network.routes";
import { ensureUploadsDir, uploadsDir } from "./modules/users/avatar.service";
import { usersRouter } from "./modules/users/users.routes";
import { projectsRouter } from "./modules/projects/projects.routes";
import { proposalsRouter } from "./modules/proposals/proposals.routes";
import { contractsRouter } from "./modules/contracts/contracts.routes";
import { messagesRouter } from "./modules/messages/messages.routes";
import { walletRouter } from "./modules/wallet/wallet.routes";
import { reportsRouter } from "./modules/reports/reports.routes";
import { notificationsRouter } from "./modules/notifications/notifications.routes";
import { categoriesRouter } from "./modules/categories/categories.routes";
import { pixRouter } from "./modules/pix/pix.routes";
import { simulatedBankRouter } from "./modules/simulated-bank/simulated-bank.routes";

/** Builds the Express application without starting the HTTP server. */
export function createApp() {
  const app = express();

  try {
    ensureUploadsDir();
  } catch (error) {
    console.error("Could not create the uploads directory. Uploads will fail.", error);
  }

  app.use(addCorsHeaders);
  app.use(helmet());
  app.use(apiRateLimiter);
  app.use(addSecurityHeaders);
  app.use(express.json({ limit: "1mb" }));
  app.use(sanitizeInput);
  app.use(cookieParser());

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/network", networkRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/projects", projectsRouter);
  app.use("/api/proposals", proposalsRouter);
  app.use("/api/contracts", contractsRouter);
  app.use("/api/messages", messagesRouter);
  app.use("/api/wallet", walletRouter);
  app.use("/api/simulated-bank", simulatedBankRouter);
  app.use("/api/reports", reportsRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/categories", categoriesRouter);
  app.use("/api/pix", pixRouter);
  app.use("/api/uploads", express.static(uploadsDir, { index: false, maxAge: "7d" }));

  app.use("/api", (_request, response) => {
    response.status(404).json({
      error: { code: "NOT_FOUND", message: "Rota não encontrada." },
    });
  });

  app.use(errorHandler);

  return app;
}

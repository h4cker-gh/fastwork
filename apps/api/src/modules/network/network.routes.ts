// Made by Hexo
import { Router } from "express";
import { getLocalNetworkIP } from "../../lib/network";

export const networkRouter = Router();

networkRouter.get("/ip", (_request, response) => {
  const ip = getLocalNetworkIP();
  response.json({ ip });
});

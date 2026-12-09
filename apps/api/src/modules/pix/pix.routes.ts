// Made by Hexo
import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { getPixData } from "./pix.service";

export const pixRouter = Router();

pixRouter.get("/data", requireAuth, async (request, response) => {
  const pixData = await getPixData(request.userId!);
  response.json(pixData);
});

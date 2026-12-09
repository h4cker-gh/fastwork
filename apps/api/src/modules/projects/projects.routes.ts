// Made by Hexo
import { Router } from "express";
import {
  createProjectSchema,
  updateProjectSchema,
  projectFiltersSchema,
} from "@fastwork/shared";
import {
  createProject,
  getProjects,
  getProjectWithDetails,
  updateProject,
  deleteProject,
  getMyProjects,
  updateProjectStatus,
} from "./projects.service";
import { listCategories } from "../categories/categories.service";
import { getBalance } from "../wallet/wallet.service";
import { AppError } from "../../lib/errors";
import { requireAuth } from "../../middleware/auth";

export const projectsRouter = Router();

projectsRouter.get("/", async (_request, response) => {
  const filters = projectFiltersSchema.parse(_request.query);
  const result = await getProjects(filters);
  response.json(result);
});

projectsRouter.get("/my", requireAuth, async (request, response) => {
  const items = await getMyProjects(request.userId!);
  response.json({ items });
});

projectsRouter.get("/:id", async (request, response) => {
  const project = await getProjectWithDetails(request.params.id as string);

  if (!project) {
    throw new AppError(404, "NOT_FOUND", "Projeto não encontrado.");
  }

  response.json({ project });
});

projectsRouter.post("/", requireAuth, async (request, response) => {
  const input = createProjectSchema.parse(request.body);
  
  try {
    const project = await createProject(request.userId!, input);
    response.status(201).json({ project });
  } catch (error) {
    if (error instanceof AppError && error.code === "INSUFFICIENT_FUNDS") {
      // Include wallet balance in response for frontend validation
      const wallet = await getBalance(request.userId!);
      response.status(error.statusCode).json({
        error: {
          code: error.code,
          message: error.message,
          details: {
            requiredCents: input.budgetCents,
            walletBalanceCents: wallet.balanceCents,
          },
        },
      });
    } else {
      throw error;
    }
  }
});

projectsRouter.patch("/:id", requireAuth, async (request, response) => {
  const input = updateProjectSchema.parse(request.body);
  const project = await updateProject(request.userId!, request.params.id as string, input);
  response.json({ project });
});

projectsRouter.delete("/:id", requireAuth, async (request, _response) => {
  await deleteProject(request.userId!, request.params.id as string);
  _response.status(204).send();
});

projectsRouter.patch("/:id/status", requireAuth, async (request, response) => {
  const { status } = request.body as { status?: string };

  if (!status) {
    throw new AppError(400, "VALIDATION_ERROR", "O campo 'status' é obrigatório.");
  }

  const project = await updateProjectStatus(request.userId!, request.params.id as string, status);
  response.json({ project });
});

/** Retorna categorias sugeridas (aprovadas ou pendentes) para autocomplete. */
projectsRouter.get("/suggested-categories", async (_request, response) => {
  try {
    const categories = await listCategories();
    response.json({ categories });
  } catch (error) {
    response.status(500).json({ error: "Erro ao obter categorias sugeridas" });
  }
});

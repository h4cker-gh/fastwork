// Made by Hexo
import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import {
  createCategory,
  listCategories,
  listPendingCategories,
  voteCategory,
} from "./categories.service";

export const categoriesRouter = Router();

/** Lista todas as categorias aprovadas. */
categoriesRouter.get("/", async (req, res) => {
  try {
    const categories = await listCategories();
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: "Erro ao listar categorias" });
  }
});

/** Lista categorias pendentes de aprovação. */
categoriesRouter.get("/pending", requireAuth, async (req, res) => {
  try {
    const categories = await listPendingCategories();
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: "Erro ao listar categorias pendentes" });
  }
});

/** Cria uma nova categoria (vota automaticamente). */
categoriesRouter.post("/", requireAuth, async (req, res) => {
  try {
    const input = { name: req.body.name } as any;
    const category = await createCategory(input, req.userId);
    res.status(201).json({ category });
  } catch (error: any) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Erro ao criar categoria" });
    }
  }
});

/** Vota em uma categoria pendente. */
categoriesRouter.patch("/:categoryId/vote", requireAuth, async (req, res) => {
  try {
    const category = await voteCategory(req.params.categoryId, req.userId);
    res.json({ category });
  } catch (error: any) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Erro ao votar na categoria" });
    }
  }
});

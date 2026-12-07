// Made by Hexo
import { prisma } from "../../db/prisma";
import { AppError } from "../../lib/errors";
import type { CreateCategoryInput, CategoryItem } from "@fastwork/shared";

/** Minimum threshold votes (fallback when sqrt is too low) */
const MIN_VOTE_THRESHOLD = 2;

/** Returns the vote threshold based on the number of approved categories (sqrt-based, proportional) */
function getVoteThreshold(approvedCount: number): number {
  const threshold = Math.ceil(Math.sqrt(approvedCount));
  return Math.max(threshold, MIN_VOTE_THRESHOLD);
}

export async function listCategories(): Promise<CategoryItem[]> {
  const categories = await prisma.category.findMany({
    where: { approved: true },
    orderBy: { name: "asc" },
  });

  return categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    votes: cat.votes,
  }));
}

export async function listPendingCategories(): Promise<CategoryItem[]> {
  const categories = await prisma.category.findMany({
    where: { approved: false },
    orderBy: { votes: "desc", createdAt: "asc" },
  });

  return categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    votes: cat.votes,
  }));
}

export async function createCategory(input: CreateCategoryInput, userId: string): Promise<CategoryItem> {
  const existing = await prisma.$queryRaw<Category[]>`
    SELECT * FROM "Category" 
    WHERE LOWER("name") = LOWER(${input.name.trim()})
    AND "approved" = true
  `;

  if (existing && existing.length > 0) {
    throw new AppError(409, "CONFLICT", "Esta categoria já existe.");
  }

  const approvedCount = await prisma.category.count({ where: { approved: true } });
  const threshold = getVoteThreshold(approvedCount);

  const category = await prisma.category.create({
    data: {
      name: input.name.trim(),
      approved: false,
      votes: 1, // O criador já conta como 1 voto
      threshold, // Salva o threshold atual para referência
    },
    select: {
      id: true,
      name: true,
      votes: true,
    },
  });

  return {
    id: category.id,
    name: category.name,
    votes: category.votes,
  };
}

export async function voteCategory(categoryId: string, userId: string): Promise<CategoryItem> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw new AppError(404, "NOT_FOUND", "Categoria não encontrada.");
  }

  if (category.approved) {
    throw new AppError(409, "CONFLICT", "Esta categoria já foi aprovada.");
  }

  // Verifica se o usuário já votou
  const existingVote = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { votes: true },
  });

  // TODO: Implementar tabela de votos para evitar múltiplos votos do mesmo usuário
  // Por enquanto, permitimos que o usuário vote e incrementamos o contador
  // (em produção, adicionar tabela UserCategoryVote)

  const updated = await prisma.category.update({
    where: { id: categoryId },
    data: { votes: { increment: 1 } },
    select: {
      id: true,
      name: true,
      votes: true,
      threshold: true,
      approved: true,
    },
  });

  // Verifica se atingiu o threshold
  if (updated.votes >= updated.threshold && !updated.approved) {
    await prisma.category.update({
      where: { id: categoryId },
      data: { approved: true },
    });
  }

  return {
    id: updated.id,
    name: updated.name,
    votes: updated.votes,
  };
}

export async function getCategoryById(categoryId: string): Promise<CategoryItem | null> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: {
      id: true,
      name: true,
      votes: true,
      approved: true,
    },
  });

  if (!category) return null;

  return {
    id: category.id,
    name: category.name,
    votes: category.votes,
  };
}

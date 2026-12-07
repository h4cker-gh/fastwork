// Made by Hexo
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { prisma } from "../src/db/prisma";
import { TEST_PHONE, makeCpf } from "./fixtures.js";

const app = createApp();
const PASSWORD = "senha-segura";
let cpfSeed = 8000;

async function resetDatabase() {
  // Category -> Project (categoryId), so delete projects first
  await prisma.project.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  cpfSeed = 8000;
}

async function registerUser(name: string, email: string) {
  const agent = request.agent(app);
  cpfSeed += 1;

  const response = await agent
    .post("/api/auth/register")
    .send({
      name,
      email,
      phone: TEST_PHONE,
      cpf: makeCpf(cpfSeed),
      password: PASSWORD,
      passwordConfirmation: PASSWORD,
    })
    .expect(201);

  return { agent, user: response.body.user as { id: string } };
}

beforeEach(async () => {
  await resetDatabase();
});

describe("categories", () => {
  it("lista categorias aprovadas", async () => {
    await prisma.category.create({
      data: { name: "Eletricidade", approved: true, votes: 10 },
    });
    await prisma.category.create({
      data: { name: "Pintura", approved: true, votes: 5 },
    });
    await prisma.category.create({
      data: { name: "Não aprovada", approved: false, votes: 0 },
    });

    const response = await request(app).get("/api/categories").expect(200);
    const { categories } = response.body;

    expect(categories).toHaveLength(2);
    expect(categories.map((c: any) => c.name)).toEqual(["Eletricidade", "Pintura"]);
  });

  it("cria categoria pendente e vota nela automaticamente", async () => {
    const user = await registerUser("Ana", "ana@example.com");

    const create = await user.agent
      .post("/api/categories")
      .send({ name: "Reformas" })
      .expect(201);

    expect(create.body.category.name).toBe("Reformas");
    expect(create.body.category.votes).toBe(1); // Criador já voto
    expect(create.body.category.id).toBeTruthy();

    const inDb = await prisma.category.findUnique({
      where: { id: create.body.category.id },
    });
    expect(inDb?.approved).toBe(false);
  });

  it("vota em categoria pendente e aprova quando atinge threshold", async () => {
    const user = await registerUser("Ana", "ana@example.com");

    // Cria categoria com threshold = 2
    const created = await user.agent
      .post("/api/categories")
      .send({ name: "Ar Condicionado" })
      .expect(201);

    // O usuário já votou (1 voto), precisa de mais 1 para atingir threshold
    const voted = await user.agent
      .patch(`/api/categories/${created.body.category.id}/vote`)
      .expect(200);

    expect(voted.body.category.votes).toBe(2);

    // Deveria estar aprovado agora (threshold = 2)
    const refreshed = await prisma.category.findUnique({
      where: { id: created.body.category.id },
    });
    expect(refreshed?.approved).toBe(true);
  });

  it("proibe criar categoria já aprovada", async () => {
    await prisma.category.create({
      data: { name: "Jardinagem", approved: true, votes: 5 },
    });

    const user = await registerUser("Bruno", "bruno@example.com");

    await user.agent
      .post("/api/categories")
      .send({ name: "JARDINAGEM" }) // Diferente maiúsculas
      .expect(409);
  });

  it("exige autenticação para criar e votar", async () => {
    await prisma.category.create({ data: { name: "Categ 1", approved: true, votes: 1 } });

    await request(app).post("/api/categories").send({ name: "Nova" }).expect(401);
    await request(app).patch("/api/categories/cat123/vote").expect(401);
  });
});

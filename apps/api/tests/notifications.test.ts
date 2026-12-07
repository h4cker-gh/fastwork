// Made by Hexo
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { prisma } from "../src/db/prisma";
import { TEST_PHONE, makeCpf } from "./fixtures.js";

const app = createApp();
const PASSWORD = "senha-segura";
let cpfSeed = 7000;

type NotificationBody = {
  notifications: Array<{
    id: string;
    type: string;
    message: string;
    readAt: string | null;
    createdAt: string;
  }>;
  unreadCount: number;
};

async function resetDatabase() {
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.message.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.proposal.deleteMany();
  await prisma.project.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.user.deleteMany();
  cpfSeed = 7000;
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

async function createProject(clientAgent: ReturnType<typeof request.agent>, title: string) {
  // Deposit enough balance for wallet validation
  await clientAgent.post("/api/wallet/deposit").send({ amountCents: 100000 }).expect(200);
  
  const response = await clientAgent
    .post("/api/projects")
    .send({
      title,
      description: "Descrição detalhada do projeto criada para testar as notificações.",
      category: "Desenvolvimento",
      budgetCents: 50000,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    })
    .expect(201);

  return response.body.project as { id: string };
}

async function createProposal(
  freelancerAgent: ReturnType<typeof request.agent>,
  projectId: string,
) {
  const response = await freelancerAgent
    .post(`/api/proposals/project/${projectId}`)
    .send({
      priceCents: 40000,
      message: "Consigo entregar este projeto com qualidade dentro do prazo combinado.",
      estimatedDays: 5,
    })
    .expect(201);

  return response.body.proposal as { id: string };
}

beforeEach(async () => {
  await resetDatabase();
});

describe("notificações", () => {
  it("exige autenticação para listar notificações", async () => {
    await request(app).get("/api/notifications").expect(401);
  });

  it("cria notificações para proposta recebida, aceite e mensagem", async () => {
    const client = await registerUser("Ana Souza", "ana@example.com");
    const freelancer = await registerUser("Bruno Lima", "bruno@example.com");
    const project = await createProject(client.agent, "Projeto de notificações");
    const proposal = await createProposal(freelancer.agent, project.id);

    const clientNotifications = await client.agent.get("/api/notifications").expect(200);
    const first = (clientNotifications.body as NotificationBody).notifications[0];

    expect(first.type).toBe("PROPOSAL_RECEIVED");
    expect(first.message).toContain("Projeto de notificações");
    expect(first.readAt).toBeNull();
    expect(first.createdAt).toBeTruthy();

    const acceptResponse = await client.agent
      .post(`/api/proposals/${proposal.id}/accept`)
      .expect(200);
    const contractId = acceptResponse.body.contract.id as string;

    const freelancerNotifications = await freelancer.agent
      .get("/api/notifications")
      .expect(200);
    expect(
      (freelancerNotifications.body as NotificationBody).notifications.some(
        (notification) => notification.type === "PROPOSAL_ACCEPTED",
      ),
    ).toBe(true);

    await freelancer.agent
      .post(`/api/messages/contract/${contractId}`)
      .send({ body: "Olá! Podemos começar o alinhamento?" })
      .expect(201);

    const afterMessage = await client.agent.get("/api/notifications").expect(200);
    expect(
      (afterMessage.body as NotificationBody).notifications.some(
        (notification) => notification.type === "MESSAGE_RECEIVED",
      ),
    ).toBe(true);
  });

  it("marca notificações como lidas e não expõe itens de outro usuário", async () => {
    const client = await registerUser("Ana Souza", "ana@example.com");
    const freelancer = await registerUser("Bruno Lima", "bruno@example.com");
    const project = await createProject(client.agent, "Projeto de leitura");
    await createProposal(freelancer.agent, project.id);

    const list = await client.agent.get("/api/notifications").expect(200);
    const body = list.body as NotificationBody;
    const notificationId = body.notifications[0].id;

    expect(body.unreadCount).toBe(1);

    await freelancer.agent.patch(`/api/notifications/${notificationId}/read`).expect(404);

    const read = await client.agent
      .patch(`/api/notifications/${notificationId}/read`)
      .expect(200);
    expect(read.body.notification.readAt).toBeTruthy();

    const afterRead = await client.agent.get("/api/notifications").expect(200);
    expect((afterRead.body as NotificationBody).unreadCount).toBe(0);

    const secondProject = await createProject(client.agent, "Segundo projeto");
    await createProposal(freelancer.agent, secondProject.id);

    const beforeAll = await client.agent.get("/api/notifications").expect(200);
    expect((beforeAll.body as NotificationBody).unreadCount).toBe(1);

    const readAll = await client.agent.patch("/api/notifications/read-all").expect(200);
    expect(readAll.body.updated).toBe(1);

    const afterAll = await client.agent.get("/api/notifications").expect(200);
    expect((afterAll.body as NotificationBody).unreadCount).toBe(0);
  });
});

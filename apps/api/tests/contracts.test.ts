// Made by Hexo
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { MAX_MONEY_CENTS } from "@fastwork/shared";
import { createApp } from "../src/app";
import { prisma } from "../src/db/prisma";
import { TEST_PHONE, makeCpf } from "./fixtures.js";

const app = createApp();

const PASSWORD = "senha-segura";
let cpfSeed = 1000;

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

async function createProject(clientAgent: ReturnType<typeof request.agent>) {
  // Deposit enough balance for wallet validation
  await clientAgent.post("/api/wallet/deposit").send({ amountCents: 100000 }).expect(200);
  
  const response = await clientAgent
    .post("/api/projects")
    .send({
      title: "Projeto de teste do fluxo",
      description: "Descrição detalhada do projeto criado para o teste de integração.",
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

describe("fluxo de contrato", () => {
  it("vai de proposta aceita até pagamento liberado e avaliações dos dois lados", async () => {
    const client = await registerUser("Ana Souza", "ana@example.com");
    const freelancer = await registerUser("Bruno Lima", "bruno@example.com");

    const project = await createProject(client.agent);
    const proposal = await createProposal(freelancer.agent, project.id);

    const acceptResponse = await client.agent
      .post(`/api/proposals/${proposal.id}/accept`)
      .expect(200);

    const contractId = acceptResponse.body.contract.id as string;
    expect(acceptResponse.body.contract.status).toBe("PENDING_ACCEPTANCE");

    // The freelancer must accept before the client can fund the contract.
    await freelancer.agent
      .patch(`/api/contracts/${contractId}/status`)
      .send({ status: "AWAITING_DEPOSIT" })
      .expect(200);

    // Funding without enough balance is rejected.
    const insufficient = await client.agent
      .patch(`/api/contracts/${contractId}/status`)
      .send({ status: "FUNDED" })
      .expect(400);
    expect(insufficient.body.error.code).toBe("INSUFFICIENT_FUNDS");

    await client.agent.post("/api/wallet/deposit").send({ amountCents: 50000 }).expect(200);

    await client.agent
      .patch(`/api/contracts/${contractId}/status`)
      .send({ status: "FUNDED" })
      .expect(200);

    await freelancer.agent
      .patch(`/api/contracts/${contractId}/status`)
      .send({ status: "IN_PROGRESS" })
      .expect(200);

    // Only the freelancer can deliver and only the client can approve.
    await client.agent.post(`/api/contracts/${contractId}/deliver`).expect(403);

    const delivered = await freelancer.agent
      .post(`/api/contracts/${contractId}/deliver`)
      .expect(200);
    expect(delivered.body.contract.status).toBe("DELIVERED");
    expect(delivered.body.contract.autoApproveAt).toBeTruthy();

    await freelancer.agent.post(`/api/contracts/${contractId}/approve`).expect(403);

    const approved = await client.agent
      .post(`/api/contracts/${contractId}/approve`)
      .expect(200);
    expect(approved.body.contract.status).toBe("COMPLETED");

    const clientWallet = await client.agent.get("/api/wallet/balance").expect(200);
    expect(clientWallet.body.balanceCents).toBe(10000);

    const freelancerWallet = await freelancer.agent.get("/api/wallet/balance").expect(200);
    expect(freelancerWallet.body.balanceCents).toBe(40000);

    await client.agent
      .post(`/api/contracts/${contractId}/review`)
      .send({ rating: 5, comment: "Ótimo trabalho." })
      .expect(201);

    await freelancer.agent
      .post(`/api/contracts/${contractId}/review`)
      .send({ rating: 4, comment: "Cliente claro e objetivo." })
      .expect(201);

    // Each participant can review only once.
    await client.agent
      .post(`/api/contracts/${contractId}/review`)
      .send({ rating: 5 })
      .expect(409);

    const reviews = await client.agent
      .get(`/api/contracts/${contractId}/review`)
      .expect(200);
    expect(reviews.body.reviews).toHaveLength(2);
  });

  it("reabre o projeto quando o freelancer recusa o contrato", async () => {
    const client = await registerUser("Ana Souza", "ana@example.com");
    const freelancer = await registerUser("Bruno Lima", "bruno@example.com");

    const project = await createProject(client.agent);
    const proposal = await createProposal(freelancer.agent, project.id);

    const acceptResponse = await client.agent
      .post(`/api/proposals/${proposal.id}/accept`)
      .expect(200);
    const contractId = acceptResponse.body.contract.id as string;

    const declined = await freelancer.agent
      .patch(`/api/contracts/${contractId}/status`)
      .send({ status: "CANCELLED" })
      .expect(200);
    expect(declined.body.contract.status).toBe("CANCELLED");

    const projectResponse = await client.agent.get(`/api/projects/${project.id}`).expect(200);
    expect(projectResponse.body.project.status).toBe("OPEN");

    const proposalsResponse = await client.agent
      .get(`/api/proposals/project/${project.id}`)
      .expect(200);
    expect(proposalsResponse.body.proposals[0].status).toBe("REJECTED");
  });

  it("bloqueia valores fora do limite de inteiro sem derrubar a API", async () => {
    const { agent } = await registerUser("Ana Souza", "ana@example.com");

    await agent
      .post("/api/wallet/deposit")
      .send({ amountCents: MAX_MONEY_CENTS + 1 })
      .expect(400);

    await agent.post("/api/wallet/deposit").send({ amountCents: 10.5 }).expect(400);
    await agent.post("/api/wallet/deposit").send({ amountCents: -1 }).expect(400);

    const transactions = await agent
      .get("/api/wallet/transactions?limit=999999999999")
      .expect(200);
    expect(Array.isArray(transactions.body.transactions)).toBe(true);

    await request(app).get("/api/projects?page=99999999999").expect(400);
  });
});

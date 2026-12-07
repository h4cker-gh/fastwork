// Made by Hexo
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { prisma } from "../src/db/prisma";

const app = createApp();

const validRegistration = {
  name: "Teste da Silva",
  email: "teste@example.com",
  phone: "(11) 98765-4321",
  cpf: "529.982.247-25",
  password: "senha-segura",
  passwordConfirmation: "senha-segura",
};

beforeEach(async () => {
  await prisma.user.deleteMany();
});

describe("GET /api/health", () => {
  it("returns the API status", async () => {
    const response = await request(app).get("/api/health").expect(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});

describe("POST /api/auth/register", () => {
  it("creates a user, a wallet and a session", async () => {
    const agent = request.agent(app);
    const response = await agent.post("/api/auth/register").send(validRegistration).expect(201);

    expect(response.body.user).toMatchObject({
      name: validRegistration.name,
      email: validRegistration.email,
      role: "USER",
    });
    expect(response.body.user).not.toHaveProperty("passwordHash");

    const wallet = await prisma.wallet.findUnique({
      where: { userId: response.body.user.id },
    });
    expect(wallet).not.toBeNull();

    const me = await agent.get("/api/auth/me").expect(200);
    expect(me.body.user.email).toBe(validRegistration.email);
  });

  it("rejects a duplicate email", async () => {
    await request(app).post("/api/auth/register").send(validRegistration).expect(201);

    const response = await request(app)
      .post("/api/auth/register")
      .send(validRegistration)
      .expect(409);

    expect(response.body.error.code).toBe("EMAIL_IN_USE");
  });

  it("accepts accented names", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ ...validRegistration, name: "Gusthavo Henrick Araújo" })
      .expect(201);

    expect(response.body.user.name).toBe("Gusthavo Henrick Araújo");
  });

  it("rejects names with invalid characters", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ ...validRegistration, name: "Ana@Souza" })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.fields).toHaveProperty("name");
  });

  it("rejects an invalid CPF", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ ...validRegistration, cpf: "111.111.111-11" })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.fields).toHaveProperty("cpf");
  });

  it("rejects an invalid phone", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ ...validRegistration, phone: "123" })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.fields).toHaveProperty("phone");
  });

  it("rejects a duplicate CPF", async () => {
    await request(app).post("/api/auth/register").send(validRegistration).expect(201);

    const response = await request(app)
      .post("/api/auth/register")
      .send({ ...validRegistration, email: "outro@example.com" })
      .expect(409);

    expect(response.body.error.code).toBe("CPF_IN_USE");
  });

  it("returns field errors for invalid data", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "A",
        email: "not-an-email",
        phone: "(11) 98765-4321",
        cpf: "529.982.247-25",
        password: "123",
        passwordConfirmation: "456",
      })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.fields).toHaveProperty("name");
    expect(response.body.error.fields).toHaveProperty("email");
    expect(response.body.error.fields).toHaveProperty("password");
    expect(response.body.error.fields).toHaveProperty("passwordConfirmation");
  });
});

describe("POST /api/auth/login", () => {
  it("authenticates valid credentials", async () => {
    await request(app).post("/api/auth/register").send(validRegistration).expect(201);

    const agent = request.agent(app);
    const response = await agent
      .post("/api/auth/login")
      .send({
        email: validRegistration.email,
        password: validRegistration.password,
      })
      .expect(200);

    expect(response.body.user.email).toBe(validRegistration.email);

    const me = await agent.get("/api/auth/me").expect(200);
    expect(me.body.user.name).toBe(validRegistration.name);
  });

  it("rejects invalid credentials", async () => {
    await request(app).post("/api/auth/register").send(validRegistration).expect(201);

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: validRegistration.email,
        password: "wrong-password",
      })
      .expect(401);

    expect(response.body.error.code).toBe("INVALID_CREDENTIALS");
  });
});

describe("authentication guards", () => {
  it("rejects /api/auth/me without a session", async () => {
    const response = await request(app).get("/api/auth/me").expect(401);
    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("clears the session on logout", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/register").send(validRegistration).expect(201);

    await agent.post("/api/auth/logout").expect(204);
    await agent.get("/api/auth/me").expect(401);
  });
});

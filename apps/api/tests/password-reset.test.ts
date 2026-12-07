// Made by Hexo
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app";
import { prisma } from "../src/db/prisma";

const sentMails = vi.hoisted(() => [] as Array<{ to: string; resetUrl: string }>);

vi.mock("../src/lib/mailer", () => ({
  sendPasswordResetEmail: vi.fn(async (to: string, _name: string, resetUrl: string) => {
    sentMails.push({ to, resetUrl });
  }),
}));

const app = createApp();

const registration = {
  name: "Ana Souza",
  email: "reset@example.com",
  phone: "(11) 98765-4321",
  cpf: "529.982.247-25",
  password: "senha-antiga",
  passwordConfirmation: "senha-antiga",
};

function extractToken(resetUrl: string): string {
  return new URL(resetUrl).searchParams.get("token") ?? "";
}

beforeEach(async () => {
  await prisma.user.deleteMany();
  sentMails.length = 0;
});

describe("POST /api/auth/forgot-password", () => {
  it("sends a reset link for an existing account", async () => {
    await request(app).post("/api/auth/register").send(registration).expect(201);

    const response = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: registration.email })
      .expect(202);

    expect(response.body.message).toContain("Se este e-mail estiver cadastrado");
    expect(sentMails).toHaveLength(1);
    expect(sentMails[0].to).toBe(registration.email);

    const token = extractToken(sentMails[0].resetUrl);
    expect(token).toHaveLength(64);

    const stored = await prisma.passwordResetToken.findFirst();
    expect(stored).not.toBeNull();
    expect(stored?.tokenHash).not.toBe(token);
  });

  it("returns the same response for an unknown account", async () => {
    const response = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "ninguem@example.com" })
      .expect(202);

    expect(response.body.message).toContain("Se este e-mail estiver cadastrado");
    expect(sentMails).toHaveLength(0);
  });
});

describe("POST /api/auth/reset-password", () => {
  it("changes the password and invalidates the token", async () => {
    await request(app).post("/api/auth/register").send(registration).expect(201);
    await request(app).post("/api/auth/forgot-password").send({ email: registration.email });

    const token = extractToken(sentMails[0].resetUrl);

    await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "senha-nova", passwordConfirmation: "senha-nova" })
      .expect(200);

    await request(app)
      .post("/api/auth/login")
      .send({ email: registration.email, password: registration.password })
      .expect(401);

    await request(app)
      .post("/api/auth/login")
      .send({ email: registration.email, password: "senha-nova" })
      .expect(200);

    const reused = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "outra-senha", passwordConfirmation: "outra-senha" })
      .expect(400);

    expect(reused.body.error.code).toBe("INVALID_RESET_TOKEN");
  });

  it("rejects invalid tokens", async () => {
    const response = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: "token-invalido", password: "senha-nova", passwordConfirmation: "senha-nova" })
      .expect(400);

    expect(response.body.error.code).toBe("INVALID_RESET_TOKEN");
  });
});

// Made by Hexo
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { prisma } from "../src/db/prisma";
import { avatarsDir } from "../src/modules/users/avatar.service";
import { TEST_UPLOADS_DIR } from "./test-env.js";

const app = createApp();

const validRegistration = {
  name: "Teste da Silva",
  email: "teste@example.com",
  phone: "(11) 98765-4321",
  cpf: "529.982.247-25",
  password: "senha-segura",
  passwordConfirmation: "senha-segura",
};

// 1x1 transparent PNG.
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

const AVATAR_URL_PREFIX = "/api/uploads/avatars/";

async function registerAgent() {
  const agent = request.agent(app);
  const response = await agent.post("/api/auth/register").send(validRegistration).expect(201);

  return { agent, user: response.body.user as { id: string } };
}

function avatarFilePath(avatarUrl: string): string {
  return path.join(avatarsDir, path.basename(avatarUrl));
}

function cleanUploadsDir(): void {
  rmSync(TEST_UPLOADS_DIR, { recursive: true, force: true });
}

beforeEach(async () => {
  await prisma.user.deleteMany();
  cleanUploadsDir();
});

afterAll(() => {
  cleanUploadsDir();
});

describe("PATCH /api/users/me", () => {
  it("updates name, bio and skills and stores skills comma-separated", async () => {
    const { agent, user } = await registerAgent();

    const response = await agent
      .patch("/api/users/me")
      .send({
        name: "Novo Nome",
        bio: "  Sou desenvolvedor.  ",
        skills: ["Node.js", "TypeScript", "node.js"],
      })
      .expect(200);

    expect(response.body.user).toMatchObject({
      id: user.id,
      name: "Novo Nome",
      bio: "Sou desenvolvedor.",
      skills: ["Node.js", "TypeScript"],
    });

    const stored = await prisma.user.findUnique({ where: { id: user.id } });
    expect(stored?.bio).toBe("Sou desenvolvedor.");
    expect(stored?.skills).toBe("Node.js, TypeScript");
  });

  it("clears bio and skills when empty values are sent", async () => {
    const { agent } = await registerAgent();

    await agent
      .patch("/api/users/me")
      .send({ name: "Teste da Silva", bio: "Algo sobre mim", skills: ["CSS"] })
      .expect(200);

    const response = await agent
      .patch("/api/users/me")
      .send({ name: "Teste da Silva", bio: "", skills: [] })
      .expect(200);

    expect(response.body.user.bio).toBeNull();
    expect(response.body.user.skills).toEqual([]);
  });

  it("rejects requests without a session", async () => {
    const response = await request(app)
      .patch("/api/users/me")
      .send({ name: "Sem Sessão" })
      .expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("returns field errors for invalid data", async () => {
    const { agent } = await registerAgent();

    const response = await agent
      .patch("/api/users/me")
      .send({ name: "A", bio: "x".repeat(501) })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.fields).toHaveProperty("name");
    expect(response.body.error.fields).toHaveProperty("bio");
  });
});

describe("GET /api/users/:id", () => {
  it("returns the public profile without the email", async () => {
    const { agent, user } = await registerAgent();

    await agent
      .patch("/api/users/me")
      .send({ name: "Perfil Público", bio: "Bio pública", skills: ["React", "Node.js"] })
      .expect(200);

    const response = await request(app).get(`/api/users/${user.id}`).expect(200);

    expect(response.body.user).toMatchObject({
      id: user.id,
      name: "Perfil Público",
      bio: "Bio pública",
      skills: ["React", "Node.js"],
    });
    expect(response.body.user).not.toHaveProperty("email");
  });

  it("returns 404 for an unknown user", async () => {
    const response = await request(app).get("/api/users/id-inexistente").expect(404);

    expect(response.body.error.code).toBe("USER_NOT_FOUND");
  });
});

describe("avatar upload", () => {
  it("stores a valid image, serves it and replaces the previous file", async () => {
    const { agent } = await registerAgent();

    const first = await agent
      .post("/api/users/me/avatar")
      .set("Content-Type", "image/png")
      .send(TINY_PNG)
      .expect(200);

    const firstUrl = first.body.user.avatarUrl as string;
    expect(firstUrl.startsWith(AVATAR_URL_PREFIX)).toBe(true);

    const firstFile = avatarFilePath(firstUrl);
    expect(existsSync(firstFile)).toBe(true);

    const second = await agent
      .post("/api/users/me/avatar")
      .set("Content-Type", "image/png")
      .send(TINY_PNG)
      .expect(200);

    const secondUrl = second.body.user.avatarUrl as string;
    expect(secondUrl.startsWith(AVATAR_URL_PREFIX)).toBe(true);
    expect(secondUrl).not.toBe(firstUrl);
    expect(existsSync(firstFile)).toBe(false);
    expect(existsSync(avatarFilePath(secondUrl))).toBe(true);

    await request(app).get(secondUrl).expect(200).expect("Content-Type", /image\/png/);
  });

  it("rejects non-image bytes declared as an image", async () => {
    const { agent } = await registerAgent();

    const response = await agent
      .post("/api/users/me/avatar")
      .set("Content-Type", "image/png")
      .send(Buffer.from("definitely not an image"))
      .expect(400);

    expect(response.body.error.code).toBe("INVALID_IMAGE");
  });

  it("rejects an unsupported content type", async () => {
    const { agent } = await registerAgent();

    const response = await agent
      .post("/api/users/me/avatar")
      .set("Content-Type", "text/plain")
      .send("hello")
      .expect(415);

    expect(response.body.error.code).toBe("UNSUPPORTED_MEDIA_TYPE");
  });

  it("rejects an image larger than 2 MB", async () => {
    const { agent } = await registerAgent();

    const response = await agent
      .post("/api/users/me/avatar")
      .set("Content-Type", "image/png")
      .send(Buffer.alloc(2 * 1024 * 1024 + 1))
      .expect(413);

    expect(response.body.error.code).toBe("IMAGE_TOO_LARGE");
  });

  it("rejects an empty image", async () => {
    const { agent } = await registerAgent();

    const response = await agent
      .post("/api/users/me/avatar")
      .set("Content-Type", "image/png")
      .send(Buffer.alloc(0))
      .expect(400);

    expect(response.body.error.code).toBe("INVALID_IMAGE");
  });

  it("removes the avatar and its file on delete", async () => {
    const { agent } = await registerAgent();

    const uploaded = await agent
      .post("/api/users/me/avatar")
      .set("Content-Type", "image/png")
      .send(TINY_PNG)
      .expect(200);

    const filePath = avatarFilePath(uploaded.body.user.avatarUrl as string);

    const response = await agent.delete("/api/users/me/avatar").expect(200);

    expect(response.body.user.avatarUrl).toBeNull();
    expect(existsSync(filePath)).toBe(false);
  });
});

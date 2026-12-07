// Made by Hexo
import "dotenv/config";
import argon2 from "argon2";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "fastwork123";

const demoAccounts = [
  {
    name: "Ana Souza",
    email: "ana@fastwork.dev",
    role: "USER",
    bio: "Empresária e cliente de projetos digitais.",
    skills: null,
    balanceCents: 500_000,
  },
  {
    name: "Bruno Lima",
    email: "bruno@fastwork.dev",
    role: "USER",
    bio: "Desenvolvedor full stack focado em aplicações web.",
    skills: "React, TypeScript, Node.js",
    balanceCents: 0,
  },
  {
    name: "Equipe Fastwork",
    email: "admin@fastwork.dev",
    role: "ADMIN",
    bio: null,
    skills: null,
    balanceCents: 0,
  },
] as const;

/** Creates demo accounts and wallets for local development. */
async function main() {
  const passwordHash = await argon2.hash(DEMO_PASSWORD);

  for (const account of demoAccounts) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        role: account.role,
        bio: account.bio,
        skills: account.skills,
        passwordHash,
      },
      create: {
        name: account.name,
        email: account.email,
        passwordHash,
        role: account.role,
        bio: account.bio,
        skills: account.skills,
      },
    });

    await prisma.wallet.upsert({
      where: { userId: user.id },
      update: { balanceCents: account.balanceCents },
      create: { userId: user.id, balanceCents: account.balanceCents },
    });
  }

  console.log("Seed completed. Demo password:", DEMO_PASSWORD);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

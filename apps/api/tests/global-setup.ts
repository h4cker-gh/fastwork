// Made by Hexo
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TEST_DATABASE_PATH, TEST_DATABASE_URL, TEST_UPLOADS_DIR } from "./test-env.js";

const apiDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Recreates the isolated test database before the suite runs. */
export default function setup() {
  rmSync(TEST_DATABASE_PATH, { force: true });

  execSync("npx prisma migrate deploy", {
    cwd: apiDirectory,
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "inherit",
  });

  return function teardown() {
    rmSync(TEST_UPLOADS_DIR, { recursive: true, force: true });
  };
}

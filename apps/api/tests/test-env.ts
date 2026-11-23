// Made by Hexo
import path from "node:path";
import { fileURLToPath } from "node:url";

const testsDirectory = path.dirname(fileURLToPath(import.meta.url));
const apiDirectory = path.resolve(testsDirectory, "..");

export const TEST_DATABASE_PATH = path.join(apiDirectory, "prisma", "test.db");
export const TEST_DATABASE_URL = `file:${TEST_DATABASE_PATH}`;
export const TEST_JWT_SECRET = "test-secret-with-at-least-32-characters";
export const TEST_UPLOADS_DIR = path.join(testsDirectory, ".tmp-uploads");

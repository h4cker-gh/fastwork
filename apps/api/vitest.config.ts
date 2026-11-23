// Made by Hexo
import { defineConfig } from "vitest/config";
import { TEST_DATABASE_URL, TEST_JWT_SECRET, TEST_UPLOADS_DIR } from "./tests/test-env.js";

export default defineConfig({
  test: {
    environment: "node",
    fileParallelism: false,
    globalSetup: ["./tests/global-setup.ts"],
    env: {
      NODE_ENV: "test",
      DATABASE_URL: TEST_DATABASE_URL,
      JWT_SECRET: TEST_JWT_SECRET,
      UPLOADS_DIR: TEST_UPLOADS_DIR,
    },
  },
});

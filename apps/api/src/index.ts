// Made by Hexo
import { createApp } from "./app";
import { env } from "./config/env";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Fastwork API listening on http://localhost:${env.PORT}`);
});

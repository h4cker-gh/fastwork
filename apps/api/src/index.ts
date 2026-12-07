// Made by Hexo
import { createApp } from "./app";
import { env } from "./config/env";
import { finalizeOverdueContracts } from "./modules/contracts/contracts.service";

const AUTO_APPROVE_INTERVAL_MS = 60_000;

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Fastwork API listening on http://localhost:${env.PORT}`);
});

/** Semi-automatic completion: approves deliveries after the client's review window. */
function runAutoApproval() {
  void finalizeOverdueContracts().catch((error) => {
    console.error("Falha no processo de aprovação automática.", error);
  });
}

runAutoApproval();
setInterval(runAutoApproval, AUTO_APPROVE_INTERVAL_MS).unref();

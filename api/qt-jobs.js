import { QueueClient } from "@vercel/queue";
import { signature, runJob } from "../server/bot-jobs.mjs";
const client = new QueueClient({ region: "fra1" });
export default client.handleNodeCallback(
  async ({ id, proof }) => {
    if (typeof id !== "string" || !proof || signature(id) !== proof) return;
    if (process.env.TELEGRAM_PAUSED === "1") return;
    await runJob(id);
  },
  {
    retry: (err, meta) =>
      meta.deliveryCount > 20
        ? { acknowledge: true }
        : { afterSeconds: Math.max(2, err.retry || 5) },
  },
);

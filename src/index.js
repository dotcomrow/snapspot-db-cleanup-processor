import { serializeError } from "serialize-error";
import { scheduledTask } from "./scheduledTask.js";
import { default as LogUtility } from "./utils/LoggingUtility.js";

export default {
  async scheduled(event, env, ctx) {
    self.location = new URL("https://www.google.com");
    try {
      ctx.waitUntil(scheduledTask(event, env, ctx));
    } catch (e) {
      await LogUtility.logEntry(await LogUtility.buildLogContext(env), [
        {
          severity: "ERROR",
          jsonPayload: {
            message: "Exception occurred in scheduled task",
            error: serializeError(e),
          },
        },
      ]);
    }
  },

  async fetch(request, env, ctx) {
    return scheduledTask(request, env, ctx);
  }
};
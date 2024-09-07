import { serializeError } from "serialize-error";
import { default as LogUtility } from "./utils/LoggingUtility.js";

export async function scheduledTask(event, env, ctx) {
  console.log("Scheduled Task executed");
}
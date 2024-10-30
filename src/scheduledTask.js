import { serializeError } from "serialize-error";
import { default as LogUtility } from "./utils/LoggingUtility.js";
import { GCPBigquery } from "npm-gcp-bigquery";
import { GCPAccessToken } from "npm-gcp-token";

export async function scheduledTask(event, env, ctx) {
  var bigquery_token = await new GCPAccessToken(
    env.GCP_BIGQUERY_CREDENTIALS
  ).getAccessToken("https://www.googleapis.com/auth/bigquery");

  LogUtility.logEntry(await LogUtility.buildLogContext(env), [
    {
      severity: "INFO",
      jsonPayload: {
        message: "Scheduled task started",
      },
    },
  ]);
  var res = await GCPBigquery.query(
    env.GCP_BIGQUERY_PROJECT_ID,
    bigquery_token.access_token,
    `select * from ${env.PULSE_DATASET}.cleanup_sql_configurations`
  );
  console.log(res);
  for (var record of res) {
    try {
      var res = await env[namespace].prepare(cleanup_sql).run();
      await LogUtility.logEntry(await LogUtility.buildLogContext(env), [
        {
          severity: "INFO",
          jsonPayload: {
            message: "Cleanup SQL executed successfully",
            result: record,
          },
        },
      ]);
    } catch (e) {
      await LogUtility.logEntry(await LogUtility.buildLogContext(env), [
        {
          severity: "ERROR",
          jsonPayload: {
            message: "Exception occurred processing namespace",
            namespace: namespace,
            error: serializeError(e),
          },
        },
      ]);
    }
  }
}

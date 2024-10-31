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
    env.PULSE_DATABASE_PROJECT_ID,
    bigquery_token.access_token,
    `select * from ${env.PULSE_DATASET}.cleanup_sql_configurations`
  );
  for (var record of res) {
    try {
      var res = {};
      if (record.type == "D1") {
        res = await env[record.namespace].prepare(record.cleanup_sql).run();
      }

      if (record.type == "Bigquery") {
        res = await GCPBigquery.query(
          env.PULSE_DATABASE_PROJECT_ID,
          bigquery_token.access_token,
          record.cleanup_sql
        );
      }
      await LogUtility.logEntry(await LogUtility.buildLogContext(env), [
        {
          severity: "INFO",
          jsonPayload: {
            message: "Cleanup SQL executed successfully",
            record: record,
            result: res,
          },
        },
      ]);
    } catch (e) {
      await LogUtility.logEntry(await LogUtility.buildLogContext(env), [
        {
          severity: "ERROR",
          jsonPayload: {
            message: "Exception occurred processing namespace",
            error: serializeError(e),
            record: record,
          },
        },
      ]);
    }
  }
}

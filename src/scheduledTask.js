import { serializeError } from "serialize-error";
import { default as LogUtility } from "./utils/LoggingUtility.js";

export async function scheduledTask(event, env, ctx) {
  LogUtility.logEntry(await LogUtility.buildLogContext(env), [
    {
      severity: "INFO",
      jsonPayload: {
        message: "Scheduled task started",
      },
    },
  ]);
  var namespaces = new String(await env.SETTINGS.get("NAMESPACES")).split(",");
  for (var namespace of namespaces) {
    try {
      var tables = new String(await env.SETTINGS.get(namespace + "_TABLES")).split(",");
      for (var table of tables) {
        var cleanup_sql = await env.SETTINGS.get(
          namespace + "_" + table + "_CLEANUP_SQL"
        );
        try {
          var res = await env[namespace].prepare(cleanup_sql).run();
          await LogUtility.logEntry(await LogUtility.buildLogContext(env), [
            {
              severity: "INFO",
              jsonPayload: {
                message: "Cleanup SQL executed successfully",
                namespace: namespace,
                table: table,
                cleanup_sql: cleanup_sql,
                result: res,
              },
            },
          ]);
        } catch (e) {
          await LogUtility.logEntry(await LogUtility.buildLogContext(env), [
            {
              severity: "ERROR",
              jsonPayload: {
                message: "Exception occurred executing cleanup SQL",
                namespace: namespace,
                table: table,
                cleanup_sql: cleanup_sql,
                error: serializeError(e),
              },
            },
          ]);
        }
      }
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

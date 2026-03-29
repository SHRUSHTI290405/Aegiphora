import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import Fastify from "fastify";
import { z } from "zod";
import { authPlugin } from "./plugins/auth.js";
import { env } from "./config/env.js";
import { queryAiAssistant } from "./integrations/ai-service.js";
import { analyzeDatabaseConnection, databaseLiveSession } from "./services/database-intelligence.js";
import { dataStore } from "./services/data-store.js";
import { writeAuditLog } from "./services/audit.js";
import { startTelemetrySimulator } from "./simulators/telemetry-simulator.js";

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true, credentials: true });
  await app.register(websocket);
  await app.register(authPlugin);

  app.get("/health", async () => ({ status: "ok", service: "api-gateway" }));

  app.get("/api/dashboard/snapshot", async (request) => {
    app.requireRole(request, ["viewer", "analyst", "admin"]);
    return dataStore.getSnapshot();
  });

  app.get("/api/incidents/:incidentId", async (request) => {
    app.requireRole(request, ["viewer", "analyst", "admin"]);
    const params = z.object({ incidentId: z.string() }).parse(request.params);
    return dataStore.getIncident(params.incidentId);
  });

  app.post("/api/incidents/:incidentId/respond", async (request) => {
    app.requireRole(request, ["analyst", "admin"]);
    const params = z.object({ incidentId: z.string() }).parse(request.params);
    const body = z.object({ action: z.enum(["isolate-endpoint", "disable-account", "block-indicator", "start-hunt"]) }).parse(request.body);
    const result = dataStore.respondToIncident(params.incidentId, body.action);
    writeAuditLog(app.log, "incident.respond", { incidentId: params.incidentId, action: body.action, actor: request.auth.sub });
    return result;
  });

  app.post("/api/incidents/:incidentId/workflow", async (request) => {
    app.requireRole(request, ["analyst", "admin"]);
    const params = z.object({ incidentId: z.string() }).parse(request.params);
    const body = z.object({ action: z.enum(["triage", "assign", "escalate"]) }).parse(request.body);
    const result = dataStore.runAlertWorkflow(params.incidentId, body.action);
    writeAuditLog(app.log, "incident.workflow", { incidentId: params.incidentId, action: body.action, actor: request.auth.sub });
    return result;
  });

  app.post("/api/endpoints/:endpointId/action", async (request) => {
    app.requireRole(request, ["analyst", "admin"]);
    const params = z.object({ endpointId: z.string() }).parse(request.params);
    const body = z.object({ action: z.enum(["isolate", "scan"]) }).parse(request.body);
    const result = dataStore.performEndpointAction(params.endpointId, body.action);
    writeAuditLog(app.log, "endpoint.action", { endpointId: params.endpointId, action: body.action, actor: request.auth.sub });
    return result;
  });

  app.post("/api/assistant/query", async (request) => {
    app.requireRole(request, ["viewer", "analyst", "admin"]);
    const body = z.object({
      prompt: z.string().min(1),
      history: z.array(z.object({
        id: z.string(),
        role: z.enum(["user", "assistant"]),
        text: z.string(),
        createdAt: z.string()
      })).default([])
    }).parse(request.body);

    const snapshot = dataStore.getSnapshot();
    const incident = snapshot.incidents[0];
    const response = await queryAiAssistant(body.prompt, body.history, snapshot, incident);
    writeAuditLog(app.log, "assistant.query", { actor: request.auth.sub, prompt: body.prompt });
    return response;
  });

  app.get("/api/reports/export", async (request) => {
    app.requireRole(request, ["analyst", "admin"]);
    return {
      status: "ready",
      formats: ["pdf", "csv"],
      generatedAt: new Date().toISOString()
    };
  });

  app.get("/api/threat-intel/lookup", async (request) => {
    app.requireRole(request, ["viewer", "analyst", "admin"]);
    const query = z.object({ indicator: z.string().optional() }).parse(request.query);
    const threatIntel = dataStore.getSnapshot().threatIntel;
    return {
      results: query.indicator ? threatIntel.filter((item) => item.indicator.includes(query.indicator!)) : threatIntel
    };
  });

  app.post("/api/database/connect", async (request, reply) => {
    app.requireRole(request, ["admin"]);
    const payload = z.object({
      type: z.enum(["mysql", "postgresql", "sqlserver"]),
      host: z.string().min(1),
      port: z.number().int().positive(),
      database: z.string().min(1),
      username: z.string().min(1),
      password: z.string()
    }).parse(request.body);

    try {
      const report = await analyzeDatabaseConnection(payload);
      writeAuditLog(app.log, "database.connect", { database: payload.database, type: payload.type, actor: request.auth.sub, host: payload.host });
      return report;
    } catch (error) {
      request.log.error({ error, database: payload.database }, "database-connect-failed");
      return reply.status(500).send({
        message: error instanceof Error ? error.message : "Unable to connect to database"
      });
    }
  });

  app.get("/api/database/status", async (request) => {
    app.requireRole(request, ["admin"]);
    return databaseLiveSession.getStatus();
  });

  app.get("/api/database/report", async (request) => {
    app.requireRole(request, ["admin"]);
    return databaseLiveSession.getReport() ?? {
      connected: false,
      engine: null,
      database: null,
      tables: [],
      insights: [],
      summary: "No active database session."
    };
  });

  app.post("/api/database/disconnect", async (request) => {
    app.requireRole(request, ["admin"]);
    await databaseLiveSession.disconnect();
    writeAuditLog(app.log, "database.disconnect", { actor: request.auth.sub });
    return { disconnected: true };
  });

  app.get("/ws/telemetry", { websocket: true }, (socket) => {
    const unsubscribe = dataStore.subscribe((snapshot) => {
      socket.send(JSON.stringify(snapshot));
    });

    socket.on("close", () => unsubscribe());
  });

  startTelemetrySimulator(app);

  app.addHook("onReady", async () => {
    app.log.info({ port: env.PORT }, "aegiphora-api-ready");
  });

  return app;
}

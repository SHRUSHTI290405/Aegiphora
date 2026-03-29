import type { FastifyInstance } from "fastify";
import { dataStore } from "../services/data-store.js";
import { writeAuditLog } from "../services/audit.js";

export function startTelemetrySimulator(app: FastifyInstance) {
  const timer = setInterval(() => {
    dataStore.mutateTelemetryTick();
    writeAuditLog(app.log, "telemetry.tick", { source: "simulator" });
  }, 5000);

  app.addHook("onClose", async () => {
    clearInterval(timer);
  });
}


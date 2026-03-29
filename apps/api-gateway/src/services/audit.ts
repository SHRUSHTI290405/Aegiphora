import type { FastifyBaseLogger } from "fastify";

export function writeAuditLog(logger: FastifyBaseLogger, event: string, detail: Record<string, unknown>) {
  logger.info({ audit: true, event, detail }, "audit-event");
}


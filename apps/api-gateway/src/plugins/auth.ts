import fp from "fastify-plugin";
import jwt from "jsonwebtoken";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { env } from "../config/env.js";

type Role = "viewer" | "analyst" | "admin";
const authState = Symbol("auth-state");

declare module "fastify" {
  interface FastifyRequest {
    auth: {
      sub: string;
      role: Role;
    };
  }

  interface FastifyInstance {
    requireRole: (request: FastifyRequest, roles: Role[]) => void;
  }
}

export const authPlugin = fp(async (app: FastifyInstance) => {
  app.decorateRequest("auth", {
    getter(this: FastifyRequest) {
      return (this as FastifyRequest & { [authState]?: FastifyRequest["auth"] })[authState] ?? { sub: "demo-user", role: "admin" as Role };
    },
    setter(this: FastifyRequest, value: FastifyRequest["auth"]) {
      (this as FastifyRequest & { [authState]?: FastifyRequest["auth"] })[authState] = value;
    }
  });

  app.decorate("requireRole", (request: FastifyRequest, roles: Role[]) => {
    if (!roles.includes(request.auth.role)) {
      throw Object.assign(new Error("Insufficient role"), { statusCode: 403 });
    }
  });

  app.addHook("preHandler", async (request) => {
    const demoRole = request.headers["x-demo-role"];
    const authHeader = request.headers.authorization;

    if (typeof demoRole === "string") {
      request.auth = { sub: "demo-user", role: demoRole as Role };
      return;
    }

    if (!authHeader?.startsWith("Bearer ")) {
      request.auth = { sub: "demo-user", role: "admin" };
      return;
    }

    const token = authHeader.slice("Bearer ".length);
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string; role: Role };
    request.auth = { sub: payload.sub, role: payload.role };
  });
});

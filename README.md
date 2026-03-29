# Aegiphora

Aegiphora is a production-grade SaaS reference implementation for autonomous cyber defense and enterprise intelligence. The platform combines a Next.js security operations console, a Fastify API gateway, and a FastAPI AI service to deliver endpoint security, network intelligence, identity protection, threat intelligence, AI-assisted response, database-connected analysis, and autonomous business intelligence agents.

## Architecture

- `apps/web`: Next.js App Router frontend with Tailwind, ShadCN-inspired UI primitives, Framer Motion, and Recharts visualizations.
- `apps/api-gateway`: Fastify service exposing REST and WebSocket APIs, RBAC-aware workflows, simulation pipelines, and SOAR response actions.
- `apps/ai-service`: FastAPI service for incident summarization, natural-language analytics, remediation guidance, and vector-search orchestration.
- `packages/shared`: Shared TypeScript contracts and seed data shapes.
- `infra`: Docker Compose, Kubernetes manifests, and datastore bootstrapping.

## Intelligence Agents Layer

- Spend Intelligence Agents: duplicate vendor payments, spend waste, and procurement anomalies.
- SLA & Penalty Prevention Agents: breach prediction, escalation, and workflow protection.
- Resource Optimization Agents: utilization analysis, consolidation, and security-waste correlation.
- Financial Operations Agents: reconciliation drift, variance root cause, and fraud-linked billing spikes.
- Database Intelligence: live connection workflow for MySQL-first discovery, table inspection, and data-driven insights.

## Core Flow

1. Telemetry enters the platform through the simulated ingestion layer or external APIs.
2. Events stream to Kafka topics.
3. Detection and correlation services build incidents and storyline graphs.
4. The AI service generates explanations, remediation, and analytic answers.
5. The risk engine updates severity scores and publishes live events.
6. The UI subscribes through WebSockets and renders real-time operational views.

## Local Development

```bash
npm install
npm run dev:web
npm run dev:api
python -m venv .venv
.venv\Scripts\activate
pip install -r apps/ai-service/requirements.txt
uvicorn app.main:app --reload --app-dir apps/ai-service
```

Copy `.env.example` files in each service before running.

# Aegiphora Architecture

## Platform Domains

- Endpoint Security: host inventory, posture, remote response actions.
- Network Intelligence: communication graphing, anomaly overlays, east-west movement analysis.
- Identity Protection: risky users, login anomalies, privilege drift, OAuth telemetry.
- Threat Intelligence: IOC lookup, malware context, campaign enrichment.
- GenAI Reasoning: incident explanation, remediation guidance, natural-language analytics.
- Autonomous Response: SOAR playbooks driven from correlation and risk.
- Intelligence Agents Layer: spend intelligence, SLA prevention, resource optimization, FinOps AI, and database intelligence.

## Service Boundaries

- Next.js frontend consumes REST and WebSocket APIs from the gateway.
- Fastify API gateway handles auth, RBAC, live telemetry, orchestration, exports, and action dispatch.
- FastAPI AI service provides summarization and question-answering, with adapters for OpenAI, Gemini, Pinecone, and Weaviate.
- PostgreSQL stores case records and audit trail.
- ClickHouse stores high-volume telemetry.
- Neo4j stores storyline and relationship graphs.
- Redis supports caching and session acceleration.
- S3 or MinIO stores report artifacts and uploaded evidence.
- Kafka distributes telemetry and action events between ingestion, detection, and correlation services.
- A secure database connectivity workflow allows customer systems to be profiled and analyzed, starting with MySQL support.

## Operational Flow

1. A telemetry source publishes security events to Kafka.
2. Detection logic scores signals and produces alerts.
3. Correlation logic enriches alerts with user, host, and network context.
4. Risk scoring updates severity and pushes the latest snapshot.
5. The AI service explains the incident and recommends remediation.
6. SOAR actions trigger containment playbooks and emit audit logs.
7. Intelligence agents correlate cyber, operational, financial, and database-driven signals into deeper insights.
8. Analysts monitor the live dashboards through REST and WebSocket streams.

import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  HOST: z.string().default("0.0.0.0"),
  JWT_SECRET: z.string().default("change-me"),
  AI_SERVICE_URL: z.string().default("http://localhost:8000"),
  OPENAI_API_KEY: z.string().optional(),
  KAFKA_BROKERS: z.string().default("localhost:9092"),
  POSTGRES_URL: z.string().default("postgresql://aegiphora:aegiphora@localhost:5432/aegiphora"),
  CLICKHOUSE_URL: z.string().default("http://localhost:8123"),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  NEO4J_URL: z.string().default("neo4j://localhost:7687"),
  S3_ENDPOINT: z.string().default("http://localhost:9000"),
  S3_ACCESS_KEY: z.string().default("minioadmin"),
  S3_SECRET_KEY: z.string().default("minioadmin")
});

export const env = envSchema.parse(process.env);


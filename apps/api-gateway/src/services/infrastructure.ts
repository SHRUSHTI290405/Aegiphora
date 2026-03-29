import { S3Client } from "@aws-sdk/client-s3";
import { createClient as createClickHouseClient } from "@clickhouse/client";
import { Kafka } from "kafkajs";
import neo4j from "neo4j-driver";
import { Pool } from "pg";
import Redis from "ioredis";
import { env } from "../config/env.js";

const RedisClient: new (url: string, options?: Record<string, unknown>) => any = Redis as unknown as new (
  url: string,
  options?: Record<string, unknown>
) => any;

export const infrastructure = {
  postgres: new Pool({ connectionString: env.POSTGRES_URL }),
  clickhouse: createClickHouseClient({ url: env.CLICKHOUSE_URL }),
  redis: new RedisClient(env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 }),
  neo4j: neo4j.driver(env.NEO4J_URL, neo4j.auth.basic("neo4j", "aegiphora")),
  s3: new S3Client({
    region: "us-east-1",
    endpoint: env.S3_ENDPOINT,
    forcePathStyle: true,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY,
      secretAccessKey: env.S3_SECRET_KEY
    }
  }),
  kafka: new Kafka({
    clientId: "aegiphora-api-gateway",
    brokers: env.KAFKA_BROKERS.split(",")
  })
};

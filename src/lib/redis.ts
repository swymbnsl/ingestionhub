import Redis from "ioredis";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

function createRedisClient(): Redis {
  const url = process.env.REDIS_URL || "redis://localhost:6379";
  
  // Detect if using Upstash (TLS) or local Redis
  const isUpstash = url.startsWith("rediss://");
  
  const client = new Redis(url, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    // Upstash requires TLS
    ...(isUpstash && {
      tls: {},
      connectTimeout: 10000,
    }),
  });

  client.on("error", (err) => {
    console.error("Redis client error:", err);
  });

  client.on("connect", () => {
    console.log(`[Redis] Connected to ${isUpstash ? "Upstash" : "local"} Redis`);
  });

  return client;
}

export const redis =
  globalForRedis.redis ?? createRedisClient();

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;

export default redis;

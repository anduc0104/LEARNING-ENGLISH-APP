import Redis from "ioredis";
import { env } from "../config/env";

let redisClient: Redis | null = null;

try {
  redisClient = new Redis({
    host: env.redis.host,
    port: env.redis.port,
    maxRetriesPerRequest: 1,
    retryStrategy(times) {
      if (times > 3) {
        console.warn("[Redis] Connection failed after 3 retries. Running without Redis cache.");
        return null; // Stop retrying
      }
      return 5000; // Retry after 5s
    }
  });

  redisClient.on("error", (err) => {
    console.warn("[Redis] Client Error:", err.message);
  });

  redisClient.on("connect", () => {
    console.log(`[Redis] Connected to Redis server at ${env.redis.host}:${env.redis.port}`);
  });
} catch (error) {
  console.warn("[Redis] Failed to initialize Redis client:", error);
}

/**
 * Get a value from the cache
 */
export async function getCache(key: string): Promise<string | null> {
  if (!redisClient) return null;
  try {
    return await redisClient.get(key);
  } catch (err) {
    console.warn(`[Redis] Failed to GET key "${key}":`, err);
    return null;
  }
}

/**
 * Set a value in the cache with an optional TTL (Time to Live) in seconds.
 * Defaults to 24 hours (86400 seconds) if not specified.
 */
export async function setCache(key: string, value: string, ttlSeconds: number = 86400): Promise<void> {
  if (!redisClient) return;
  try {
    await redisClient.set(key, value, "EX", ttlSeconds);
  } catch (err) {
    console.warn(`[Redis] Failed to SET key "${key}":`, err);
  }
}

export { redisClient };

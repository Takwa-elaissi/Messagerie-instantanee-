import { createClient } from 'redis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export function createRedisClient() {
  return createClient({ url: REDIS_URL });
}

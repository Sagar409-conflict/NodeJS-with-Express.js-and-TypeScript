import Redis from 'ioredis';
import redisConfig from '../config/redis';

// Normal Redis client for caching
const cacheClient = redisConfig;

// Separate Redis clients for pub/sub (only if Redis is enabled)
const subscriberClient =
  process.env.ENABLE_REDIS === 'true'
    ? new Redis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        lazyConnect: true,
      })
    : null;

const publisherClient =
  process.env.ENABLE_REDIS === 'true'
    ? new Redis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        lazyConnect: true,
      })
    : null;

// Caching functions with fallback
export async function setCache(key: string, value: string, ttl = 60): Promise<void> {
  if (!cacheClient) {
    console.warn('Redis not available, skipping cache set');
    return;
  }
  try {
    await cacheClient.set(key, value, 'EX', ttl);
  } catch (error) {
    console.warn('Cache set failed:', error);
  }
}

export async function getCache(key: string): Promise<string | null> {
  if (!cacheClient) {
    console.warn('Redis not available, skipping cache get');
    return null;
  }
  try {
    return await cacheClient.get(key);
  } catch (error) {
    console.warn('Cache get failed:', error);
    return null;
  }
}

// Pub/Sub functions with fallback
export function subscribe(channel: string, handler: (message: string) => void): void {
  if (!subscriberClient) {
    console.warn('Redis not available, skipping subscription');
    return;
  }

  subscriberClient.subscribe(channel, (err, count) => {
    if (err) {
      console.error('Subscription error:', err);
      return;
    }
  });

  subscriberClient.on('message', (chan, message) => {
    if (chan === channel) handler(message);
  });
}

export function publish(channel: string, message: string): void {
  if (!publisherClient) {
    console.warn('Redis not available, skipping publish');
    return;
  }

  publisherClient.publish(channel, message).catch((error) => {
    console.warn('Publish failed:', error);
  });
}

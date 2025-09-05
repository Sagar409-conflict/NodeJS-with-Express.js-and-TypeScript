import Redis from 'ioredis';

// Only create Redis connection if Redis is enabled and configured
const redis =
  process.env.ENABLE_REDIS === 'true'
    ? new Redis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        lazyConnect: true, // Only connect when actually used
        maxRetriesPerRequest: 3,
      })
    : null;

// Add event listeners if redis exists
if (redis) {
  redis.on('connect', () => {
    console.log('✅ Redis connected successfully');
  });

  redis.on('error', (error: Error) => {
    console.warn('⚠️ Redis connection error:', error.message);
  });
}

export default redis;

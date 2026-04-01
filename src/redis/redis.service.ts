import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { RedisOptions } from 'ioredis';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  constructor(@Inject(ConfigService) private configService: ConfigService) {}

  getClient(): Redis | null {
    if (!this.client) {
      const url = this.configService.get('redis.url');
      if (!url) return null;
      this.client = new Redis(url, { lazyConnect: true, enableOfflineQueue: false, connectTimeout: 3000, maxRetriesPerRequest: 3, retryStrategy: (t) => t > 2 ? null : Math.min(t * 200, 1000) });
      this.client.on('error', (err) => this.logger.error('Redis error:', err.message));
    }
    return this.client;
  }

  createConnection(overrides?: Partial<RedisOptions>): Redis {
    const url = this.configService.get('redis.url');
    if (!url) throw new Error('REDIS_URL not configured');
    return new Redis(url, { lazyConnect: true, enableOfflineQueue: false, connectTimeout: 3000, maxRetriesPerRequest: null, retryStrategy: (t) => t > 2 ? null : Math.min(t * 500, 2000), ...overrides });
  }

  async onModuleDestroy() { this.client?.disconnect(); }
}

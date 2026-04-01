import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { RedisService } from '../redis/redis.service.js';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);
  private queues: Map<string, Queue> = new Map();
  constructor(@Inject(ConfigService) private cs: ConfigService, @Inject(RedisService) private redis: RedisService) {}

  private getQueue(name: string): Queue | null {
    if (this.queues.has(name)) return this.queues.get(name)!;
    try {
      const conn = this.redis.createConnection({ maxRetriesPerRequest: null });
      const prefix = this.cs.get('redis.bullmqPrefix') || 'saanvi';
      const q = new Queue(name, { connection: conn, prefix, defaultJobOptions: { attempts: 3, removeOnComplete: 100 } });
      this.queues.set(name, q);
      return q;
    } catch (e) { this.logger.error(`Queue ${name} failed:`, e.message); return null; }
  }

  async emit(queueName: string, jobName: string, data: any): Promise<void> {
    const queue = this.getQueue(queueName);
    if (!queue) { this.logger.warn(`Queue ${queueName} unavailable`); return; }
    try { await queue.add(jobName, data); } catch (e) { this.logger.error(`Event ${jobName} failed:`, e.message); }
  }
}

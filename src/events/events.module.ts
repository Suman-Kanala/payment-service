import { Module } from '@nestjs/common';
import { EventsService } from './events.service.js';
import { RedisModule } from '../redis/redis.module.js';
@Module({ imports: [RedisModule], providers: [EventsService], exports: [EventsService] })
export class EventsModule {}

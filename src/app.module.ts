import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import appConfig from './config/app.config.js';
import authConfig from './config/auth.config.js';
import redisConfig from './config/redis.config.js';
import awsConfig from './config/aws.config.js';
import databaseConfig from './config/database.config.js';
import servicesConfig from './config/services.config.js';
import { DatabaseModule } from './database/database.module.js';
import { RedisModule } from './redis/redis.module.js';
import { S3Module } from './s3/s3.module.js';
import { EventsModule } from './events/events.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { UploadModule } from './modules/upload/upload.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, authConfig, redisConfig, awsConfig, databaseConfig, servicesConfig],
      envFilePath: ['.env', '../../.env'],
    }),
    HttpModule.register({ timeout: 10000, maxRedirects: 3 }),
    DatabaseModule, RedisModule, S3Module, EventsModule,
    PaymentsModule, UploadModule,
  ],
})
export class AppModule {}

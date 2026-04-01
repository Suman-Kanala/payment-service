import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/exception.filter.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('PaymentService');
  app.use(helmet());
  app.enableCors({
    origin: [configService.get('app.frontendUrl') || 'http://localhost:3000', 'http://localhost:3000', 'https://saanvicareers.com'],
    credentials: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.setGlobalPrefix('/api');
  const port = configService.get('app.port') || 3004;
  await app.listen(port);
  logger.log(`Payment Service running on port ${port}`);
}
bootstrap().catch(err => { console.error('Startup failed', err); process.exit(1); });

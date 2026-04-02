import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { Payment } from './schemas/payment.schema.js';
import { QrModule } from '../../qr/qr.module.js';
import { EventsModule } from '../../events/events.module.js';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';

@Module({
  imports: [HttpModule, QrModule, EventsModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}

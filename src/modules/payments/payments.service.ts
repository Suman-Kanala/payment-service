import { Injectable, NotFoundException, Logger, NotImplementedException, Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Payment } from './schemas/payment.schema.js';
import { InitiatePaymentDto } from './dto/initiate-payment.dto.js';
import { UploadProofDto } from './dto/upload-proof.dto.js';
import { QrService } from '../../qr/qr.service.js';
import { EventsService } from '../../events/events.service.js';

// TODO: Inject AWS DB repository (DynamoDB / RDS) when AWS DB is configured
@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @Inject(HttpService) private httpService: HttpService,
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(QrService) private qrService: QrService,
    @Inject(EventsService) private eventsService: EventsService,
  ) {}

  private get userServiceUrl() { return this.configService.get('services.userServiceUrl'); }
  private get courseServiceUrl() { return this.configService.get('services.courseServiceUrl'); }

  private async getUser(clerkId: string): Promise<any> {
    try {
      const res = await firstValueFrom(this.httpService.get(`${this.userServiceUrl}/api/users/internal/clerk/${clerkId}`));
      return res.data;
    } catch {
      throw new NotFoundException('User not found. Please ensure you are logged in.');
    }
  }

  private async getCourse(courseId: string): Promise<any> {
    try {
      const res = await firstValueFrom(this.httpService.get(`${this.courseServiceUrl}/api/courses/internal/${courseId}`));
      return res.data;
    } catch {
      throw new NotFoundException('Course not found');
    }
  }

  async initiatePayment(clerkUserId: string, dto: InitiatePaymentDto): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async uploadProof(paymentId: string, dto: UploadProofDto, clerkUserId: string): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async getMyPayments(clerkUserId: string, page = 1, limit = 50): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async getPayment(paymentId: string, clerkUserId: string, userRole: string): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async getAllPayments(page = 1, limit = 50, status?: string): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async verifyPayment(paymentId: string, adminClerkId: string): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async rejectPayment(paymentId: string, reason: string): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }
}

import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Logger, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Payment } from './schemas/payment.schema.js';
import { InitiatePaymentDto } from './dto/initiate-payment.dto.js';
import { UploadProofDto } from './dto/upload-proof.dto.js';
import { QrService } from '../../qr/qr.service.js';
import { EventsService } from '../../events/events.service.js';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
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
    const user = await this.getUser(clerkUserId);
    const course = await this.getCourse(dto.courseId);

    // Check existing pending payment
    const existing = await this.paymentModel.findOne({
      userId: clerkUserId,
      courseId: dto.courseId,
      status: 'pending',
    });

    const payment = existing || await this.paymentModel.create({
      userId: clerkUserId,
      courseId: dto.courseId,
      amount: course.discountPrice || course.price,
      currency: course.currency || 'INR',
      method: 'upi_qr',
      status: 'pending',
      courseTitle: course.title,
      userEmail: user.email,
      userName: user.name,
    });

    const { qrDataUrl, upiLink } = await this.qrService.generateUPIQR({
      upiId: course.upiId,
      name: 'Saanvi Careers',
      amount: course.discountPrice || course.price,
      courseId: dto.courseId,
    });

    this.logger.log(`Payment initiated: ${payment._id} for user ${clerkUserId}`);

    return { paymentId: payment._id, amount: payment.amount, currency: payment.currency, qrDataUrl, upiLink };
  }

  async uploadProof(paymentId: string, dto: UploadProofDto, clerkUserId: string): Promise<any> {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.userId !== clerkUserId) throw new ForbiddenException('Cannot modify this payment');

    payment.proofScreenshot = dto.proofUrl || dto.proofKey || '';
    if (dto.upiTransactionId) payment.upiTransactionId = dto.upiTransactionId;
    await payment.save();

    // Emit event for notification-service
    await this.eventsService.emit('notifications', 'payment.proof.uploaded', {
      userId: clerkUserId,
      paymentId: payment._id,
      courseTitle: payment.courseTitle,
      amount: payment.amount,
      userEmail: payment.userEmail,
    });

    this.logger.log(`Payment proof uploaded: ${paymentId}`);
    return { success: true, paymentId };
  }

  async getMyPayments(clerkUserId: string, page = 1, limit = 50): Promise<any> {
    const skip = (page - 1) * limit;
    const [payments, total] = await Promise.all([
      this.paymentModel.find({ userId: clerkUserId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.paymentModel.countDocuments({ userId: clerkUserId }),
    ]);
    return { payments: payments.map((p) => p.toObject()), total, page, pages: Math.ceil(total / limit) };
  }

  async getPayment(paymentId: string, clerkUserId: string, userRole: string): Promise<any> {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) throw new NotFoundException('Payment not found');
    if (userRole !== 'admin' && payment.userId !== clerkUserId) throw new ForbiddenException('Cannot view this payment');
    return payment.toObject();
  }

  async getAllPayments(page = 1, limit = 50, status?: string): Promise<any> {
    const skip = (page - 1) * limit;
    const filter: any = {};
    if (status) filter.status = status;
    const [payments, total] = await Promise.all([
      this.paymentModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.paymentModel.countDocuments(filter),
    ]);
    return { payments: payments.map((p) => p.toObject()), total, page, pages: Math.ceil(total / limit) };
  }

  async verifyPayment(paymentId: string, adminClerkId: string): Promise<any> {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) throw new NotFoundException('Payment not found');

    payment.status = 'verified';
    payment.verifiedBy = adminClerkId;
    payment.verifiedAt = new Date();
    await payment.save();

    // Emit payment.verified event → progress-service creates enrollment, notification-service sends email
    await this.eventsService.emit('payment-events', 'payment.verified', {
      userId: payment.userId,
      courseId: payment.courseId,
      paymentId: payment._id,
      courseTitle: payment.courseTitle,
      amount: payment.amount,
      userEmail: payment.userEmail,
      userName: payment.userName,
    });

    this.logger.log(`Payment verified: ${paymentId}`);
    return payment.toObject();
  }

  async rejectPayment(paymentId: string, reason: string): Promise<any> {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) throw new NotFoundException('Payment not found');

    payment.status = 'rejected';
    payment.rejectionReason = reason;
    await payment.save();

    // Emit payment.rejected event → notification-service sends rejection email
    await this.eventsService.emit('payment-events', 'payment.rejected', {
      userId: payment.userId,
      courseId: payment.courseId,
      paymentId: payment._id,
      courseTitle: payment.courseTitle,
      reason,
      userEmail: payment.userEmail,
      userName: payment.userName,
    });

    this.logger.log(`Payment rejected: ${paymentId}`);
    return payment.toObject();
  }
}

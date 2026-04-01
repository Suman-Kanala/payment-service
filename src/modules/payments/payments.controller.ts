import { Controller, Get, Post, Param, Body, Query, UseGuards, BadRequestException, Inject } from '@nestjs/common';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { AuthId } from '../../common/decorators/auth-id.decorator.js';
import { DbUser } from '../../common/decorators/db-user.decorator.js';
import { PaymentsService } from './payments.service.js';
import { InitiatePaymentDto } from './dto/initiate-payment.dto.js';
import { UploadProofDto } from './dto/upload-proof.dto.js';

@Controller('payments')
export class PaymentsController {
  constructor(@Inject(PaymentsService) private paymentsService: PaymentsService) {}

  @Post('initiate')
  @UseGuards(ClerkAuthGuard)
  async initiate(@AuthId() userId: string, @Body() dto: InitiatePaymentDto) {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.paymentsService.initiatePayment(userId, dto);
  }

  @Post(':paymentId/proof')
  @UseGuards(ClerkAuthGuard)
  async uploadProof(@Param('paymentId') paymentId: string, @Body() dto: UploadProofDto, @AuthId() userId: string) {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.paymentsService.uploadProof(paymentId, dto, userId);
  }

  @Get('my')
  @UseGuards(ClerkAuthGuard)
  async getMyPayments(@AuthId() userId: string, @Query('page') page = '1', @Query('limit') limit = '50') {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.paymentsService.getMyPayments(userId, parseInt(page), parseInt(limit));
  }

  @Get(':paymentId')
  @UseGuards(ClerkAuthGuard)
  async getPayment(@Param('paymentId') paymentId: string, @AuthId() userId: string, @DbUser() dbUser: any) {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.paymentsService.getPayment(paymentId, userId, dbUser?.role || 'user');
  }

  // Admin routes
  @Get()
  @UseGuards(ClerkAuthGuard, RolesGuard)
  @Roles('admin')
  async getAllPayments(@Query('page') page = '1', @Query('limit') limit = '50', @Query('status') status?: string) {
    return this.paymentsService.getAllPayments(parseInt(page), parseInt(limit), status);
  }

  @Post(':paymentId/verify')
  @UseGuards(ClerkAuthGuard, RolesGuard)
  @Roles('admin')
  async verifyPayment(@Param('paymentId') paymentId: string, @AuthId() adminId: string) {
    return this.paymentsService.verifyPayment(paymentId, adminId);
  }

  @Post(':paymentId/reject')
  @UseGuards(ClerkAuthGuard, RolesGuard)
  @Roles('admin')
  async rejectPayment(@Param('paymentId') paymentId: string, @Body('reason') reason: string) {
    return this.paymentsService.rejectPayment(paymentId, reason || 'Rejected by admin');
  }
}

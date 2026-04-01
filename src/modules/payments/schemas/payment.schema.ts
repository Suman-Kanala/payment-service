import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Payment extends Document {
  @Prop({ required: true, type: String, index: true }) userId: string; // Clerk user_xxx ID
  @Prop({ required: true, type: String, index: true }) courseId: string; // MongoDB course _id as string
  @Prop({ required: true, type: Number }) amount: number;
  @Prop({ default: 'INR', type: String }) currency: string;
  @Prop({ default: 'upi_qr', type: String }) method: string;
  @Prop({ default: '', type: String }) upiTransactionId: string;
  @Prop({ default: '', type: String }) proofScreenshot: string;
  @Prop({ type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending', index: true }) status: string;
  @Prop({ type: String }) verifiedBy?: string;
  @Prop({ type: Date }) verifiedAt?: Date;
  @Prop({ default: '', type: String }) rejectionReason: string;
  // Denormalized data for display (avoids cross-service calls on read)
  @Prop({ default: '', type: String }) courseTitle: string;
  @Prop({ default: '', type: String }) userEmail: string;
  @Prop({ default: '', type: String }) userName: string;
  createdAt: Date;
  updatedAt: Date;
}
export const PaymentSchema = SchemaFactory.createForClass(Payment);
PaymentSchema.index({ userId: 1, courseId: 1, status: 1 });
PaymentSchema.index({ status: 1, createdAt: -1 });

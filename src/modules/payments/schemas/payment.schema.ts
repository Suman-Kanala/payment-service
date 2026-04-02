// TODO: Replace with AWS DB adapter (e.g. DynamoDB DocumentClient or RDS TypeORM entity)
export interface Payment {
  _id?: string;
  userId: string;
  courseId: string;
  amount: number;
  currency: string;
  method: string;
  upiTransactionId: string;
  proofScreenshot: string;
  status: 'pending' | 'verified' | 'rejected';
  verifiedBy?: string;
  verifiedAt?: Date;
  rejectionReason: string;
  courseTitle: string;
  userEmail: string;
  userName: string;
  createdAt?: Date;
  updatedAt?: Date;
}

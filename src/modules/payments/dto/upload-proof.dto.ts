import { IsOptional, IsString } from 'class-validator';

export class UploadProofDto {
  @IsOptional()
  @IsString()
  upiTransactionId?: string;

  @IsOptional()
  @IsString()
  proofKey?: string;

  @IsOptional()
  @IsString()
  proofUrl?: string;
}

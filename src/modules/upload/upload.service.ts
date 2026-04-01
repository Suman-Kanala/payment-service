import { Injectable, BadRequestException, Logger, Inject } from '@nestjs/common';
import { S3Service } from '../../s3/s3.service.js';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(@Inject(S3Service) private s3Service: S3Service) {}

  async uploadProofImage(file: Express.Multer.File, userId: string): Promise<{ key: string; url: string }> {
    if (!file) throw new BadRequestException('File is required');
    if (file.size > 10 * 1024 * 1024) throw new BadRequestException('File too large (max 10MB)');
    if (!file.mimetype?.startsWith('image/')) throw new BadRequestException('Must be an image file');

    const key = this.s3Service.buildS3ObjectKey(`payments/proofs/${userId}`, file.originalname);
    const { key: uploadedKey } = await this.s3Service.uploadFileToS3(file.path, { key, contentType: file.mimetype });
    const url = await this.s3Service.getSignedObjectUrl(uploadedKey);
    this.logger.log(`Proof image uploaded: ${uploadedKey}`);
    return { key: uploadedKey, url };
  }
}

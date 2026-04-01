import { Module } from '@nestjs/common';
import { S3Module } from '../../s3/s3.module.js';
import { UploadController } from './upload.controller.js';
import { UploadService } from './upload.service.js';

@Module({
  imports: [S3Module],
  controllers: [UploadController],
  providers: [UploadService],
})
export class UploadModule {}

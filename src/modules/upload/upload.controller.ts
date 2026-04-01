import { Controller, Post, UploadedFile, UseInterceptors, UseGuards, BadRequestException, Inject } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { tmpdir } from 'os';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard.js';
import { AuthId } from '../../common/decorators/auth-id.decorator.js';
import { UploadService } from './upload.service.js';

@Controller('upload')
export class UploadController {
  constructor(@Inject(UploadService) private uploadService: UploadService) {}

  @Post('proof')
  @UseGuards(ClerkAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => cb(null, tmpdir()),
        filename: (req, file, cb) => {
          const random = Math.random().toString(36).substring(2, 8);
          cb(null, `${Date.now()}-${random}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async uploadProof(@UploadedFile() file: Express.Multer.File, @AuthId() userId: string) {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.uploadService.uploadProofImage(file, userId);
  }
}

import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createReadStream, promises as fs } from 'fs';

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private s3Client: S3Client | null = null;
  private bucket: string | null = null;
  constructor(@Inject(ConfigService) private configService: ConfigService) {}

  private init() {
    if (this.s3Client) return;
    const aws = this.configService.get('aws');
    if (!aws?.region || !aws?.s3Bucket || !aws?.accessKeyId || !aws?.secretAccessKey) return;
    this.bucket = aws.s3Bucket;
    this.s3Client = new S3Client({ region: aws.region, credentials: { accessKeyId: aws.accessKeyId, secretAccessKey: aws.secretAccessKey } });
  }

  buildS3ObjectKey(prefix: string, fileName: string): string {
    return `${prefix.replace(/^\/+|\/+$/g, '')}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
  }

  async uploadFileToS3(filePath: string, opts: { key: string; contentType?: string; metadata?: Record<string, string> }): Promise<{ key: string; etag: string }> {
    this.init();
    if (!this.s3Client || !this.bucket) throw new Error('S3 not configured');
    const upload = new Upload({ client: this.s3Client, params: { Bucket: this.bucket, Key: opts.key, Body: createReadStream(filePath), ContentType: opts.contentType || 'application/octet-stream', Metadata: opts.metadata } });
    try {
      const result = await upload.done();
      return { key: opts.key, etag: result.ETag?.replace(/"/g, '') || '' };
    } finally { await fs.unlink(filePath).catch(() => {}); }
  }

  async getSignedObjectUrl(key: string): Promise<string> {
    if (!key || key.startsWith('http')) return key || '';
    this.init();
    const aws = this.configService.get('aws');
    if (aws?.cloudfrontDomain && aws?.cloudfrontPublic) return `https://${aws.cloudfrontDomain}/${key}`;
    if (!this.s3Client) throw new Error('S3 not configured');
    return getSignedUrl(this.s3Client, new GetObjectCommand({ Bucket: this.bucket, Key: key }), { expiresIn: 3600 });
  }
}

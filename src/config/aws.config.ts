import { registerAs } from '@nestjs/config';
export default registerAs('aws', () => ({
  region: process.env.AWS_REGION, s3Bucket: process.env.AWS_S3_BUCKET,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID, secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  cloudfrontDomain: process.env.AWS_CLOUDFRONT_DOMAIN, cloudfrontPublic: process.env.AWS_CLOUDFRONT_PUBLIC === 'true',
}));

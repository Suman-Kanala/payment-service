import { registerAs } from '@nestjs/config';
export default registerAs('database', () => ({
  uri: process.env.MONGODB_URI || process.env.MONGODB_PAYMENT_URI,
  dbName: 'saanvi-payments',
}));

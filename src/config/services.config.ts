import { registerAs } from '@nestjs/config';
export default registerAs('services', () => ({
  userServiceUrl: process.env.USER_SERVICE_URL || 'http://user-service:3002',
  courseServiceUrl: process.env.COURSE_SERVICE_URL || 'http://course-service:3003',
  progressServiceUrl: process.env.PROGRESS_SERVICE_URL || 'http://progress-service:3005',
  notificationServiceUrl: process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006',
}));

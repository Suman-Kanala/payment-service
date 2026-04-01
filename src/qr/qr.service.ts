import { Injectable, Logger } from '@nestjs/common';
import { toDataURL } from 'qrcode';

@Injectable()
export class QrService {
  private readonly logger = new Logger(QrService.name);

  async generateUPIQR(opts: { upiId: string; name: string; amount: number; courseId?: string }): Promise<{ qrDataUrl: string; upiLink: string }> {
    try {
      const { upiId, name, amount, courseId } = opts;
      const description = courseId ? `Course-${courseId}` : 'Payment';
      const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR&tn=${encodeURIComponent(description)}`;
      const qrDataUrl = await toDataURL(upiLink, { width: 300, margin: 1, color: { dark: '#000000', light: '#FFFFFF' } });
      return { qrDataUrl, upiLink };
    } catch (error) {
      this.logger.error('QR generation failed:', error.message);
      throw error;
    }
  }
}

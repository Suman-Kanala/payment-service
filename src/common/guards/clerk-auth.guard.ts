import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyToken } from '@clerk/backend';
@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(@Inject(ConfigService) private cs: ConfigService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const secretKey = this.cs.get('auth.clerkSecretKey');
    if (!secretKey) throw new UnauthorizedException('CLERK_SECRET_KEY not configured');
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) throw new UnauthorizedException('Missing authorization header');
    try {
      const decoded = await verifyToken(authHeader.slice(7), { secretKey });
      (request as any).auth = { userId: decoded.sub };
      return true;
    } catch { throw new UnauthorizedException('Invalid or expired token'); }
  }
}

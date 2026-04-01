import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Inject } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private reflector: Reflector,
    private httpService: HttpService,
    @Inject(ConfigService) private cs: ConfigService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!roles?.length) return true;
    const request = context.switchToHttp().getRequest();
    if (!request.auth?.userId) throw new ForbiddenException('Not authenticated');
    let dbUser = request.dbUser;
    if (!dbUser) {
      const userUrl = this.cs.get('services.userServiceUrl');
      try {
        const res = await this.httpService.axiosRef.get(`${userUrl}/api/users/internal/clerk/${request.auth.userId}`);
        dbUser = res.data;
        request.dbUser = dbUser;
      } catch { throw new ForbiddenException('User not found'); }
    }
    if (!roles.includes(dbUser.role)) throw new ForbiddenException(`Role not authorized`);
    return true;
  }
}

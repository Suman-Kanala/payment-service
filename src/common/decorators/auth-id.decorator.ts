import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export const AuthId = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().auth?.userId || null);

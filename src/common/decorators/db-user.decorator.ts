import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export const DbUser = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().dbUser || null);

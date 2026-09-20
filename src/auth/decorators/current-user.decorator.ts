import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthTokenPayload } from '../auth-token-payload';

// JwtAuthGuard ya dejó el payload verificado en request.user — este
// decorator solo lo expone como parámetro de controller, para pasarlo
// explícito a los services (sin providers request-scoped).
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthTokenPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

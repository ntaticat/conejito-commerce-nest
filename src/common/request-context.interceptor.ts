import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { runWithRequestContext } from './request-context';

// Interceptor global (ver AppModule): corre después de JwtAuthGuard (que ya
// dejó request.user seteado), así que arranca el AsyncLocalStorage con
// actingUserId/originClientId disponibles para todo lo que se ejecute
// síncronamente o por await dentro de este mismo request — en particular,
// el hook de Mongoose en change-events.plugin.ts, que no puede recibir esto
// por inyección de dependencias.
@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request['user'] as AuthTokenPayload | undefined;
    const originClientId = request.headers['x-client-id'];

    return new Observable((subscriber) => {
      runWithRequestContext(
        {
          actingUserId: user?.sub,
          originClientId: typeof originClientId === 'string' ? originClientId : undefined,
        },
        () => {
          next.handle().subscribe(subscriber);
        },
      );
    });
  }
}

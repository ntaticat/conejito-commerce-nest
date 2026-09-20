import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of } from 'rxjs';
import { RequestContextInterceptor } from './request-context.interceptor';
import { getRequestContext } from './request-context';

function buildContext(request: Record<string, unknown>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('RequestContextInterceptor', () => {
  it('exposes actingUserId (from request.user) and originClientId (from the X-Client-Id header) during the handler call', (done) => {
    const interceptor = new RequestContextInterceptor();
    const context = buildContext({
      user: { sub: 'u1', username: 'maria', memberships: [] },
      headers: { 'x-client-id': 'tab-1' },
    });
    const next: CallHandler = {
      handle: () =>
        of(getRequestContext()), // captura el contexto disponible dentro del handler
    };

    interceptor.intercept(context, next).subscribe((ctx) => {
      expect(ctx).toEqual({ actingUserId: 'u1', originClientId: 'tab-1' });
      done();
    });
  });

  it('leaves actingUserId undefined for an unauthenticated (public) request', (done) => {
    const interceptor = new RequestContextInterceptor();
    const context = buildContext({ headers: {} });
    const next: CallHandler = { handle: () => of(getRequestContext()) };

    interceptor.intercept(context, next).subscribe((ctx) => {
      expect(ctx).toEqual({ actingUserId: undefined, originClientId: undefined });
      done();
    });
  });

  it('has no context active before intercept() runs', () => {
    expect(getRequestContext()).toBeUndefined();
  });
});

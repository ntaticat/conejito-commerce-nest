import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContext {
  // Quién hizo el cambio (del JWT) — permite, más adelante, que una UI
  // muestre "editado por X", sin resolver nada de eso ahora.
  actingUserId?: string;
  // Id de la pestaña/sesión del cliente que originó el request (header
  // X-Client-Id, ver httpClient.ts del frontend) — permite que el propio
  // cliente que hizo el cambio ignore el eco de su propia notificación push,
  // sin necesitar excluir sockets por conexión en el gateway.
  originClientId?: string;
}

const als = new AsyncLocalStorage<RequestContext>();

export function runWithRequestContext<T>(ctx: RequestContext, fn: () => T): T {
  return als.run(ctx, fn);
}

export function getRequestContext(): RequestContext | undefined {
  return als.getStore();
}

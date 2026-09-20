export interface EntityChangedEvent {
  entityType: string; // nombre del modelo Mongoose, ej. "Product"
  // Ausente para User (no tiene un companyId único); para Company se usa el
  // propio id (ver change-events.plugin.ts) — un futuro consumidor de
  // eventos de User rutea por id de usuario, no por empresa.
  companyId?: string;
  id: string;
  updatedAt: number;
  doc: Record<string, unknown>; // doc.toJSON() — mismo shape que ya devuelve el REST
  // Ver request-context.ts — quién hizo el cambio y desde qué pestaña/sesión,
  // para que un futuro gateway pueda evitarle el eco de su propia
  // notificación al cliente que la originó.
  actingUserId?: string;
  originClientId?: string;
}

export const ENTITY_CHANGED_EVENT = 'entity.changed';

type Emitter = { emit(event: string, payload: EntityChangedEvent): void };

// El hook de Mongoose (change-events.plugin.ts) vive fuera del contenedor de
// DI de Nest y no puede inyectar EventEmitter2 directamente — se setea una
// sola vez desde main.ts después de crear la app.
let emitter: Emitter | undefined;

export function setChangeEventsEmitter(e: Emitter | undefined): void {
  emitter = e;
}

export function emitEntityChanged(payload: EntityChangedEvent): void {
  emitter?.emit(ENTITY_CHANGED_EVENT, payload);
}

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ENTITY_CHANGED_EVENT, EntityChangedEvent } from './change-events';

// Consumidor trivial para probar el circuito de punta a punta (ver plan de
// groundwork event-driven). Un futuro gateway WebSocket/SSE escucharía este
// mismo evento en vez de sólo loguearlo.
@Injectable()
export class ChangeEventsListener {
  private readonly logger = new Logger(ChangeEventsListener.name);

  @OnEvent(ENTITY_CHANGED_EVENT)
  handle(event: EntityChangedEvent): void {
    this.logger.debug(
      `${event.entityType} ${event.id} changed (company ${event.companyId ?? 'n/a'})`,
    );
  }
}

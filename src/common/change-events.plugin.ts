import { Schema } from 'mongoose';
import { emitEntityChanged } from './change-events';
import { getRequestContext } from './request-context';

// create()/update()/soft-delete remove() en todos los módulos pasan por
// Model.findByIdAndUpdate(...) — que es findOneAndUpdate por debajo — así
// que este único hook observa los tres de forma uniforme, sin tocar los ~16
// services uno por uno. Ver createEntitySchema() en schema-options.ts.
export function emitChangeEventsPlugin(schema: Schema): void {
  schema.post('findOneAndUpdate', function (doc) {
    if (!doc) return; // no hubo match, no cambió nada

    const json = doc.toJSON() as Record<string, unknown>;
    const entityType = this.model.modelName;
    const ctx = getRequestContext();

    emitEntityChanged({
      entityType,
      companyId:
        (json.companyId as string | undefined) ??
        (entityType === 'Company' ? (json.id as string) : undefined),
      id: json.id as string,
      updatedAt: json.updatedAt as number,
      doc: json,
      actingUserId: ctx?.actingUserId,
      originClientId: ctx?.originClientId,
    });
  });
}

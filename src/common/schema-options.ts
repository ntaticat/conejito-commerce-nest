import { SchemaFactory, SchemaOptions } from '@nestjs/mongoose';
import { emitChangeEventsPlugin } from './change-events.plugin';

/**
 * Los ids son generados por el cliente (offline-first: uuid v4 creado en el
 * dispositivo antes de sincronizar), así que cada entidad declara su propio
 * `_id: string`. Esta opción solo homogeneiza la forma del JSON de salida
 * (`_id` -> `id`, sin `__v`) para que coincida con las entidades de dominio
 * del frontend.
 */
export const entitySchemaOptions: SchemaOptions = {
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, any>) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
};

/**
 * Wrapper de SchemaFactory.createForClass que además engancha
 * emitChangeEventsPlugin — no se puede meter el hook dentro de
 * entitySchemaOptions (SchemaOptions no tiene lugar para middleware), y un
 * mongoose.plugin() global dependería del orden de imports (frágil: un
 * script que importe una entidad sin pasar por main.ts perdería la emisión
 * en silencio). Cada entities/*.entity.ts llama esto en vez de
 * SchemaFactory.createForClass directamente.
 */
export function createEntitySchema<T>(Class: new (...args: any[]) => T) {
  const schema = SchemaFactory.createForClass(Class);
  schema.plugin(emitChangeEventsPlugin);
  return schema;
}

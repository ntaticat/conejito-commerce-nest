import { Prop, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { createEntitySchema } from '../../common/schema-options';

@Schema({
  toJSON: {
    virtuals: true,
    // Mismo criterio que entitySchemaOptions (_id -> id, sin __v), más el
    // hash de password, que nunca debe salir en una respuesta HTTP.
    transform: (_doc, ret: Record<string, any>) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      delete ret.passwordHash;
      return ret;
    },
  },
})
export class User {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ required: true, minlength: 1 })
  name: string;

  // Identificador de login, junto con email (ver AuthService.login).
  @Prop({ type: String, required: true, unique: true })
  username: string;

  // bcrypt hash — nunca se selecciona por default; AuthService lo pide
  // explícito con .select('+passwordHash') solo para verificar el login.
  @Prop({ type: String, required: true, select: false })
  passwordHash: string;

  // sparse: sin default null a propósito — un índice único+sparse solo
  // ignora documentos donde el campo está ausente, no donde vale null.
  @Prop({ type: String, required: false, unique: true, sparse: true })
  email?: string | null;

  @Prop({ type: String, required: false, default: null })
  currentCompanyId?: string | null;

  @Prop({ required: true })
  updatedAt: number;
}

export type UserDocument = User & Document;
export const UserSchema = createEntitySchema(User);

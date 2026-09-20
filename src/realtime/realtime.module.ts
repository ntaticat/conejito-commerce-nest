import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { RealtimeGateway } from './realtime.gateway';

@Module({
  imports: [AuthModule], // re-exporta JwtModule, ver auth.module.ts
  providers: [RealtimeGateway],
})
export class RealtimeModule {}

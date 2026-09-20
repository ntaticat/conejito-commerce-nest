import { Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AuthTokenPayload } from '../auth/auth-token-payload';
import { ENTITY_CHANGED_EVENT, EntityChangedEvent } from '../common/change-events';
import { companyRoom, userRoom } from './rooms';

// Contraparte push del pull incremental por polling que ya existe
// (?updatedAfter=): un socket autenticado se une a una room por cada
// empresa de la que es miembro (del JWT, sin round-trip a la DB) más su
// propia room de usuario, y recibe entity.changed en tiempo real. El
// polling sigue existiendo como red de seguridad si el socket no está
// disponible — ver useSyncAll.ts del frontend.
@WebSocketGateway({
  cors: {
    origin: ['https://conejito-commerce.ntaticat.lat'],
    credentials: true,
  },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(private readonly jwtService: JwtService) { }

  async handleConnection(client: Socket): Promise<void> {
    const token = this.extractToken(client);
    if (!token) {
      client.disconnect(true);
      return;
    }

    try {
      const payload = await this.jwtService.verifyAsync<AuthTokenPayload>(token);
      client.data.user = payload;

      await client.join(userRoom(payload.sub));
      for (const membership of payload.memberships) {
        await client.join(companyRoom(membership.companyId));
      }
      console.log(`✅ Cliente conectado: ${client.id}`);
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    // Nada que limpiar explícitamente: Socket.IO saca al socket de sus
    // rooms automáticamente al desconectar.
    this.logger.debug(`Socket desconectado: ${client.id}`);
    console.log(`❌ Cliente desconectado: ${client.id}`);
  }

  // El propio gateway escucha el evento en vez de necesitar un listener
  // aparte que lo reenvíe — RealtimeGateway ya es un provider de Nest, así
  // que @OnEvent funciona igual que en cualquier otro servicio.
  @OnEvent(ENTITY_CHANGED_EVENT)
  handleEntityChanged(event: EntityChangedEvent): void {
    const room = event.companyId ? companyRoom(event.companyId) : userRoom(event.id);
    this.server.to(room).emit(ENTITY_CHANGED_EVENT, event);
  }

  private extractToken(client: Socket): string | undefined {
    const authToken = client.handshake.auth?.token as string | undefined;
    if (authToken) return authToken;

    const header = client.handshake.headers?.authorization;
    if (!header) return undefined;
    const [type, token] = header.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}

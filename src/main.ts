import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { setChangeEventsEmitter } from './common/change-events';
import { RedisIoAdapter } from './realtime/redis-io.adapter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Engancha el EventEmitter2 de Nest al helper que usa el hook de Mongoose
  // (change-events.plugin.ts), que vive fuera del contenedor de DI.
  setChangeEventsEmitter(app.get(EventEmitter2));

  // Adapter de Redis para Socket.IO (ver RealtimeGateway/redis-io.adapter.ts):
  // sin esto, el pub/sub de entity.changed no llegaría a clientes conectados
  // a otra instancia si el backend se escala a más de un proceso.
  const configService = app.get(ConfigService);
  const redisUrl =
    configService.get<string>('REDIS_URL') ?? 'redis://localhost:6379';
  const redisIoAdapter = new RedisIoAdapter(app, redisUrl);
  await redisIoAdapter.connectToRedis();
  app.useWebSocketAdapter(redisIoAdapter);

  // El frontend llama a rutas relativas tipo "/api/products" (ver
  // ApiProductDataSource.ts) — sin versión en el path.
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      // Necesario para que @ValidateNested()/@Type() validen arrays de DTOs
      // anidados (ej. Order.items) — sin esto, class-validator nunca
      // recursa dentro del array.
      transform: true,
    }),
  );

  app.enableCors({
    origin: ['https://conejito-commerce.ntaticat.lat'],
    methods: 'GET,POST,PUT,PATCH,DELETE',
    // X-Client-Id: id de pestaña/sesión que el frontend manda en cada
    // mutación (ver httpClient.ts) para que el propio cliente que originó
    // un cambio pueda ignorar el eco de su notificación push.
    allowedHeaders: 'Content-Type, Authorization, X-Client-Id',
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('Conejito Commerce API')
    .setDescription('A RESTful API for an e-commerce app')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(3000, '0.0.0.0');
}
bootstrap();

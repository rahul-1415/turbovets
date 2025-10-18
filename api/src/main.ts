// apps/api/src/main.ts
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');  // Prefix all routes with "/api"
  app.enableCors();            // Enable CORS for frontend calls (not needed if using Nx proxy)
  
  // Set up global validation (for DTOs)
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
  
  // Optional: Swagger documentation setup (for API testing/documentation)
  const config = new DocumentBuilder()
    .setTitle('TurboVets API')
    .setDescription('API documentation for TurboVets tasks application')
    .setVersion('1.0')
    .addBearerAuth()  // JWT auth in Swagger
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
  
  const port = process.env.PORT || 3000;
  await app.listen(port);
  Logger.log(`🚀 API is running on http://localhost:${port}/api`);
}
bootstrap();

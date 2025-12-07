import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);

  // apply global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Image Processing API')
    .setDescription('Upload and process images with background workers. Supports resize, compress, and thumbnail generation.')
    .setVersion('1.0')
    .addTag('Upload', 'Image upload and processing endpoints')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);
  
  await app.listen(port);
  console.log(`\tApplication is running on: http://localhost:${port}`);
  console.log(`\tSwagger UI is available at: http://localhost:${port}/docs`);

}

bootstrap();

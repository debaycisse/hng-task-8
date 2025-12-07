import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ConfigModule } from '@nestjs/config';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { ImageProcessor } from './upload.processor';
import { MinioConfig } from '../config/minio.config';
import { ImageJob } from './entities/image-job.entity';


@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([ImageJob]),
    BullModule.registerQueue({
      name: 'image-processing',
    }),
  ],
  controllers: [UploadController],
  providers: [UploadService, ImageProcessor, MinioConfig],
})
export class UploadModule {}
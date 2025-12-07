import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import sharp from 'sharp';
import { MinioConfig } from '../config/minio.config';
import { UploadService } from './upload.service';
import { JobStatus } from './entities/image-job.entity';

@Processor('image-processing')
export class ImageProcessor {
  constructor(
    private minioConfig: MinioConfig,
    private uploadService: UploadService,
  ) {}

  @Process('process-image')
  async handleImageProcessing(job: Job) {
    const { jobId, fileName, originalName } = job.data;

    try {
      // Update status to processing
      await this.uploadService.updateJob(jobId, {
        status: JobStatus.PROCESSING,
        progress: 0,
      });

      const minioClient = this.minioConfig.getClient();
      const bucketName = this.minioConfig.getBucketName();

      // Fetch the original file from MinIO
      const chunks: Buffer[] = [];
      const stream = await minioClient.getObject(bucketName, fileName);
      
      await new Promise<void>((resolve, reject) => {
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('end', () => resolve());
        stream.on('error', (error) => reject(error));
      });

      const buffer = Buffer.concat(chunks);

      // Get file extension
      const ext = originalName.split('.').pop();
      const baseName = jobId;

      // 1. Resize image (800x800 max)
      job.progress(25);
      await this.uploadService.updateJob(jobId, { progress: 25 });

      const resizedBuffer = await sharp(buffer)
        .resize(800, 800, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .toBuffer();

      const resizedFileName = `resized/${baseName}-resized.${ext}`;
      await minioClient.putObject(
        bucketName,
        resizedFileName,
        resizedBuffer,
        resizedBuffer.length,
      );

      // 2. Compress image (quality 80)
      job.progress(50);
      await this.uploadService.updateJob(jobId, {
        progress: 50,
        resizedFilePath: resizedFileName,
      });

      const compressedBuffer = await sharp(buffer)
        .jpeg({ quality: 80 })
        .toBuffer();

      const compressedFileName = `compressed/${baseName}-compressed.jpg`;
      await minioClient.putObject(
        bucketName,
        compressedFileName,
        compressedBuffer,
        compressedBuffer.length,
      );

      // 3. Generate thumbnail (150x150)
      job.progress(75);
      await this.uploadService.updateJob(jobId, {
        progress: 75,
        compressedFilePath: compressedFileName,
      });

      const thumbnailBuffer = await sharp(buffer)
        .resize(150, 150, {
          fit: 'cover',
        })
        .toBuffer();

      const thumbnailFileName = `thumbnails/${baseName}-thumb.${ext}`;
      await minioClient.putObject(
        bucketName,
        thumbnailFileName,
        thumbnailBuffer,
        thumbnailBuffer.length,
      );

      // Update job as completed
      job.progress(100);
      await this.uploadService.updateJob(jobId, {
        status: JobStatus.COMPLETED,
        progress: 100,
        thumbnailFilePath: thumbnailFileName,
      });

      return { success: true, jobId };
    } catch (error) {
      // Update job as failed
      await this.uploadService.updateJob(jobId, {
        status: JobStatus.FAILED,
        errorMessage: error.message,
      });

      throw error;
    }
  }
}







// import { Process, Processor } from '@nestjs/bull';
// import type { Job } from 'bull';
// import sharp from 'sharp';
// import { MinioConfig } from '../config/minio.config';
// import { UploadService } from './upload.service';
// import { JobStatus } from './entities/image-job.entity';

// @Processor('image-processing')
// export class ImageProcessor {
//   constructor(
//     private minioConfig: MinioConfig,
//     private uploadService: UploadService,
//   ) {}

//   @Process('process-image')
//   async handleImageProcessing(job: Job) {
//     const { jobId, fileName, originalName, buffer } = job.data;

//     try {
//       // Update status to processing
//       await this.uploadService.updateJob(jobId, {
//         status: JobStatus.PROCESSING,
//         progress: 0,
//       });

//       const minioClient = this.minioConfig.getClient();
//       const bucketName = this.minioConfig.getBucketName();

//       // Get file extension
//       const ext = originalName.split('.').pop();
//       const baseName = jobId;

//       // 1. Resize image (800x800 max)
//       job.progress(25);
//       await this.uploadService.updateJob(jobId, { progress: 25 });

//       const resizedBuffer = await sharp(buffer)
//         .resize(800, 800, {
//           fit: 'inside',
//           withoutEnlargement: true,
//         })
//         .toBuffer();

//       const resizedFileName = `resized/${baseName}-resized.${ext}`;
//       await minioClient.putObject(
//         bucketName,
//         resizedFileName,
//         resizedBuffer,
//         resizedBuffer.length,
//       );

//       // 2. Compress image (quality 80)
//       job.progress(50);
//       await this.uploadService.updateJob(jobId, {
//         progress: 50,
//         resizedFilePath: resizedFileName,
//       });

//       const compressedBuffer = await sharp(buffer)
//         .jpeg({ quality: 80 })
//         .toBuffer();

//       const compressedFileName = `compressed/${baseName}-compressed.jpg`;
//       await minioClient.putObject(
//         bucketName,
//         compressedFileName,
//         compressedBuffer,
//         compressedBuffer.length,
//       );

//       // 3. Generate thumbnail (150x150)
//       job.progress(75);
//       await this.uploadService.updateJob(jobId, {
//         progress: 75,
//         compressedFilePath: compressedFileName,
//       });

//       const thumbnailBuffer = await sharp(buffer)
//         .resize(150, 150, {
//           fit: 'cover',
//         })
//         .toBuffer();

//       const thumbnailFileName = `thumbnails/${baseName}-thumb.${ext}`;
//       await minioClient.putObject(
//         bucketName,
//         thumbnailFileName,
//         thumbnailBuffer,
//         thumbnailBuffer.length,
//       );

//       // Update job as completed
//       job.progress(100);
//       await this.uploadService.updateJob(jobId, {
//         status: JobStatus.COMPLETED,
//         progress: 100,
//         thumbnailFilePath: thumbnailFileName,
//       });

//       return { success: true, jobId };
//     } catch (error) {
//       // Update job as failed
//       await this.uploadService.updateJob(jobId, {
//         status: JobStatus.FAILED,
//         errorMessage: error.message,
//       });

//       throw error;
//     }
//   }
// }
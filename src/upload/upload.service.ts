import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { InjectRepository } from '@nestjs/typeorm';
import type { Queue } from 'bull';
import { Repository } from 'typeorm';
import { MinioConfig } from '../config/minio.config';
import { ImageJob, JobStatus } from './entities/image-job.entity';
import { stat } from 'fs';

@Injectable()
export class UploadService {
  constructor(
    @InjectQueue('image-processing') private imageQueue: Queue,
    @InjectRepository(ImageJob)
    private imageJobRepository: Repository<ImageJob>,
    private minioConfig: MinioConfig,
  ) {}

  async uploadImage(file: Express.Multer.File): Promise<string> {
    const minioClient = this.minioConfig.getClient();
    const bucketName = this.minioConfig.getBucketName();

    // Create a new job record in database
    const job = this.imageJobRepository.create({
      originalFileName: file.originalname,
      originalFilePath: '',
      status: JobStatus.PENDING,
      progress: 0,
    });

    await this.imageJobRepository.save(job);

    // Upload original file to MinIO
    const fileName = `original/${job.id}-${file.originalname}`;

    await minioClient.putObject(
      bucketName,
      fileName,
      file.buffer,
      file.size,
      {
        'Content-Type': file.mimetype,
      },
    );

    // Update job with file path
    job.originalFilePath = fileName;
    await this.imageJobRepository.save(job);

    // Add job to queue for background processing
    await this.imageQueue.add('process-image', {
      jobId: job.id,
      fileName,
      originalName: file.originalname,
    });

    return job.id;
  }

  async getJobStatus(jobId: string) {
    const job = await this.imageJobRepository.findOne({
      where: { id: jobId },
    });

    if (!job) {
      return {
        statusCode: 404,
        id: jobId,
        status: 'not_found',
        error: 'Job not found',
      };
    }

    return {
      statusCode: HttpStatus.OK,
      id: job.id,
      status: job.status,
      progress: job.progress,
      error: job.errorMessage,
    };
  }

  async getJobResult(jobId: string) {
    const job = await this.imageJobRepository.findOne({
      where: { id: jobId },
    });

    if (!job) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        id: jobId,
        status: 'not_found',
        error: 'Job not found',
      };
    }

    if (job.status === JobStatus.COMPLETED) {
      const baseUrl = this.minioConfig.getEndpoint();
      const bucketName = this.minioConfig.getBucketName();
      const accessBaseUrl = baseUrl.replace('9000', '9001');

      return {
        statusCode: HttpStatus.OK,
        id: job.id,
        status: job.status,
        originalUrl: `${accessBaseUrl}/${bucketName}/${job.originalFilePath}`,
        resizedUrl: `${accessBaseUrl}/${bucketName}/${job.resizedFilePath}`,
        compressedUrl: `${accessBaseUrl}/${bucketName}/${job.compressedFilePath}`,
        thumbnailUrl: `${accessBaseUrl}/${bucketName}/${job.thumbnailFilePath}`,
      };
    }

    return {
      statusCode: HttpStatus.OK,
      id: job.id,
      status: job.status,
      progress: job.progress,
      error: job.errorMessage,
    };
  }

  // Called by processor to update job in database
  async updateJob(jobId: string, data: Partial<ImageJob>) {
    await this.imageJobRepository.update(jobId, data);
  }
}
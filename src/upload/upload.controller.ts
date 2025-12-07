import {
  Controller,
  Post,
  Get,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import {
  ApiUploadController,
  ApiUploadImage,
  ApiGetUploadStatus,
  ApiGetUploadResult,
} from './swagger/upload.swagger';

@Controller('upload')
@ApiUploadController()
export class UploadController {
  constructor(private uploadService: UploadService) {}

  @HttpCode(HttpStatus.CREATED)
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiUploadImage()
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // check if file is an image
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('File must be an image');
    }

    // check file's size
    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException('File size must be less than 5MB');
    }

    const jobId = await this.uploadService.uploadImage(file);

    return {
      statusCode: HttpStatus.CREATED,
      id: jobId,
      status: 'pending',
      message: 'Image uploaded successfully. Processing in background.',
    };
  }

  @Get(':id/status')
  @ApiGetUploadStatus()
  async getStatus(@Param('id') id: string) {
    return this.uploadService.getJobStatus(id);
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id/result')
  @ApiGetUploadResult()
  async getResult(@Param('id') id: string) {
    return this.uploadService.getJobResult(id);
  }
}
import { applyDecorators } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';

// Decorator for the upload endpoint
export function ApiUploadImage() {
  return applyDecorators(
    ApiOperation({
      summary: 'Upload an image for processing',
      description: 'Uploads an image file and starts background processing (resize, compress, thumbnail)',
    }),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        properties: {
          file: {
            type: 'string',
            format: 'binary',
            description: 'Image file to upload (jpg, png, gif, etc.)',
          },
        },
      },
    }),
    ApiResponse({
      status: 201,
      description: 'Image uploaded successfully',
      schema: {
        example: {
          statusCode: 201,
          id: 'abc-123-def-456',
          status: 'pending',
          message: 'Image uploaded successfully. Processing in background.',
        },
      },
    }),
    ApiResponse({
      status: 400,
      description: 'Bad request - No file uploaded or file is not an image',
      schema: {
        example: {
          statusCode: 400,
          message: 'No file uploaded',
          error: 'Bad Request',
        },
      },
    }),
  );
}

// Decorator for the status endpoint
export function ApiGetUploadStatus() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get upload processing status',
      description: 'Check the current status of an image processing job',
    }),
    ApiParam({
      name: 'id',
      description: 'Job ID returned from upload endpoint',
      example: 'abc-123-def-456',
    }),
    ApiResponse({
      status: 200,
      description: 'Status retrieved successfully',
      schema: {
        oneOf: [
          {
            title: 'Processing',
            example: {
              statusCode: 200,
              id: 'abc-123-def-456',
              status: 'processing',
              progress: 50,
            },
          },
          {
            title: 'Completed',
            example: {
              statusCode: 200,
              id: 'abc-123-def-456',
              status: 'completed',
              progress: 100,
            },
          },
          {
            title: 'Failed',
            example: {
              statusCode: 200,
              id: 'abc-123-def-456',
              status: 'failed',
              progress: 0,
            },
          },
        ],
      },
    }),
    ApiResponse({
      status: 404,
      description: 'Job not found',
      schema: {
        example: {
          statusCode: 404,
          id: 'abc-123-def-456',
          status: 'not_found',
          error: 'Job not found',
        },
      },
    }),
  );
}

// Decorator for the result endpoint
export function ApiGetUploadResult() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get processed image URLs',
      description: 'Get URLs for all processed versions of the uploaded image',
    }),
    ApiParam({
      name: 'id',
      description: 'Job ID returned from upload endpoint',
      example: 'abc-123-def-456',
    }),
    ApiResponse({
      status: 200,
      description: 'Results retrieved successfully',
      schema: {
        oneOf: [
          {
            title: 'Completed Job',
            example: {
              statusCode: 200,
              id: 'abc-123-def-456',
              status: 'completed',
              originalUrl: 'http://localhost:9001/images/original/abc-123-def-456-image.jpg',
              resizedUrl: 'http://localhost:9001/images/resized/abc-123-def-456-resized.jpg',
              compressedUrl: 'http://localhost:9001/images/compressed/abc-123-def-456-compressed.jpg',
              thumbnailUrl: 'http://localhost:9001/images/thumbnails/abc-123-def-456-thumb.jpg',
            },
          },
          {
            title: 'Pending/Processing Job',
            example: {
              statusCode: 200,
              id: 'abc-123-def-456',
              status: 'processing',
            },
          },
          {
            title: 'Failed Job',
            example: {
              statusCode: 200,
              id: 'abc-123-def-456',
              status: 'failed',
              error: 'Image processing failed: Invalid image format',
            },
          },
        ],
      },
    }),
    ApiResponse({
      status: 404,
      description: 'Job not found',
      schema: {
        example: {
          statusCode: 404,
          id: 'abc-123-def-456',
          status: 'not_found',
          error: 'Job not found',
        },
      },
    }),
  );
}

// Class decorator for the controller
export function ApiUploadController() {
  return applyDecorators(
    ApiTags('Upload'),
  );
}
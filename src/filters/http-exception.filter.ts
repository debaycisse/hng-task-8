import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let error = 'Internal Server Error';
    let description = 'An unexpected error occurred';
    let stack: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'string') {
        description = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const responseObj = exceptionResponse as any;
        error = responseObj.error || error;
        description = responseObj.message || description;
      }
    } else if (exception instanceof Error) {
      error = exception.name;
      description = exception.message;
      stack = exception.stack;
    }

    const errorResponse = {
      error,
      description,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(process.env.NODE_ENV !== 'production' && stack ? { stack } : {}),
    };

    console.error('Exception caught:', {
      error,
      description,
      stack,
      path: request.url,
    });

    response.status(status).json(errorResponse);
  }
}

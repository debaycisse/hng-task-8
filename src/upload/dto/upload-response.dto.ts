export class UploadResponseDto {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  message: string;
}

export class UploadStatusDto {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress?: number;
  error?: string;
}

export class UploadResultDto {
  id: string;
  status: string;
  originalUrl?: string;
  resizedUrl?: string;
  compressedUrl?: string;
  thumbnailUrl?: string;
  error?: string;
}

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('image_jobs')
export class ImageJob {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: JobStatus,
    default: JobStatus.PENDING,
  })
  status: JobStatus;

  @Column({ name: 'original_file_name' })
  originalFileName: string;

  @Column({ name: 'original_file_path' })
  originalFilePath: string;

  @Column({ name: 'resized_file_path', nullable: true })
  resizedFilePath: string;

  @Column({ name: 'compressed_file_path', nullable: true })
  compressedFilePath: string;

  @Column({ name: 'thumbnail_file_path', nullable: true })
  thumbnailFilePath: string;

  @Column({ type: 'int', default: 0 })
  progress: number;

  @Column({ name: 'error_message', nullable: true })
  errorMessage: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

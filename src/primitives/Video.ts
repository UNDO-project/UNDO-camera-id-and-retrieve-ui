/**
 * PRIMITIVE: VideoFile
 *
 * Represents an uploadable video file in the system.
 */
export interface VideoFile {
  file: File;
  metadata: {
    filename: string;
    size: number; // bytes
    mimeType: string; // video/mp4, video/webm, etc.
    duration?: number; // seconds (if available)
  };
}

/**
 * PRIMITIVE: VideoProcessingOptions
 *
 * Configuration for video processing.
 */
export interface VideoProcessingOptions {
  targetFps: number; // 1-30
  identificationMode: 'detect_only' | 'full';
  outputFormat: 'mp4';
  highQuality: boolean; // request H.264 export; backend default false
}

/**
 * PRIMITIVE: VideoTaskStatus
 */
export type VideoTaskStatus = 'queued' | 'processing' | 'completed' | 'failed';

/**
 * PRIMITIVE: VideoTask
 *
 * Represents a video processing task.
 */
export interface VideoTask {
  taskId: string;
  status: VideoTaskStatus;
  filename: string;
  fileSizeMb: number;
  createdAt: Date;
}

/**
 * PRIMITIVE: VideoTaskProgress
 *
 * Progress information for a video processing task.
 */
export interface VideoTaskProgress {
  taskId: string;
  status: VideoTaskStatus;
  progressPercent: number;
  framesProcessed: number;
  framesTotal: number;
  currentFps: number;
  elapsedSeconds: number;
  outputUrl: string | null;
  error: string | null;
  filename: string;
  createdAt: Date | null;
  expiresAt: Date | null; // server deletes the task and output after this; null while unfinished
  options: VideoProcessingOptions | null;
}

/**
 * PRIMITIVE: VideoUploadLimits
 *
 * What the server accepts for a video upload. The server is the authority;
 * the frontend reads these so it can refuse a file before sending it.
 */
export interface VideoUploadLimits {
  maxFileSizeBytes: number;
  maxDurationMinutes: number;
}

/**
 * Used while the limits are loading or when the server cannot report them.
 * The only place these numbers are written down on the frontend.
 */
export const DEFAULT_VIDEO_LIMITS: VideoUploadLimits = {
  maxFileSizeBytes: 500 * 1024 * 1024, // 500 MB
  maxDurationMinutes: 30,
};

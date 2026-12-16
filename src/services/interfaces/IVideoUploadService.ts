import type {
  VideoFile,
  VideoTask,
  VideoTaskProgress,
  VideoProcessingOptions,
  VideoUploadLimits,
} from '@/primitives';

/**
 * INTERFACE: IVideoUploadService
 *
 * Handles video file upload and batch processing.
 *
 * BLACK BOX: Consumers don't know if this uses:
 * - REST API, GraphQL, or local processing
 * - Polling, WebSocket, or SSE for progress updates
 */
export interface IVideoUploadService {
  /**
   * Get the limits the server applies to video uploads.
   *
   * Lets the UI refuse a file that is too large before sending it, and show
   * the real limit instead of a hardcoded one.
   *
   * @returns Promise resolving to the active upload limits
   * @throws ServiceError if the limits cannot be read; callers fall back to
   *   DEFAULT_VIDEO_LIMITS
   */
  getLimits(): Promise<VideoUploadLimits>;

  /**
   * Upload a video file for processing.
   *
   * @param video - The video file to process
   * @param options - Processing options (e.g. highQuality requests an H.264 export)
   * @returns Promise resolving to task information
   * @throws ServiceError if upload fails
   */
  upload(video: VideoFile, options?: Partial<VideoProcessingOptions>): Promise<VideoTask>;

  /**
   * Get the current progress of a video processing task.
   *
   * @param taskId - Unique task identifier
   * @returns Promise resolving to task progress
   * @throws ServiceError if task not found
   */
  getProgress(taskId: string): Promise<VideoTaskProgress>;

  /**
   * Get the download URL for a completed video.
   *
   * @param taskId - Unique task identifier
   * @returns Download URL string
   */
  getDownloadUrl(taskId: string): string;

  /**
   * Delete a video processing task and its files on the server.
   *
   * Removes the upload, the processed output and the task entry. The server
   * also deletes finished tasks on its own after a short retention window
   * (see VideoTaskProgress.expiresAt), so this only shortens that window.
   *
   * @param taskId - Unique task identifier
   * @throws ServiceError if task not found (for example, already expired)
   */
  deleteTask(taskId: string): Promise<void>;
}

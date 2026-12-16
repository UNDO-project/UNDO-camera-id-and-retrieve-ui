/**
 * Uploadable image with metadata.
 */
export interface Image {
  file: File;
  preview: string; // Data URL for display
  metadata: {
    width: number;
    height: number;
    size: number; // bytes
    mimeType: string;
  };
}

/**
 * What the server accepts for an image upload. The server is the authority;
 * the frontend reads this so it can refuse a file before sending it.
 */
export interface ImageUploadLimits {
  maxFileSizeBytes: number;
}

/**
 * Used while the limits are loading or when the server cannot report them.
 * The only place this number is written down on the frontend.
 */
export const DEFAULT_IMAGE_LIMITS: ImageUploadLimits = {
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
};

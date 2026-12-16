import type {
  Image,
  IdentificationParams,
  IdentificationResult,
  ImageUploadLimits,
} from '@/primitives';

/**
 * Camera identification service.
 *
 * BLACK BOX: Consumers don't know if this uses:
 * - YOLOv8, Faster R-CNN, or DETR
 * - REST API, GraphQL, or local processing
 * - CLIP, DINO, or other embedding models
 */
export interface IIdentificationService {
  /**
   * Identify cameras in an image.
   *
   * @param image - The image to analyze
   * @param params - Detection/matching parameters
   * @returns Promise resolving to identification results
   * @throws ServiceError if processing fails
   */
  identify(image: Image, params: IdentificationParams): Promise<IdentificationResult>;

  /**
   * Check if the service is ready to process requests.
   */
  isReady(): Promise<boolean>;

  /**
   * Get the limits the server applies to image uploads.
   *
   * Lets the UI refuse an image that is too large before sending it, and show
   * the real limit instead of a hardcoded one.
   *
   * @returns Promise resolving to the active upload limits
   * @throws ServiceError if the limits cannot be read; callers fall back to
   *   DEFAULT_IMAGE_LIMITS
   */
  getLimits(): Promise<ImageUploadLimits>;
}

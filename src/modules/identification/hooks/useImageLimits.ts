'use client';
import { useQuery } from '@tanstack/react-query';
import { useIdentificationService } from '@/container/hooks';
import { DEFAULT_IMAGE_LIMITS, type ImageUploadLimits } from '@/primitives';

/**
 * The server's limits for image uploads.
 *
 * Returns DEFAULT_IMAGE_LIMITS while the request is loading and when it fails
 * (for example against a backend without the limits endpoint), so callers
 * always have a limit to check against. The limits only change when the server
 * is reconfigured, so they are fetched once.
 */
export function useImageLimits(): ImageUploadLimits {
  const service = useIdentificationService();

  const { data } = useQuery<ImageUploadLimits>({
    queryKey: ['identification', 'limits'],
    queryFn: () => service.getLimits(),
    staleTime: Infinity,
  });

  return data ?? DEFAULT_IMAGE_LIMITS;
}

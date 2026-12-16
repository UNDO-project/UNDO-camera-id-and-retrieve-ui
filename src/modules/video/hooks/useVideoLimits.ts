'use client';

import { useQuery } from '@tanstack/react-query';
import { useVideoUploadService } from '@/container/hooks';
import { DEFAULT_VIDEO_LIMITS, type VideoUploadLimits } from '@/primitives';

/**
 * The server's limits for video uploads.
 *
 * Returns DEFAULT_VIDEO_LIMITS while the request is loading and when it fails
 * (for example against a backend without the limits endpoint), so callers
 * always have a limit to check against. The limits only change when the server
 * is reconfigured, so they are fetched once.
 */
export function useVideoLimits(): VideoUploadLimits {
  const service = useVideoUploadService();

  const { data } = useQuery<VideoUploadLimits>({
    queryKey: ['video', 'limits'],
    queryFn: () => service.getLimits(),
    staleTime: Infinity,
  });

  return data ?? DEFAULT_VIDEO_LIMITS;
}

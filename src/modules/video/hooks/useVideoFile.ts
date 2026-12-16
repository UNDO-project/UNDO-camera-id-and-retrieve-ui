'use client';

import { useState, useCallback } from 'react';
import { DEFAULT_VIDEO_LIMITS, type VideoFile } from '@/primitives';
import type { FileRejection } from '@/ui/components';
import { fileTooLargeMessage } from '@/utils/formatFileSize';

/** MIME types the video upload accepts. Shared with the dropzone. */
export const ACCEPTED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
];

const UNSUPPORTED_TYPE_MESSAGE = 'This file type is not supported. Allowed: MP4, WebM, MOV, AVI.';

interface UseVideoFileReturn {
  video: VideoFile | null;
  error: string | null;
  handleFileSelected: (file: File) => void;
  handleFileRejected: (rejection: FileRejection) => void;
  clearVideo: () => void;
}

/**
 * Holds the video chosen for upload and the reason a file was refused.
 *
 * @param maxFileSizeBytes - Upload limit in bytes (see useVideoLimits)
 */
export function useVideoFile(
  maxFileSizeBytes: number = DEFAULT_VIDEO_LIMITS.maxFileSizeBytes
): UseVideoFileReturn {
  const [video, setVideo] = useState<VideoFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = useCallback(
    (file: File) => {
      setError(null);

      // Validate file type
      if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) {
        setError(UNSUPPORTED_TYPE_MESSAGE);
        return;
      }

      // Validate file size
      if (file.size > maxFileSizeBytes) {
        setError(fileTooLargeMessage(file.size, maxFileSizeBytes));
        return;
      }

      setVideo({
        file,
        metadata: {
          filename: file.name,
          size: file.size,
          mimeType: file.type,
        },
      });
    },
    [maxFileSizeBytes]
  );

  // A file the dropzone refused never reaches handleFileSelected, so the
  // reason has to be reported here or the user sees nothing happen.
  const handleFileRejected = useCallback(
    (rejection: FileRejection) => {
      setError(
        rejection.reason === 'size'
          ? fileTooLargeMessage(rejection.file.size, maxFileSizeBytes)
          : UNSUPPORTED_TYPE_MESSAGE
      );
    },
    [maxFileSizeBytes]
  );

  const clearVideo = useCallback(() => {
    setVideo(null);
    setError(null);
  }, []);

  return { video, error, handleFileSelected, handleFileRejected, clearVideo };
}

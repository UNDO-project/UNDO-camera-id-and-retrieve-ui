'use client';
import { useState } from 'react';
import { useImageStore } from '@/container/hooks';
import { DEFAULT_IMAGE_LIMITS, type Image } from '@/primitives';
import type { FileRejection } from '@/ui/components';
import { fileTooLargeMessage } from '@/utils/formatFileSize';

const UNSUPPORTED_TYPE_MESSAGE = 'This file type is not supported. Allowed: JPEG, PNG, WebP.';

/**
 * Holds the image chosen for identification and the reason a file was refused.
 *
 * @param maxFileSizeBytes - Upload limit in bytes (see useImageLimits)
 */
export function useImageUpload(maxFileSizeBytes: number = DEFAULT_IMAGE_LIMITS.maxFileSizeBytes) {
  const imageStore = useImageStore();
  const [image, setImage] = useState<Image | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = async (file: File) => {
    try {
      setError(null);
      const storedImage = await imageStore.store(file);
      setImage(storedImage);
    } catch (err) {
      console.error('Failed to store image', err);
      setError('Failed to process image file.');
    }
  };

  // A file the dropzone refused never reaches handleImageSelected, so the
  // reason has to be reported here or the user sees nothing happen.
  const handleImageRejected = (rejection: FileRejection) => {
    setError(
      rejection.reason === 'size'
        ? fileTooLargeMessage(rejection.file.size, maxFileSizeBytes)
        : UNSUPPORTED_TYPE_MESSAGE
    );
  };

  const clearImage = () => {
    if (image) {
      imageStore.release(image);
    }
    setImage(null);
    setError(null);
  };

  return {
    image,
    error,
    handleImageSelected,
    handleImageRejected,
    clearImage,
  };
}

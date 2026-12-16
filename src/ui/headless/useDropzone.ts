'use client';
import { useState, useCallback } from 'react';

/** Why a file was not accepted: wrong MIME type, or larger than `maxSize`. */
export type FileRejectionReason = 'type' | 'size';

/** A file the dropzone refused, with the reason. */
export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
}

export interface FileValidationOptions {
  /** Accepted MIME types. `image/*` style wildcards are allowed. */
  accept?: string[];
  /** Maximum file size in bytes. */
  maxSize?: number;
}

interface UseDropzoneOptions extends FileValidationOptions {
  /** Called with the files that passed validation, if there are any. */
  onDrop: (files: File[]) => void;
  /**
   * Called with the files that failed validation, if there are any.
   * Runs before `onDrop`, so on a mixed drop the accepted files have the last word.
   */
  onReject?: (rejections: FileRejection[]) => void;
}

function isAcceptedType(file: File, accept?: string[]): boolean {
  if (!accept || accept.length === 0) return true;
  return accept.some((type) => {
    // 'image/*' matches 'image/png'
    if (type.endsWith('/*')) {
      return file.type.startsWith(type.slice(0, -1));
    }
    return file.type === type;
  });
}

/**
 * Split files into accepted ones and rejections.
 *
 * The type is checked before the size, so a file that fails both is reported
 * as an unsupported type.
 *
 * @param files - Files from a drop or a file input
 * @param options - Accepted types and size limit
 * @returns Accepted files and the rejections with their reason
 */
export function validateFiles(
  files: File[],
  options: FileValidationOptions
): { accepted: File[]; rejected: FileRejection[] } {
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];

  for (const file of files) {
    if (!isAcceptedType(file, options.accept)) {
      rejected.push({ file, reason: 'type' });
    } else if (options.maxSize && file.size > options.maxSize) {
      rejected.push({ file, reason: 'size' });
    } else {
      accepted.push(file);
    }
  }

  return { accepted, rejected };
}

/**
 * Headless hook for file dropzone logic.
 * Handles drag events, state management, and file validation.
 *
 * Rejected files are never dropped silently: they are reported through
 * `onReject`, so the caller can tell the user why nothing happened.
 *
 * @param options - Dropzone configuration including accepted types and size limits
 * @returns Drag state, event handlers and `processFiles` for files from a file input
 */
export function useDropzone(options: UseDropzoneOptions) {
  const [isDragging, setIsDragging] = useState(false);
  const { accept, maxSize, onDrop, onReject } = options;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const processFiles = useCallback(
    (files: File[]) => {
      const { accepted, rejected } = validateFiles(files, { accept, maxSize });

      if (rejected.length > 0) {
        onReject?.(rejected);
      }
      if (accepted.length > 0) {
        onDrop(accepted);
      }
    },
    [accept, maxSize, onDrop, onReject]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      processFiles(Array.from(e.dataTransfer.files));
    },
    [processFiles]
  );

  return {
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    processFiles,
  };
}

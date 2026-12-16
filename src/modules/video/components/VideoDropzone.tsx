'use client';

import { Dropzone, type FileRejection } from '@/ui/components';
import { cn } from '@/utils/cn';
import { formatFileSize } from '@/utils/formatFileSize';
import { FilmIcon } from 'lucide-react';
import { ACCEPTED_VIDEO_TYPES } from '../hooks/useVideoFile';

interface VideoDropzoneProps {
  onFileSelected: (file: File) => void;
  /** Called when a file is refused, so the reason can be shown. */
  onFileRejected?: (rejection: FileRejection) => void;
  /** Upload limit in bytes; larger files are refused and the text shows it. */
  maxSizeBytes: number;
  disabled?: boolean;
  className?: string;
}

export function VideoDropzone({
  onFileSelected,
  onFileRejected,
  maxSizeBytes,
  disabled,
  className,
}: VideoDropzoneProps) {
  return (
    <Dropzone
      onDrop={(files) => {
        if (files.length > 0) {
          onFileSelected(files[0]);
        }
      }}
      onReject={(rejections) => {
        if (rejections.length > 0) {
          onFileRejected?.(rejections[0]);
        }
      }}
      accept={ACCEPTED_VIDEO_TYPES}
      maxSize={maxSizeBytes}
      disabled={disabled}
      className={cn('h-64', className)}
    >
      <p className="text-lg font-medium">Drop video file here</p>
      <p className="text-muted-foreground text-sm">
        MP4, WebM, MOV, AVI (max {formatFileSize(maxSizeBytes)})
      </p>
      <div className="mt-4 flex items-center justify-center">
        <FilmIcon className="text-muted-foreground/50 h-8 w-8" />
      </div>
    </Dropzone>
  );
}

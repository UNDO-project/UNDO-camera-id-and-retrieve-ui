import * as React from 'react';
import { Dropzone, type FileRejection } from '@/ui/components';
import { formatFileSize } from '@/utils/formatFileSize';
import { FileImage } from 'lucide-react';

interface ImageUploadZoneProps {
  onImageSelected: (file: File) => void;
  /** Called when a file is refused, so the reason can be shown. */
  onImageRejected?: (rejection: FileRejection) => void;
  /** Upload limit in bytes; larger files are refused and the text shows it. */
  maxSizeBytes: number;
  isProcessing?: boolean;
  disabled?: boolean;
}

export function ImageUploadZone({
  onImageSelected,
  onImageRejected,
  maxSizeBytes,
  isProcessing,
  disabled,
}: ImageUploadZoneProps) {
  const handleDrop = (files: File[]) => {
    if (files.length > 0) {
      onImageSelected(files[0]);
    }
  };

  const handleReject = (rejections: FileRejection[]) => {
    if (rejections.length > 0) {
      onImageRejected?.(rejections[0]);
    }
  };

  return (
    <div className="w-full space-y-4">
      <Dropzone
        onDrop={handleDrop}
        onReject={handleReject}
        accept={['image/jpeg', 'image/png', 'image/webp']}
        maxSize={maxSizeBytes}
        disabled={isProcessing || disabled}
        className="h-64 border-dashed"
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="bg-muted rounded-full p-4">
            <FileImage className="text-muted-foreground h-8 w-8" />
          </div>
          <div>
            <p className="text-lg font-medium">Drag and drop an image here</p>
            <p className="text-lg font-medium">or click to upload</p>
            <p className="text-muted-foreground text-sm">
              Supports JPEG, PNG, WEBP up to {formatFileSize(maxSizeBytes)}
            </p>
          </div>
        </div>
      </Dropzone>
    </div>
  );
}

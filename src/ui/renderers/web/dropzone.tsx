'use client';
import * as React from 'react';
import { cn } from '@/utils/cn';
import { useDropzone, type FileRejection } from '@/ui/headless/useDropzone';
import { UploadIcon } from 'lucide-react';

interface DropzoneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'> {
  /** Called with the files that passed validation. */
  onDrop: (files: File[]) => void;
  /** Called with files that were refused (wrong type or over `maxSize`). */
  onReject?: (rejections: FileRejection[]) => void;
  accept?: string[];
  maxSize?: number;
  disabled?: boolean;
}

export function Dropzone({
  className,
  onDrop,
  onReject,
  accept,
  maxSize,
  disabled,
  children,
  ...props
}: DropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const { isDragging, handleDragOver, handleDragLeave, handleDrop, processFiles } = useDropzone({
    onDrop,
    onReject,
    accept,
    maxSize,
  });

  const handleDragOverEvent = (e: React.DragEvent) => {
    if (disabled) return;
    handleDragOver(e);
  };

  const handleDragLeaveEvent = (e: React.DragEvent) => {
    if (disabled) return;
    handleDragLeave();
  };

  const handleDropEvent = (e: React.DragEvent) => {
    if (disabled) return;
    handleDrop(e);
  };

  const handleClick = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    // Same validation as a drop: the picker's accept filter can be bypassed,
    // and it knows nothing about the size limit.
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      processFiles(files);
    }
    // Reset input value to allow selecting same file again
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div
      className={cn(
        'border-muted-foreground/25 relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center transition-colors',
        isDragging && !disabled && 'border-primary bg-primary/5',
        disabled && 'cursor-not-allowed opacity-60',
        !disabled && 'hover:bg-muted/50 cursor-pointer',
        className
      )}
      onDragOver={handleDragOverEvent}
      onDragLeave={handleDragLeaveEvent}
      onDrop={handleDropEvent}
      onClick={handleClick}
      {...props}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleFileInput}
        accept={accept?.join(',')}
        disabled={disabled}
      />
      <div className="flex flex-col items-center gap-2">
        <div className="bg-background rounded-full p-4 shadow-sm">
          <UploadIcon className="text-muted-foreground h-8 w-8" />
        </div>
        <div className="flex flex-col gap-1">
          {children || (
            <>
              <p className="text-lg font-medium">Drop images here</p>
              <p className="text-muted-foreground text-sm">or click to upload</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

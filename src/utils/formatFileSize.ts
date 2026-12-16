const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/**
 * Format a size in bytes for display, in binary units (1 MB = 1024 KB).
 *
 * Trailing zeros are dropped: 500 MB, 1.4 GB, 10.02 MB.
 *
 * @param bytes - Size in bytes
 * @param fractionDigits - Maximum number of decimals (default 1)
 * @returns Human-readable size, e.g. "1.4 GB"
 */
export function formatFileSize(bytes: number, fractionDigits = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';

  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }

  return `${Number(value.toFixed(fractionDigits))} ${UNITS[unit]}`;
}

/**
 * Message for a file that is over the upload limit.
 *
 * A file just over the limit would read "This file is 10 MB. The maximum
 * upload size is 10 MB." with one decimal, so the size gets a second decimal
 * when both would look the same.
 *
 * @param fileSizeBytes - Size of the rejected file in bytes
 * @param maxSizeBytes - Upload limit in bytes
 * @returns Sentence naming the file size and the limit
 */
export function fileTooLargeMessage(fileSizeBytes: number, maxSizeBytes: number): string {
  const limit = formatFileSize(maxSizeBytes);
  let size = formatFileSize(fileSizeBytes);
  if (size === limit) {
    size = formatFileSize(fileSizeBytes, 2);
  }
  return `This file is ${size}. The maximum upload size is ${limit}.`;
}

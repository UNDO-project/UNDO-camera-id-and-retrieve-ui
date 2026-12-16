import { describe, it, expect } from 'vitest';
import { formatFileSize, fileTooLargeMessage } from '../formatFileSize';

const KB = 1024;
const MB = 1024 * KB;
const GB = 1024 * MB;

describe('formatFileSize', () => {
  it.each([
    [0, '0 B'],
    [512, '512 B'],
    [1536, '1.5 KB'],
    [10 * MB, '10 MB'],
    [500 * MB, '500 MB'],
    [14.2 * MB, '14.2 MB'],
    [1.4 * GB, '1.4 GB'],
    [2048 * MB, '2 GB'],
  ])('formats %d bytes as %s', (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });

  it('returns 0 B for values that are not a size', () => {
    expect(formatFileSize(-5)).toBe('0 B');
    expect(formatFileSize(Number.NaN)).toBe('0 B');
  });

  it('uses more decimals when asked', () => {
    expect(formatFileSize(10.02 * MB, 2)).toBe('10.02 MB');
  });
});

describe('fileTooLargeMessage', () => {
  it('names the file size and the limit', () => {
    expect(fileTooLargeMessage(1.4 * GB, 500 * MB)).toBe(
      'This file is 1.4 GB. The maximum upload size is 500 MB.'
    );
  });

  it('adds a decimal when the file is only just over the limit', () => {
    expect(fileTooLargeMessage(10.02 * MB, 10 * MB)).toBe(
      'This file is 10.02 MB. The maximum upload size is 10 MB.'
    );
  });
});

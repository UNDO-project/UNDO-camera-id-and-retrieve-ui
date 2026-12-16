import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useVideoFile } from '../useVideoFile';

const MB = 1024 * 1024;

function fileOf(name: string, type: string, size: number): File {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('useVideoFile', () => {
  it('accepts a video under the limit', () => {
    const { result } = renderHook(() => useVideoFile(500 * MB));
    const file = fileOf('clip.mp4', 'video/mp4', 10 * MB);

    act(() => result.current.handleFileSelected(file));

    expect(result.current.error).toBeNull();
    expect(result.current.video?.file).toBe(file);
    expect(result.current.video?.metadata).toEqual({
      filename: 'clip.mp4',
      size: 10 * MB,
      mimeType: 'video/mp4',
    });
  });

  it('names the file size and the limit for a file that is too large', () => {
    const { result } = renderHook(() => useVideoFile(500 * MB));

    act(() => result.current.handleFileSelected(fileOf('big.mp4', 'video/mp4', 1400 * MB)));

    expect(result.current.video).toBeNull();
    expect(result.current.error).toBe('This file is 1.4 GB. The maximum upload size is 500 MB.');
  });

  it('uses the limit it is given, not a built-in one', () => {
    const { result } = renderHook(() => useVideoFile(2048 * MB));

    act(() => result.current.handleFileSelected(fileOf('big.mp4', 'video/mp4', 1400 * MB)));

    expect(result.current.error).toBeNull();
    expect(result.current.video).not.toBeNull();
  });

  it('falls back to the default limit of 500 MB', () => {
    const { result } = renderHook(() => useVideoFile());

    act(() => result.current.handleFileSelected(fileOf('big.mp4', 'video/mp4', 501 * MB)));

    expect(result.current.error).toBe('This file is 501 MB. The maximum upload size is 500 MB.');
  });

  it('rejects an unsupported type', () => {
    const { result } = renderHook(() => useVideoFile(500 * MB));

    act(() => result.current.handleFileSelected(fileOf('notes.txt', 'text/plain', 10)));

    expect(result.current.video).toBeNull();
    expect(result.current.error).toBe(
      'This file type is not supported. Allowed: MP4, WebM, MOV, AVI.'
    );
  });

  it('reports a size rejection from the dropzone', () => {
    const { result } = renderHook(() => useVideoFile(500 * MB));
    const file = fileOf('big.mp4', 'video/mp4', 1400 * MB);

    act(() => result.current.handleFileRejected({ file, reason: 'size' }));

    expect(result.current.error).toBe('This file is 1.4 GB. The maximum upload size is 500 MB.');
  });

  it('reports a type rejection from the dropzone', () => {
    const { result } = renderHook(() => useVideoFile(500 * MB));
    const file = fileOf('notes.txt', 'text/plain', 10);

    act(() => result.current.handleFileRejected({ file, reason: 'type' }));

    expect(result.current.error).toBe(
      'This file type is not supported. Allowed: MP4, WebM, MOV, AVI.'
    );
  });

  it('clears the error and the video', () => {
    const { result } = renderHook(() => useVideoFile(500 * MB));
    const file = fileOf('big.mp4', 'video/mp4', 1400 * MB);

    act(() => result.current.handleFileRejected({ file, reason: 'size' }));
    act(() => result.current.clearVideo());

    expect(result.current.error).toBeNull();
    expect(result.current.video).toBeNull();
  });

  it('lets an accepted file replace an earlier rejection', () => {
    const { result } = renderHook(() => useVideoFile(500 * MB));
    const big = fileOf('big.mp4', 'video/mp4', 1400 * MB);
    const good = fileOf('clip.mp4', 'video/mp4', 10 * MB);

    act(() => {
      result.current.handleFileRejected({ file: big, reason: 'size' });
      result.current.handleFileSelected(good);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.video?.file).toBe(good);
  });
});

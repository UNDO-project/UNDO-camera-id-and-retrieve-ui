import { renderHook, act, createWrapper } from '@/test/utils';
import { useImageUpload } from '../useImageUpload';
import { describe, it, expect, vi } from 'vitest';
import { createServices } from '@/services/factory';
import type { Image } from '@/primitives';

describe('useImageUpload', () => {
  it('handles image selection', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const mockStoredImage: Image = {
      file: new File([''], 'test.jpg'),
      preview: 'blob:test',
      metadata: { width: 100, height: 100, size: 100, mimeType: 'image/jpeg' },
    };

    vi.spyOn(services.imageStore, 'store').mockResolvedValue(mockStoredImage);

    const { result } = renderHook(() => useImageUpload(), {
      wrapper: createWrapper(services),
    });

    const file = new File([''], 'test.jpg');

    await act(async () => {
      await result.current.handleImageSelected(file);
    });

    expect(result.current.image).toEqual(mockStoredImage);
    expect(services.imageStore.store).toHaveBeenCalledWith(file);
  });

  it('reports an image that is too large with its size and the limit', () => {
    const { result } = renderHook(() => useImageUpload(10 * 1024 * 1024), {
      wrapper: createWrapper(),
    });
    const file = new File([''], 'big.jpg', { type: 'image/jpeg' });
    Object.defineProperty(file, 'size', { value: 14.2 * 1024 * 1024 });

    act(() => result.current.handleImageRejected({ file, reason: 'size' }));

    expect(result.current.image).toBeNull();
    expect(result.current.error).toBe('This file is 14.2 MB. The maximum upload size is 10 MB.');
  });

  it('uses the limit it is given in the message', () => {
    const { result } = renderHook(() => useImageUpload(25 * 1024 * 1024), {
      wrapper: createWrapper(),
    });
    const file = new File([''], 'big.jpg', { type: 'image/jpeg' });
    Object.defineProperty(file, 'size', { value: 30 * 1024 * 1024 });

    act(() => result.current.handleImageRejected({ file, reason: 'size' }));

    expect(result.current.error).toBe('This file is 30 MB. The maximum upload size is 25 MB.');
  });

  it('reports an unsupported file type', () => {
    const { result } = renderHook(() => useImageUpload(), { wrapper: createWrapper() });
    const file = new File([''], 'clip.mp4', { type: 'video/mp4' });

    act(() => result.current.handleImageRejected({ file, reason: 'type' }));

    expect(result.current.error).toBe('This file type is not supported. Allowed: JPEG, PNG, WebP.');
  });

  it('clears a rejection message', () => {
    const { result } = renderHook(() => useImageUpload(), { wrapper: createWrapper() });
    const file = new File([''], 'clip.mp4', { type: 'video/mp4' });

    act(() => result.current.handleImageRejected({ file, reason: 'type' }));
    act(() => result.current.clearImage());

    expect(result.current.error).toBeNull();
  });

  it('handles clear image', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const mockImage: Image = {
      file: new File([''], 'test.jpg'),
      preview: 'blob:test',
      metadata: { width: 100, height: 100, size: 100, mimeType: 'image/jpeg' },
    };

    vi.spyOn(services.imageStore, 'store').mockResolvedValue(mockImage);
    vi.spyOn(services.imageStore, 'release').mockImplementation(() => {});

    const { result } = renderHook(() => useImageUpload(), {
      wrapper: createWrapper(services),
    });

    await act(async () => {
      await result.current.handleImageSelected(new File([''], 'test.jpg'));
    });

    expect(result.current.image).not.toBeNull();

    act(() => {
      result.current.clearImage();
    });

    expect(result.current.image).toBeNull();
    expect(services.imageStore.release).toHaveBeenCalledWith(mockImage);
  });
});

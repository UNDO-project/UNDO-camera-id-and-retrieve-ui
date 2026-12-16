import { renderHook, waitFor, createWrapper } from '@/test/utils';
import { describe, it, expect, vi } from 'vitest';
import { createServices } from '@/services/factory';
import { DEFAULT_VIDEO_LIMITS } from '@/primitives';
import { useVideoLimits } from '../useVideoLimits';

const MB = 1024 * 1024;

describe('useVideoLimits', () => {
  it('returns the defaults while the limits are loading', () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    vi.spyOn(services.videoUpload, 'getLimits').mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useVideoLimits(), { wrapper: createWrapper(services) });

    expect(result.current).toEqual(DEFAULT_VIDEO_LIMITS);
  });

  it('returns the limits reported by the service', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const serverLimits = { maxFileSizeBytes: 2048 * MB, maxDurationMinutes: 120 };
    vi.spyOn(services.videoUpload, 'getLimits').mockResolvedValue(serverLimits);

    const { result } = renderHook(() => useVideoLimits(), { wrapper: createWrapper(services) });

    await waitFor(() => expect(result.current).toEqual(serverLimits));
  });

  it('keeps the defaults when the service fails', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const getLimits = vi
      .spyOn(services.videoUpload, 'getLimits')
      .mockRejectedValue(new Error('Request failed with status code 404'));

    const { result } = renderHook(() => useVideoLimits(), { wrapper: createWrapper(services) });

    await waitFor(() => expect(getLimits).toHaveBeenCalled());
    expect(result.current).toEqual(DEFAULT_VIDEO_LIMITS);
    expect(result.current.maxFileSizeBytes).toBe(500 * MB);
  });
});

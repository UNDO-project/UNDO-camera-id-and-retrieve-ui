import { renderHook, waitFor, createWrapper } from '@/test/utils';
import { describe, it, expect, vi } from 'vitest';
import { createServices } from '@/services/factory';
import { DEFAULT_IMAGE_LIMITS } from '@/primitives';
import { useImageLimits } from '../useImageLimits';

const MB = 1024 * 1024;

describe('useImageLimits', () => {
  it('returns the defaults while the limits are loading', () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    vi.spyOn(services.identification, 'getLimits').mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useImageLimits(), { wrapper: createWrapper(services) });

    expect(result.current).toEqual(DEFAULT_IMAGE_LIMITS);
  });

  it('returns the limits reported by the service', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    vi.spyOn(services.identification, 'getLimits').mockResolvedValue({
      maxFileSizeBytes: 25 * MB,
    });

    const { result } = renderHook(() => useImageLimits(), { wrapper: createWrapper(services) });

    await waitFor(() => expect(result.current).toEqual({ maxFileSizeBytes: 25 * MB }));
  });

  it('keeps the defaults when the service fails', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const getLimits = vi
      .spyOn(services.identification, 'getLimits')
      .mockRejectedValue(new Error('Request failed with status code 404'));

    const { result } = renderHook(() => useImageLimits(), { wrapper: createWrapper(services) });

    await waitFor(() => expect(getLimits).toHaveBeenCalled());
    expect(result.current).toEqual(DEFAULT_IMAGE_LIMITS);
    expect(result.current.maxFileSizeBytes).toBe(10 * MB);
  });
});

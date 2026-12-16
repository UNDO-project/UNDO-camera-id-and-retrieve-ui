import axios, { AxiosError, type AxiosAdapter } from 'axios';
import { describe, it, expect, vi } from 'vitest';
import { addRetryInterceptor } from '../retry';

/** An axios instance whose every request fails without a response. */
function failingInstance() {
  const adapter = vi.fn<AxiosAdapter>((config) =>
    Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK, config))
  );
  const instance = axios.create({ adapter });
  addRetryInterceptor(instance, { retryDelay: () => 0 });
  return { instance, adapter };
}

describe('retry interceptor', () => {
  it('retries a failed request three times by default', async () => {
    const { instance, adapter } = failingInstance();

    await expect(instance.get('/api/v1/health')).rejects.toThrow('Network Error');

    expect(adapter).toHaveBeenCalledTimes(4); // first attempt + 3 retries
  });

  it('does not retry a request that opted out', async () => {
    const { instance, adapter } = failingInstance();

    await expect(
      instance.post('/api/v1/process-video', new FormData(), { skipRetry: true })
    ).rejects.toThrow('Network Error');

    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it('does not retry a response other than 503', async () => {
    const adapter = vi.fn<AxiosAdapter>((config) =>
      Promise.reject(
        new AxiosError(
          'Request failed with status code 413',
          AxiosError.ERR_BAD_REQUEST,
          config,
          {},
          {
            status: 413,
            statusText: 'Request Entity Too Large',
            data: {},
            headers: {},
            config,
          }
        )
      )
    );
    const instance = axios.create({ adapter });
    addRetryInterceptor(instance, { retryDelay: () => 0 });

    await expect(instance.post('/api/v1/identify')).rejects.toThrow();

    expect(adapter).toHaveBeenCalledTimes(1);
  });
});

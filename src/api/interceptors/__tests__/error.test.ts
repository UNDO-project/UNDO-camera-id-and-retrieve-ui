import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { describe, it, expect } from 'vitest';
import { ApiError, handleError, TOO_LARGE_MESSAGE } from '../error';

function responseError(status: number, data: unknown): AxiosError {
  const config = { url: '/api/v1/process-video' } as InternalAxiosRequestConfig;
  const response = { status, data, config } as AxiosResponse;
  return new AxiosError(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_REQUEST,
    config,
    {},
    response
  );
}

function thrownBy(error: AxiosError): unknown {
  try {
    handleError(error);
  } catch (thrown) {
    return thrown;
  }
  throw new Error('handleError did not throw');
}

describe('handleError', () => {
  it('uses the server detail as the message', () => {
    const detail = 'File size (1400.0 MB) exceeds the maximum allowed size (500 MB)';

    const error = thrownBy(responseError(413, { detail })) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe(detail);
    expect(error.status).toBe(413);
    expect(error.endpoint).toBe('/api/v1/process-video');
    expect(error.data).toEqual({ detail });
  });

  it('uses the detail for other statuses too', () => {
    const detail = 'Video validation failed: Video duration (45.0 minutes) exceeds maximum';

    expect((thrownBy(responseError(400, { detail })) as ApiError).message).toBe(detail);
  });

  it('keeps the Axios message when detail is a list (422)', () => {
    const data = { detail: [{ loc: ['body', 'file'], msg: 'Field required' }] };

    const error = thrownBy(responseError(422, data)) as ApiError;

    expect(error.message).toBe('Request failed with status code 422');
    expect(error.data).toEqual(data);
  });

  it.each([[undefined], [null], [''], [{}], [{ detail: '   ' }]])(
    'keeps the Axios message when there is no usable detail (%j)',
    (data) => {
      const error = thrownBy(responseError(500, data)) as ApiError;

      expect(error.message).toBe('Request failed with status code 500');
    }
  );

  it('gives a 413 without a detail a readable message (proxy HTML page)', () => {
    const html = '<html><head><title>413 Request Entity Too Large</title></head></html>';

    const error = thrownBy(responseError(413, html)) as ApiError;

    expect(error.message).toBe(TOO_LARGE_MESSAGE);
    expect(error.status).toBe(413);
  });

  it('rethrows an error without a response unchanged', () => {
    const networkError = new AxiosError('Network Error', AxiosError.ERR_NETWORK);

    expect(thrownBy(networkError)).toBe(networkError);
  });
});

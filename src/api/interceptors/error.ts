import { AxiosError } from 'axios';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public endpoint: string,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Shown for a 413 that carries no reason, e.g. the HTML page of a reverse proxy. */
export const TOO_LARGE_MESSAGE = 'This file is larger than the server accepts.';

/**
 * Pick the message a user should see for a failed response.
 *
 * The API explains its rejections in a string `detail` ("File size (1400.0 MB)
 * exceeds the maximum allowed size (500 MB)"). Axios's own message ("Request
 * failed with status code 400") is only the fallback, for example for a 422
 * whose `detail` is a list of field errors.
 */
function messageFor(error: AxiosError): string {
  const data = error.response?.data as { detail?: unknown } | null | undefined;
  const detail = data && typeof data === 'object' ? data.detail : undefined;

  if (typeof detail === 'string' && detail.trim() !== '') {
    return detail;
  }
  if (error.response?.status === 413) {
    return TOO_LARGE_MESSAGE;
  }
  return error.message;
}

export function handleError(error: AxiosError): Promise<never> {
  if (error.response) {
    throw new ApiError(
      messageFor(error),
      error.response.status,
      error.config?.url || '',
      error.response.data
    );
  }
  throw error;
}

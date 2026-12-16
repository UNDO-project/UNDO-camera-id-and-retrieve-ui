# API Client Module

This module handles all HTTP communication with the backend.

- `client.ts`: Wraps Axios with a clean interface.
- `endpoints.ts`: Centralized API endpoint constants.
- `types.ts`: TypeScript types generated from `openapi.json`.
- `interceptors/`: Request/Response interceptors (error handling, retries).
  - `error.ts` turns a failed response into an `ApiError`. Its message is the server's reason when the response has a string `detail` (for example "File size (1400.0 MB) exceeds the maximum allowed size (500 MB)"), otherwise Axios's own message. A `413` without a reason gets a fixed "larger than the server accepts" message.
  - `retry.ts` re-sends a request that got no response, up to three times. Pass `skipRetry: true` in the request config for requests that must not be repeated, such as the video upload.

## Usage

```typescript
import { createApiClient } from './client';
import { ENDPOINTS } from './endpoints';

const api = createApiClient({ baseUrl: 'http://localhost:8000' });

async function checkHealth() {
  try {
    const response = await api.get(ENDPOINTS.HEALTH);
    console.log(response.data);
  } catch (error) {
    // Error is already typed as ApiError
    console.error(error);
  }
}
```

## Updating Types

To update the API types from the backend OpenAPI spec:

```bash
npx openapi-typescript openapi.json -o src/api/types.ts
```

import { render, screen, fireEvent, waitFor } from '@/test/utils';
import { IdentificationFeature } from '../IdentificationFeature';
import { describe, it, expect, vi } from 'vitest';
import { createServices } from '@/services/factory';

const MB = 1024 * 1024;

function fileOf(name: string, type: string, size: number): File {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

/** The dropzone is disabled until the readiness check has answered. */
async function readyFileInput(): Promise<HTMLInputElement> {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  await waitFor(() => expect(input).not.toBeDisabled());
  return input;
}

describe('IdentificationFeature', () => {
  it('renders upload zone by default', () => {
    render(<IdentificationFeature />);
    expect(screen.getByText(/drag and drop an image here/i)).toBeInTheDocument();
    expect(screen.getByText(/supports jpeg, png, webp/i)).toBeInTheDocument();
  });

  it('shows the default limit in the dropzone', () => {
    render(<IdentificationFeature />);

    expect(screen.getByText(/up to 10 MB/)).toBeInTheDocument();
  });

  it('shows the limit reported by the service in the dropzone', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    vi.spyOn(services.identification, 'getLimits').mockResolvedValue({
      maxFileSizeBytes: 25 * MB,
    });

    render(<IdentificationFeature />, { services });

    await waitFor(() => expect(screen.getByText(/up to 25 MB/)).toBeInTheDocument());
  });

  it('tells the user when an image is too large and does not process it', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const store = vi.spyOn(services.imageStore, 'store');
    const identify = vi.spyOn(services.identification, 'identify');

    render(<IdentificationFeature />, { services });
    const input = await readyFileInput();

    fireEvent.change(input, {
      target: { files: [fileOf('big.jpg', 'image/jpeg', 14.2 * MB)] },
    });

    expect(await screen.findByText('Upload Failed')).toBeInTheDocument();
    expect(
      screen.getByText('This file is 14.2 MB. The maximum upload size is 10 MB.')
    ).toBeInTheDocument();
    // Still on the upload screen, and nothing was stored or sent
    expect(screen.getByText(/drag and drop an image here/i)).toBeInTheDocument();
    expect(store).not.toHaveBeenCalled();
    expect(identify).not.toHaveBeenCalled();
  });

  it('applies the limit reported by the service', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    vi.spyOn(services.identification, 'getLimits').mockResolvedValue({
      maxFileSizeBytes: 5 * MB,
    });

    render(<IdentificationFeature />, { services });
    await waitFor(() => expect(screen.getByText(/up to 5 MB/)).toBeInTheDocument());
    const input = await readyFileInput();

    fireEvent.change(input, { target: { files: [fileOf('photo.jpg', 'image/jpeg', 8 * MB)] } });

    expect(
      await screen.findByText('This file is 8 MB. The maximum upload size is 5 MB.')
    ).toBeInTheDocument();
  });

  it('tells the user when the file is not a supported image', async () => {
    render(<IdentificationFeature />);
    const input = await readyFileInput();

    fireEvent.change(input, { target: { files: [fileOf('clip.mp4', 'video/mp4', MB)] } });

    expect(
      await screen.findByText('This file type is not supported. Allowed: JPEG, PNG, WebP.')
    ).toBeInTheDocument();
  });
});

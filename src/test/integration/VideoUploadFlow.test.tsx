import { render, screen, fireEvent, waitFor } from '@/test/utils';
import { VideoUploadFeature } from '@/modules/video';
import { describe, it, expect, vi } from 'vitest';
import { createServices } from '@/services/factory';
import { ApiError } from '@/api';

const MB = 1024 * 1024;

function fileOf(name: string, type: string, size: number): File {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

function pickFile(file: File) {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
}

describe('Video Upload Flow', () => {
  it('handles full upload lifecycle', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });

    render(<VideoUploadFeature />, { services });

    // 1. Initial State
    expect(screen.getByText(/drop video file here/i)).toBeInTheDocument();

    // 2. Simulate File Drop
    const file = new File(['dummy content'], 'test-video.mp4', { type: 'video/mp4' });

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (input) {
      fireEvent.change(input, { target: { files: [file] } });
    } else {
      const dropzone = screen.getByText(/drop video file here/i).closest('div');
      fireEvent.drop(dropzone!, { dataTransfer: { files: [file] } });
    }

    // 3. Verify Queued/Processing State
    await waitFor(() => expect(screen.getByText('test-video.mp4')).toBeInTheDocument());

    // It should eventually show processing progress
    await waitFor(() => expect(screen.queryByText(/Processing.../)).toBeInTheDocument());

    // 4. Verify Completion
    // The mock service takes ~10 seconds to complete (20 steps * 500ms)
    await waitFor(() => expect(screen.getByText(/Completed/)).toBeInTheDocument(), {
      timeout: 15000,
    });

    // 5. Verify Download Button
    expect(screen.getByText(/Download Result/i)).toBeInTheDocument();

    // 6. The result is temporary and the card says so
    expect(screen.getByText(/Available for download until/)).toBeInTheDocument();
  }, 20000); // Increase test timeout to 20s

  it('releases the server-side task on Start Over', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const deleteSpy = vi.spyOn(services.videoUpload, 'deleteTask');

    render(<VideoUploadFeature />, { services });

    const file = new File(['dummy content'], 'reset-video.mp4', { type: 'video/mp4' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByText('reset-video.mp4')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText(/Start Over/i)).toBeInTheDocument());

    fireEvent.click(screen.getByText(/Start Over/i));

    await waitFor(() => expect(deleteSpy).toHaveBeenCalledTimes(1));
    expect(deleteSpy).toHaveBeenCalledWith(expect.any(String));
    await waitFor(() => expect(screen.getByText(/drop video file here/i)).toBeInTheDocument());
  });

  it('still returns to the dropzone when the delete fails', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    vi.spyOn(services.videoUpload, 'deleteTask').mockRejectedValue(new Error('Task not found'));

    render(<VideoUploadFeature />, { services });

    const file = new File(['dummy content'], 'fail-video.mp4', { type: 'video/mp4' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByText(/Start Over/i)).toBeInTheDocument());
    fireEvent.click(screen.getByText(/Start Over/i));

    await waitFor(() => expect(screen.getByText(/drop video file here/i)).toBeInTheDocument());
  });

  it('tells the user when a video is over the limit and never uploads it', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const upload = vi.spyOn(services.videoUpload, 'upload');

    render(<VideoUploadFeature />, { services });

    pickFile(fileOf('big.mp4', 'video/mp4', 1400 * MB));

    expect(await screen.findByText('Upload Failed')).toBeInTheDocument();
    expect(
      screen.getByText('This file is 1.4 GB. The maximum upload size is 500 MB.')
    ).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();

    // "Try again" brings the dropzone back
    fireEvent.click(screen.getByText(/try again/i));
    expect(await screen.findByText(/drop video file here/i)).toBeInTheDocument();
  });

  it('tells the user when a dropped video is over the limit', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const upload = vi.spyOn(services.videoUpload, 'upload');

    render(<VideoUploadFeature />, { services });

    const dropzone = document.querySelector('input[type="file"]')!.parentElement!;
    fireEvent.drop(dropzone, {
      dataTransfer: { files: [fileOf('big.mp4', 'video/mp4', 1400 * MB)] },
    });

    expect(
      await screen.findByText('This file is 1.4 GB. The maximum upload size is 500 MB.')
    ).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
  });

  it('tells the user when the file type is not supported', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const upload = vi.spyOn(services.videoUpload, 'upload');

    render(<VideoUploadFeature />, { services });

    pickFile(fileOf('notes.txt', 'text/plain', 10));

    expect(
      await screen.findByText('This file type is not supported. Allowed: MP4, WebM, MOV, AVI.')
    ).toBeInTheDocument();
    expect(upload).not.toHaveBeenCalled();
  });

  it('shows the default limit in the dropzone', () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });

    render(<VideoUploadFeature />, { services });

    expect(screen.getByText(/max 500 MB/)).toBeInTheDocument();
  });

  it('follows the limit reported by the service', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    vi.spyOn(services.videoUpload, 'getLimits').mockResolvedValue({
      maxFileSizeBytes: 2048 * MB,
      maxDurationMinutes: 120,
    });

    render(<VideoUploadFeature />, { services });

    // The text shows the server's limit ...
    await waitFor(() => expect(screen.getByText(/max 2 GB/)).toBeInTheDocument());

    // ... and a 1.4 GB file, over the built-in default, is now accepted
    pickFile(fileOf('large-video.mp4', 'video/mp4', 1400 * MB));

    await waitFor(() => expect(screen.getByText('large-video.mp4')).toBeInTheDocument());
    expect(screen.queryByText('Upload Failed')).not.toBeInTheDocument();
  });

  it("shows the server's reason when the server rejects the upload", async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });
    const detail = 'File size (600.0 MB) exceeds the maximum allowed size (500 MB)';
    vi.spyOn(services.videoUpload, 'upload').mockRejectedValue(
      new ApiError(detail, 413, '/api/v1/process-video', { detail })
    );

    render(<VideoUploadFeature />, { services });

    pickFile(fileOf('stale-limit.mp4', 'video/mp4', 400 * MB));

    expect(await screen.findByText('Upload Failed')).toBeInTheDocument();
    expect(screen.getByText(detail)).toBeInTheDocument();
  });

  it('sends the high quality option when toggled before upload', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });

    render(<VideoUploadFeature />, { services });

    const checkbox = screen.getByLabelText(/h\.264 export/i);
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();

    const file = new File(['dummy content'], 'hq-video.mp4', { type: 'video/mp4' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByText('hq-video.mp4')).toBeInTheDocument());
    // The mock service echoes the requested option back in progress
    await waitFor(() => expect(screen.getByText('H.264')).toBeInTheDocument());
  });

  it('does not send high quality by default', async () => {
    const services = createServices({ apiBaseUrl: 'http://localhost', useMocks: true });

    render(<VideoUploadFeature />, { services });

    const file = new File(['dummy content'], 'default-video.mp4', { type: 'video/mp4' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByText('default-video.mp4')).toBeInTheDocument());
    expect(screen.queryByText('H.264')).not.toBeInTheDocument();
  });
});

import { render, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Dropzone } from '../dropzone';

const MB = 1024 * 1024;

function fileOf(name: string, type: string, size: number): File {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

function setup(props: Partial<React.ComponentProps<typeof Dropzone>> = {}) {
  const onDrop = vi.fn();
  const onReject = vi.fn();
  const { container } = render(
    <Dropzone
      onDrop={onDrop}
      onReject={onReject}
      accept={['video/mp4']}
      maxSize={500 * MB}
      {...props}
    />
  );
  const input = container.querySelector('input[type="file"]') as HTMLInputElement;
  const zone = container.firstChild as HTMLElement;
  return { onDrop, onReject, input, zone };
}

describe('Dropzone', () => {
  it('passes a picked file to onDrop', () => {
    const { onDrop, onReject, input } = setup();
    const video = fileOf('clip.mp4', 'video/mp4', 10 * MB);

    fireEvent.change(input, { target: { files: [video] } });

    expect(onDrop).toHaveBeenCalledWith([video]);
    expect(onReject).not.toHaveBeenCalled();
  });

  it('reports a picked file over the limit through onReject', () => {
    const { onDrop, onReject, input } = setup();
    const video = fileOf('big.mp4', 'video/mp4', 1400 * MB);

    fireEvent.change(input, { target: { files: [video] } });

    expect(onReject).toHaveBeenCalledWith([{ file: video, reason: 'size' }]);
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('reports a picked file of the wrong type through onReject', () => {
    const { onDrop, onReject, input } = setup();
    const text = fileOf('notes.txt', 'text/plain', 10);

    fireEvent.change(input, { target: { files: [text] } });

    expect(onReject).toHaveBeenCalledWith([{ file: text, reason: 'type' }]);
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('reports a dropped file over the limit through onReject', () => {
    const { onDrop, onReject, zone } = setup();
    const video = fileOf('big.mp4', 'video/mp4', 1400 * MB);

    fireEvent.drop(zone, { dataTransfer: { files: [video] } });

    expect(onReject).toHaveBeenCalledWith([{ file: video, reason: 'size' }]);
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('ignores files while disabled', () => {
    const { onDrop, onReject, input, zone } = setup({ disabled: true });
    const video = fileOf('big.mp4', 'video/mp4', 1400 * MB);

    fireEvent.change(input, { target: { files: [video] } });
    fireEvent.drop(zone, { dataTransfer: { files: [video] } });

    expect(onDrop).not.toHaveBeenCalled();
    expect(onReject).not.toHaveBeenCalled();
  });
});

import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useDropzone, validateFiles } from '../useDropzone';

const MB = 1024 * 1024;

function fileOf(name: string, type: string, size: number): File {
  const file = new File([''], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

function dropEvent(files: File[]): React.DragEvent {
  return { preventDefault: vi.fn(), dataTransfer: { files } } as unknown as React.DragEvent;
}

describe('validateFiles', () => {
  it('accepts a file of an allowed type under the size limit', () => {
    const video = fileOf('clip.mp4', 'video/mp4', 10 * MB);

    const result = validateFiles([video], { accept: ['video/mp4'], maxSize: 500 * MB });

    expect(result.accepted).toEqual([video]);
    expect(result.rejected).toEqual([]);
  });

  it('rejects a file over the size limit with reason "size"', () => {
    const video = fileOf('big.mp4', 'video/mp4', 501 * MB);

    const result = validateFiles([video], { accept: ['video/mp4'], maxSize: 500 * MB });

    expect(result.accepted).toEqual([]);
    expect(result.rejected).toEqual([{ file: video, reason: 'size' }]);
  });

  it('accepts a file that is exactly at the limit', () => {
    const video = fileOf('edge.mp4', 'video/mp4', 500 * MB);

    expect(validateFiles([video], { maxSize: 500 * MB }).accepted).toEqual([video]);
  });

  it('rejects a file of another type with reason "type"', () => {
    const text = fileOf('notes.txt', 'text/plain', 10);

    const result = validateFiles([text], { accept: ['video/mp4'] });

    expect(result.rejected).toEqual([{ file: text, reason: 'type' }]);
  });

  it('reports the type when a file fails both checks', () => {
    const text = fileOf('huge.txt', 'text/plain', 501 * MB);

    const result = validateFiles([text], { accept: ['video/mp4'], maxSize: 500 * MB });

    expect(result.rejected).toEqual([{ file: text, reason: 'type' }]);
  });

  it('supports wildcard types', () => {
    const png = fileOf('a.png', 'image/png', 10);
    const mp4 = fileOf('a.mp4', 'video/mp4', 10);

    const result = validateFiles([png, mp4], { accept: ['image/*'] });

    expect(result.accepted).toEqual([png]);
    expect(result.rejected).toEqual([{ file: mp4, reason: 'type' }]);
  });

  it('accepts everything without options', () => {
    const file = fileOf('anything.bin', 'application/octet-stream', 999 * MB);

    expect(validateFiles([file], {}).accepted).toEqual([file]);
  });
});

describe('useDropzone', () => {
  const options = { accept: ['video/mp4'], maxSize: 500 * MB };

  it('passes an accepted file to onDrop only', () => {
    const onDrop = vi.fn();
    const onReject = vi.fn();
    const video = fileOf('clip.mp4', 'video/mp4', 10 * MB);
    const { result } = renderHook(() => useDropzone({ ...options, onDrop, onReject }));

    act(() => result.current.handleDrop(dropEvent([video])));

    expect(onDrop).toHaveBeenCalledWith([video]);
    expect(onReject).not.toHaveBeenCalled();
  });

  it('reports an oversized file through onReject and does not call onDrop', () => {
    const onDrop = vi.fn();
    const onReject = vi.fn();
    const video = fileOf('big.mp4', 'video/mp4', 1400 * MB);
    const { result } = renderHook(() => useDropzone({ ...options, onDrop, onReject }));

    act(() => result.current.handleDrop(dropEvent([video])));

    expect(onReject).toHaveBeenCalledWith([{ file: video, reason: 'size' }]);
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('reports a wrong type through onReject', () => {
    const onDrop = vi.fn();
    const onReject = vi.fn();
    const text = fileOf('notes.txt', 'text/plain', 10);
    const { result } = renderHook(() => useDropzone({ ...options, onDrop, onReject }));

    act(() => result.current.handleDrop(dropEvent([text])));

    expect(onReject).toHaveBeenCalledWith([{ file: text, reason: 'type' }]);
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('calls onReject before onDrop on a mixed drop', () => {
    const calls: string[] = [];
    const onDrop = vi.fn(() => calls.push('drop'));
    const onReject = vi.fn(() => calls.push('reject'));
    const good = fileOf('clip.mp4', 'video/mp4', 10 * MB);
    const big = fileOf('big.mp4', 'video/mp4', 1400 * MB);
    const { result } = renderHook(() => useDropzone({ ...options, onDrop, onReject }));

    act(() => result.current.handleDrop(dropEvent([big, good])));

    expect(onDrop).toHaveBeenCalledWith([good]);
    expect(onReject).toHaveBeenCalledWith([{ file: big, reason: 'size' }]);
    expect(calls).toEqual(['reject', 'drop']);
  });

  it('works without onReject', () => {
    const onDrop = vi.fn();
    const big = fileOf('big.mp4', 'video/mp4', 1400 * MB);
    const { result } = renderHook(() => useDropzone({ ...options, onDrop }));

    expect(() => act(() => result.current.handleDrop(dropEvent([big])))).not.toThrow();
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('applies the same validation to processFiles (file input)', () => {
    const onDrop = vi.fn();
    const onReject = vi.fn();
    const big = fileOf('big.mp4', 'video/mp4', 1400 * MB);
    const { result } = renderHook(() => useDropzone({ ...options, onDrop, onReject }));

    act(() => result.current.processFiles([big]));

    expect(onReject).toHaveBeenCalledWith([{ file: big, reason: 'size' }]);
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('clears the dragging state on drop', () => {
    const { result } = renderHook(() => useDropzone({ ...options, onDrop: vi.fn() }));

    act(() => result.current.handleDragOver(dropEvent([])));
    expect(result.current.isDragging).toBe(true);

    act(() => result.current.handleDrop(dropEvent([])));
    expect(result.current.isDragging).toBe(false);
  });
});

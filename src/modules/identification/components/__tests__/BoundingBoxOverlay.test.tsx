import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Detection } from '@/primitives';
import { BoundingBoxOverlay } from '../BoundingBoxOverlay';

const IMAGE = { imageWidth: 1000, imageHeight: 800 };

function detection(overrides: Partial<Detection> = {}): Detection {
  return {
    id: 'det-1',
    bbox: { x_min: 200, y_min: 300, x_max: 400, y_max: 500 },
    confidence: 0.874,
    label: 'camera',
    ...overrides,
  };
}

function renderOverlay(
  detections: Detection[],
  props: Partial<React.ComponentProps<typeof BoundingBoxOverlay>> = {}
) {
  const onSelectDetection = vi.fn();
  const view = render(
    <BoundingBoxOverlay
      detections={detections}
      onSelectDetection={onSelectDetection}
      {...IMAGE}
      {...props}
    />
  );
  return { ...view, onSelectDetection };
}

const num = (element: Element, attribute: string) => Number(element.getAttribute(attribute));

describe('BoundingBoxOverlay', () => {
  it('renders nothing until the image size is known', () => {
    const { container } = renderOverlay([detection()], { imageWidth: 0, imageHeight: 0 });

    expect(container).toBeEmptyDOMElement();
  });

  it('renders one button per detection, labelled with the rounded confidence', () => {
    renderOverlay([detection(), detection({ id: 'det-2', confidence: 0.5 })]);

    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(
      screen.getByRole('button', { name: 'Select detection: camera (87% confidence)' })
    ).toBeInTheDocument();
    expect(screen.getByText('87%')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('sets the score in the mono font with the label text colour', () => {
    renderOverlay([detection()]);

    expect(screen.getByText('87%')).toHaveClass('font-mono', 'fill-detection-foreground');
  });

  it('colours the box and label from the detection tokens', () => {
    renderOverlay([detection()]);

    expect(screen.getByTestId('detection-box')).toHaveClass('stroke-detection');
    expect(screen.getByTestId('detection-label')).toHaveClass(
      'fill-detection',
      'stroke-detection-foreground'
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('marks the selected detection by colour, stroke width and aria-pressed', () => {
    renderOverlay([detection(), detection({ id: 'det-2' })], { selectedId: 'det-2' });

    const [plainBox, selectedBox] = screen.getAllByTestId('detection-box');
    const [plainLabel, selectedLabel] = screen.getAllByTestId('detection-label');
    const [plainButton, selectedButton] = screen.getAllByRole('button');

    expect(selectedBox).toHaveClass('stroke-detection-selected');
    expect(selectedLabel).toHaveClass('fill-detection-selected');
    expect(plainBox).toHaveClass('stroke-detection');
    expect(plainLabel).toHaveClass('fill-detection');
    expect(num(selectedBox, 'stroke-width')).toBeGreaterThan(num(plainBox, 'stroke-width'));
    expect(selectedButton).toHaveAttribute('aria-pressed', 'true');
    expect(plainButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('sizes the label from its text, not from the box', () => {
    const narrow = { x_min: 200, y_min: 300, x_max: 210, y_max: 500 };
    const wide = { x_min: 200, y_min: 300, x_max: 900, y_max: 500 };
    renderOverlay([
      detection({ id: 'a', confidence: 0.09, bbox: narrow }),
      detection({ id: 'b', confidence: 1, bbox: narrow }),
      detection({ id: 'c', confidence: 1, bbox: wide }),
    ]);

    const [twoChars, fourCharsNarrow, fourCharsWide] = screen
      .getAllByTestId('detection-label')
      .map((label) => num(label, 'width'));

    expect(fourCharsNarrow).toBeGreaterThan(twoChars);
    expect(fourCharsNarrow).toBe(fourCharsWide);
    // 4 characters at 0.6em of a 24 px font (3% of 800) plus 0.45em padding each side
    expect(fourCharsNarrow).toBeCloseTo(4 * 24 * 0.6 + 2 * 24 * 0.45);
  });

  it('places the label flush above the top-left corner of the box', () => {
    renderOverlay([detection()]);

    const label = screen.getByTestId('detection-label');
    const stroke = num(screen.getByTestId('detection-box'), 'stroke-width');

    expect(num(label, 'x')).toBeCloseTo(200 - stroke / 2);
    expect(num(label, 'y') + num(label, 'height')).toBeCloseTo(300 - stroke / 2);
  });

  it('keeps the label inside the image for a box at the top-right corner', () => {
    renderOverlay([detection({ bbox: { x_min: 990, y_min: 0, x_max: 1000, y_max: 100 } })]);

    const label = screen.getByTestId('detection-label');

    expect(num(label, 'y')).toBe(0);
    expect(num(label, 'x') + num(label, 'width')).toBeCloseTo(IMAGE.imageWidth);
  });

  it('selects a detection on click, Enter and Space', () => {
    const target = detection();
    const { onSelectDetection } = renderOverlay([target]);
    const button = screen.getByRole('button');

    fireEvent.click(button);
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyDown(button, { key: ' ' });
    fireEvent.keyDown(button, { key: 'a' });

    expect(onSelectDetection).toHaveBeenCalledTimes(3);
    expect(onSelectDetection).toHaveBeenCalledWith(target);
  });
});

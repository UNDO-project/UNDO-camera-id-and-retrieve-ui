import * as React from 'react';
import type { Detection } from '@/primitives';

interface BoundingBoxOverlayProps {
  detections: Detection[];
  onSelectDetection: (detection: Detection) => void;
  selectedId?: string;
  imageWidth: number;
  imageHeight: number;
}

// Geist Mono advances 0.6em per character, so a label can be sized from its
// text length without measuring the rendered text.
const CHAR_WIDTH_EM = 0.6;
const LABEL_PAD_X_EM = 0.45;
const LABEL_PAD_Y_EM = 0.25;
const SELECTED_STROKE_FACTOR = 1.5;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

/**
 * Geometry for one detection, in image pixels (the SVG viewBox units).
 * Sizes scale with the image so the overlay looks the same at any resolution.
 */
function getOverlayLayout(
  detection: Detection,
  imageWidth: number,
  imageHeight: number,
  isSelected: boolean
) {
  const { x_min, y_min, x_max, y_max } = detection.bbox;
  const text = `${Math.round(detection.confidence * 100)}%`;

  const baseStroke = Math.max(2, imageWidth * 0.005);
  const stroke = isSelected ? baseStroke * SELECTED_STROKE_FACTOR : baseStroke;
  const outline = Math.max(1, baseStroke * 0.25);

  const fontSize = imageHeight * 0.03;
  const padX = fontSize * LABEL_PAD_X_EM;
  const padY = fontSize * LABEL_PAD_Y_EM;
  const labelWidth = text.length * fontSize * CHAR_WIDTH_EM + 2 * padX;
  const labelHeight = fontSize + 2 * padY;

  // Flush on the top-left corner of the box, pulled back inside the image when
  // the box touches the top or right edge.
  const labelX = clamp(x_min - stroke / 2, 0, imageWidth - labelWidth);
  const labelY = clamp(y_min - stroke / 2 - labelHeight, 0, imageHeight - labelHeight);

  return {
    text,
    box: { x: x_min, y: y_min, width: x_max - x_min, height: y_max - y_min },
    stroke,
    hoverStroke: baseStroke * SELECTED_STROKE_FACTOR,
    outline,
    fontSize,
    label: { x: labelX, y: labelY, width: labelWidth, height: labelHeight },
    textX: labelX + padX,
    textY: labelY + labelHeight / 2,
  };
}

export function BoundingBoxOverlay({
  detections,
  onSelectDetection,
  selectedId,
  imageWidth,
  imageHeight,
}: BoundingBoxOverlayProps) {
  if (!imageWidth || !imageHeight) return null;

  return (
    <div className="pointer-events-none absolute inset-0 h-full w-full">
      <svg
        viewBox={`0 0 ${imageWidth} ${imageHeight}`}
        className="h-full w-full"
        preserveAspectRatio="none"
      >
        {detections.map((detection) => {
          const isSelected = detection.id === selectedId;
          const layout = getOverlayLayout(detection, imageWidth, imageHeight, isSelected);
          const { box, label } = layout;

          return (
            <g
              key={detection.id}
              className="group pointer-events-auto cursor-pointer focus:outline-none"
              style={{ '--hover-stroke': layout.hoverStroke } as React.CSSProperties}
              onClick={() => onSelectDetection(detection)}
              role="button"
              aria-label={`Select detection: ${detection.label} (${Math.round(detection.confidence * 100)}% confidence)`}
              aria-pressed={isSelected}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDetection(detection);
                }
              }}
            >
              {/* Dark line under the box so it reads on bright images */}
              <rect
                {...box}
                fill="none"
                strokeWidth={layout.stroke + 2 * layout.outline}
                className="stroke-detection-foreground pointer-events-none"
              />
              <rect
                {...box}
                data-testid="detection-box"
                fill="transparent"
                strokeWidth={layout.stroke}
                className={`${
                  isSelected ? 'stroke-detection-selected' : 'stroke-detection'
                } transition-all group-hover:[stroke-width:var(--hover-stroke)] group-focus-visible:[stroke-width:var(--hover-stroke)]`}
              />
              <rect
                {...label}
                data-testid="detection-label"
                strokeWidth={2 * layout.outline}
                paintOrder="stroke"
                className={`${
                  isSelected ? 'fill-detection-selected' : 'fill-detection'
                } stroke-detection-foreground transition-colors`}
              />
              <text
                x={layout.textX}
                y={layout.textY}
                dominantBaseline="central"
                fontSize={layout.fontSize}
                fontWeight={500}
                className="fill-detection-foreground pointer-events-none font-mono"
              >
                {layout.text}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

# Identification Module

Handle camera detection and matching workflow.

## Public Interface

- `IdentificationFeature`: Main orchestrator component.
  - Props: `IdentificationFeatureProps`
  - Events: `onComplete(result: IdentificationResult)`

## Internal Components (Private)

- `ImageUploadZone`: Area for dragging/selecting images. Reports refused files (too large, wrong type) through `onImageRejected`; the size limit and the text come from `maxSizeBytes`.
- `SettingsPanel`: Configuration for detection (topK, similarity).
- `ResultsDisplay`: Visual display of detections and matches.
- `DetectionCard`: Individual detection summary.
- `MatchList`: List of matched cameras.
- `BoundingBoxOverlay`: Visual overlay on the uploaded image. Scores are set in Geist Mono (`font-mono`); box and label colours come from the `--detection`, `--detection-selected` and `--detection-foreground` tokens in `src/app/globals.css`, which mirror the backend frame renderer.

## Hooks (Private)

- `useIdentification`: Wraps `IIdentificationService`.
- `useImageUpload`: Handles file processing and storage, and turns a refused file into the message shown under the dropzone.
- `useImageLimits`: Reads the server's image size limit from `IIdentificationService.getLimits()`; falls back to `DEFAULT_IMAGE_LIMITS` (10 MB) while loading or on error.

## Dependencies (Injected)

- `IIdentificationService`: via `useIdentificationService` hook.
- `IImageStore`: via `useImageStore` hook.
- `INavigationAdapter`: via platform context (if needed).

## Replaceability

This module is a "Black Box". It can be completely rewritten as long as it exports `IdentificationFeature` with the same props. No other module should import from `./components/` or `./hooks/`.

# Personal Image Compressor

A private, browser-based image compression tool built with Next.js 15 App Router, TypeScript, Tailwind CSS, `browser-image-compression`, and JSZip. Images are processed fully client-side and never leave the user's device.

## Features

- Drag-and-drop and click-to-upload image input
- JPG, JPEG, PNG, and WebP support
- Multiple image uploads at once
- Preview grid with original size, compressed size, and reduction percentage
- Quality slider from 10% to 100%
- Max width and max height controls
- Output format selector: original, JPEG, PNG, or WebP
- Automatic recompression when settings change
- Individual downloads and bulk ZIP download
- Progress indicators, loading states, errors, and success notifications
- Limited parallel compression to keep large batches responsive
- File signature validation and bounded batch sizes to protect browser memory
- Per-image removal for releasing memory during large batches

## Installation

```bash
npm install
```

Required runtime packages:

```bash
npm install browser-image-compression jszip lucide-react
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm run start
```

## Environment

No environment variables are required. The app does not use authentication, server uploads, or a database.

## Architecture

```text
src/
  app/
    error.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    bulk-actions.tsx
    image-compressor-dashboard.tsx
    image-result-card.tsx
    settings-panel.tsx
    toast-list.tsx
    upload-dropzone.tsx
  hooks/
    use-image-compressor.ts
    use-toast.ts
  lib/
    compress-image.ts
    file-utils.ts
  types/
    image-compressor.ts
```

### Step-by-step flow

1. `src/app/page.tsx` renders the client dashboard.
2. `UploadDropzone` accepts drag-and-drop or file picker input and filters unsupported files.
3. `useImageCompressor` stores image state, object URLs, compression settings, and progress.
4. `compressImage` resizes each image with canvas to respect max width and height, then compresses with `browser-image-compression`.
5. Compression runs with a small concurrency limit so batches of 50+ images do not flood the browser main thread.
6. `ImageResultCard` renders each preview with original size, compressed size, reduction percentage, and an individual download action.
7. `BulkActions` packages completed compressed images with JSZip for the ZIP download.
8. `ToastList` displays success, error, and informational notifications.
9. `src/app/error.tsx` provides an App Router error boundary for unexpected UI failures.

## Quality Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

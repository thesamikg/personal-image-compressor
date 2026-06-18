import {
  MAX_BATCH_SIZE_BYTES,
  MAX_FILE_SIZE_BYTES,
  MAX_IMAGE_COUNT,
  formatBytes,
  hasValidImageSignature,
  isSupportedImage,
} from "@/lib/file-utils";

interface ValidateFilesOptions {
  currentCount: number;
  currentBytes: number;
}

export async function validateFiles(
  fileList: FileList | File[],
  { currentCount, currentBytes }: ValidateFilesOptions,
) {
  const accepted: File[] = [];
  const errors: string[] = [];
  let batchBytes = currentBytes;

  for (const file of Array.from(fileList)) {
    if (currentCount + accepted.length >= MAX_IMAGE_COUNT) {
      errors.push(`Only ${MAX_IMAGE_COUNT} images can be loaded at once.`);
      break;
    }

    if (!isSupportedImage(file)) {
      errors.push(`${file.name}: unsupported file type.`);
      continue;
    }

    if (file.size === 0) {
      errors.push(`${file.name}: empty files cannot be compressed.`);
      continue;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push(
        `${file.name}: exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES)} per-file limit.`,
      );
      continue;
    }

    if (batchBytes + file.size > MAX_BATCH_SIZE_BYTES) {
      errors.push(
        `The loaded images exceed the ${formatBytes(MAX_BATCH_SIZE_BYTES)} batch limit.`,
      );
      break;
    }

    if (!(await hasValidImageSignature(file))) {
      errors.push(`${file.name}: file contents do not match its image type.`);
      continue;
    }

    accepted.push(file);
    batchBytes += file.size;
  }

  return {
    accepted,
    errors,
    rejectedCount: Array.from(fileList).length - accepted.length,
  };
}

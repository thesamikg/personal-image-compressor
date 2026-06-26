export type OutputFormat = "original" | "image/jpeg" | "image/png" | "image/webp";

export type CompressionStatus = "queued" | "compressing" | "done" | "error";

export interface CompressionSettings {
  quality: number;
  maxWidth: number;
  maxHeight: number;
  outputFormat: OutputFormat;
}

export interface ImageItem {
  id: string;
  file: File;
  originalUrl: string;
  compressedBlob?: Blob;
  compressedHeight?: number;
  compressedName?: string;
  compressedWidth?: number;
  reduction?: number;
  status: CompressionStatus;
  error?: string;
}

export interface AddFilesResult {
  addedCount: number;
  rejectedCount: number;
  errors: string[];
}

export interface ToastMessage {
  id: string;
  title: string;
  tone: "success" | "error" | "info";
}

/// <reference types="vite/client" />

declare module "tesseract.js/dist/tesseract.esm.min.js" {
  export function createWorker(
    langs?: string,
    oem?: number,
    options?: Record<string, unknown>,
  ): Promise<{
    recognize: (image: Blob) => Promise<{ data: { text: string } }>;
    terminate: () => Promise<void>;
  }>;
}

const TESS_VERSION = "5.1.1";
const CORE_VERSION = "5.1.1";

type WorkerFactory = (
  langs?: string,
  oem?: number,
  options?: {
    logger?: (message: { status: string; progress: number }) => void;
    workerPath?: string;
    corePath?: string;
    langPath?: string;
    gzip?: boolean;
  },
) => Promise<{
  recognize: (image: Blob) => Promise<{ data: { text: string } }>;
  terminate: () => Promise<void>;
}>;

async function loadCreateWorker(): Promise<WorkerFactory> {
  const mod = (await import("tesseract.js/dist/tesseract.esm.min.js")) as {
    createWorker?: WorkerFactory;
    default?: { createWorker?: WorkerFactory };
  };
  const createWorker = mod.createWorker || mod.default?.createWorker;
  if (!createWorker) throw new Error("Không tải được Tesseract.");
  return createWorker;
}

export async function ocrEnglishImage(
  image: Blob,
  onProgress?: (percent: number, status: string) => void,
): Promise<string> {
  onProgress?.(2, "Đang tải Tesseract (OCR trên máy, không gửi ảnh đi)…");
  const createWorker = await loadCreateWorker();
  const worker = await createWorker("eng", 1, {
    workerPath: `https://cdn.jsdelivr.net/npm/tesseract.js@${TESS_VERSION}/dist/worker.min.js`,
    corePath: `https://cdn.jsdelivr.net/npm/tesseract.js-core@${CORE_VERSION}/tesseract-core-simd-lstm.wasm.js`,
    langPath: "https://tessdata.projectnaptha.com/4.0.0",
    gzip: true,
    logger(message) {
      const progress = typeof message.progress === "number" ? message.progress : 0;
      if (message.status === "recognizing text") {
        onProgress?.(Math.round(8 + progress * 90), "Đang đọc chữ trong ảnh…");
      } else if (message.status) {
        onProgress?.(Math.max(4, Math.round(progress * 8)), "Chuẩn bị OCR…");
      }
    },
  });
  try {
    const { data } = await worker.recognize(image);
    return (data.text || "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  } finally {
    await worker.terminate();
  }
}

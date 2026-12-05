export type Accent = "en-US" | "en-GB";

export function pickUsVoice(voices: SpeechSynthesisVoice[]) {
  const us = voices.filter((voice) => /en-US/i.test(voice.lang) || /United States/i.test(voice.name));
  const preferred =
    us.find((voice) => /natural|neural|enhanced|google/i.test(voice.name)) ||
    us.find((voice) => /female|samantha|jenny|aria|siri/i.test(voice.name)) ||
    us[0];
  return preferred || voices.find((voice) => /^en(-|$)/i.test(voice.lang)) || null;
}

export function pickGbVoice(voices: SpeechSynthesisVoice[]) {
  const gb = voices.filter(
    (voice) => /en-GB|en-UK|en_GB/i.test(voice.lang) || /United Kingdom|British|UK English|Daniel|Kate|Serena/i.test(voice.name),
  );
  const preferred =
    gb.find((voice) => /natural|neural|enhanced|google/i.test(voice.name)) ||
    gb.find((voice) => /female|kate|serena|siri/i.test(voice.name)) ||
    gb[0];
  return preferred || pickUsVoice(voices);
}

export function pickVoice(voices: SpeechSynthesisVoice[], lang: Accent) {
  return lang === "en-GB" ? pickGbVoice(voices) : pickUsVoice(voices);
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve([]);
  const have = synth.getVoices();
  if (have.length) return Promise.resolve(have);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 400);
  });
}

/** Call from the same tap as playback. Unlocks iOS Safari / Chrome Android audio + speech. */
export function unlockSpeech() {
  const synth = window.speechSynthesis;
  if (synth) {
    try {
      synth.resume();
    } catch {
      /* ignore */
    }
    try {
      const warm = new SpeechSynthesisUtterance(" ");
      warm.volume = 0;
      warm.rate = 1;
      warm.lang = "en-US";
      synth.speak(warm);
      synth.cancel();
    } catch {
      /* ignore */
    }
  }
  try {
    const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    void ctx.resume();
    const buffer = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start(0);
    window.setTimeout(() => void ctx.close(), 250);
  } catch {
    /* ignore */
  }
}

let speakGeneration = 0;

export function stopSpeech() {
  speakGeneration += 1;
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
}

function splitForSpeech(text: string) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= 240) return [cleaned];
  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let buf = "";
  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((buf ? `${buf} ${sentence}` : sentence).length > 240) {
      if (buf) chunks.push(buf);
      if (sentence.length <= 240) buf = sentence;
      else {
        const words = sentence.split(" ");
        buf = "";
        for (const word of words) {
          const next = buf ? `${buf} ${word}` : word;
          if (next.length > 240 && buf) {
            chunks.push(buf);
            buf = word;
          } else buf = next;
        }
      }
    } else buf = buf ? `${buf} ${sentence}` : sentence;
  }
  if (buf) chunks.push(buf);
  return chunks;
}

function speakChunk(synth: SpeechSynthesis, text: string, lang: Accent, rate: number, generation: number): Promise<number> {
  const uttered = new SpeechSynthesisUtterance(text);
  uttered.lang = lang;
  uttered.rate = Math.max(0.5, Math.min(1.6, rate));
  uttered.pitch = 1;
  uttered.volume = 1;
  const voice = pickVoice(synth.getVoices(), lang);
  if (voice) uttered.voice = voice;

  const started = Date.now();
  const estimated = Math.max(800, Math.min(12000, text.split(/\s+/).length * Math.round(520 / uttered.rate)));

  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (ok: boolean, message?: string) => {
      if (settled) return;
      settled = true;
      if (ok) resolve(Math.max(400, Date.now() - started));
      else reject(new Error(message || "Không phát được đoạn văn."));
    };

    uttered.onend = () => finish(true);
    uttered.onerror = (event) => {
      const err = (event as SpeechSynthesisErrorEvent).error;
      if (err === "interrupted" || err === "canceled") {
        finish(generation !== speakGeneration ? false : Date.now() - started > 180, generation !== speakGeneration ? "stopped" : undefined);
        return;
      }
      if (err === "synthesis-failed" || err === "synthesis-unavailable" || err === "not-allowed" || err === "audio-busy") {
        finish(false, "Máy này chưa đọc được tiếng Anh. Thử Safari trên iPhone hoặc Chrome trên Android.");
        return;
      }
      finish(false);
    };

    try {
      synth.speak(uttered);
    } catch {
      finish(false);
      return;
    }

    requestAnimationFrame(() => {
      try {
        synth.resume();
      } catch {
        /* ignore */
      }
    });
    window.setTimeout(() => {
      try {
        synth.resume();
      } catch {
        /* ignore */
      }
    }, 60);

    window.setTimeout(() => finish(true), estimated + 900);
  });
}

/**
 * Speak English immediately in the user-gesture stack.
 * Do not await voices first — that drops the iOS tap unlock.
 */
export async function speakEnglish(text: string, options?: { lang?: Accent; rate?: number }): Promise<number> {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.reject(new Error("Máy này không đọc được tiếng Anh."));
  const chunks = splitForSpeech(text);
  if (!chunks.length) return Promise.reject(new Error("Không có đoạn để đọc."));

  const lang = options?.lang ?? "en-US";
  const rate = options?.rate ?? 0.9;
  const generation = ++speakGeneration;

  try {
    synth.cancel();
  } catch {
    /* ignore */
  }
  try {
    synth.resume();
  } catch {
    /* ignore */
  }

  const started = Date.now();
  for (const chunk of chunks) {
    if (generation !== speakGeneration) return Date.now() - started;
    try {
      await speakChunk(synth, chunk, lang, rate, generation);
    } catch {
      if (generation !== speakGeneration) return Date.now() - started;
      throw new Error("Máy này chưa đọc được tiếng Anh. Thử Safari trên iPhone hoặc Chrome trên Android.");
    }
  }
  return Math.max(400, Date.now() - started);
}

/**
 * Speak US English immediately in the user-gesture stack.
 * Do not await voices first — that drops the iOS tap unlock.
 */
export function speakUs(text: string): Promise<number> {
  return speakEnglish(text, { lang: "en-US", rate: 0.9 });
}

export function recorderMime() {
  const types = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg", "audio/aac"];
  return types.find((type) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type));
}

export async function rmsOfBlob(blob: Blob) {
  const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return { rms: 0.02, durationMs: 800 };
  const ctx = new Ctor();
  try {
    const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
    const data = buffer.getChannelData(0);
    let sum = 0;
    for (let i = 0; i < data.length; i += 1) sum += data[i] * data[i];
    return { rms: Math.sqrt(sum / Math.max(1, data.length)), durationMs: buffer.duration * 1000 };
  } finally {
    await ctx.close();
  }
}

export function levenshteinRatio(a: string, b: string) {
  const x = a.toLowerCase().trim();
  const y = b.toLowerCase().trim();
  if (!x || !y) return 0;
  const rows = Array.from({ length: x.length + 1 }, (_, i) => {
    const row = new Array<number>(y.length + 1);
    row[0] = i;
    return row;
  });
  for (let j = 0; j <= y.length; j += 1) rows[0][j] = j;
  for (let i = 1; i <= x.length; i += 1) {
    for (let j = 1; j <= y.length; j += 1) {
      const cost = x[i - 1] === y[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
    }
  }
  const dist = rows[x.length][y.length];
  return 1 - dist / Math.max(x.length, y.length);
}

export function localSimilarity(rms: number, durationMs: number, expectedMs: number, transcript?: string, target?: string) {
  if (rms < 0.008) return { score: 8, note: "Hơi nhỏ hoặc im lặng. Nói gần micro hơn." };
  const ratio = expectedMs <= 0 ? 1 : durationMs / expectedMs;
  const timing = ratio < 0.45 || ratio > 2.4 ? 45 : ratio < 0.7 || ratio > 1.6 ? 70 : 88;
  const energy = Math.min(100, Math.round(rms * 900));
  let score = Math.round(timing * 0.55 + Math.min(energy, 90) * 0.45);
  let note = "Điểm gần đúng theo độ dài và âm lượng (chấm trên máy, không cần mạng).";
  if (transcript && target) {
    const match = Math.round(levenshteinRatio(transcript, target) * 100);
    score = Math.round(match * 0.7 + score * 0.3);
    note = match >= 80 ? "Bạn nói khá sát mẫu." : "Có nghe lời, nhưng chưa sát từ mẫu.";
  }
  return { score: Math.max(5, Math.min(99, score)), note };
}

function speechRecognitionCtor() {
  const win = window as Window & {
    webkitSpeechRecognition?: new () => SpeechRecognition;
    SpeechRecognition?: new () => SpeechRecognition;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function canRecognizeSpeech() {
  return Boolean(speechRecognitionCtor());
}

export function recognizeOnce(lang = "en-US"): Promise<string | null> {
  const Ctor = speechRecognitionCtor();
  if (!Ctor) return Promise.resolve(null);
  return new Promise((resolve) => {
    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.continuous = false;
    const timer = setTimeout(() => {
      rec.stop();
      resolve(null);
    }, 8000);
    rec.onresult = (event: SpeechRecognitionEvent) => {
      clearTimeout(timer);
      resolve(event.results[0]?.[0]?.transcript ?? null);
    };
    rec.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    rec.onend = () => clearTimeout(timer);
    try {
      rec.start();
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

export function startDictation(options: {
  lang?: string;
  onUpdate: (text: string, interim: string) => void;
  onError: (message: string) => void;
}): { stop: () => void } {
  const Ctor = speechRecognitionCtor();
  if (!Ctor) {
    options.onError("Trình duyệt này chưa hỗ trợ nói-thành-chữ. Dùng Chrome hoặc Safari, và cho phép micro.");
    return { stop() {} };
  }

  const rec = new Ctor();
  rec.lang = options.lang ?? "en-US";
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = true;

  let stopped = false;
  let finalText = "";

  rec.onresult = (event: SpeechRecognitionEvent) => {
    let interim = "";
    let nextFinal = finalText;
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const piece = event.results[i]?.[0]?.transcript?.trim() ?? "";
      if (!piece) continue;
      if (event.results[i].isFinal) nextFinal = `${nextFinal} ${piece}`.trim();
      else interim = `${interim} ${piece}`.trim();
    }
    finalText = nextFinal;
    options.onUpdate(finalText, interim);
  };
  rec.onerror = () => {
    if (!stopped) options.onError("Không nghe được. Kiểm tra micro và mạng (Chrome gửi giọng nói lên máy chủ).");
  };
  rec.onend = () => {
    if (stopped) return;
    try {
      rec.start();
    } catch {
      options.onError("Phiên nói-thành-chữ đã dừng.");
    }
  };

  try {
    rec.start();
  } catch {
    options.onError("Không bật được micro. Hãy cho phép quyền ghi âm rồi thử lại.");
  }

  return {
    stop() {
      stopped = true;
      try {
        rec.stop();
      } catch {
        /* ignore */
      }
    },
  };
}

type SpeechRecognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionEvent = {
  resultIndex: number;
  results: Array<Array<{ transcript: string }> & { isFinal?: boolean }>;
};

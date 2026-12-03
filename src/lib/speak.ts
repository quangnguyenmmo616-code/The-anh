export function pickUsVoice(voices: SpeechSynthesisVoice[]) {
  const us = voices.filter((voice) => /en-US/i.test(voice.lang) || /United States/i.test(voice.name));
  const preferred =
    us.find((voice) => /natural|neural|enhanced|google/i.test(voice.name)) ||
    us.find((voice) => /female|samantha|jenny|aria/i.test(voice.name)) ||
    us[0];
  return preferred || voices.find((voice) => /^en(-|$)/i.test(voice.lang)) || null;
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

export async function speakUs(text: string): Promise<number> {
  const synth = window.speechSynthesis;
  if (!synth) throw new Error("Máy này không đọc được tiếng Anh mẫu.");
  synth.cancel();
  const voices = await loadVoices();
  const voice = pickUsVoice(voices);
  const uttered = new SpeechSynthesisUtterance(text);
  uttered.lang = "en-US";
  uttered.rate = 0.92;
  uttered.pitch = 1;
  if (voice) uttered.voice = voice;
  const started = Date.now();
  return new Promise((resolve, reject) => {
    uttered.onend = () => resolve(Math.max(400, Date.now() - started));
    uttered.onerror = () => reject(new Error("Không phát được mẫu giọng Mỹ."));
    synth.speak(uttered);
  });
}

export function recorderMime() {
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
  return types.find((type) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type));
}

export async function rmsOfBlob(blob: Blob) {
  const ctx = new AudioContext();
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

export function recognizeOnce(lang = "en-US"): Promise<string | null> {
  const Ctor = (window as Window & { webkitSpeechRecognition?: new () => SpeechRecognition }).webkitSpeechRecognition
    || (window as Window & { SpeechRecognition?: new () => SpeechRecognition }).SpeechRecognition;
  if (!Ctor) return Promise.resolve(null);
  return new Promise((resolve) => {
    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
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

type SpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionEvent = {
  results: Array<Array<{ transcript: string }>>;
};

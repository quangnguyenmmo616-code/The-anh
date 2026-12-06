import { useEffect, useMemo, useRef, useState } from "react";
import { ocrEnglishImage } from "../lib/ocr";
import {
  SAMPLE_PASSAGE,
  analyzePassage,
  clipPassage,
  MAX_PASSAGE_CHARS,
} from "../lib/passage";
import {
  canRecognizeSpeech,
  startDictation,
  stopSpeech,
  unlockSpeech,
  speakEnglish,
  type Accent,
} from "../lib/speak";
import { translatePassage, type TranslationResult } from "../lib/translate";

const DRAFT_KEY = "the-anh:passage-draft:v1";

type InputMode = "type" | "photo" | "mic";

export function PassagePage() {
  const [text, setText] = useState(() => {
    try {
      return localStorage.getItem(DRAFT_KEY) || "";
    } catch {
      return "";
    }
  });
  const [accent, setAccent] = useState<Accent>("en-US");
  const [rate, setRate] = useState(0.95);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState("Gõ đoạn tiếng Anh, chụp ảnh, hoặc nói vào micro.");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [translateBusy, setTranslateBusy] = useState(false);
  const dictation = useRef<{ stop: () => void } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const analysis = useMemo(() => analyzePassage(text), [text]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, text);
    } catch {
      /* ignore */
    }
  }, [text]);

  useEffect(() => {
    return () => {
      dictation.current?.stop();
      stopSpeech();
    };
  }, []);

  function setPassage(next: string, mode?: InputMode) {
    setText(clipPassage(next));
    setTranslation(null);
    if (mode === "photo") setStatus("Đã đọc chữ từ ảnh. Kiểm tra lại chính tả rồi nghe.");
    if (mode === "mic") setStatus("Đã ghi lời nói. Sửa nếu nhận nhầm, rồi nghe hoặc xem IPA.");
  }

  async function play() {
    const passage = text.trim();
    if (!passage) {
      setStatus("Hãy nhập hoặc thu một đoạn trước.");
      return;
    }
    unlockSpeech();
    setPlaying(true);
    setStatus(accent === "en-GB" ? "Đang đọc giọng Anh (British)…" : "Đang đọc giọng Mỹ (US)…");
    try {
      await speakEnglish(passage, { lang: accent, rate });
      setStatus("Đã đọc xong.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Không đọc được đoạn này.");
    } finally {
      setPlaying(false);
    }
  }

  function stop() {
    stopSpeech();
    setPlaying(false);
    setStatus("Đã dừng đọc.");
  }

  async function onImage(file: File | undefined) {
    if (!file) return;
    setOcrBusy(true);
    setStatus(`Đang OCR “${file.name || "ảnh"}” trên máy…`);
    try {
      const read = await ocrEnglishImage(file, (percent, label) => {
        setStatus(`${label} ${percent}%`);
      });
      if (!read) {
        setStatus("Không thấy chữ tiếng Anh trong ảnh. Chụp rõ, thẳng, nhiều sáng hơn.");
        return;
      }
      setPassage(read, "photo");
    } catch (error) {
      setStatus(error instanceof Error ? `OCR lỗi: ${error.message}` : "Không đọc được ảnh.");
    } finally {
      setOcrBusy(false);
    }
  }

  function toggleMic() {
    if (listening) {
      dictation.current?.stop();
      dictation.current = null;
      setListening(false);
      setInterim("");
      setStatus("Đã dừng micro.");
      return;
    }
    if (!canRecognizeSpeech()) {
      setStatus("Máy này chưa hỗ trợ nói-thành-chữ. Dùng Chrome hoặc Safari, cho phép micro.");
      return;
    }
    unlockSpeech();
    setListening(true);
    setStatus("Đang nghe… nói tiếng Anh rõ, gần micro.");
    const baseline = text.trim();
    dictation.current = startDictation({
      lang: accent,
      onUpdate(finalText, nextInterim) {
        const combined = [baseline, finalText, nextInterim].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
        setInterim(nextInterim);
        setPassage(combined, "mic");
      },
      onError(message) {
        setStatus(message);
        setListening(false);
        setInterim("");
        dictation.current = null;
      },
    });
  }

  async function translate() {
    if (!text.trim()) {
      setStatus("Hãy có đoạn tiếng Anh trước khi dịch.");
      return;
    }
    setTranslateBusy(true);
    setStatus("Đang dịch cả đoạn (MyMemory miễn phí)…");
    try {
      const result = await translatePassage(text, analysis.words, analysis.lines);
      setTranslation(result);
      setStatus(result.source === "mymemory" ? "Đã có bản dịch cả đoạn." : "Không dịch được cả câu — hiện nghĩa từng từ trong kho.");
    } finally {
      setTranslateBusy(false);
    }
  }

  const rateLabel = rate < 0.85 ? "chậm" : rate > 1.1 ? "nhanh" : "vừa";

  return (
    <>
      <a className="back-link" href="#/">
        ← Tiến độ
      </a>
      <section className="panel passage-panel">
        <span className="badge">Mục phụ · không thay thẻ 10 từ</span>
        <h2>Đọc đoạn văn</h2>
        <p className="meta">
          Gõ đoạn tiếng Anh, tải/chụp ảnh để OCR, hoặc nói vào micro. Nghe giọng Mỹ hoặc Anh, xem IPA từng câu (kho CMUdict
          2999 từ), ghi chú dễ nhầm, rồi dịch cả đoạn sang tiếng Việt.
        </p>

        <label>
          Đoạn tiếng Anh
          <textarea
            className="passage-input"
            value={text}
            onChange={(event) => {
              setText(clipPassage(event.target.value));
              setTranslation(null);
            }}
            placeholder="The weather is quite hot today…"
            rows={7}
            maxLength={MAX_PASSAGE_CHARS}
            autoCapitalize="sentences"
          />
        </label>
        <p className="meta">
          {text.trim().length}/{MAX_PASSAGE_CHARS} ký tự
          {interim ? ` · đang nghe: ${interim}` : ""}
        </p>

        <div className="passage-actions">
          <button className="ghost" type="button" onClick={() => fileRef.current?.click()} disabled={ocrBusy}>
            Tải ảnh chữ
          </button>
          <button className="ghost" type="button" onClick={() => cameraRef.current?.click()} disabled={ocrBusy}>
            Chụp ảnh
          </button>
          <button className={`ghost ${listening ? "on" : ""}`} type="button" onClick={toggleMic}>
            {listening ? "Dừng micro" : "Nói đoạn"}
          </button>
          <button
            className="ghost"
            type="button"
            onClick={() => {
              setPassage(SAMPLE_PASSAGE);
              setStatus("Đã điền đoạn mẫu (có từ dễ nhầm).");
            }}
          >
            Đoạn mẫu
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            void onImage(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(event) => {
            void onImage(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        <div className="rates passage-voices">
          <button className={`rate ${accent === "en-US" ? "good" : ""}`} type="button" onClick={() => setAccent("en-US")}>
            Giọng Mỹ
            <small>en-US</small>
          </button>
          <button className={`rate ${accent === "en-GB" ? "good" : ""}`} type="button" onClick={() => setAccent("en-GB")}>
            Giọng Anh
            <small>en-GB</small>
          </button>
        </div>
        <label className="speed-label">
          Tốc độ đọc ({rate.toFixed(2)} · {rateLabel})
          <input
            type="range"
            min={0.6}
            max={1.4}
            step={0.05}
            value={rate}
            onChange={(event) => setRate(Number(event.target.value))}
          />
        </label>
        {playing ? (
          <button className="primary" type="button" onClick={stop}>
            Dừng đọc
          </button>
        ) : (
          <button
            className="primary"
            type="button"
            disabled={!text.trim()}
            onClick={() => void play()}
          >
            Nghe đoạn ({accent === "en-GB" ? "British" : "US"})
          </button>
        )}
        <p className="meta">{status}</p>
      </section>

      {analysis.lines.length > 0 && (
        <>
          <div className="section-title">
            <h3>Phiên âm IPA</h3>
            <span>
              {analysis.known}/{analysis.words.length} có phiên âm CMUdict
            </span>
          </div>
          <p className="meta" style={{ marginTop: 0 }}>
            Mỗi câu tiếng Anh, dòng dưới là IPA cả câu trong dấu / / (CMUdict, tiếng Mỹ). Từ không có trong kho giữ nguyên
            chữ — không bịa IPA. Giọng đọc Anh/Mỹ là TTS của máy, độc lập với IPA. Bấm một câu để nghe câu đó.
          </p>
          <div className="passage-lines">
            {analysis.lines.map((line) => (
              <button
                key={`${line.n}-${line.english}`}
                className={`passage-line ${line.words.some((word) => word.confuse) ? "has-note" : ""}`}
                type="button"
                onClick={() => {
                  unlockSpeech();
                  void speakEnglish(line.english, { lang: accent, rate: Math.min(rate, 1) }).catch(() => undefined);
                }}
              >
                <b className="passage-line-en">
                  <span className="passage-line-n">{line.n}.</span> {line.english}
                </b>
                <span className="passage-line-ipa">{line.ipa}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {analysis.words.length > 0 && (
        <section className="panel passage-translation">
          <span className="badge">Dịch tiếng Việt</span>
          <h3 style={{ margin: "8px 0" }}>Cả đoạn</h3>
          <p className="meta">
            Bấm dịch sẽ gửi đoạn tới MyMemory (miễn phí). Nếu mất mạng hoặc máy dịch từ chối, app ghép nghĩa các từ trong
            kho thành một đoạn — không bịa bản dịch câu.
          </p>
          <button className="primary" type="button" disabled={translateBusy || !text.trim()} onClick={() => void translate()}>
            {translateBusy ? "Đang dịch…" : "Dịch cả đoạn"}
          </button>
          {translation && (
            <>
              <p className="passage-translation-text">{translation.text}</p>
              <p className="meta">{translation.label}</p>
            </>
          )}
        </section>
      )}

      {analysis.notes.length > 0 && (
        <>
          <div className="section-title">
            <h3>Ghi chú đặc biệt</h3>
            <span>{analysis.notes.length} mục</span>
          </div>
          {analysis.notes.map((note) => (
            <aside className={`confuse passage-note ${note.kind}`} key={note.title}>
              <strong>
                {note.kind === "sound" ? "Âm dễ nhầm" : note.kind === "grammar" ? "Ngữ pháp / cách dùng" : "Từ dễ nhầm"} ·{" "}
                {note.title}
              </strong>
              <p>{note.body}</p>
            </aside>
          ))}
        </>
      )}
    </>
  );
}

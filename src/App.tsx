import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AdminPage } from "./components/AdminPage";
import { CardArt } from "./components/CardArt";
import { InstallGuide } from "./components/InstallGuide";
import { PassagePage } from "./components/PassagePage";
import { ProgressRing } from "./components/ProgressRing";
import { clearSession, createAccount, currentAccountId, loadAccounts, loginAccount } from "./lib/accounts";
import { lockAdmin, onDeckChange } from "./lib/admin";
import { catalog, getLesson } from "./lib/catalog";
import { parseDeckFile, warehouseCardsFromLessons } from "./lib/importDeck";
import { levelClass } from "./lib/cefr";
import { answersMatch, CHECKPOINT_EVERY, passScoreFor } from "./lib/quiz";
import { studyReminders } from "./lib/reminders";
import { localSimilarity, recognizeOnce, recorderMime, rmsOfBlob, speakUs, unlockSpeech } from "./lib/speak";
import { formatMinutes, lessonGate, lessonStats, overallStats } from "./lib/stats";
import { addStudyTime, loadProgress, saveProgress } from "./lib/storage";
import { lessonsFromWarehouse, mergeIntoWarehouse } from "./lib/warehouse";
import { pullRemoteProgress, pushRemoteProgress } from "./lib/sync";
import type { ConfuseNote, Flashcard, LocalAccount, UserProgress } from "./lib/types";
import { isNamedLessonId } from "./data/named-lessons";
import { enrichLessonCards } from "./lib/enrich";
import { cardIpa, cardPos, cardSourceNote, cardVi, cardWord, formatPos, isSeedCard } from "./lib/vocab";

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash.replace(/^#/, "") || "/");
  useEffect(() => {
    const onChange = () => setHash(window.location.hash.replace(/^#/, "") || "/");
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash;
}

function go(path: string) {
  window.location.hash = path;
}

function ListenButton({ text, label }: { text: string; label: string }) {
  if (!text.trim()) return null;
  return (
    <button
      type="button"
      className="listen"
      onClick={(event) => {
        event.stopPropagation();
        unlockSpeech();
        void speakUs(text).catch(() => undefined);
      }}
    >
      {label}
    </button>
  );
}

function FaceCaption({ text }: { text: string }) {
  return (
    <p className="face-caption" role="note">
      {text}
    </p>
  );
}

function StudyFront({ card }: { card: Flashcard }) {
  const word = cardWord(card);
  const pos = formatPos(cardPos(card));
  const ipa = cardIpa(card);
  return (
    <div className="face">
      <CardArt card={card} size="lg" alt={word || "minh họa"} />
      <FaceCaption text="MẶT TRƯỚC - TIẾNG ANH" />
      <h2 className="en">{word || "—"}</h2>
      {pos ? <p className="pos-tag">{pos}</p> : null}
      {ipa ? <p className="phonetic">{ipa}</p> : null}
      {card.example && card.example !== word ? <p className="example">{card.example}</p> : null}
      <div className="listen-row">
        <ListenButton text={word} label="Nghe từ (US)" />
        {card.example && card.example !== word ? <ListenButton text={card.example} label="Nghe ví dụ" /> : null}
      </div>
      <p className="source-note">{cardSourceNote(card)}</p>
    </div>
  );
}

function ConfuseBox({ note }: { note: ConfuseNote }) {
  return (
    <aside className="confuse">
      <strong>Dễ nhầm với “{note.with}”</strong>
      <p>{note.noteVi}</p>
      <p>
        {note.thisEn}
        <em>{note.thisVi}</em>
      </p>
      <p>
        {note.otherEn}
        <em>{note.otherVi}</em>
      </p>
    </aside>
  );
}

export function App() {
  const hash = useHash();
  const [account, setAccount] = useState<LocalAccount | null>(() => {
    const id = currentAccountId();
    return loadAccounts().find((item) => item.id === id) ?? null;
  });
  const [progress, setProgress] = useState<UserProgress>(() => {
    const id = currentAccountId();
    return id ? loadProgress(id) : loadProgress("anon");
  });
  const [, setDeckRev] = useState(0);
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    const stopDeck = onDeckChange(() => setDeckRev((value) => value + 1));
    try {
      window.speechSynthesis?.getVoices();
    } catch {
      /* ignore */
    }
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      stopDeck();
    };
  }, []);

  useEffect(() => {
    if (!account) return;
    saveProgress(account.id, progress);
    void pushRemoteProgress(progress);
  }, [account, progress]);

  useEffect(() => {
    if (!account) return;
    void pullRemoteProgress().then((remote) => {
      if (remote && remote.updatedAt > progress.updatedAt) setProgress(remote);
    });
    // only on login
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.id]);

  const overall = useMemo(() => overallStats(progress), [progress]);
  const reminders = studyReminders(progress);
  const lessons = catalog(progress);
  const studyLesson = lessons.find((lesson) => lesson.number === progress.passedCheckpoints + 1) ?? lessons[0];
  const studyHref = progress.pendingQuiz ? "#/kiem-tra" : studyLesson ? `#/bai/${studyLesson.id}` : "#/";
  const writeHref = studyLesson ? `#/viet/${studyLesson.id}` : "#/";
  const speakHref = studyLesson ? `#/phat-am/${studyLesson.id}` : "#/";

  if (!account) {
    return (
      <LoginScreen
        onReady={(next) => {
          setAccount(next);
          setProgress(loadProgress(next.id));
        }}
      />
    );
  }

  const route = hash.split("/").filter(Boolean);
  const page = route[0] ?? "home";
  const lessonId = route[1];
  const selectedCardId = route[2];

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#/">
          <span className="mark">Aa</span>
          <div>
            <h1>Thẻ Anh</h1>
            <p>
              {account.name} · {online ? "Có mạng" : "Ngoại tuyến"}
            </p>
          </div>
        </a>
        <button
          className="chip"
          onClick={() => {
            lockAdmin();
            clearSession();
            setAccount(null);
          }}
        >
          Đăng xuất
        </button>
      </header>

      {page === "bai" && lessonId ? (
        <LessonPage progress={progress} lessonId={lessonId} />
      ) : page === "hoc" && lessonId ? (
        <StudyPage progress={progress} setProgress={setProgress} lessonId={lessonId} cardId={selectedCardId} />
      ) : page === "kiem-tra" ? (
        <QuizPage progress={progress} setProgress={setProgress} />
      ) : page === "viet" ? (
        <WritePage progress={progress} setProgress={setProgress} lessonId={lessonId} cardId={selectedCardId} />
      ) : page === "phat-am" ? (
        <SpeakPage progress={progress} setProgress={setProgress} lessonId={lessonId} />
      ) : page === "lich-su" ? (
        <HistoryPage progress={progress} />
      ) : page === "quan-tri" ? (
        <AdminPage progress={progress} />
      ) : page === "doc" ? (
        <PassagePage />
      ) : (
        <HomePage progress={progress} setProgress={setProgress} overall={overall} reminders={reminders} />
      )}

      <nav className="nav nav-6" aria-label="Điều hướng chính">
        <a className={!route[0] ? "active" : ""} href="#/">
          Tiến độ
        </a>
        <a
          className={page === "bai" || page === "hoc" || page === "kiem-tra" ? "active" : ""}
          href={studyHref}
        >
          Học
        </a>
        <a className={page === "viet" ? "active" : ""} href={writeHref}>
          Viết
        </a>
        <a className={page === "phat-am" ? "active" : ""} href={speakHref}>
          Nói
        </a>
        <a className={page === "doc" ? "active" : ""} href="#/doc">
          Đọc
        </a>
        <a className={page === "lich-su" ? "active" : ""} href="#/lich-su">
          Sử
        </a>
      </nav>
    </div>
  );
}

function LoginScreen({ onReady }: { onReady: (account: LocalAccount) => void }) {
  const accounts = loadAccounts();
  const [name, setName] = useState("Quang");
  const [pin, setPin] = useState("");
  const [picked, setPicked] = useState(accounts[0]?.id ?? "");
  const [mode, setMode] = useState<"login" | "create">(accounts.length ? "login" : "create");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const account = mode === "create" ? await createAccount(name, pin) : await loginAccount(picked, pin);
      onReady(account);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đăng nhập được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <section className="panel login-panel">
        <span className="badge">Tài khoản trên máy này</span>
        <h2>Đăng nhập để học</h2>
        <p className="meta">
          Tiến độ, thời gian học và bài kiểm tra gắn với tài khoản. PIN chỉ lưu trên máy, dùng được khi mất mạng.
        </p>
        <div className="rates" style={{ marginBottom: 12 }}>
          <button className={`rate ${mode === "login" ? "good" : ""}`} type="button" onClick={() => setMode("login")}>
            Đăng nhập
          </button>
          <button className={`rate ${mode === "create" ? "good" : ""}`} type="button" onClick={() => setMode("create")}>
            Tạo mới
          </button>
        </div>
        <form onSubmit={submit} className="login-form">
          {mode === "create" ? (
            <label>
              Tên hiển thị
              <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="username" />
            </label>
          ) : (
            <label>
              Tài khoản
              <select value={picked} onChange={(event) => setPicked(event.target.value)}>
                {accounts.length === 0 && <option value="">Chưa có tài khoản</option>}
                {accounts.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            PIN (4–8 số)
            <input
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 8))}
              inputMode="numeric"
              autoComplete="current-password"
              type="password"
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary" disabled={busy || (mode === "login" && !picked)}>
            {busy ? "Đang mở..." : "Vào học"}
          </button>
        </form>
      </section>
      <InstallGuide />
    </div>
  );
}

function HomePage({
  progress,
  setProgress,
  overall,
  reminders,
}: {
  progress: UserProgress;
  setProgress: (next: UserProgress | ((prev: UserProgress) => UserProgress)) => void;
  overall: ReturnType<typeof overallStats>;
  reminders: ReturnType<typeof studyReminders>;
}) {
  const lessons = catalog(progress);
  const [importMsg, setImportMsg] = useState("");
  const [query, setQuery] = useState("");
  const visibleLessons = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return lessons;
    return lessons.filter(
      (lesson) =>
        lesson.titleVi.toLowerCase().includes(needle) ||
        lesson.titleEn.toLowerCase().includes(needle) ||
        lesson.topic.toLowerCase().includes(needle) ||
        lesson.cards.some(
          (card) =>
            cardWord(card).toLowerCase().includes(needle) ||
            cardVi(card).toLowerCase().includes(needle),
        ),
    );
  }, [lessons, query]);

  async function onImport(file: File) {
    setImportMsg(`Đang đọc “${file.name}”…`);
    try {
      const imported = await parseDeckFile(file);
      const incoming = warehouseCardsFromLessons(imported);
      if (!incoming.length) {
        setImportMsg("Không đọc được thẻ. Excel: cột tiếng Anh + tiếng Việt (+ trình độ). PDF: mỗi dòng “Hello - Xin chào”.");
        return;
      }
      const { added, skipped, total } = mergeIntoWarehouse(incoming);
      const lessonCount = lessonsFromWarehouse().length;
      setProgress((prev) => (prev.importedLessons.length ? { ...prev, importedLessons: [], updatedAt: Date.now() } : prev));
      setImportMsg(
        `Đã thêm ${added} từ mới, bỏ ${skipped} trùng (không phân biệt hoa thường) từ “${file.name}”. Kho ${total} từ · ${lessonCount} bài (${CHECKPOINT_EVERY} từ/bài).`,
      );
    } catch (error) {
      setImportMsg(error instanceof Error ? `Không nhập được: ${error.message}` : "Không nhập được tệp này.");
    }
  }

  return (
    <>
      {reminders.map((item) => (
        <div className={`banner ${item.level}`} key={item.id}>
          <strong>{item.title}</strong>
          <span>{item.body}</span>
        </div>
      ))}
      {progress.pendingQuiz && (
        <button className="primary" onClick={() => go("/kiem-tra")}>
          Làm bài kiểm tra {CHECKPOINT_EVERY} thẻ
        </button>
      )}
      <InstallGuide />
      <section className="hero">
        <p className="lead">Xin chào, {loadAccounts().find((item) => item.id === currentAccountId())?.name ?? "bạn"}</p>
        <h2>Bạn đã học được gì?</h2>
        <p className="lead">
          Kho sẵn 2999 từ tiếng Anh Mỹ theo CEFR, 10 từ/bài, ảnh Wikipedia lúc học. Excel/PDF là kho thêm — không chiếm bài A1 · 1.
        </p>
        <details className="source-details">
          <summary>Từ vựng lấy từ đâu?</summary>
          <p>
            Bộ sẵn có nằm trong ứng dụng (<code>seed-cards.json</code>): 2999 từ ghép từ bài gốc + extra-lessons, chính tả Mỹ,
            xếp A1→C1. Loại từ lấy từ <code>scripts/make_vocab.py</code>; phiên âm Mỹ từ CMUdict; ảnh Wikipedia/Wikimedia khi
            học (không nhúng sẵn). Tệp Excel/PDF/CSV/JSON chỉ thêm từ mới sau các bài CEFR. Cột loại từ (n, v, modal v…) không
            bao giờ hiện trên mặt trước.
          </p>
        </details>
        <div className="stats">
          <div className="stat">
            <b>{overall.mastery}%</b>
            <span>Thành thạo</span>
          </div>
          <div className="stat">
            <b>
              {overall.known}/{overall.total}
            </b>
            <span>Đã thuộc</span>
          </div>
          <div className="stat">
            <b>{formatMinutes(progress.studyMsToday)}</b>
            <span>Hôm nay</span>
          </div>
        </div>
      </section>

      <div className="section-title">
        <h3>Từ đã thuộc</h3>
        <span>{overall.known} từ</span>
      </div>
      {overall.knownCards.length === 0 ? (
        <p className="empty">Chưa thuộc từ nào. Học {CHECKPOINT_EVERY} thẻ rồi làm bài kiểm tra.</p>
      ) : (
        <div className="word-list">
          {overall.knownCards.map((card) => (
              <span key={card.id} className="word-chip">
                <CardArt card={card} size="sm" alt="" />
                {cardWord(card)} · {cardVi(card)}
              </span>
          ))}
        </div>
      )}

      {overall.learningCards.length > 0 && (
        <>
          <div className="section-title">
            <h3>Đang học</h3>
            <span>{overall.learning} từ</span>
          </div>
          <div className="word-list">
            {overall.learningCards.map((card) => (
              <span key={card.id} className="word-chip">
                <CardArt card={card} size="sm" alt="" />
                {cardWord(card)}
              </span>
            ))}
          </div>
        </>
      )}

      <div className="section-title">
        <h3>Bài học</h3>
        <span>
          {overall.total} từ · {overall.remaining} còn lại · {progress.reviewBatch.length}/{CHECKPOINT_EVERY} tới kiểm tra
        </span>
      </div>
      <input
        className="type-input"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Tìm bài hoặc từ…"
        aria-label="Tìm bài hoặc từ"
      />
      {lessons.length === 0 ? (
        <p className="empty">Chưa có từ trong kho. Nhập Excel hoặc PDF bên dưới — trùng sẽ bị bỏ, rồi chia bài {CHECKPOINT_EVERY} từ.</p>
      ) : visibleLessons.length === 0 ? (
        <p className="empty">Không thấy bài nào khớp.</p>
      ) : null}
      <div className="lesson-list">
        {visibleLessons.map((lesson) => {
          const stats = lessonStats(progress, lesson);
          const gate = lessonGate(progress, lesson);
          const passed = progress.passedCheckpoints >= lesson.number;
          return (
            <a
              className={`lesson-card ${gate.ok ? "" : "locked"}`}
              href={gate.ok ? `#/bai/${lesson.id}` : progress.pendingQuiz ? "#/kiem-tra" : "#/"}
              key={lesson.id}
              onClick={(event) => {
                if (!gate.ok) {
                  event.preventDefault();
                  alert(gate.reason);
                  if (progress.pendingQuiz) go("/kiem-tra");
                }
              }}
            >
              <div>
                <div className="kicker">
                  <span className={`badge ${levelClass(lesson.level)}`}>
                    Bài {lesson.number} · {lesson.level}
                  </span>
                  <span className="badge">{passed ? "Đã đạt kiểm tra" : gate.ok ? "Đang mở" : "Khóa"}</span>
                </div>
                <h4>
                  {lesson.titleVi}
                  {lesson.titleEn && lesson.titleEn !== lesson.titleVi ? (
                    <span style={{ color: "var(--muted)", fontWeight: 500 }}> / {lesson.titleEn}</span>
                  ) : null}
                </h4>
                <p className="meta">
                  {stats.known} thuộc · {stats.learning} đang học · {stats.due} đến hạn
                  {stats.knownCards.length ? ` · ${stats.knownCards.map((card) => cardWord(card)).slice(0, 4).join(", ")}` : ""}
                </p>
                <div className="progress" aria-hidden="true">
                  <span style={{ width: `${stats.mastery}%` }} />
                </div>
              </div>
              <ProgressRing value={stats.mastery} />
            </a>
          );
        })}
      </div>
      <label className="import-btn">
        Kho thêm: nhập Excel (.xlsx) hoặc PDF (CSV/JSON) — gắn sau 2999 từ CEFR, không thay bài A1 · 1
        <input
          type="file"
          accept=".json,.csv,.tsv,.xlsx,.xls,.ods,.pdf,application/json,text/csv,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void onImport(file);
            event.target.value = "";
          }}
        />
      </label>
      {importMsg && <p className="meta" style={{ textAlign: "center" }}>{importMsg}</p>}
      <section className="panel side-feature">
        <span className="badge">Mục phụ</span>
        <h3 style={{ margin: "8px 0 6px" }}>Đọc đoạn văn</h3>
        <p className="meta" style={{ margin: 0 }}>
          Không thay thẻ 10 từ CEFR. Gõ đoạn, chụp ảnh (OCR trên máy), hoặc nói vào micro. Nghe giọng Mỹ/Anh, IPA từng câu,
          ghi chú dễ nhầm, dịch tiếng Việt.
        </p>
        <button className="primary" type="button" onClick={() => go("/doc")}>
          Mở đọc đoạn
        </button>
      </section>
      <p className="meta" style={{ textAlign: "center", marginTop: 8 }}>
        <a href="#/quan-tri">Quản trị bài học</a>
        <span> · cần PIN quản trị, không phải PIN học</span>
      </p>
    </>
  );
}

function LessonPage({ progress, lessonId }: { progress: UserProgress; lessonId: string }) {
  const lesson = getLesson(progress, lessonId);
  useEffect(() => {
    if (!lesson) return;
    void enrichLessonCards(lesson.cards);
  }, [lesson?.id]);
  if (!lesson) return <p className="empty">Không tìm thấy bài học.</p>;
  const gate = lessonGate(progress, lesson);
  const stats = lessonStats(progress, lesson);
  return (
    <>
      <a className="back-link" href="#/">
        ← Tiến độ
      </a>
      <section className="panel lesson-hero">
        <span className={`badge ${levelClass(lesson.level)}`}>
          Bài {lesson.number} · {lesson.level}
        </span>
        <h2>{lesson.titleVi}</h2>
        <p className="meta" style={{ margin: 0 }}>
          {lesson.blurb} {lesson.cards.length} thẻ.{" "}
          {isNamedLessonId(lesson.id)
            ? "Nghĩa tiếng Việt, ví dụ và ảnh minh họa đã điền sẵn."
            : lesson.cards.every(isSeedCard)
              ? "Từ kho CEFR 2999 từ có sẵn."
              : lesson.cards.some(isSeedCard)
                ? "Bài này trộn kho sẵn và tệp tải lên."
                : "Từ tệp bạn tải lên (kho thêm)."}
        </p>
        <div className="metrics">
          <div className="metric">
            <b>{stats.mastery}%</b>
            <span>Thành thạo</span>
          </div>
          <div className="metric">
            <b>
              {stats.known}/{stats.total}
            </b>
            <span>Đã thuộc</span>
          </div>
          <div className="metric">
            <b>{stats.due}</b>
            <span>Đến hạn</span>
          </div>
        </div>
        {!gate.ok ? (
          <>
            <p className="banner warn">{gate.reason}</p>
            {progress.pendingQuiz && (
              <button className="primary" onClick={() => go("/kiem-tra")}>
                Làm bài kiểm tra
              </button>
            )}
          </>
        ) : (
          <>
            <button className="primary" onClick={() => go(`/hoc/${lesson.id}`)}>
              Học {lesson.cards.length} từ
            </button>
            <button className="ghost" onClick={() => go(`/viet/${lesson.id}`)}>
              Luyện viết từng từ
            </button>
            <button className="ghost" onClick={() => go(`/phat-am/${lesson.id}`)}>
              Luyện phát âm Mỹ
            </button>
          </>
        )}
        <div className="word-list">
          {lesson.cards.map((card) =>
            gate.ok ? (
              <button key={card.id} className="word-chip word-btn" onClick={() => go(`/hoc/${lesson.id}/${card.id}`)}>
                <CardArt card={card} size="sm" alt="" />
                {cardWord(card)}
              </button>
            ) : (
              <span key={card.id} className="word-chip">
                <CardArt card={card} size="sm" alt="" />
                {cardWord(card)}
              </span>
            ),
          )}
        </div>
      </section>
    </>
  );
}

function StudyPage({
  progress,
  setProgress,
  lessonId,
  cardId,
}: {
  progress: UserProgress;
  setProgress: (next: UserProgress | ((prev: UserProgress) => UserProgress)) => void;
  lessonId: string;
  cardId?: string;
}) {
  const lesson = getLesson(progress, lessonId);
  const gate = lesson ? lessonGate(progress, lesson) : { ok: false, reason: "Không có bài." };
  const cards = lesson?.cards ?? [];
  useEffect(() => {
    if (!lesson) return;
    void enrichLessonCards(lesson.cards);
  }, [lesson?.id]);
  const [index, setIndex] = useState(() => {
    const found = cardId ? cards.findIndex((item) => item.id === cardId) : 0;
    return found >= 0 ? found : 0;
  });
  const [flipped, setFlipped] = useState(false);
  const ticked = useRef(Date.now());
  const card = cards[index];

  useEffect(() => {
    if (!cardId || !lesson) return;
    const found = lesson.cards.findIndex((item) => item.id === cardId);
    if (found >= 0) {
      setIndex(found);
      setFlipped(false);
    }
  }, [cardId, lessonId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - ticked.current;
      ticked.current = now;
      if (elapsed > 0) setProgress((prev) => addStudyTime(prev, elapsed, now));
    }, 15000);
    return () => window.clearInterval(timer);
  }, [setProgress]);

  function goWord(nextIndex: number) {
    if (nextIndex < 0 || nextIndex >= cards.length) return;
    setIndex(nextIndex);
    setFlipped(false);
  }

  function toggleFlip() {
    setFlipped((value) => !value);
  }

  if (!lesson) return <p className="empty">Không tìm thấy bài.</p>;
  if (!gate.ok) {
    return (
      <section className="panel">
        <p className="banner block">{gate.reason}</p>
        {progress.pendingQuiz && (
          <button className="primary" onClick={() => go("/kiem-tra")}>
            Làm bài kiểm tra
          </button>
        )}
      </section>
    );
  }

  if (!card) return <p className="empty">Bài này chưa có từ.</p>;

  return (
    <>
      <a className="back-link" href={`#/bai/${lesson.id}`}>
        ← {lesson.titleVi}
      </a>
      <div className="study-head">
        <span>
          Từ {index + 1}/{cards.length}
        </span>
        <span>{flipped ? "Chạm thẻ để xem tiếng Anh" : "Chạm thẻ để xem nghĩa"}</span>
      </div>
      <div className="progress" style={{ marginBottom: 14 }}>
        <span style={{ width: `${((index + 1) / Math.max(1, cards.length)) * 100}%` }} />
      </div>
      <div
        className={`flip-card ${flipped ? "flipped" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        onClick={toggleFlip}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleFlip();
          }
        }}
      >
        <div className="flip-inner">
          <StudyFront card={card} />
          <div className="face back">
            <FaceCaption text="MẶT SAU - TIẾNG VIỆT" />
            <p className="vi">{cardVi(card)}</p>
            {card.example || card.exampleVi ? (
              <p className="example">
                {card.example}
                {card.exampleVi ? <em>{card.exampleVi}</em> : null}
              </p>
            ) : null}
            {card.confuse ? <ConfuseBox note={card.confuse} /> : null}
            <p className="source-note">{cardSourceNote(card)}</p>
          </div>
        </div>
      </div>
      <div className="study-nav">
        <button className="nav-arrow" type="button" disabled={index === 0} onClick={() => goWord(index - 1)}>
          ← Trước
        </button>
        <button className="nav-arrow" type="button" disabled={index + 1 >= cards.length} onClick={() => goWord(index + 1)}>
          Sau →
        </button>
      </div>
    </>
  );
}

function QuizPage({
  progress,
  setProgress,
}: {
  progress: UserProgress;
  setProgress: (next: UserProgress | ((prev: UserProgress) => UserProgress)) => void;
}) {
  const [session] = useState(() => progress.pendingQuiz);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [choice, setChoice] = useState<string | null>(null);
  const quiz = progress.pendingQuiz ?? (finished ? session : null);

  if (!quiz) {
    return (
      <section className="panel empty">
        <h3>Chưa tới bài kiểm tra</h3>
        <p>Học đủ {CHECKPOINT_EVERY} thẻ để mở kiểm tra.</p>
        <a className="primary" href="#/" style={{ display: "grid", placeItems: "center", textDecoration: "none" }}>
          Về tiến độ
        </a>
      </section>
    );
  }

  const active = quiz;
  const item = active.items[index];
  const lesson = getLesson(progress, active.lessonId);
  const promptCard = lesson?.cards.find((entry) => entry.id === item.cardId);

  function grade(ok: boolean) {
    const nextScore = score + (ok ? 1 : 0);
    setScore(nextScore);
    setTyped("");
    setChoice(null);
    if (index + 1 >= active.items.length) {
      const now = Date.now();
      const passed = nextScore >= passScoreFor(active.items.length);
      setFinished(true);
      setProgress((prev) => ({
        ...prev,
        passedCheckpoints: passed ? Math.max(prev.passedCheckpoints, lesson?.number ?? prev.passedCheckpoints) : prev.passedCheckpoints,
        pendingQuiz: passed ? null : prev.pendingQuiz,
        quizzes: [
          {
            id: `${now}`,
            lessonId: active.lessonId,
            at: now,
            score: nextScore,
            total: active.items.length,
            passed,
            durationMs: now - startedAt,
          },
          ...prev.quizzes,
        ],
        lastStudiedAt: now,
        updatedAt: now,
      }));
    } else setIndex(index + 1);
  }

  if (finished) {
    const passed = score >= passScoreFor(quiz.items.length);
    return (
      <section className="panel done">
        <span className={`badge ${passed ? "" : "a2"}`}>{passed ? "Đạt" : "Chưa đạt"}</span>
        <h2>
          {score}/{quiz.items.length}
        </h2>
        <p className="meta">Cần {passScoreFor(quiz.items.length)}/{quiz.items.length} để đạt. Có thể mở bài khác bất kỳ lúc nào.</p>
        {passed ? (
          <button className="primary" onClick={() => go("/")}>
            Về tiến độ
          </button>
        ) : (
          <button
            className="primary"
            onClick={() => {
              setIndex(0);
              setScore(0);
              setFinished(false);
              setTyped("");
              setChoice(null);
            }}
          >
            Làm lại
          </button>
        )}
      </section>
    );
  }

  return (
    <>
      <div className="study-head">
        <span>
          Kiểm tra {index + 1}/{quiz.items.length}
        </span>
        <span>{item.kind === "mcq" ? "Chọn từ đúng" : "Viết từ tiếng Anh"}</span>
      </div>
      <div className="progress" style={{ marginBottom: 14 }}>
        <span style={{ width: `${(index / quiz.items.length) * 100}%` }} />
      </div>
      <section className="panel">
        {promptCard ? <CardArt card={promptCard} size="md" alt={item.prompt} /> : null}
        <p className="hint">Nghĩa tiếng Việt</p>
        <p className="vi">{item.prompt}</p>
        {item.kind === "mcq" && item.options ? (
          <div className="choice-list">
            {item.options.map((option) => (
              <button
                key={option}
                className={`choice ${choice === option ? "picked" : ""}`}
                onClick={() => setChoice(option)}
              >
                {option}
              </button>
            ))}
            <button className="primary" disabled={!choice} onClick={() => grade(answersMatch(choice ?? "", item.answer))}>
              Trả lời
            </button>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              grade(answersMatch(typed, item.answer));
            }}
          >
            <input
              className="type-input"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              placeholder="Gõ từ tiếng Anh"
              autoCapitalize="none"
              autoCorrect="off"
            />
            <button className="primary" type="submit">
              Kiểm tra
            </button>
          </form>
        )}
      </section>
    </>
  );
}

function WritePage({
  progress,
  setProgress,
  lessonId,
  cardId,
}: {
  progress: UserProgress;
  setProgress: (next: UserProgress | ((prev: UserProgress) => UserProgress)) => void;
  lessonId?: string;
  cardId?: string;
}) {
  const lessons = catalog(progress).filter((lesson) => lessonGate(progress, lesson).ok);
  const lesson = getLesson(progress, lessonId || lessons[0]?.id || "") ?? lessons[0];
  const [activeId, setActiveId] = useState(cardId || lesson?.cards[0]?.id || "");
  const card = lesson?.cards.find((item) => item.id === activeId) ?? lesson?.cards[0];
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<"idle" | "ok" | "no">("idle");

  useEffect(() => {
    if (cardId) setActiveId(cardId);
  }, [cardId]);

  useEffect(() => {
    setTyped("");
    setResult("idle");
  }, [card?.id]);

  if (!lesson || !card) {
    return <p className="empty">Hãy mở khóa một bài để luyện viết.</p>;
  }

  const stats = progress.writeScores[card.id];

  function check() {
    const ok = answersMatch(typed, cardWord(card));
    setResult(ok ? "ok" : "no");
    setProgress((prev) => ({
      ...prev,
      writeScores: {
        ...(prev.writeScores ?? {}),
        [card.id]: {
          correct: (prev.writeScores?.[card.id]?.correct ?? 0) + (ok ? 1 : 0),
          tries: (prev.writeScores?.[card.id]?.tries ?? 0) + 1,
          at: Date.now(),
        },
      },
      lastStudiedAt: Date.now(),
      updatedAt: Date.now(),
    }));
  }

  function nextWord() {
    const index = lesson.cards.findIndex((item) => item.id === card.id);
    const next = lesson.cards[(index + 1) % lesson.cards.length];
    setActiveId(next.id);
  }

  return (
    <>
      <a className="back-link" href={`#/bai/${lesson.id}`}>
        ← {lesson.titleVi}
      </a>
      <section className="panel">
        <span className="badge">Viết từ · chính tả</span>
        <CardArt card={card} size="lg" alt={card.back} />
        <p className="hint" style={{ marginTop: 12 }}>
          Nghĩa tiếng Việt
        </p>
        <h2 className="vi" style={{ marginBottom: 8 }}>
          {card.back}
        </h2>
        <p className="meta">{card.exampleVi}</p>
        {card.confuse ? <ConfuseBox note={card.confuse} /> : null}
        <div className="metrics">
          <div className="metric">
            <b>{stats ? `${stats.correct}/${stats.tries}` : "—"}</b>
            <span>Đúng / lần</span>
          </div>
          <div className="metric">
            <b>{result === "ok" ? "Đúng" : result === "no" ? "Sai" : "Viết"}</b>
            <span>Lần này</span>
          </div>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            check();
          }}
        >
          <label>
            Gõ từ tiếng Anh
            <input
              className="type-input"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value);
                if (result !== "idle") setResult("idle");
              }}
              placeholder="Viết chính tả từ này"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
            />
          </label>
          {result !== "idle" && (
            <p className={`write-feedback ${result}`}>
              {result === "ok" ? "Đúng rồi." : "Chưa đúng."} Từ: <strong>{cardWord(card)}</strong>
              {card.phonetic ? ` ${card.phonetic}` : ""}
            </p>
          )}
          <button className="primary" type="submit" disabled={!typed.trim()}>
            Kiểm tra
          </button>
        </form>
        {result !== "idle" && (
          <button className="ghost" onClick={nextWord}>
            Từ tiếp theo
          </button>
        )}
        <p className="meta">Nhìn hình và nghĩa, rồi viết từ — không chỉ lúc kiểm tra {CHECKPOINT_EVERY} thẻ.</p>
      </section>
      <div className="word-list" style={{ marginTop: 16 }}>
        {lesson.cards.map((item) => {
          const score = progress.writeScores[item.id];
          return (
            <button key={item.id} className={`word-btn ${item.id === card.id ? "on" : ""}`} onClick={() => setActiveId(item.id)}>
              <CardArt card={item} size="sm" alt="" />
              {cardWord(item)}
              {score ? ` · ${score.correct}/${score.tries}` : ""}
            </button>
          );
        })}
      </div>
    </>
  );
}

function SpeakPage({
  progress,
  setProgress,
  lessonId,
}: {
  progress: UserProgress;
  setProgress: (next: UserProgress | ((prev: UserProgress) => UserProgress)) => void;
  lessonId?: string;
}) {
  const lessons = catalog(progress).filter((lesson) => lessonGate(progress, lesson).ok);
  const lesson = getLesson(progress, lessonId || lessons[0]?.id || "") ?? lessons[0];
  const [cardId, setCardId] = useState(lesson?.cards[0]?.id ?? "");
  const card = lesson?.cards.find((item) => item.id === cardId) ?? lesson?.cards[0];
  const [status, setStatus] = useState("Chọn từ, nghe mẫu giọng Mỹ, rồi ghi âm.");
  const [recording, setRecording] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(progress.speakScores[card?.id ?? ""]?.score ?? null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const expectedMs = useRef(900);

  useEffect(() => {
    setScore(progress.speakScores[card?.id ?? ""]?.score ?? null);
    setBlobUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [card?.id]);

  if (!lesson || !card) {
    return <p className="empty">Hãy mở khóa một bài để luyện nói.</p>;
  }

  async function playModel() {
    unlockSpeech();
    setStatus("Đang phát mẫu giọng Mỹ…");
    try {
      expectedMs.current = await speakUs(cardWord(card));
      setStatus("Mẫu US English. Bấm ghi âm và nói từ đó.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Không phát được mẫu.");
    }
  }

  async function toggleRecord() {
    if (recording) {
      recRef.current?.stop();
      setRecording(false);
      return;
    }
    const mime = recorderMime();
    if (!navigator.mediaDevices?.getUserMedia || !mime) {
      setStatus("Máy này chưa cho ghi âm.");
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream, { mimeType: mime });
    chunks.current = [];
    rec.ondataavailable = (event) => {
      if (event.data.size) chunks.current.push(event.data);
    };
    rec.onstop = async () => {
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(chunks.current, { type: mime });
      const url = URL.createObjectURL(blob);
      setBlobUrl(url);
      const { rms, durationMs } = await rmsOfBlob(blob);
      const transcript = navigator.onLine ? await recognizeOnce("en-US") : null;
      const result = localSimilarity(rms, durationMs, expectedMs.current, transcript ?? undefined, cardWord(card));
      setScore(result.score);
      setStatus(result.note + (transcript ? ` Nghe được: “${transcript}”.` : ""));
      setProgress((prev) => ({
        ...prev,
        speakScores: { ...prev.speakScores, [card.id]: { score: result.score, at: Date.now() } },
        lastStudiedAt: Date.now(),
        updatedAt: Date.now(),
      }));
    };
    recRef.current = rec;
    rec.start();
    setRecording(true);
    setStatus("Đang ghi… nói từ tiếng Anh.");
    window.setTimeout(() => {
      if (rec.state === "recording") rec.stop();
      setRecording(false);
    }, 4000);
  }

  return (
    <>
      <a className="back-link" href={`#/bai/${lesson.id}`}>
        ← {lesson.titleVi}
      </a>
      <section className="panel">
        <span className="badge">Phát âm Mỹ · trên máy</span>
        <CardArt card={card} size="md" alt={cardWord(card)} />
        <h2 className="en" style={{ fontSize: 36 }}>
          {cardWord(card)}
        </h2>
        <p className="phonetic">{card.phonetic}</p>
        <p className="meta">{card.back}</p>
        <div className="metrics">
          <div className="metric">
            <b>{score ?? "—"}</b>
            <span>Điểm gần đúng</span>
          </div>
          <div className="metric">
            <b>{recording ? "REC" : "Sẵn"}</b>
            <span>Micro</span>
          </div>
        </div>
        <button className="primary" onClick={() => void playModel()}>
          Nghe mẫu US English
        </button>
        <button className="ghost" onClick={() => void toggleRecord()}>
          {recording ? "Dừng ghi" : "Ghi âm giọng bạn"}
        </button>
        {blobUrl && (
          <button className="ghost" onClick={() => void new Audio(blobUrl).play()}>
            Nghe lại bản ghi
          </button>
        )}
        <p className="meta">{status}</p>
      </section>
      <div className="word-list" style={{ marginTop: 16 }}>
        {lesson.cards.map((item) => (
          <button key={item.id} className={`word-btn ${item.id === card.id ? "on" : ""}`} onClick={() => setCardId(item.id)}>
            <CardArt card={item} size="sm" alt="" />
            {cardWord(item)}
            {progress.speakScores[item.id] ? ` · ${progress.speakScores[item.id].score}` : ""}
          </button>
        ))}
      </div>
    </>
  );
}

function HistoryPage({ progress }: { progress: UserProgress }) {
  const writeEntries = Object.entries(progress.writeScores);
  if (progress.sessions.length === 0 && progress.quizzes.length === 0 && writeEntries.length === 0) {
    return (
      <section className="panel empty">
        <h3>Chưa có lịch sử</h3>
        <p>Học và kiểm tra sẽ hiện ở đây, gắn với tài khoản đang đăng nhập.</p>
      </section>
    );
  }
  return (
    <>
      <div className="section-title">
        <h3>Thời gian học</h3>
        <span>
          Hôm nay {formatMinutes(progress.studyMsToday)} · Tổng {formatMinutes(progress.studyMsTotal)}
        </span>
      </div>
      {writeEntries.length > 0 && (
        <>
          <div className="section-title">
            <h3>Luyện viết</h3>
            <span>{writeEntries.filter(([, row]) => row.correct > 0).length} từ đã viết đúng</span>
          </div>
          {writeEntries
            .slice()
            .sort((a, b) => b[1].at - a[1].at)
            .slice(0, 12)
            .map(([id, row]) => {
              const card = catalog(progress)
                .flatMap((item) => item.cards)
                .find((item) => item.id === id);
              return (
                <article className="history-item" key={id}>
                  <h4>
                    Viết {card?.front ?? "từ"} · {row.correct}/{row.tries}
                  </h4>
                  <p>{new Date(row.at).toLocaleString("vi-VN")}</p>
                </article>
              );
            })}
        </>
      )}
      {progress.quizzes.map((quiz) => {
        const lesson = getLesson(progress, quiz.lessonId);
        return (
          <article className="history-item" key={quiz.id}>
            <h4>
              Kiểm tra {lesson?.titleVi ?? ""} · {quiz.score}/{quiz.total} {quiz.passed ? "Đạt" : "Chưa đạt"}
            </h4>
            <p>{new Date(quiz.at).toLocaleString("vi-VN")}</p>
          </article>
        );
      })}
      {progress.sessions.map((session) => {
        const lesson = getLesson(progress, session.lessonId);
        return (
          <article className="history-item" key={session.id}>
            <h4>
              Học {lesson?.titleVi ?? ""} · {session.reviewed} thẻ
            </h4>
            <p>
              {new Date(session.endedAt).toLocaleString("vi-VN")} · {formatMinutes(session.durationMs)} · Lại {session.again} · Tốt{" "}
              {session.good} · Dễ {session.easy}
            </p>
          </article>
        );
      })}
    </>
  );
}

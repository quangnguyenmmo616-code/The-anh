import { useEffect, useMemo, useState, type FormEvent } from "react";
import { catalog } from "../lib/catalog";
import {
  blankCard,
  blankLesson,
  changeAdminPin,
  createAdminPin,
  deleteOverlayLesson,
  hasAdminPin,
  isAdminUnlocked,
  lockAdmin,
  onDeckChange,
  slugPart,
  unlockAdmin,
  upsertOverlayLesson,
} from "../lib/admin";
import { persistCardImage } from "../lib/pictures";
import type { Flashcard, Lesson, UserProgress } from "../lib/types";

export function AdminPage({
  progress,
  setProgress,
}: {
  progress: UserProgress;
  setProgress: (next: UserProgress | ((prev: UserProgress) => UserProgress)) => void;
}) {
  const [unlocked, setUnlocked] = useState(() => isAdminUnlocked());
  const [needsSetup, setNeedsSetup] = useState(() => !hasAdminPin());
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Lesson | null>(null);
  const [currentPin, setCurrentPin] = useState("");
  const [nextPin, setNextPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");
  const [overlayRev, setOverlayRev] = useState(0);

  useEffect(() => onDeckChange(() => setOverlayRev((value) => value + 1)), []);

  const lessons = useMemo(() => catalog(progress), [progress, unlocked, editing, overlayRev]);

  async function onUnlock(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await unlockAdmin(pin);
      setUnlocked(true);
      setPin("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không vào được quản trị.");
    } finally {
      setBusy(false);
    }
  }

  async function onCreatePin(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (pin !== confirmPin) throw new Error("Hai lần PIN chưa khớp.");
      await createAdminPin(pin);
      setNeedsSetup(false);
      setUnlocked(true);
      setPin("");
      setConfirmPin("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không đặt được PIN quản trị.");
    } finally {
      setBusy(false);
    }
  }

  function persistLesson(lesson: Lesson) {
    const imported = progress.importedLessons.some((item) => item.id === lesson.id);
    if (imported) {
      setProgress((prev) => ({
        ...prev,
        importedLessons: prev.importedLessons.map((item) => (item.id === lesson.id ? lesson : item)),
        updatedAt: Date.now(),
      }));
    } else {
      upsertOverlayLesson(lesson);
    }
    setEditing(lesson);
  }

  function removeLesson(lesson: Lesson) {
    if (!window.confirm(`Xóa bài “${lesson.titleVi}” và mọi từ trong bài?`)) return;
    const imported = progress.importedLessons.some((item) => item.id === lesson.id);
    if (imported) {
      setProgress((prev) => ({
        ...prev,
        importedLessons: prev.importedLessons.filter((item) => item.id !== lesson.id),
        updatedAt: Date.now(),
      }));
    }
    deleteOverlayLesson(lesson.id);
    setEditing(null);
  }

  function addLesson() {
    const lesson = blankLesson();
    upsertOverlayLesson(lesson);
    setEditing(lesson);
  }

  function saveCard(lesson: Lesson, index: number, patch: Partial<Flashcard>) {
    const cards = lesson.cards.map((card, i) => {
      if (i !== index) return card;
      const next = { ...card, ...patch };
      next.image = persistCardImage(next.image, next.front || card.front, next.id);
      return next;
    });
    persistLesson({ ...lesson, cards });
  }

  function addWord(lesson: Lesson) {
    persistLesson({ ...lesson, cards: [...lesson.cards, blankCard(lesson.id, lesson.cards.length)] });
  }

  function removeWord(lesson: Lesson, index: number) {
    persistLesson({ ...lesson, cards: lesson.cards.filter((_, i) => i !== index) });
  }

  async function onChangePin(event: FormEvent) {
    event.preventDefault();
    setPinMsg("");
    try {
      await changeAdminPin(currentPin, nextPin);
      setCurrentPin("");
      setNextPin("");
      setPinMsg("Đã đổi PIN quản trị.");
    } catch (err) {
      setPinMsg(err instanceof Error ? err.message : "Không đổi được PIN.");
    }
  }

  if (!unlocked) {
    return (
      <section className="panel login-panel">
        <span className="badge">Quản trị</span>
        {needsSetup ? (
          <>
            <h2>Tạo PIN quản trị</h2>
            <p className="meta">Máy này chưa có PIN quản trị. Bạn đặt PIN riêng — không dùng PIN học, không có mã mặc định.</p>
            <form className="login-form" onSubmit={(event) => void onCreatePin(event)}>
              <label>
                PIN / mật khẩu mới
                <input
                  type="password"
                  value={pin}
                  onChange={(event) => setPin(event.target.value)}
                  autoComplete="new-password"
                  inputMode="numeric"
                />
              </label>
              <label>
                Nhập lại PIN
                <input
                  type="password"
                  value={confirmPin}
                  onChange={(event) => setConfirmPin(event.target.value)}
                  autoComplete="new-password"
                  inputMode="numeric"
                />
              </label>
              {error && <p className="form-error">{error}</p>}
              <button className="primary" disabled={busy || pin.length < 4}>
                {busy ? "Đang lưu…" : "Đặt PIN quản trị"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2>Nhập PIN quản trị</h2>
            <p className="meta">Khu vực sửa bài và từ. Không mở sẵn trên điện thoại — cần PIN riêng, không phải PIN học.</p>
            <form className="login-form" onSubmit={(event) => void onUnlock(event)}>
              <label>
                PIN / mật khẩu quản trị
                <input
                  type="password"
                  value={pin}
                  onChange={(event) => setPin(event.target.value)}
                  autoComplete="off"
                  inputMode="numeric"
                />
              </label>
              {error && <p className="form-error">{error}</p>}
              <button className="primary" disabled={busy || pin.length < 4}>
                {busy ? "Đang mở…" : "Vào quản trị"}
              </button>
            </form>
          </>
        )}
        <a className="back-link" href="#/">
          ← Về trang học
        </a>
      </section>
    );
  }

  if (editing) {
    return (
      <>
        <button className="back-link" type="button" onClick={() => setEditing(null)}>
          ← Danh sách bài
        </button>
        <section className="panel">
          <span className="badge">Sửa bài</span>
          <label>
            Tên tiếng Việt
            <input
              className="type-input"
              value={editing.titleVi}
              onChange={(event) => persistLesson({ ...editing, titleVi: event.target.value })}
            />
          </label>
          <label>
            Tên tiếng Anh
            <input className="type-input" value={editing.titleEn} onChange={(event) => persistLesson({ ...editing, titleEn: event.target.value })} />
          </label>
          <label>
            Chủ đề
            <input className="type-input" value={editing.topic} onChange={(event) => persistLesson({ ...editing, topic: event.target.value })} />
          </label>
          <label>
            Mô tả
            <input className="type-input" value={editing.blurb} onChange={(event) => persistLesson({ ...editing, blurb: event.target.value })} />
          </label>
          <label>
            Trình độ
            <select
              className="type-input"
              value={editing.level}
              onChange={(event) => persistLesson({ ...editing, level: event.target.value === "A2" ? "A2" : "A1" })}
            >
              <option value="A1">A1</option>
              <option value="A2">A2</option>
            </select>
          </label>
        </section>
        {editing.cards.map((card, index) => (
          <section className="panel" key={card.id}>
            <h3>
              Từ {index + 1}/{editing.cards.length}
            </h3>
            <label>
              Tiếng Anh
              <input className="type-input" value={card.front} onChange={(event) => saveCard(editing, index, { front: event.target.value })} />
            </label>
            <label>
              Nghĩa tiếng Việt
              <input className="type-input" value={card.back} onChange={(event) => saveCard(editing, index, { back: event.target.value })} />
            </label>
            <label>
              Phiên âm
              <input className="type-input" value={card.phonetic} onChange={(event) => saveCard(editing, index, { phonetic: event.target.value })} />
            </label>
            <label>
              Ví dụ tiếng Anh
              <input className="type-input" value={card.example} onChange={(event) => saveCard(editing, index, { example: event.target.value })} />
            </label>
            <label>
              Ví dụ tiếng Việt
              <input className="type-input" value={card.exampleVi} onChange={(event) => saveCard(editing, index, { exampleVi: event.target.value })} />
            </label>
            <button className="ghost" type="button" onClick={() => removeWord(editing, index)}>
              Xóa từ này
            </button>
          </section>
        ))}
        <button className="primary" type="button" onClick={() => addWord(editing)}>
          Thêm từ
        </button>
        <button className="ghost" type="button" onClick={() => removeLesson(editing)}>
          Xóa cả bài
        </button>
      </>
    );
  }

  return (
    <>
      <a className="back-link" href="#/">
        ← Tiến độ
      </a>
      <section className="panel">
        <span className="badge">Quản trị</span>
        <h2>Bài học</h2>
        <p className="meta">Thêm, sửa từ, hoặc xóa bài. Thay đổi lưu trên máy này cho mọi tài khoản học.</p>
        <button className="primary" type="button" onClick={addLesson}>
          Thêm bài mới
        </button>
        <button
          className="ghost"
          type="button"
          onClick={() => {
            lockAdmin();
            setUnlocked(false);
          }}
        >
          Đăng xuất quản trị
        </button>
      </section>
      <div className="lesson-list">
        {lessons.map((lesson) => (
          <article className="lesson-card" key={lesson.id}>
            <div>
              <div className="kicker">
                <span className="badge">
                  Bài {lesson.number} · {lesson.cards.length} từ
                </span>
              </div>
              <h4>{lesson.titleVi}</h4>
              <p className="meta">{lesson.topic}</p>
            </div>
            <div className="admin-row">
              <button className="ghost" type="button" onClick={() => setEditing({ ...lesson, id: lesson.id || `admin-${slugPart(lesson.titleVi)}` })}>
                Sửa
              </button>
              <button className="ghost" type="button" onClick={() => removeLesson(lesson)}>
                Xóa
              </button>
            </div>
          </article>
        ))}
      </div>
      <section className="panel">
        <h3>Đổi PIN quản trị</h3>
        <form className="login-form" onSubmit={(event) => void onChangePin(event)}>
          <label>
            PIN hiện tại
            <input type="password" value={currentPin} onChange={(event) => setCurrentPin(event.target.value)} autoComplete="off" />
          </label>
          <label>
            PIN mới (4–32 ký tự)
            <input type="password" value={nextPin} onChange={(event) => setNextPin(event.target.value)} autoComplete="off" />
          </label>
          {pinMsg && <p className="meta">{pinMsg}</p>}
          <button className="primary" type="submit">
            Lưu PIN mới
          </button>
        </form>
      </section>
    </>
  );
}

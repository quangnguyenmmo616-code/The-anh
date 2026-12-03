import { useEffect, useMemo, useRef, useState } from "react";
import { getLesson, lessons } from "./data/lessons";
import { addSession, loadState, saveState, upsertCard } from "./lib/storage";
import { reviewCard } from "./lib/srs";
import { buildQueue, lessonStats, overallStats } from "./lib/stats";
import type { AppState, Rating } from "./lib/types";
import { ProgressRing } from "./components/ProgressRing";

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

export function App() {
  const hash = useHash();
  const [state, setState] = useState<AppState>(() => loadState());
  const now = Date.now();

  useEffect(() => {
    saveState(state);
  }, [state]);

  const route = hash.split("/").filter(Boolean);
  const page = route[0] ?? "home";
  const lessonId = route[1];

  const overall = useMemo(() => overallStats(state, now), [state, now]);

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#/">
          <span className="mark">Aa</span>
          <div>
            <h1>Thẻ Anh</h1>
            <p>Học từ vựng mỗi ngày</p>
          </div>
        </a>
        <span className="chip">A1–A2 · 5 bài</span>
      </header>

      {page === "bai" && lessonId ? (
        <LessonPage state={state} lessonId={lessonId} />
      ) : page === "hoc" && lessonId ? (
        <StudyPage state={state} setState={setState} lessonId={lessonId} />
      ) : page === "lich-su" ? (
        <HistoryPage state={state} />
      ) : (
        <HomePage state={state} overall={overall} />
      )}

      <nav className="nav" aria-label="Điều hướng chính">
        <a className={!route[0] ? "active" : ""} href="#/">
          Trang chủ
        </a>
        <a className={page === "bai" || page === "hoc" ? "active" : ""} href={`#/bai/${lessons[0].id}`}>
          Học
        </a>
        <a className={page === "lich-su" ? "active" : ""} href="#/lich-su">
          Lịch sử
        </a>
      </nav>
    </div>
  );
}

function HomePage({
  state,
  overall,
}: {
  state: AppState;
  overall: ReturnType<typeof overallStats>;
}) {
  return (
    <>
      <section className="hero">
        <p className="lead">Xin chào, Quang</p>
        <h2>Hôm nay học gì?</h2>
        <p className="lead">Lật thẻ, đánh giá mức nhớ, và xem tiến độ từng bài.</p>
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
            <b>{overall.due}</b>
            <span>Đến hạn</span>
          </div>
        </div>
      </section>

      <div className="section-title">
        <h3>Bài học</h3>
        <span>{overall.remaining} thẻ còn lại</span>
      </div>
      <div className="lesson-list">
        {lessons.map((lesson) => {
          const stats = lessonStats(state, lesson);
          return (
            <a className="lesson-card" href={`#/bai/${lesson.id}`} key={lesson.id}>
              <div>
                <div className="kicker">
                  <span className={`badge ${lesson.level === "A2" ? "a2" : ""}`}>
                    Bài {lesson.number} · {lesson.level}
                  </span>
                </div>
                <h4>
                  {lesson.titleVi}{" "}
                  <span style={{ color: "var(--muted)", fontWeight: 500 }}>/ {lesson.titleEn}</span>
                </h4>
                <p className="meta">
                  {lesson.blurb} · {stats.known} thuộc · {stats.due} ôn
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
    </>
  );
}

function LessonPage({ state, lessonId }: { state: AppState; lessonId: string }) {
  const lesson = getLesson(lessonId);
  if (!lesson) {
    return (
      <p className="empty">
        Không tìm thấy bài học. <a href="#/">Về trang chủ</a>
      </p>
    );
  }
  const stats = lessonStats(state, lesson);
  const cta = stats.due > 0 ? `Ôn ${stats.due} thẻ đến hạn` : "Bắt đầu học";
  return (
    <>
      <a className="back-link" href="#/">
        ← Tất cả bài học
      </a>
      <section className="panel lesson-hero">
        <span className={`badge ${lesson.level === "A2" ? "a2" : ""}`}>
          Bài {lesson.number} · {lesson.level} · {lesson.topic}
        </span>
        <h2>{lesson.titleVi}</h2>
        <p className="meta" style={{ margin: 0 }}>
          {lesson.titleEn}. {lesson.blurb}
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
            <b>{stats.remaining}</b>
            <span>Còn lại</span>
          </div>
        </div>
        <button className="primary" onClick={() => go(`/hoc/${lesson.id}`)}>
          {cta}
        </button>
        {stats.due === 0 && stats.known > 0 && (
          <button className="ghost" onClick={() => go(`/hoc/${lesson.id}`)}>
            Ôn lại cả bài
          </button>
        )}
        <div className="word-list" aria-label="Từ trong bài">
          {lesson.cards.map((card) => (
            <span key={card.id}>{card.front}</span>
          ))}
        </div>
      </section>
    </>
  );
}

function StudyPage({
  state,
  setState,
  lessonId,
}: {
  state: AppState;
  setState: (next: AppState | ((prev: AppState) => AppState)) => void;
  lessonId: string;
}) {
  const lesson = getLesson(lessonId);
  const [queue] = useState(() => (lesson ? buildQueue(state, lesson) : []));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [counts, setCounts] = useState({ again: 0, good: 0, easy: 0, reviewed: 0 });
  const [done, setDone] = useState(false);
  const card = queue[index];
  const rateRef = useRef<(rating: Rating) => void>(() => {});

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (done) return;
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        setFlipped(true);
      }
      if (!flipped) return;
      if (event.key === "1") rateRef.current("again");
      if (event.key === "2") rateRef.current("good");
      if (event.key === "3") rateRef.current("easy");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, done]);

  if (!lesson) {
    return <p className="empty">Không tìm thấy bài học.</p>;
  }

  if (queue.length === 0) {
    return (
      <section className="panel done">
        <h2>Bài này chưa có thẻ</h2>
        <a className="primary" href="#/" style={{ display: "inline-block", textDecoration: "none" }}>
          Về trang chủ
        </a>
      </section>
    );
  }

  function finish(nextCounts: typeof counts) {
    setDone(true);
    const session = {
      id: `${startedAt}`,
      lessonId,
      startedAt,
      endedAt: Date.now(),
      reviewed: nextCounts.reviewed,
      again: nextCounts.again,
      good: nextCounts.good,
      easy: nextCounts.easy,
    };
    setState((prev) => addSession(prev, session));
  }

  function rate(rating: Rating) {
    if (!card || done) return;
    const now = Date.now();
    setState((prev) => upsertCard(prev, card.id, reviewCard(prev.cards[card.id], rating, now)));
    const nextCounts = {
      ...counts,
      [rating]: counts[rating] + 1,
      reviewed: counts.reviewed + 1,
    };
    setCounts(nextCounts);
    setFlipped(false);
    if (index + 1 >= queue.length) finish(nextCounts);
    else setIndex(index + 1);
  }
  rateRef.current = rate;

  if (done) {
    const stats = lessonStats(state, lesson);
    return (
      <section className="panel done">
        <span className="badge">Phiên học xong</span>
        <h2>Làm tốt lắm!</h2>
        <p className="meta">
          {counts.reviewed} thẻ · Lại {counts.again} · Tốt {counts.good} · Dễ {counts.easy}
        </p>
        <div className="metrics">
          <div className="metric">
            <b>{stats.mastery}%</b>
            <span>Thành thạo bài</span>
          </div>
          <div className="metric">
            <b>
              {stats.known}/{stats.total}
            </b>
            <span>Đã thuộc</span>
          </div>
          <div className="metric">
            <b>{stats.remaining}</b>
            <span>Còn lại</span>
          </div>
        </div>
        <button className="primary" onClick={() => go(`/bai/${lesson.id}`)}>
          Xem bài học
        </button>
        <button className="ghost" onClick={() => go("/")}>
          Về bảng tiến độ
        </button>
      </section>
    );
  }

  return (
    <>
      <a className="back-link" href={`#/bai/${lesson.id}`}>
        ← {lesson.titleVi}
      </a>
      <div className="study-head">
        <span>
          Thẻ {index + 1}/{queue.length}
        </span>
        <span>{flipped ? "Bạn nhớ thế nào?" : "Chạm thẻ để lật"}</span>
      </div>
      <div className="progress" aria-hidden="true" style={{ marginBottom: 14 }}>
        <span style={{ width: `${(index / queue.length) * 100}%` }} />
      </div>
      <button
        className={`flip-card ${flipped ? "flipped" : ""}`}
        onClick={() => setFlipped(true)}
        aria-label={flipped ? "Mặt sau thẻ" : "Lật thẻ"}
        style={{ width: "100%", background: "transparent", padding: 0, border: 0, textAlign: "inherit" }}
      >
        <div className="flip-inner">
          <div className="face">
            <div className="hint">Tiếng Anh</div>
            <h2 className="en">{card.front}</h2>
            <p className="phonetic">{card.phonetic}</p>
          </div>
          <div className="face back">
            <div className="hint">Nghĩa tiếng Việt</div>
            <p className="vi">{card.back}</p>
            <p className="example">
              {card.example}
              <em>{card.exampleVi}</em>
            </p>
          </div>
        </div>
      </button>
      {flipped ? (
        <div className="rates">
          <button className="rate again" onClick={() => rate("again")}>
            Lại
            <small>Chưa thuộc</small>
          </button>
          <button className="rate good" onClick={() => rate("good")}>
            Tốt
            <small>Nhớ được</small>
          </button>
          <button className="rate easy" onClick={() => rate("easy")}>
            Dễ
            <small>Rất chắc</small>
          </button>
        </div>
      ) : (
        <button className="primary" onClick={() => setFlipped(true)}>
          Lật thẻ
        </button>
      )}
      {counts.reviewed > 0 && (
        <button className="ghost" onClick={() => finish(counts)}>
          Dừng phiên · lưu tiến độ
        </button>
      )}
      <p className="kbd">Phím tắt: Space lật · 1 Lại · 2 Tốt · 3 Dễ</p>
    </>
  );
}

function HistoryPage({ state }: { state: AppState }) {
  if (state.sessions.length === 0) {
    return (
      <section className="panel empty">
        <h3>Chưa có phiên học</h3>
        <p>Học một bài rồi quay lại đây để xem lịch sử.</p>
      </section>
    );
  }
  return (
    <>
      <div className="section-title">
        <h3>Lịch sử học</h3>
        <span>{state.sessions.length} phiên</span>
      </div>
      <div className="history-list">
        {state.sessions.map((session) => {
          const lesson = getLesson(session.lessonId);
          const when = new Date(session.endedAt);
          const time = when.toLocaleString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
          });
          const minutes = Math.max(1, Math.round((session.endedAt - session.startedAt) / 60000));
          return (
            <article className="history-item" key={session.id}>
              <h4>
                {lesson?.titleVi ?? "Bài học"} · {session.reviewed} thẻ
              </h4>
              <p>
                {time} · {minutes} phút · Lại {session.again} · Tốt {session.good} · Dễ {session.easy}
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}

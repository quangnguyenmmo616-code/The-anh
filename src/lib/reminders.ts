import { catalog } from "./catalog";
import { CHECKPOINT_EVERY, PASS_SCORE } from "./cefr";
import { DAILY_GOAL_MS, type UserProgress } from "./types";
import { lessonStats, overallStats } from "./stats";

export type Reminder = {
  id: string;
  level: "prompt" | "warn" | "block";
  title: string;
  body: string;
};

const DAY = 24 * 60 * 60 * 1000;

export function studyReminders(progress: UserProgress, now = Date.now()): Reminder[] {
  const items: Reminder[] = [];
  const stats = overallStats(progress, now);
  const lessons = catalog(progress);

  if (progress.pendingQuiz) {
    const lesson = lessons.find((item) => item.id === progress.pendingQuiz?.lessonId);
    items.push({
      id: "quiz",
      level: "block",
      title: `Bài kiểm tra ${CHECKPOINT_EVERY} thẻ đang chờ`,
      body: `Làm bài kiểm tra ${lesson?.titleVi ?? ""} và đạt ${PASS_SCORE}/${CHECKPOINT_EVERY} trước khi học bài khác.`,
    });
  }

  if (stats.due > 0) {
    items.push({
      id: "overdue",
      level: "warn",
      title: `${stats.due} thẻ quá hạn`,
      body: "Ôn ngay kẻo quên. Bỏ ngày ôn sẽ làm độ thuộc giảm.",
    });
  }

  const last = progress.lastStudiedAt;
  if (!last) {
    items.push({
      id: "start",
      level: "prompt",
      title: "Nhắc học",
      body: "Bạn chưa học hôm nay. Bắt đầu bài 1 — 10 phút là đủ.",
    });
  } else {
    const skipped = Math.floor((now - last) / DAY);
    if (skipped >= 2) {
      items.push({
        id: "skip",
        level: "warn",
        title: `Cảnh báo: đã bỏ ${skipped} ngày`,
        body: "Từ mới dễ quên sau 48 giờ. Học một phiên ngắn ngay bây giờ.",
      });
    } else if (new Date(last).toDateString() !== new Date(now).toDateString()) {
      items.push({
        id: "today",
        level: "prompt",
        title: "Nhắc học hôm nay",
        body: "Bạn chưa ôn trong ngày. Mở bài đang học để giữ tiến độ.",
      });
    }
  }

  if (progress.studyMsToday < DAILY_GOAL_MS && last && new Date(last).toDateString() === new Date(now).toDateString()) {
    const remain = Math.ceil((DAILY_GOAL_MS - progress.studyMsToday) / 60000);
    items.push({
      id: "time",
      level: "prompt",
      title: `Còn khoảng ${remain} phút tới mục tiêu ngày`,
      body: "Mục tiêu: 10 phút học mỗi ngày.",
    });
  }

  const firstOpen = lessons.find((lesson) => lessonStats(progress, lesson, now).due > 0);
  if (firstOpen && stats.due > 0) {
    items.push({
      id: "focus",
      level: "prompt",
      title: `Ưu tiên: ${firstOpen.titleVi}`,
      body: "Đừng chuyển bài khi còn thẻ đến hạn ở bài hiện tại.",
    });
  }

  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

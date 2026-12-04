import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");

const BASE = process.env.APP_URL || "http://127.0.0.1:5173/";

const UAS = [
  {
    name: "iPhone Safari",
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  },
  {
    name: "Android Chrome",
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
    viewport: { width: 412, height: 915 },
    isMobile: true,
    hasTouch: true,
  },
];

function spySpeech(page) {
  return page.evaluate(() => {
    const synth = window.speechSynthesis;
    const speaks = [];
    window.__speakLog = speaks;
    const origSpeak = synth.speak.bind(synth);
    const origCancel = synth.cancel.bind(synth);
    const origResume = synth.resume.bind(synth);
    synth.cancel = () => {
      speaks.push("cancel");
      origCancel();
    };
    synth.resume = () => {
      speaks.push("resume");
      origResume();
    };
    synth.speak = (uttered) => {
      speaks.push(`speak:${uttered.text}:${uttered.lang}`);
      origSpeak(uttered);
    };
  });
}

function assertSpoke(uaName, log) {
  const spoke = log.find((item) => String(item).startsWith("speak:") && !String(item).startsWith("speak: "));
  if (!log.includes("cancel") || !log.includes("resume")) {
    throw new Error(`${uaName}: missing cancel/resume unlock. log=${JSON.stringify(log)}`);
  }
  if (!spoke || !/en-US/.test(spoke)) {
    throw new Error(`${uaName}: did not speak en-US sample. log=${JSON.stringify(log)}`);
  }
  return spoke;
}

function warehouseCsv() {
  const rows = ["english,vietnamese,level", "Hello,Xin chào,A1", "hello,trùng,A1"];
  for (let i = 1; i <= 20; i += 1) rows.push(`Word${String(i).padStart(2, "0")},Từ ${i},A1`);
  rows.push("Apple,Táo,A2", "Banana,Chuối,A2");
  return rows.join("\n");
}

async function loginLearner(page) {
  await page.goto(BASE);
  await page.getByRole("button", { name: "Tạo mới" }).click();
  await page.locator('input[type="password"]').fill("1234");
  await page.getByRole("button", { name: "Vào học" }).click();
  await page.getByRole("heading", { name: "Bạn đã học được gì?" }).waitFor();
}

async function importWarehouse(page) {
  await page.locator('input[type="file"]').setInputFiles({
    name: "kho.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(warehouseCsv()),
  });
  await page.getByText(/Đã thêm 23 từ mới, bỏ 1 trùng/).waitFor();
  await page.getByRole("heading", { name: "Bài A1 · 1" }).waitFor();
  await page.getByRole("heading", { name: "Bài A1 · 2" }).waitFor();
  await page.getByRole("heading", { name: "Bài A2 · 1" }).waitFor();
}

async function runUa(browser, ua) {
  const context = await browser.newContext({
    userAgent: ua.userAgent,
    viewport: ua.viewport,
    isMobile: ua.isMobile,
    hasTouch: ua.hasTouch,
  });
  const page = await context.newPage();

  await page.goto(`${BASE}#/quan-tri`);
  await page.getByRole("heading", { name: "Đăng nhập để học" }).waitFor();
  if (await page.getByRole("heading", { name: "Nhập PIN quản trị" }).count()) {
    throw new Error(`${ua.name}: admin opened without a learner login`);
  }

  await loginLearner(page);
  await importWarehouse(page);
  await spySpeech(page);

  await page.getByRole("link", { name: "Nói", exact: true }).click();
  await page.getByRole("button", { name: "Nghe mẫu US English" }).click();
  await page.waitForTimeout(200);
  const speakLog = await page.evaluate(() => window.__speakLog);
  const spoke = assertSpoke(`${ua.name} speak tab`, speakLog);

  await page.goto(`${BASE}#/`);
  await page.getByRole("heading", { name: "Bạn đã học được gì?" }).waitFor();
  await page.locator(".lesson-list a.lesson-card").first().click();
  await page.getByRole("button", { name: "Bắt đầu học" }).click();
  await spySpeech(page);
  await page.getByRole("button", { name: "Nghe mẫu US English" }).click();
  await page.waitForTimeout(200);
  const studyLog = await page.evaluate(() => window.__speakLog);
  assertSpoke(`${ua.name} study`, studyLog);

  await page.goto(`${BASE}#/quan-tri`);
  await page.getByRole("heading", { name: "Tạo PIN quản trị" }).waitFor();
  const setupPins = page.locator('input[type="password"]');
  await setupPins.nth(0).fill("135790");
  await setupPins.nth(1).fill("135790");
  await page.getByRole("button", { name: "Đặt PIN quản trị" }).click();
  await page.getByRole("button", { name: "Thêm bài mới" }).waitFor();
  await page.getByRole("button", { name: "Đăng xuất quản trị" }).click();
  await page.getByRole("heading", { name: "Nhập PIN quản trị" }).waitFor();
  await page.locator('input[type="password"]').fill("0000");
  await page.getByRole("button", { name: "Vào quản trị" }).click();
  await page.getByText("PIN quản trị chưa đúng.").waitFor();
  await page.locator('input[type="password"]').fill("135790");
  await page.getByRole("button", { name: "Vào quản trị" }).click();
  await page.getByRole("button", { name: "Thêm bài mới" }).waitFor();

  await page.getByRole("button", { name: "Thêm bài mới" }).click();
  const lastWord = page.locator("section.panel").filter({ has: page.getByRole("heading", { name: /Từ \d+/ }) }).last();
  await lastWord.getByLabel("Tiếng Anh", { exact: true }).fill("Verify");
  await lastWord.getByLabel("Nghĩa tiếng Việt", { exact: true }).fill("Xác minh");
  await page.getByRole("button", { name: "← Danh sách bài" }).click();
  await page.getByText("Verify").waitFor();

  page.once("dialog", (dialog) => void dialog.accept());
  await page.locator("article.lesson-card").filter({ hasText: "Verify" }).getByRole("button", { name: "Xóa" }).click();
  await page.getByText("Verify").waitFor({ state: "detached" });

  await page.getByRole("button", { name: "Đăng xuất quản trị" }).click();
  await page.getByRole("heading", { name: "Nhập PIN quản trị" }).waitFor();

  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await page.getByRole("button", { name: "Tạo mới" }).waitFor();
  await page.goto(`${BASE}#/quan-tri`);
  if (await page.getByRole("button", { name: "Thêm bài mới" }).count()) {
    throw new Error(`${ua.name}: admin stayed open after learner logout`);
  }

  await context.close();
  return { ua: ua.name, spoke, speakLog, studyLog };
}

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome-stable",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
try {
  const results = [];
  for (const ua of UAS) results.push(await runUa(browser, ua));
  console.log(JSON.stringify({ ok: true, results }, null, 2));
} finally {
  await browser.close();
}

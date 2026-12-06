import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");

const BASE = process.env.APP_URL || "http://127.0.0.1:5173/";

function warehouseCsv() {
  const rows = ["english,vietnamese,level", "Hello,Xin chào,A1", "hello,trùng,A1"];
  for (let i = 1; i <= 20; i += 1) rows.push(`Word${String(i).padStart(2, "0")},Từ ${i},A1`);
  rows.push("Apple,Táo,A2", "Banana,Chuối,A2");
  return rows.join("\n");
}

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
      speaks.push(`speak:${uttered.text}:${uttered.lang}:${uttered.rate}`);
      origSpeak(uttered);
    };
  });
}

async function loginLearner(page) {
  await page.goto(BASE);
  await page.getByRole("button", { name: "Tạo mới" }).click();
  await page.locator('input[type="password"]').fill("1234");
  await page.getByRole("button", { name: "Vào học" }).click();
  await page.getByRole("heading", { name: "Bạn đã học được gì?" }).waitFor();
}

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome-stable",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

const context = await browser.newContext({
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
const page = await context.newPage();

try {
  await loginLearner(page);
  await page.getByRole("heading", { name: "Đọc đoạn văn" }).waitFor();
  await page.getByRole("button", { name: "Mở đọc đoạn" }).click();
  await page.getByText("Mục phụ · không thay thẻ 10 từ").waitFor();

  await page.getByRole("button", { name: "Đoạn mẫu" }).click();
  await page.getByText("Phiên âm IPA").waitFor();
  await page.locator(".passage-line-n").first().waitFor();
  await page.locator(".passage-line-en").filter({ hasText: "Good morning." }).waitFor();
  await page.locator(".passage-line-ipa").first().waitFor();
  const firstIpa = (await page.locator(".passage-line-ipa").first().textContent()) || "";
  if (!firstIpa.startsWith("/") || !firstIpa.endsWith("/")) {
    throw new Error(`sentence IPA should be in slashes, got ${JSON.stringify(firstIpa)}`);
  }
  const passageChipCount = await page.locator(".passage-word").count();
  if (passageChipCount !== 0) throw new Error(`expected no per-word IPA chips, got ${passageChipCount}`);
  await page.getByText("Dễ nhầm:").first().waitFor();
  await page.getByText("Âm th").waitFor();

  await page.getByRole("button", { name: "Dịch cả đoạn" }).click();
  await page.locator(".passage-translation-text").waitFor({ timeout: 30000 });
  const translationText = (await page.locator(".passage-translation-text").textContent()) || "";
  if (!translationText.trim()) throw new Error("expected a Vietnamese paragraph");
  if (translationText.includes("→")) {
    throw new Error(`translation should be one paragraph, not per-word arrows: ${JSON.stringify(translationText.slice(0, 120))}`);
  }
  const transBoxes = await page.locator(".passage-word").count();
  if (transBoxes !== 0) throw new Error(`expected no per-word translation boxes, got ${transBoxes}`);

  await spySpeech(page);
  await page.getByRole("button", { name: "Giọng Mỹ" }).click();
  await page.getByRole("button", { name: /Nghe đoạn \(US\)/ }).click();
  await page.waitForTimeout(250);
  let log = await page.evaluate(() => window.__speakLog);
  if (!log.includes("cancel") || !log.includes("resume")) {
    throw new Error(`missing iOS unlock. log=${JSON.stringify(log)}`);
  }
  if (!log.some((item) => String(item).includes("en-US"))) {
    throw new Error(`did not speak en-US. log=${JSON.stringify(log)}`);
  }

  await page.getByRole("button", { name: "Dừng đọc" }).click().catch(() => undefined);
  await spySpeech(page);
  await page.getByRole("button", { name: "Giọng Anh" }).click();
  await page.getByRole("slider").fill("0.7");
  await page.getByRole("button", { name: /Nghe đoạn \(British\)/ }).click();
  await page.waitForTimeout(250);
  log = await page.evaluate(() => window.__speakLog);
  if (!log.some((item) => String(item).includes("en-GB"))) {
    throw new Error(`did not speak en-GB. log=${JSON.stringify(log)}`);
  }

  await page.getByRole("link", { name: "Tiến độ", exact: true }).click();
  await page.getByRole("heading", { name: "Bạn đã học được gì?" }).waitFor();

  await page.locator('input[type="file"]').setInputFiles({
    name: "kho.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(warehouseCsv()),
  });
  await page.getByText(/Đã thêm 23 từ mới, bỏ 1 trùng/).waitFor();
  await page.getByRole("heading", { name: "Bài A1 · 1" }).waitFor();
  await page.getByRole("heading", { name: "Bài A2 · 1" }).waitFor();

  await page.locator(".lesson-list a.lesson-card").first().click();
  await page.getByRole("button", { name: /Học 10 từ/ }).waitFor();
  const chips = page.locator(".word-list .word-chip, .word-list .word-btn");
  const chipCount = await chips.count();
  if (chipCount !== 10) throw new Error(`expected 10 word chips, got ${chipCount}`);

  await page.getByRole("link", { name: "Đọc", exact: true }).click();
  await page.getByRole("heading", { name: "Đọc đoạn văn" }).waitFor();
  await page.getByRole("link", { name: "Học", exact: true }).click();
  await page.getByRole("button", { name: /Học 10 từ|Làm bài kiểm tra/ }).waitFor();

  console.log(JSON.stringify({ ok: true, chipCount, speakLog: log }, null, 2));
} finally {
  await browser.close();
}
